"""Fail an APK release when Android resolves the launcher to a class not in its DEX."""
import argparse
from pathlib import Path
import re
import subprocess
import tempfile
from zipfile import ZipFile


def read(tool, *argv):
    return subprocess.check_output([str(tool), *map(str, argv)], text=True)


def verify(apk, tools):
    badging = read(tools / 'aapt', 'dump', 'badging', apk)
    launchers = re.findall(r"^launchable-activity: name='([^']+)'", badging, re.M)
    if len(launchers) != 1:
        raise ValueError(f'Expected one launcher, found {launchers!r}')
    descriptors = set()
    with ZipFile(apk) as zipped, tempfile.TemporaryDirectory() as scratch:
        for name in zipped.namelist():
            if not re.fullmatch(r'classes(?:[0-9]+)?\.dex', name):
                continue
            dex = Path(scratch) / name
            dex.write_bytes(zipped.read(name))
            descriptors.update(re.findall(r"Class descriptor\s*:\s*'([^']+)'",
                                          read(tools / 'dexdump', dex)))
    launcher_name = 'L' + launchers[0].replace('.', '/') + ';'
    if launcher_name not in descriptors:
        actual = [d for d in sorted(descriptors) if d.endswith('/MainActivity;')]
        raise ValueError(f'Android launches {launchers[0]}, but DEX contains {actual!r}')
    print(f'PASS: launcher resolves to the packaged {launchers[0]} class')
    return launchers[0]


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('apk', type=Path)
    cli.add_argument('tools', type=Path, help='Android SDK build-tools directory')
    args = cli.parse_args()
    try:
        verify(args.apk, args.tools)
    except (ValueError, subprocess.CalledProcessError) as error:
        cli.exit(1, f'{error}\n')
