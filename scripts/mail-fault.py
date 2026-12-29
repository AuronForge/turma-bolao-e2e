#!/usr/bin/env python3
"""Control only Mailpit in this checkout's explicitly authorized disposable E2E stack."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit
from stack import local_engine

ROOT = Path(__file__).resolve().parents[1]


def validate(env, values, images):
    if env.get('TB_E2E_TARGET') != 'isolated' or env.get('TB_E2E_ALLOW_MAIL_FAULT') != 'true':
        raise ValueError('Mail fault requires isolated target and TB_E2E_ALLOW_MAIL_FAULT=true.')
    if values.get('APP_ENV') != 'local' or not re.fullmatch(r'turmabolao-local-e2e-[a-f0-9]{8}', values.get('COMPOSE_PROJECT_NAME', '')):
        raise ValueError('A disposable E2E project is required.')
    port = values.get('TB_HTTPS_PORT', '8443')
    if not port.isdigit() or not 1024 <= int(port) <= 65535:
        raise ValueError('Invalid local gateway port.')
    origin = env.get('BASE_URL', 'https://localhost:8443')
    u = urlsplit(origin)
    if u.scheme != 'https' or u.hostname not in {'localhost', '127.0.0.1', '::1'} or u.port != int(port) or u.username or u.password or u.path or u.query or u.fragment or origin != 'https://' + u.netloc:
        raise ValueError('Mail fault requires the current loopback gateway origin.')
    for name in ('backend', 'frontend'):
        image = images[name]
        if not re.fullmatch(r'ghcr.io/auronforge/turma-bolao-' + name + r'@sha256:[a-f0-9]{64}', image) or values.get('TB_' + name.upper() + '_IMAGE') != image:
            raise ValueError('Stack images differ from the declared combination.')


def synthetic_email(value):
    if not re.fullmatch(r'smtp-fault-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}@example\.test', value or ''):
        raise ValueError('Only the synthetic fault-test account is accepted.')
    return value


def check_labels(labels, project, service):
    if labels.get('com.docker.compose.project') != project or labels.get('com.docker.compose.service') != service:
        raise ValueError('Container does not belong to the current E2E project/service.')


def run(args, **kwargs):
    return subprocess.run(args, cwd=ROOT, check=True, capture_output=True, text=True, timeout=30, **kwargs).stdout.strip()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('action', choices=['stop', 'restore', 'snapshot'])
    p.add_argument('--email')
    args = p.parse_args()
    envfile = ROOT / '.local/infra/.env'
    values = dict(line.split('=', 1) for line in envfile.read_text().splitlines() if line.strip() and not line.lstrip().startswith('#'))
    validate(os.environ, values, json.loads((ROOT / '.ci/images.json').read_text()))
    email = synthetic_email(args.email) if args.action == 'snapshot' else None
    local_engine()
    infra = ROOT / '.local/infra'
    compose = ['docker', 'compose', '--project-directory', str(infra), '--env-file', str(envfile), '-f', str(infra / 'compose.yaml')]
    service = 'database' if args.action == 'snapshot' else 'mailpit'
    cid = run(compose + ['ps', '--all', '--quiet', service])
    if not re.fullmatch(r'[a-f0-9]{64}', cid):
        raise ValueError('Expected exactly one container for the selected service.')
    labels = json.loads(run(['docker', 'inspect', '--format', '{{json .Config.Labels}}', cid]))
    check_labels(labels, values['COMPOSE_PROJECT_NAME'], service)
    if args.action in {'stop', 'restore'}:
        run(['docker', 'stop' if args.action == 'stop' else 'start', cid])
        running = run(['docker', 'inspect', '--format', '{{.State.Running}}', cid])
        if running != ('false' if args.action == 'stop' else 'true'):
            raise ValueError('Mailpit did not reach the requested running state.')
        print(json.dumps({'mailpitRunning': running == 'true'}))
        return
    # SELECT only, synthetic email validated above. Never read password hashes, tokens or DB secrets.
    client = compose + ['exec', '-T', 'database', 'sh', '-c', 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb --user=root --batch --skip-column-names turmabolao_local']
    account = "SELECT JSON_OBJECT('id',id,'name',name,'status',status,'generation',activation_generation,'createdAt',DATE_FORMAT(created_at,'%Y-%m-%dT%H:%i:%s.%f')) FROM organizer_accounts WHERE email_normalized='" + email + "';"
    attempts = "SELECT JSON_OBJECT('generation',l.generation,'state',d.state) FROM email_delivery_attempts d JOIN account_action_links l ON l.id=d.action_link_id JOIN organizer_accounts a ON a.id=l.organizer_id WHERE a.email_normalized='" + email + "' AND l.purpose='ACTIVATION' ORDER BY l.generation;"
    accounts = [json.loads(line) for line in run(client, input=account).splitlines()]
    deliveries = [json.loads(line) for line in run(client, input=attempts).splitlines()]
    print(json.dumps({'accounts': accounts, 'deliveries': deliveries}))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError, subprocess.SubprocessError):
        print('Isolated mail-fault operation failed; verify the target and current stack locally.', file=sys.stderr)
        sys.exit(1)
