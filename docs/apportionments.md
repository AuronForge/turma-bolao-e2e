# Apuração e rateio — TB-US-009

Dez casos adicionais com gateway, frontend, backend, MariaDB e Mailpit reais. A matriz divide as novas jornadas em payout (4), results (3) e payout-history (3), com uma pilha isolada por grupo. A regressão total passa a 52 casos, dez grupos e nove arquivos de specs. Os grupos anteriores mantêm seus 42 casos.

| Grupo | Cobertura |
| --- | --- |
| payout | Revisão/declaracão antes da gravação, igual por e-mail, não premiado elegível, exclusão de cancelados, resíduo conciliado, proporção por jogos de vários comprovantes, organizador participante uma vez, Sem premiação e bloqueios/valores inválidos |
| results | Cada faixa aprovada das três modalidades, jogo abaixo da faixa sem prêmio, teto de 18 dígitos sem perda de precisão e resíduo zero |
| payout-history | Correção preserva inputs/outputs, reabertura invalida a vigente, nova composição/apuração, conflito entre revisão e POST, perda de resposta após gravação real sem repetição |

As verificações de cálculo inspecionam as respostas reais do servidor. Casos da API completam validações de quantidade/faixa/unicidade, paginação, isolamento/sessão e rollback em cada etapa. Nenhum cenário candidato é declarado executado apenas por constar nesta relação.

O fluxo de revisão e o demonstrativo histórico/vigente têm capturas a 390 px e verificação de ausência de rolagem horizontal. O teste não consulta resultados reais, envia mensagem ou executa pagamento. Usa somente dados sintéticos. Trace de rede é desativado para proteger as credenciais sintéticas dos recibos; relatório e capturas são retidos por 30 dias.

O arquivo .ci/images.json fixa os digests publicados pelos checks correspondentes aos heads revisados. Cada job remove sua pilha no bloco always. Evidências, hashes e execuções estão no registro TB-US-009 do discovery.

Rastreabilidade: E2E-030, 036–043, 054–057, além das verificações técnicas de regressão. A distribuição de cenários entre MariaDB, testes de interface e navegador está explicitada no discovery; esta entrega não encerra automaticamente habilitadores ou implantação.

TB-EN-005 acrescenta o caso de comunicação/pagamento manual descrito em [activation-recovery.md](activation-recovery.md). O grupo payout passa a cinco casos e a regressão isolada atual contém 54. As contagens acima descrevem a entrega original da TB-US-009.
