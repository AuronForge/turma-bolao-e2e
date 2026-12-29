# Turma Bolão — E2E

Testes ponta a ponta da solução integrada. Produto da AuronForge para gestão de bolões.

## Estado atual

Playwright/TypeScript cobre as nove histórias com 54 casos lógicos. A [qualificação](docs/qualification.md) acrescenta Chromium/Firefox/WebKit e dois perfis móveis, controles de destino e recibo da combinação. PRs para develop executam 110 casos; a matriz completa para release/acionamento manual possui 190. Integração usa aplicações reais e digests imutáveis em pilhas isoladas.

O [inventário dos 68 cenários e dez verificações](docs/rastreabilidade.md) mantém duas coberturas parciais explícitas. Homologação real e smoke de produção exigem configuração própria e não são certificados pelo CI isolado.

## Responsabilidades previstas

- Validar as jornadas críticas entre frontend e backend.
- Manter cenários de smoke e regressão ponta a ponta.
- Usar dados sintéticos e ambientes isolados.
- Gerar evidências das execuções e documentar os pré-requisitos.

As responsabilidades orientam o escopo do repositório. A regressão atual cobre cadastro/ativação, acesso/recuperação, configuração e publicação de bolões. Participação/PNG fazem parte da regressão atual; a conferência é validada na TB-US-006; cancelamento geral é validado na TB-US-007; composição é validada na TB-US-008; apuração/rateio estão integrados na TB-US-009.

## Repositórios da solução

| Repositório | Responsabilidade |
| --- | --- |
| [turma-bolao-backend](https://github.com/AuronForge/turma-bolao-backend) | API e regras de negócio da plataforma. |
| [turma-bolao-frontend](https://github.com/AuronForge/turma-bolao-frontend) | Interface web para participantes e organizadores. |
| [turma-bolao-infra](https://github.com/AuronForge/turma-bolao-infra) | Configuração de ambientes e operação da solução. |
| [turma-bolao-e2e](https://github.com/AuronForge/turma-bolao-e2e) | Testes ponta a ponta da solução integrada. |

## Desenvolvimento

```bash
git clone https://github.com/AuronForge/turma-bolao-e2e.git
cd turma-bolao-e2e
git switch develop
```

Execute `npm ci`, `npm run lint` e `npm run typecheck`. Com Docker/Compose e leitura dos pacotes privados, prepare o navegador e a stack conforme [docs/registration.md](docs/registration.md), execute `npm run test:smoke` e finalize a stack descartável. O workflow preserva evidências por 30 dias.

## Branches

- `main`: referência estável; branch padrão do repositório.
- `develop`: integração do desenvolvimento.
- `feature/<id-da-historia>-<descricao>`: trabalho associado a uma história, criado a partir de `develop`.
- `release/<versao>`: preparação de uma entrega, quando necessária.
- `hotfix/<id>-<descricao>`: correções urgentes, quando necessárias.

O fluxo usa merge commit em todos os PRs; trabalho novo parte de `develop` e atualiza o PR aberto da mesma história. Consulte [CONTRIBUTING.md](CONTRIBUTING.md) e [docs/README.md](docs/README.md).

## Apuração e rateio (TB-US-009)

[Dez jornadas adicionais](docs/apportionments.md) cobrem as três modalidades, divisão igual/proporcional, resíduo, Sem premiação, histórico, reabertura e recuperação após falha de resposta. A regressão completa contém 54 casos em dez grupos isolados.

[Recuperação após falha SMTP e comunicação manual](docs/activation-recovery.md) acrescenta dois cenários. O teste de falha é exclusivo da pilha descartável e exige TB_E2E_ALLOW_MAIL_FAULT=true. Homologação remota coleta 187 casos e não coleta a injeção de falha.

[OCR dos comprovantes](docs/receipt-ocr.md) amplia os seis casos de participação por perfil, mantendo as contagens da matriz. Tesseract 5 e o idioma eng precisam estar disponíveis no PATH. O workflow instala essas dependências somente nos jobs de participação.
