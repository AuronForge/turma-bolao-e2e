#!/usr/bin/env python3
"""Validate destinations, pinned external source indexes and current test anchors."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
data=json.loads((ROOT/'.ci/traceability.json').read_text());sources=json.loads((ROOT/'.ci/evidence-sources.json').read_text());items=data['items'];expected={f'E2E-{n:03}' for n in range(1,69)}|{f'TEC-{n:03}' for n in range(1,11)}
if len(items)!=78 or {x['id'] for x in items}!=expected:raise ValueError('The 68 scenarios and ten technical checks must each occur once.')
for item in items:
    if item['coverage'] not in {'mapped','partial'} or not item['destinations'] or not item['requirement'] or not item['remaining']:raise ValueError('Incomplete traceability entry.')
    for dest in item['destinations']:
        s=sources[dest['source']];path=Path(s['path'])
        if path.is_absolute() or '..' in path.parts or dest['anchor'] not in s['anchors']:raise ValueError('Invalid source anchor.')
        if s['ref']=='self':
            if s['repository']!='AuronForge/turma-bolao-e2e' or dest['anchor'] not in (ROOT/path).read_text():raise ValueError('A current test destination was removed or renamed.')
        elif not re.fullmatch(r'[a-f0-9]{40}',s['ref']) or not re.fullmatch(r'[a-f0-9]{40}',s['blobSha']):raise ValueError('External evidence must be pinned to commit and blob.')
print('78 mapped destinations checked; '+str(sum(x['coverage']=='partial' for x in items))+' explicitly partial. Mapping is not a pass result.')
