#!/usr/bin/env python3
"""Run an isolated registration E2E stack from exact private image digests."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import uuid

ROOT=Path(__file__).resolve().parents[1]
LOCAL=ROOT/".local"


def run(args, **kwargs):
    return subprocess.run(args,check=True,cwd=ROOT,**kwargs)


def local_engine():
    import os
    endpoint=os.environ.get("DOCKER_HOST")
    if not endpoint:
        endpoint=run(["docker","context","inspect","--format","{{.Endpoints.docker.Host}}"],capture_output=True,text=True).stdout.strip()
    if not endpoint.startswith(("unix://","npipe://")):
        raise ValueError("E2E requires a local Docker engine.")


def extract(image, source, destination):
    name="tb-source-"+uuid.uuid4().hex
    run(["docker","pull",image])
    run(["docker","create","--name",name,image],stdout=subprocess.DEVNULL)
    try:
        run(["docker","cp",name+":"+source,str(destination)])
    finally:
        run(["docker","rm",name],stdout=subprocess.DEVNULL)


def up():
    refs=json.loads((ROOT/".ci/images.json").read_text())
    expected={"backend":"turma-bolao-backend","frontend":"turma-bolao-frontend","infra":"turma-bolao-infra-bundle"}
    for key,name in expected.items():
        if not re.fullmatch("ghcr.io/auronforge/"+name+r"@sha256:[a-f0-9]{64}",refs[key]):
            raise ValueError("Use the verified digest for "+key)
    if (LOCAL/"infra/.env").exists():
        raise ValueError("An E2E stack already exists. Run stack.py down before recreating it.")
    LOCAL.mkdir(exist_ok=True)
    (LOCAL/"backend").mkdir(exist_ok=True)
    extract(refs["infra"],"/infra",LOCAL/"infra")
    extract(refs["backend"],"/app/db",LOCAL/"backend/db")
    helper=LOCAL/"infra/scripts/local.py"
    run([sys.executable,str(helper),"init"])
    envfile=LOCAL/"infra/.env"
    data=envfile.read_text().replace("TB_BACKEND_PATH=../turma-bolao-backend","TB_BACKEND_PATH=../backend")
    data=data.replace("COMPOSE_PROJECT_NAME=turmabolao-local","COMPOSE_PROJECT_NAME=turmabolao-local-e2e-"+uuid.uuid4().hex[:8])
    data+="TB_BACKEND_IMAGE="+refs["backend"]+"\nTB_FRONTEND_IMAGE="+refs["frontend"]+"\n"
    envfile.write_text(data)
    run([sys.executable,str(helper),"up"])
    run([sys.executable,str(helper),"apps-up"])


def down():
    helper=LOCAL/"infra/scripts/local.py"
    if (LOCAL/"infra/.env").exists():
        run([sys.executable,str(helper),"reset","--confirm-local-reset"])
    for name in ("infra","backend"):
        path=LOCAL/name
        if path.exists():
            shutil.rmtree(path)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["up","down"])
    args=parser.parse_args()
    try:
        local_engine()
        up() if args.action=="up" else down()
    except (ValueError,OSError,subprocess.CalledProcessError) as exc:
        print(str(exc),file=sys.stderr)
        sys.exit(1)
