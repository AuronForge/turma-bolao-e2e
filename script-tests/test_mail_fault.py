import importlib.util
from pathlib import Path
import sys
import unittest

SCRIPTS=Path(__file__).resolve().parents[1]/'scripts';sys.path.insert(0,str(SCRIPTS))
spec=importlib.util.spec_from_file_location('mail_fault',SCRIPTS/'mail-fault.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)


class MailFaultGuards(unittest.TestCase):
    def setUp(self):
        self.env={'TB_E2E_TARGET':'isolated','TB_E2E_ALLOW_MAIL_FAULT':'true'}
        self.images={n:'ghcr.io/auronforge/turma-bolao-'+n+'@sha256:'+'a'*64 for n in ('backend','frontend')}
        self.values={'APP_ENV':'local','COMPOSE_PROJECT_NAME':'turmabolao-local-e2e-12abcdef',**{'TB_'+n.upper()+'_IMAGE':v for n,v in self.images.items()}}

    def test_accepts_only_current_disposable_combination(self):
        m.validate(self.env,self.values,self.images)

    def test_requires_both_explicit_flags(self):
        for key in self.env:
            with self.subTest(key=key),self.assertRaises(ValueError):m.validate({k:v for k,v in self.env.items() if k!=key},self.values,self.images)
        with self.assertRaises(ValueError):m.validate({**self.env,'TB_E2E_TARGET':'homologation'},self.values,self.images)

    def test_rejects_remote_ambiguous_or_wrong_port_origin(self):
        for origin in ['https://homolog.example.test','http://localhost:8443','https://localhost:8443/','https://localhost:9443','https://user@localhost:8443','https://localhost:8443?x=1','https://localhost:8443#x']:
            with self.subTest(origin=origin),self.assertRaises(ValueError):m.validate({**self.env,'BASE_URL':origin},self.values,self.images)

    def test_rejects_application_environment_or_shared_local_project(self):
        for change in [{'APP_ENV':'production'},{'COMPOSE_PROJECT_NAME':'turmabolao-local'},{'COMPOSE_PROJECT_NAME':'turmabolao-local-e2e-other'},{'TB_HTTPS_PORT':'443'}]:
            with self.subTest(change=change),self.assertRaises(ValueError):m.validate(self.env,{**self.values,**change},self.images)

    def test_rejects_different_image_combination(self):
        with self.assertRaises(ValueError):m.validate(self.env,{**self.values,'TB_BACKEND_IMAGE':'other'},self.images)

    def test_synthetic_email_cannot_inject_queries(self):
        for email in [None,'person@example.com',"smtp-fault-x@example.test';DELETE FROM organizer_accounts;--"]:
            with self.assertRaises(ValueError):m.synthetic_email(email)
        self.assertEqual(m.synthetic_email('smtp-fault-12345678-1234-1234-1234-123456789abc@example.test'),'smtp-fault-12345678-1234-1234-1234-123456789abc@example.test')

    def test_container_labels_must_match_project_and_service(self):
        labels={'com.docker.compose.project':self.values['COMPOSE_PROJECT_NAME'],'com.docker.compose.service':'mailpit'}
        m.check_labels(labels,self.values['COMPOSE_PROJECT_NAME'],'mailpit')
        for project,service in [('other','mailpit'),(self.values['COMPOSE_PROJECT_NAME'],'database')]:
            with self.assertRaises(ValueError):m.check_labels(labels,project,service)


if __name__=='__main__':unittest.main()
