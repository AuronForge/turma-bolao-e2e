#!/usr/bin/env python3
"""List only reviewed suite/project combinations; no arbitrary commands or remote origins."""
import argparse
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BROWSERS={'chromium':'chromium','firefox':'firefox','webkit':'webkit','mobile-chromium':'chromium','mobile-webkit':'webkit'}
def matrix(scope):
    suites=json.loads((ROOT/'.ci/suites.json').read_text())
    projects=['chromium','firefox','webkit','mobile-chromium','mobile-webkit']
    result=[]
    for project in projects:
        selected=list(suites) if scope=='full' and not project.startswith('mobile-') or project=='chromium' else ['public','participation']
        for suite in selected:result.append({'project':project,'browser':BROWSERS[project],'suite':suite})
    return result
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('scope',choices=['pr','full']);args=p.parse_args();print(json.dumps({'include':matrix(args.scope)}))
