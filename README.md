# Turma Bolão — E2E

Testes ponta a ponta da solução integrada. Produto da AuronForge para gestão de bolões.

## Estado atual

Smoke Playwright/TypeScript para TB-US-001: cadastro com e-mail capturado, ativação explícita de uso único, validação de senha e limites de reenvio. A execução Chromium usa a aplicação real e versões imutáveis de backend, frontend e infraestrutura. Veja [Cadastro/ativação](docs/registration.md) e [Acesso/recuperação](docs/access.md). A TB-US-003 acrescenta [configuração, concorrência e isolamento](docs/pools.md), totalizando nove cenários integrados. A TB-US-004 adiciona [abertura e página pública](docs/public-pools.md), chegando a 13 cenários. A TB-US-005 acrescenta [participação e PNG](docs/participation.md), totalizando 23 casos. A TB-US-006 acrescenta [conferência privada de pagamentos](docs/payments.md), chegando a 30. A TB-US-007 acrescenta [cancelamento geral](docs/cancellation.md), totalizando 35. A TB-US-008 acrescenta [conferência e versões](docs/conference.md), chegando a 42.

## Responsabilidades previstas

- Validar as jornadas críticas entre frontend e backend.
- Manter cenários de smoke e regressão ponta a ponta.
- Usar dados sintéticos e ambientes isolados.
- Gerar evidências das execuções e documentar os pré-requisitos.

As responsabilidades orientam o escopo do repositório. A regressão atual cobre cadastro/ativação, acesso/recuperação, configuração e publicação de bolões. Participação/PNG fazem parte da regressão atual; a conferência é validada na TB-US-006; cancelamento geral é validado na TB-US-007; composição é validada na TB-US-008; apuração/rateio seguem no backlog.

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

[Dez jornadas adicionais](docs/apportionments.md) cobrem as três modalidades, divisão igual/proporcional, resíduo, Sem premiação, histórico, reabertura e recuperação após falha de resposta. A regressão completa contém 52 casos em dez grupos isolados.
