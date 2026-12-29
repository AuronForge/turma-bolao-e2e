#!/usr/bin/env python3
"""Require a complete clean run of the exact matrix/commit/image combination."""
import argparse,hashlib,json,os,sys
from pathlib import Path
from matrix import matrix
ROOT=Path(__file__).resolve().parents[1]
def qualify(directory,scope,sha,run_id):
    expected={(x['project'],x['suite']) for x in matrix(scope)};declared=json.loads((ROOT/'.ci/suites.json').read_text());contexts={};images=json.loads((ROOT/'.ci/images.json').read_text());digest=hashlib.sha256(json.dumps(images,sort_keys=True,separators=(',',':')).encode()).hexdigest();total=0
    for path in directory.rglob('qualification-context.json'):
        c=json.loads(path.read_text());key=(c['project'],c['suite'])
        if key not in expected or key in contexts:raise ValueError('Unexpected or duplicate suite context.')
        if c['expectedCases']!=declared[c['suite']]['cases']:raise ValueError('Unexpected case count in context.')
        if c['testCommit']!=sha or c['runId']!=run_id or c['images']!=images or c['combinationSha256']!=digest or c['target']!='isolated' or c['exitCode']!=0:raise ValueError('Mismatched or unsuccessful suite context.')
        report=json.loads((path.parent/'results.json').read_text());s=report['stats']
        if any(s.get(k)!=0 for k in ['unexpected','flaky','skipped']) or s.get('expected')!=c['expectedCases'] or report.get('errors'):raise ValueError('Incomplete, failed, skipped or unstable tests block qualification.')
        def tests(suites):
            for suite in suites:
                for spec in suite.get('specs',[]):yield from spec.get('tests',[])
                yield from tests(suite.get('suites',[]))
        details=list(tests(report.get('suites',[])))
        if len(details)!=c['expectedCases'] or any(t.get('projectName')!=c['project'] or t.get('expectedStatus')!='passed' or t.get('status')!='expected' or len(t.get('results',[]))!=1 or t['results'][0].get('status')!='passed' for t in details):raise ValueError('Test details do not prove a clean run of the selected project.')
        contexts[key]=c;total+=s['expected']
    if set(contexts)!=expected:raise ValueError('Missing suite results; qualification is blocked.')
    return {'status':'passed','scope':scope,'target':'isolated','testCommit':sha,'runId':run_id,'images':images,'combinationSha256':digest,'suites':len(expected),'passedCases':total,'flaky':0,'skipped':0,'productionOrHomologationCertified':False}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('scope',choices=['pr','full']);p.add_argument('directory',type=Path);args=p.parse_args()
    try:
        if os.environ.get('SUITES_RESULT')!='success':raise ValueError('The suite matrix did not succeed.')
        result=qualify(args.directory,args.scope,os.environ['GITHUB_SHA'],os.environ['GITHUB_RUN_ID']);Path('qualification.json').write_text(json.dumps(result,indent=2)+'\n');print('Clean isolated qualification: '+str(result['passedCases'])+' cases in '+str(result['suites'])+' suites.')
    except (ValueError,KeyError,FileNotFoundError,json.JSONDecodeError) as e:print(str(e),file=sys.stderr);sys.exit(1)
