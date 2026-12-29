"""Exercise Codex project roles offline. Requires Python 3.11+, codex and git.

Copies only TOML role definitions and optional SKILL.md entries into a disposable repository and starts a
read-only, environment-free Codex app-server. A deterministic local Responses
fixture dispatches spawn_agent calls and returns constant acknowledgement
strings. No live model, credentials, shell actions, project hooks or game
engine. The probe tests registration, routing, instruction delivery and child
completion, not the quality of generated work. Print the JSON report to stdout.
"""
import argparse
import http.server
import itertools
import json
import os
from pathlib import Path
import queue
import re
import secrets
import subprocess
import tempfile
import threading
import time
import tomllib


def load_roles(source):
    roles = {}
    for path in sorted(source.glob('*.toml')):
        if path.is_symlink():
            raise ValueError(f'Role files must not be symlinks: {path}')
        raw = path.read_bytes()
        role = tomllib.loads(raw.decode('utf-8'))
        if set(role) != {'name', 'description', 'developer_instructions'}:
            raise ValueError(f'Only plain, unprivileged role definitions are accepted: {path}')
        name = role['name']
        if name != path.stem or not re.fullmatch(r'[a-zA-Z0-9_-]+', name) or name in roles:
            raise ValueError(f'Invalid or duplicated role: {name}')
        if not all(isinstance(v, str) and v.strip() for v in role.values()):
            raise ValueError(f'Empty role field: {path}')
        roles[name] = dict(role, raw=raw, filename=path.name)
    if not roles:
        raise ValueError(f'No role files found in {source}')
    return roles


def texts(body, role):
    return [part['text'] for item in body.get('input', []) if item.get('role') == role
            for part in item.get('content', []) if part.get('type') == 'input_text']


def get_spawn(tools, namespace=None):
    for tool in tools:
        if tool.get('name') == 'spawn_agent':
            return namespace, tool
        if tool.get('type') == 'namespace':
            found = get_spawn(tool.get('tools', []), tool.get('name'))
            if found:
                return found


class Fixture(http.server.BaseHTTPRequestHandler):
    """Only ever returns fixed spawn calls or a constant message."""
    def log_message(self, *args):
        pass

    def do_POST(self):
        s = self.server
        if self.path != f'/{s.key}/responses' or self.headers.get('Authorization'):
            self.send_error(403)
            return
        length = int(self.headers['Content-Length'])
        if length > 16000000:
            self.send_error(413)
            return
        body = json.loads(self.rfile.read(length))
        n = next(s.counter)
        prompt = (texts(body, 'user') or [''])[-1]
        calls = []
        if prompt in s.parents and prompt not in s.sent:
            s.sent.add(prompt)
            found = get_spawn(body.get('tools', []))
            if found:
                namespace, tool = found
                metadata = tool['parameters']['properties']['agent_type']['description']
                for name in s.parents[prompt]:
                    role = s.roles[name]
                    marker = name + ': {\n' + role['description'].strip() + '\n}'
                    if marker not in metadata:
                        continue
                    s.results[name]['listed'] = True
                    token = 'fixture-child-' + secrets.token_hex(14)
                    s.children[token] = name
                    args = {'agent_type': name, 'message': token}
                    call = dict(type='function_call', name='spawn_agent',
                                arguments=json.dumps(args), call_id='call_'+token,
                                id='fn_'+token)
                    if namespace:
                        call['namespace'] = namespace
                    calls.append(call)
        elif prompt in s.children:
            name = s.children[prompt]
            expected = s.roles[name]['developer_instructions'].strip()
            s.results[name]['instructions'] = expected in [v.strip() for v in texts(body, 'developer')]
        if not calls:
            calls.append(dict(type='message', id=f'msg_{n}', role='assistant',
                              content=[{'type': 'output_text', 'text': 'fixture-ack'}]))
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.end_headers()

        def event(kind, **fields):
            data = json.dumps(dict(type='response.'+kind, **fields))
            self.wfile.write(('data: '+data+'\n\n').encode())
            self.wfile.flush()

        event('created', response=dict(id=f'resp_{n}', status='in_progress', output=[]))
        for i, item in enumerate(calls):
            event('output_item.done', item=item, output_index=i)
        event('completed', response=dict(id=f'resp_{n}', status='completed', output=calls))


