# SPDX-License-Identifier: AGPL-3.0-only
"""Run the candidate against an already booted, isolated Android emulator."""
import argparse
from pathlib import Path
import shlex
from xml.etree import ElementTree

from adb_shell.adb_device import AdbDeviceTcp
from adb_shell.auth.sign_pythonrsa import PythonRSASigner

p=argparse.ArgumentParser()
p.add_argument("key")
p.add_argument("--port",type=int,default=5563)
p.add_argument("--mode",choices=["full","assets","recovery","seed","verify","updates","native-online",
    "offline-match","backup-pickers","talkback-board"],default="full")
p.add_argument("--skip-install",action="store_true")
args=p.parse_args()
root=Path(__file__).resolve().parents[1]
manifest=ElementTree.parse(root/"android/AndroidManifest.xml").getroot()
version=manifest.attrib["{http://schemas.android.com/apk/res/android}versionName"]
client=AdbDeviceTcp("127.0.0.1",args.port,default_transport_timeout_s=20)
client.connect(rsa_keys=[PythonRSASigner.FromRSAKeyPath(args.key)],auth_timeout_s=20)
def shell(command,seconds=30):
    return client.shell(command,transport_timeout_s=seconds,read_timeout_s=seconds,timeout_s=seconds).strip()
print(shell("getprop ro.build.version.sdk; getprop sys.boot_completed"),flush=True)
for apk in (() if args.skip_install else (f"Lance_Certo_Aprender_{version}.apk","startup-check.apk")):
    remote="/data/local/tmp/"+apk
    client.push(str(root/"release"/apk),remote,transport_timeout_s=50,read_timeout_s=150)
    outcome=shell("pm install -r "+shlex.quote(remote),120)
    if "Success" not in outcome: raise RuntimeError(outcome)
    print("Instalado:",apk,flush=True)
if args.mode not in ("updates","native-online"):
    print(shell("am force-stop br.com.lancecerto.aprender; am start -W -n br.com.lancecerto.aprender/br.com.lancecerto.app.MainActivity",90),flush=True)
result=shell("am instrument -w -r -e mode "+args.mode+
    " br.com.lancecerto.startupcheck/br.com.lancecerto.test.StartupCheck",220)
print(result,flush=True)
if "INSTRUMENTATION_CODE: -1" not in result:
    raise SystemExit(1)
