# Changelog

## Não lançado

### Adicionado

- TB-US-003: configuração móvel, concorrência entre abas e isolamento por organizador na stack real.

- TB-US-001: Smoke Playwright/Chromium de cadastro/ativação com stack real, combinação por digest e evidências por 30 dias.

- Inicialização do repositório Turma Bolão do zero.
- README com responsabilidades e referências aos quatro projetos.
- Configurações básicas de Git e editor.
- Orientações de contribuição e modelo de pull request.
- Branches `main` e `develop`.

## TB-US-009 — Apuração e rateio

- Dez cenários adicionais sobre aplicações reais, separados em três grupos.
- Revisão e demonstrativo no celular, correções históricas, conflito e perda de resposta.
- Digests exatos de backend/frontend verificados pelo CI.

## TB-EN-005 — Perfis e qualificação

- Cinco projetos de navegador/emulação; matrizes de PR e regressão completa isolada.
- Controles de destino, Access/marcador de homologação e smoke separado de produção apenas com GETs.
- Rastreabilidade de 78 itens com cinco coberturas parciais explícitas.
- Reprovação de instabilidade e recibo que exige execução completa da mesma combinação.

## TB-EN-005 — Recuperação SMTP e comunicação manual

- Falha real de SMTP, conta preservada e reenvio/ativação/login pelas telas com o intervalo real.
- Helper restrito à pilha descartável e sete testes de guardas.
- Comunicação e pagamento manuais na apuração, contato validado sem envio real.
- 54 casos isolados, seleção PR de 110 e full de 190. Homologação remota coleta 187 e exclui a falha. Três coberturas parciais continuam abertas.
