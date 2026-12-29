"""Qala qapısı. Run from any folder with Python 3.11+."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import sys

from check_roles import load_roles
from convert import generate, split_frontmatter
from studio import asset_paths

ROOT = Path(__file__).resolve().parents[2]
UE = ROOT / 'prototype' / 'ue5'
TOOLS = ROOT / 'tools' / 'codex'


def require(value, reason):
    if not value:
        raise ValueError(reason)


def config(*keys):
    # The studio resolver implements local overrides. Pass literal keys via argv.
    script = '''
    source .claude/hooks/yaml-helper.sh || exit 1
    resolve_code_root; echo
    for key in "$@"; do get_effective_yaml_key "$key"; echo; done
    '''
    rows = subprocess.check_output(['bash', '-c', script, 'qala', *keys],
                                   cwd=ROOT, text=True, timeout=30).splitlines()
    require(rows and rows[0].split('\t')[0] == 'prototype/ue5/Source',
            f'Wrong game source path: {rows[:1]}')
    return dict(zip(keys, rows[1:], strict=True))


def validate_project():
    project = json.loads((UE / 'QalaQapisi.uproject').read_bytes())
    settings = config('engine.name', 'engine.version', 'engine.language', 'specialists.code',
                      'specialists.ui', 'specialists.shader', 'commands.test', 'commands.smoke', 'commands.run')
    require(settings['engine.name'] == 'Unreal' and settings['engine.language'] == 'C++',
            'Wrong engine or language')
    version = project['EngineAssociation']
    require(settings['engine.version'] == version, 'EngineAssociation differs from project.yaml')
    require(any(m['Name'] == 'QalaQapisi' and m['Type'] == 'Runtime' for m in project['Modules']),
            'QalaQapisi runtime module missing')
    for relative in ('Source/QalaQapisi/QalaQapisi.Build.cs', 'Source/QalaQapisi/QalaPlay.cpp',
                     'Tests/run.sh', 'Tests/Duel.cpp', 'UE_Baki/test_policy.cpp', 'Content/Scene/horse.qgm',
                     'Baslat.cmd', 'Baslat.command'):
        require((UE / relative).is_file(), 'Missing ' + relative)
    require(settings['commands.test'] == 'bash prototype/ue5/Tests/run.sh', 'Wrong portable test target')
    for action in ('run', 'smoke'):
        require(settings['commands.' + action] == 'python3 tools/codex/qala.py ' + action,
                'Wrong launch target: ' + action)
    paths = asset_paths(ROOT)
    for name in ('UE_Baki/packs.json', 'Tools/Worlds/index.json', 'Notices/texture_manifest.json'):
        require(UE / name in paths, f'Asset validator missed {name}')
    for path in paths:
        json.loads(path.read_bytes())
    print(f'QalaQapisi · UE {version} · C++ · {len(paths)} JSON')
    return settings


def check():
    settings = validate_project()
    generate(ROOT, check=True)
    roles = load_roles(ROOT / '.codex/agents')
    specs = ROOT / 'CCGS Skill Testing Framework' / 'agents'
    expected = {p.stem for p in specs.rglob('*.md')}
    require(len(roles) == 49 and set(roles) == expected, 'Role roster and test specifications differ')
    for name, role in roles.items():
        for part in ('STUDIO.md', 'prototype/ue5/QalaQapisi.uproject', 'prototype/ue5/Source/QalaQapisi'):
            require(part in role['developer_instructions'], f'{name} missing {part}')
    for key in ('code', 'shader', 'ui'):
        name = settings['specialists.' + key]
        require(name in roles and name.startswith(('unreal-', 'ue-')), f'Wrong specialist: {name}')
    workflows, extra = set(), set()
    for path in (ROOT / '.agents/skills').glob('*/SKILL.md'):
        meta, body = split_frontmatter(path.read_text(encoding='utf-8'))
        name = meta['name']
        require(name == path.parent.name and meta['description'] and body.strip(), str(path))
        if name.startswith('studio-'):
            require('STUDIO.md' in body, f'No local guidance: {name}')
            workflows.add(name)
        else:
            extra.add(name)
    require((len(workflows), len(extra)) == (75, 6), 'Incomplete skill roster')
    require((ROOT / 'STUDIO.md').is_file(), 'STUDIO.md is missing')
    print(f'{len(roles)} roles · {len(workflows)} studio workflows · {len(extra)} craft skills')


def launcher(platform, smoke):
    if platform == 'win32':
        cmd = ['cmd.exe', '/d', '/c', 'Baslat.cmd']
    elif platform == 'darwin':
        cmd = ['bash', 'Baslat.command']
    else:
        raise ValueError('NOT ASSESSED: UE launchers are available on Windows and macOS only')
    return cmd + (['--smoke'] if smoke else [])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['check', 'native', 'smoke', 'run'])
    action = parser.parse_args().action
    if action in ('run', 'smoke'):
        cmd = launcher(sys.platform, action == 'smoke')
        return subprocess.run(cmd, cwd=UE).returncode
    check()
    if action == 'native':
        sys.stdout.flush()
        return subprocess.run([sys.executable, '-B', str(TOOLS / 'check_roles.py'),
                               '.codex/agents', '--skills', '.agents/skills'], cwd=ROOT).returncode
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(f'Qala: {exc}')
