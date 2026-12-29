#!/usr/bin/env python3
"""Run one declared suite in the local temporary stack and write its context."""
import argparse,hashlib,json,os,subprocess,sys
from datetime import datetime,timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PROJECTS={'chromium','firefox','webkit','mobile-chromium','mobile-webkit'}
def main():
    p=argparse.ArgumentParser();p.add_argument('project',choices=sorted(PROJECTS));p.add_argument('suite');args=p.parse_args()
    suites=json.loads((ROOT/'.ci/suites.json').read_text())
    if args.suite not in suites or args.project.startswith('mobile-') and args.suite not in {'public','participation'}:raise ValueError('Unknown suite/project combination.')
    if os.environ.get('TB_E2E_TARGET')!='isolated':raise ValueError('This CI runner operates only on its isolated loopback stack.')
    images=json.loads((ROOT/'.ci/images.json').read_text());digest=hashlib.sha256(json.dumps(images,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    context={'project':args.project,'suite':args.suite,'expectedCases':suites[args.suite]['cases'],'images':images,'combinationSha256':digest,'testCommit':os.environ.get('GITHUB_SHA','local'),'runId':os.environ.get('GITHUB_RUN_ID','local'),'target':'isolated','startedAt':datetime.now(timezone.utc).isoformat()}
    result=subprocess.run(['npx','playwright','test','--config=playwright.homologation.config.ts','--project='+args.project,*suites[args.suite]['args']],cwd=ROOT,check=False)
    context['exitCode']=result.returncode;context['finishedAt']=datetime.now(timezone.utc).isoformat();out=ROOT/'test-results';out.mkdir(exist_ok=True);(out/'qualification-context.json').write_text(json.dumps(context,indent=2)+'\n');return result.returncode
if __name__=='__main__':sys.exit(main())
