#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Explicit Android distribution profile. Never print configuration values."""
import argparse
import hashlib
import json
import os
import pathlib
import re
import sys
import zipfile

REPOSITORY = "assets/update-repository"
FIELDS = {"url", "publishableKey", "allowSignUp", "realtime"}
# Parts that need something on the server first. Absent means off.
OPTIONAL = {"reports", "community", "googleSignUp", "emailSignupCode", "emailRecovery"}

def require(condition, reason):
    if not condition:
        raise ValueError(reason)

def unique(pairs):
    result = {}
    for k, v in pairs:
        require(k not in result, "duplicate configuration field")
        result[k] = v
    return result

def parse(raw):
    require(len(raw) <= 4096, "configuration exceeds native limit")
    obj = json.loads(raw, object_pairs_hook=unique)
    require(type(obj) is dict, "configuration must be object")
    return obj

def digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True, separators=(",", ":")).encode()).hexdigest()

def base(raw):
    """An empty server builds an offline app; a configured one must use a publishable key only."""
    obj = parse(raw)
    require(FIELDS <= set(obj) <= FIELDS | OPTIONAL, "unexpected baseline fields")
    require(all(type(obj[k]) is bool for k in OPTIONAL & set(obj)), "invalid optional flags")
    require(type(obj["url"]) is str and type(obj["publishableKey"]) is str, "invalid server fields")
    require(type(obj["allowSignUp"]) is bool and type(obj["realtime"]) is bool, "invalid flags")
    if obj["url"] or obj["publishableKey"]:
        require(re.fullmatch(r"https://[a-z0-9]+\.supabase\.co/?", obj["url"]), "invalid server")
        require(re.fullmatch(r"sb_publishable_[A-Za-z0-9_-]{15,180}", obj["publishableKey"]), "invalid publishable key")
    return obj

def expected(raw, profile, edition):
    require(profile in ("development", "private"), "unknown distribution profile")
    require(edition in ("aprender", "original"), "unknown Android edition")
    obj = base(raw)
    if profile == "private":
        require(edition == "aprender", "private requires Aprender")
        require(obj["url"], "private profile needs a server")
        # Sign-up by email only exists with the code that proves the address and with a way back for a lost password.
        require(obj["allowSignUp"] is (obj.get("emailSignupCode") is True), "email sign-up and its code go together")
        require(not obj["allowSignUp"] or obj.get("emailRecovery") is True, "email sign-up needs password recovery")
        obj["googleOAuth"] = True
    return obj

def validate(raw, want):
    obj = parse(raw)
    require(set(obj) == set(want), "configuration fields mismatch")
    require(all(type(obj[k]) is type(v) and obj[k] == v for k,v in want.items()), "configuration value or type mismatch")
    require(digest(obj) == digest(want), "configuration digest mismatch")

def main():
    p = argparse.ArgumentParser()
    p.add_argument("action", choices=["prepare", "check", "apk"])
    p.add_argument("profile", choices=["development", "private"])
    p.add_argument("edition", choices=["aprender", "original"])
    p.add_argument("baseline", type=pathlib.Path)
    p.add_argument("target", type=pathlib.Path)
    a = p.parse_args()
    raw = a.baseline.read_bytes()
    want = expected(raw, a.profile, a.edition)
    if a.action == "prepare":
        require(a.baseline.resolve() != a.target.resolve(), "baseline and staging must differ")
        # Staging is created by the existing build script; do not edit the tracked source.
        validate(a.target.read_bytes(), base(raw))
        if a.profile == "private":
            a.target.write_text(json.dumps(want, sort_keys=True, separators=(",", ":")) + "\n")
        validate(a.target.read_bytes(), want)
    elif a.action == "check":
        validate(a.target.read_bytes(), want)
    else:
        with zipfile.ZipFile(a.target) as z:
            require(z.namelist().count("assets/raw/online.json") == 1, "missing or duplicate APK config")
            require(z.getinfo("assets/raw/online.json").file_size <= 4096, "APK config too large")
            # The APK may only consult the repository named for this build, and none when it was not named.
            repository = os.environ.get("LANCE_UPDATE_REPOSITORY", "")
            require(z.namelist().count(REPOSITORY) == (1 if repository else 0), "unexpected update repository")
            if repository:
                require(re.fullmatch(r"[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}", repository), "invalid update repository")
                require(z.read(REPOSITORY) == (repository + "\n").encode(), "update repository mismatch")
            validate(z.read("assets/raw/online.json"), want)
    print("PASS distribution profile", a.profile, a.action, "canonical SHA256", digest(want))

if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, zipfile.BadZipFile, KeyError, TypeError) as error:
        # JSON parse errors can contain fragments of input; never echo exceptions.
        print("FAIL distribution profile validation (" + type(error).__name__ + ")", file=sys.stderr)
        sys.exit(2)
