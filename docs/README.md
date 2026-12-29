# Documentação do Turma Bolão

Solução iniciada do zero, com repositórios separados de backend, frontend, infraestrutura e E2E. O [discovery](https://github.com/AuronForge/turma-bolao-discovery) concentra as decisões e o backlog. O fluxo de implementação usa `feature/* → develop → release/* → main`, com merge commit.

- [Cadastro/ativação — smoke integrado](registration.md): combinação por digest, preparação, três cenários Chromium e evidências.

Os cenários implementados cobrem parte da matriz candidata do discovery. As nove histórias estão integradas. A matriz de perfis e os controles estão na qualificação; homologação real e coberturas parciais continuam pendentes.

- [Configuração dos bolões — TB-US-003](pools.md): três casos adicionais, totalizando nove cenários integrados.

- [Apuração e rateio — TB-US-009](apportionments.md): dez jornadas adicionais e histórico de cálculos.

- [Perfis e qualificação — TB-EN-005](qualification.md): destinos, comandos, gates e evidências.
- [Rastreabilidade dos 78 itens](rastreabilidade.md): destinos por camada e coberturas parciais.

- [Recuperação SMTP e comunicação manual](activation-recovery.md): falha real na pilha descartável, reenvio pela tela e orientação na apuração.

- [OCR do comprovante](receipt-ocr.md): comparação dos seis PNGs por perfil com o recibo persistido e limites de reconhecimento.

- [Conformidade OpenAPI](openapi-conformance.md): gate do backend, destinos de TEC-009 e combinação com a imagem verificada.
