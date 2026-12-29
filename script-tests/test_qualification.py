import importlib.util,json,sys,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'scripts'))
spec=importlib.util.spec_from_file_location('qualification',ROOT/'scripts/qualification.py');q=importlib.util.module_from_spec(spec);spec.loader.exec_module(q)
class GateTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name);self.suites=json.loads((ROOT/'.ci/suites.json').read_text());self.images=json.loads((ROOT/'.ci/images.json').read_text());self.digest=q.hashlib.sha256(json.dumps(self.images,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    def tearDown(self):self.temp.cleanup()
    def prepare(self,scope='pr'):
        for x in q.matrix(scope):
            p=self.root/(x['project']+'-'+x['suite']);p.mkdir();count=self.suites[x['suite']]['cases'];c={'project':x['project'],'suite':x['suite'],'expectedCases':count,'testCommit':'commit','runId':'123','images':self.images,'combinationSha256':self.digest,'target':'isolated','exitCode':0};(p/'qualification-context.json').write_text(json.dumps(c));(p/'results.json').write_text(json.dumps({'stats':{'expected':count,'unexpected':0,'flaky':0,'skipped':0},'errors':[],'suites':[{'specs':[{'tests':[{'projectName':x['project'],'expectedStatus':'passed','status':'expected','results':[{'status':'passed'}]} for _ in range(count)]}]}]}))
        return next(self.root.rglob('qualification-context.json'))
    def test_clean_pr(self):
        self.prepare();r=q.qualify(self.root,'pr','commit','123');self.assertEqual((r['passedCases'],r['suites']),(108,18));self.assertFalse(r['productionOrHomologationCertified'])
    def test_clean_full(self):
        self.prepare('full');r=q.qualify(self.root,'full','commit','123');self.assertEqual((r['passedCases'],r['suites']),(184,34))
    def test_missing_context(self):
        p=self.prepare();p.unlink()
        with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
    def test_duplicate_context(self):
        p=self.prepare();dest=self.root/'duplicate';dest.mkdir();(dest/p.name).write_bytes(p.read_bytes());(dest/'results.json').write_bytes((p.parent/'results.json').read_bytes())
        with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
    def test_changed_commit_run_images_target_or_failure(self):
        for field,value in [('testCommit','other'),('runId','456'),('images',{}),('combinationSha256','wrong'),('target','production'),('exitCode',1)]:
            with self.subTest(field=field):
                d=self.root/field;d.mkdir();old=self.root;self.root=d;p=self.prepare();c=json.loads(p.read_text());c[field]=value;p.write_text(json.dumps(c))
                with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
                self.root=old
    def test_flaky_skipped_failed_or_wrong_count(self):
        for field,value in [('flaky',1),('skipped',1),('unexpected',1),('expected',999)]:
            with self.subTest(field=field):
                d=self.root/field;d.mkdir();old=self.root;self.root=d;p=self.prepare().parent/'results.json';r=json.loads(p.read_text());r['stats'][field]=value;p.write_text(json.dumps(r))
                with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
                self.root=old
    def test_global_report_error(self):
        p=self.prepare().parent/'results.json';r=json.loads(p.read_text());r['errors']=[{'message':'synthetic setup failure'}];p.write_text(json.dumps(r))
        with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
    def test_wrong_project_or_retry_in_details(self):
        for field in ['project','retry']:
            with self.subTest(field=field):
                d=self.root/field;d.mkdir();old=self.root;self.root=d;p=self.prepare().parent/'results.json';r=json.loads(p.read_text());t=r['suites'][0]['specs'][0]['tests'][0]
                if field=='project':t['projectName']='other'
                else:t['results'].insert(0,{'status':'failed'})
                p.write_text(json.dumps(r))
                with self.assertRaises(ValueError):q.qualify(self.root,'pr','commit','123')
                self.root=old
if __name__=='__main__':unittest.main()
