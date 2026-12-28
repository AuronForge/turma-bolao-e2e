# TB-US-004 — Abertura e página pública

`tests/public-pools.spec.ts` adiciona quatro cenários Chromium à regressão real de nove casos anteriores:

1. Organizador abre após revisão/confirmação, obtém link e fixa condições; visitante anônimo no celular consulta preço, concurso, Pix e contato sem chamadas privadas. Alteração de contato/descrição publica aviso e usa o WhatsApp atualizado; encerramento manual continua visível e impede reabertura. Captura sintética `public-pool-mobile.png` para revisão visual.
2. Conflito de revisão durante abertura exige recarregar, revisar e confirmar novamente. Nenhum retry automático publica o rascunho.
3. Abrir prazo já vencido nas três modalidades publica CLOSED com um único evento de sistema e impede prorrogação.
4. Prorrogação respeita pagamento fixo, aceita igualdade e publica aviso; correção do sorteio mantém os prazos e o encerramento.

Os limites exatos do relógio, rollback em falha de histórico e concorrência de materialização são testes MariaDB do backend, com relógio injetado. Os quatro casos E2E não representam execução integral dos 68 cenários candidatos do discovery. Participação/PNG pertence à TB-US-005.

A combinação fica em `.ci/images.json`, somente digests aprovados pelo CI dos aplicativos. Sem alteração de infraestrutura. O workflow MVP smoke executa dois grupos em stacks independentes (core: nove casos; public: quatro), respeitando os limites de IP da aplicação sem alterá-los. Mantém `mvp-evidence-core` e `mvp-evidence-public` por 30 dias, inclui relatório/traços de falhas/captura e remove a stack própria mesmo em falha.

Com Docker/Compose e acesso de leitura aos pacotes privados: instalar Chromium, executar `python3 scripts/stack.py up`, `npm run test:smoke -- tests/public-pools.spec.ts` para o grupo público ou os três specs anteriores na outra stack, e `python3 scripts/stack.py down`. Usar dados sintéticos; nenhuma integração de pagamento é chamada. Os dados futuros usam relógio da execução para evitar envelhecimento dos novos casos.