def exercise(server, folder):
    repo = folder / 'project'
    home = folder / 'home'
    codex = home / '.codex'
    defs = repo / '.codex' / 'agents'
    codex.mkdir(parents=True)
    defs.mkdir(parents=True)
    env = {k: os.environ[k] for k in ('PATH', 'SYSTEMROOT', 'PATHEXT') if k in os.environ}
    env.update(HOME=str(home), USERPROFILE=str(home), CODEX_HOME=str(codex), LANG='C.UTF-8')
    subprocess.run(['git', 'init', '-q'], cwd=repo, env=env, check=True)
    for role in server.roles.values():
        (defs / role['filename']).write_bytes(role['raw'])
    for name, data in server.skills.items():
        dest = repo / '.agents' / 'skills' / name
        dest.mkdir(parents=True)
        (dest / 'SKILL.md').write_bytes(data)
    (codex / 'config.toml').write_text(f"""
model_provider="localfixture"
model="fixture"
check_for_update_on_startup=false
[model_providers.localfixture]
name="Local deterministic test"
base_url="http://127.0.0.1:{server.server_port}/{server.key}"
wire_api="responses"
request_max_retries=0
stream_max_retries=0
[projects.{json.dumps(str(repo.resolve()))}]
trust_level="trusted"
[analytics]
enabled=false
[feedback]
enabled=false
""", encoding='utf-8')
    proc = subprocess.Popen(['codex', 'app-server', '--stdio'], env=env, cwd=repo,
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL, text=True, encoding='utf-8')
    events = queue.Queue()

    def reader():
        for line in proc.stdout:
            events.put(json.loads(line))
        events.put(None)

    threading.Thread(target=reader, daemon=True).start()
    rpc_ids = itertools.count(1)
    dispatched = {}
    finished = set()

    def wait():
        msg = events.get(timeout=15)
        if msg is None:
            raise RuntimeError('Codex exited unexpectedly')
        args = msg.get('params', {})
        item = args.get('item', {})
        if msg.get('method') == 'item/completed' and item.get('tool') == 'spawnAgent':
            name = server.children.get(item.get('prompt'))
            ids = item.get('receiverThreadIds', [])
            if name and item['status'] == 'completed' and len(ids) == 1:
                dispatched[ids[0]] = name
                server.results[name]['spawned'] = True
        if msg.get('method') == 'turn/completed':
            tid = args['threadId']
            if args['turn']['status'] == 'completed':
                if tid in dispatched:
                    ack = any(i.get('text') == 'fixture-ack'
                              for i in args['turn'].get('items', []))
                    server.results[dispatched[tid]]['completed'] = ack
                finished.add(tid)
        return msg

    def rpc(method, params, notify=False):
        req = dict(jsonrpc='2.0', method=method, params=params)
        if not notify:
            req['id'] = next(rpc_ids)
        proc.stdin.write(json.dumps(req)+'\n')
        proc.stdin.flush()
        while not notify:
            reply = wait()
            if reply.get('id') == req['id']:
                if 'error' in reply:
                    raise RuntimeError(reply['error'])
                return reply.get('result', {})

    try:
        init = rpc('initialize', {'clientInfo': {'name': 'offline_roles', 'title': 'Offline roles',
                                                   'version': '1.0.0'},
                                  'capabilities': {'experimentalApi': True}})
        rpc('initialized', {}, True)
        if server.skills:
            discovery = rpc('skills/list', {'cwds': [str(repo)], 'forceReload': True})
            for result in discovery['data']:
                if result.get('errors'):
                    raise RuntimeError(result['errors'])
                for skill in result['skills']:
                    if skill.get('scope') == 'repo' and skill.get('enabled'):
                        server.found.add(skill['name'])
        names = sorted(server.roles)
        for i in range(0, len(names), 3):
            batch = names[i:i+3]
            token = 'fixture-parent-' + secrets.token_hex(14)
            server.parents[token] = batch
            info = rpc('thread/start', {'cwd': str(repo), 'environments': [], 'ephemeral': True,
                                        'sandbox': 'read-only', 'modelProvider': 'localfixture'})
            if (info['modelProvider'] != 'localfixture' or info['thread']['environments'] != []
                    or info['sandbox']['type'] != 'readOnly' or info['sandbox'].get('networkAccess')):
                raise RuntimeError('Isolation not confirmed')
            tid = info['thread']['id']
            rpc('turn/start', {'threadId': tid, 'input': [{'type': 'text', 'text': token}]})
            deadline = time.monotonic() + 20
            while tid not in finished or any(k not in finished for k, v in dispatched.items() if v in batch):
                if time.monotonic() > deadline:
                    raise TimeoutError(f'Timeout testing {batch}')
                wait()
        return init.get('userAgent')
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=2)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Path to .codex/agents')
    parser.add_argument('--skills', type=Path, help='Also test .agents/skills via skills/list')
    args = parser.parse_args()
    entries = {}
    if args.skills:
        for path in sorted(args.skills.glob('*/SKILL.md')):
            if path.is_symlink() or path.parent.is_symlink():
                raise ValueError(f'Symlink: {path}')
            entries[path.parent.name] = path.read_bytes()
        if not entries:
            raise ValueError('No skill entry points')
    roles = load_roles(args.source)
    fields = ['listed', 'spawned', 'instructions', 'completed']
    with tempfile.TemporaryDirectory(prefix='offline-roles-') as work:
        with http.server.ThreadingHTTPServer(('127.0.0.1', 0), Fixture) as srv:
            srv.key = secrets.token_hex(24)
            srv.roles, srv.skills, srv.found = roles, entries, set()
            srv.results = {name: dict.fromkeys(fields, False) for name in sorted(roles)}
            srv.parents, srv.children, srv.sent = {}, {}, set()
            srv.counter = itertools.count(1)
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            try:
                cli = exercise(srv, Path(work).resolve())
            finally:
                srv.shutdown()
    totals = {field: sum(row[field] for row in srv.results.values()) for field in fields}
    passed = sum(all(row.values()) for row in srv.results.values())
    print(json.dumps(dict(mode='offline-native-spawn, simulated responses, no LLM or UE',
                          cli=cli, count=len(roles), totals=totals, passed=passed,
                          roles=srv.results, enabled_skills=sorted(srv.found),
                          missing_skills=sorted(set(entries)-srv.found)), indent=2))
    return int(passed != len(roles) or srv.found != set(entries))


if __name__ == '__main__':
    raise SystemExit(main())
