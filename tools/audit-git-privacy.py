#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Count Git privacy indicators without printing addresses, paths or matched text."""
from argparse import ArgumentParser
from collections import Counter
import json
import re
import subprocess

EMAIL_LOCAL = rb"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]"
EMAIL = re.compile(rb"(?<!"+EMAIL_LOCAL+rb")"+EMAIL_LOCAL+rb"{1,64}@(?:[A-Za-z0-9-]{1,63}\.)+[A-Za-z]{2,63}")
SIGNOFF = re.compile(rb"^Signed-off-by:[^\n]*", re.MULTILINE | re.IGNORECASE)
PATTERNS = {
    "private_key_header": re.compile(rb"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----"),
    "credential_shaped_value": re.compile(
        rb"(?<![\w-])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}"
        rb"|sb_(?:secret|access_token)_[A-Za-z0-9_-]{20,})(?![\w-])"
    ),
    "personal_home_path": re.compile(
        rb"(?:/home/|/Users/|[A-Z]:\\Users\\)(?!runner[/\\]|usuario[/\\]|example[/\\])[A-Za-z0-9._-]+[/\\]"
    ),
    "adb_listing": re.compile(rb"(?m)^[A-Za-z0-9]{10,24}\s+device\s+(?:usb:|product:|model:)"),
}


def git(*args):
    return subprocess.check_output(["git", *args])


def address_kind(raw):
    domain = raw.rsplit(b"@", 1)[-1].lower()
    if domain == b"users.noreply.github.com":
        return "github_noreply"
    if domain in (b"example.com", b"example.org", b"example.net") or domain.endswith((b".invalid", b".test", b".example")):
        return "reserved_example"
    return "other"


def address_counts(raw):
    return Counter(address_kind(value) for value in EMAIL.findall(raw))


def inspect(data):
    kinds = address_counts(data)
    result = [name for name, pattern in PATTERNS.items() if pattern.search(data)]
    if kinds["other"]:
        result.append("other_email")
    return result


def commit_counts(revisions):
    output = git("log", *revisions, "--format=%ae%x00%ce%x00%B", "-z")
    fields = output.split(b"\0")
    counts = {key: Counter() for key in ("author", "committer", "signoff", "message_indicators")}
    for author, committer, message in zip(fields[0::3], fields[1::3], fields[2::3]):
        counts["author"][address_kind(author)] += 1
        counts["committer"][address_kind(committer)] += 1
        counts["signoff"].update(address_counts(b"\n".join(SIGNOFF.findall(message))))
        counts["message_indicators"].update(inspect(message))
    return counts


def object_counts(revisions, snapshot):
    if snapshot:
        objects = git("ls-tree", "-r", "-z", revisions[0]).split(b"\0")
        object_ids = {entry.split(b" ", 2)[2].split(b"\t", 1)[0] for entry in objects if entry}
        paths = [entry.split(b"\t",1)[1] for entry in objects if entry]
    else:
        entries = [line.split(b" ",1) for line in git("rev-list", "--objects", *revisions).splitlines()]
        object_ids = {entry[0] for entry in entries}
        paths = [entry[1] for entry in entries if len(entry)>1]

    totals = Counter()
    findings = Counter()
    with subprocess.Popen(["git", "cat-file", "--batch"],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as git_objects:
        for object_id in sorted(object_ids):
            git_objects.stdin.write(object_id+b"\n")
            git_objects.stdin.flush()
            _, kind, size = git_objects.stdout.readline().split()
            data = git_objects.stdout.read(int(size))
            if not git_objects.stdout.read(1) == b"\n":
                raise RuntimeError("Resposta incompleta do Git")
            if kind != b"blob":
                continue
            if b"\0" in data[:8192]:
                totals["binary_blobs"] += 1
                continue
            totals["text_blobs"] += 1
            findings.update(inspect(data))
    return {"scanned":totals, "blob_indicators":findings,
        "paths_with_home_indicator":sum(bool(PATTERNS["personal_home_path"].search(path)) for path in paths)}


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", metavar="REF", help="Verifica somente a árvore dessa referência")
    args = parser.parse_args()
    if args.snapshot:
        tree = git("rev-parse", "--verify", "--end-of-options", args.snapshot+"^{tree}").strip().decode("ascii")
        results = object_counts([tree], snapshot=True)
    else:
        counts, ref_indicators = Counter(), Counter()
        refs = git("for-each-ref", "--format=%(objecttype)%00%(taggeremail)%00%(refname)%00%(contents)%00",
            "refs/heads", "refs/remotes", "refs/tags")
        for row in filter(None, refs.split(b"\0\n")):
            kind, address, name, message = row.split(b"\0",3)
            ref_indicators.update(inspect(name))
            if kind==b"tag":
                counts[address_kind(address.strip(b"<>"))] += 1
                ref_indicators.update(inspect(message))
            elif name.startswith(b"refs/tags/"):
                counts["lightweight"] += 1
        results = {"commits":commit_counts(["--all"]), "taggers":counts, "ref_indicators":ref_indicators,
            **object_counts(["--all"],snapshot=False)}
        results["effective_identity"] = {
            name:address_kind(re.search(rb"<([^<>]+)>",git("var",key)).group(1))
            for name,key in (("author","GIT_AUTHOR_IDENT"),("committer","GIT_COMMITTER_IDENT"))
        }
    print(json.dumps(results,indent=2,sort_keys=True))


if __name__ == "__main__":
    main()
