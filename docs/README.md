# Documentação do Turma Bolão

Solução iniciada do zero, com repositórios separados de backend, frontend, infraestrutura e E2E. O [discovery](https://github.com/AuronForge/turma-bolao-discovery) concentra as decisões e o backlog. O fluxo de implementação usa `feature/* → develop → release/* → main`, com merge commit.

- [Cadastro/ativação — smoke integrado](registration.md): combinação por digest, preparação, três cenários Chromium e evidências.

Os cenários implementados cobrem parte da matriz candidata do discovery. As demais histórias e a regressão completa nos três navegadores continuam no backlog.

- [Configuração dos bolões — TB-US-003](pools.md): três casos adicionais, totalizando nove cenários integrados.

- [Apuração e rateio — TB-US-009](apportionments.md): dez jornadas adicionais e histórico de cálculos.
