# TB-US-006 — Conferência privada de pagamentos

Sete novos casos em `tests/payments.spec.ts`, além dos 23 anteriores:

1. Painel/detalhe no celular, declaração manual integral, revisão antes de confirmar, situação privada CONFIRMED, recibo público original ainda PENDING e histórico com total/decisão.
2. Divergência bloqueia confirmação até observação/conferência; essa revisão preserva originais e não confirma pagamento automaticamente.
3. Data informada posterior ao prazo exige aceitação explícita, com registro da decisão e prazos preservados.
4. Recusa de atraso exige motivo/declaração/confirmação de cancelamento, libera somente suas reservas e mantém outro comprovante pendente.
5. Cancelamento concorrente vence a revisão antiga de confirmação; recarga mostra CANCELLED sem sobrescrever a primeira ação.
6. Outro organizador não lista/lê/confirma recursos alheios; corpo com fullAmountReceived=false é recusado sem alterar o pagamento.
7. Paginação privada por revisão e IDs distintos; busca abre o identificador digitado.

O grupo payments usa stack própria e dados sintéticos, mantendo os limites de IP da aplicação. Registra datas e decisões de pagamento fictícias, sem consulta/transferência bancária real nem envio de mensagem. Trace de rede é desativado para não persistir credenciais sintéticas; relatório e captura de revisão móvel ficam em mvp-evidence-payments por 30 dias.

As quatro stacks (core/public/participation/payments) usam os mesmos digests de .ci/images.json e são removidas integralmente. MariaDB no backend cobre adicionalmente horário exato, sessão/CSRF, conferência finalizada por fixture, rollback e concorrência. A interface geral de cancelamento é TB-US-007; sua API é antecipada na TB-US-006 para recusa de atraso e concorrência real.

A regressão de 30 casos contribui para a matriz de referência de 68 cenários candidatos, sem declarar homologação de todo o MVP. Não há endpoint de preparação de dados na aplicação nem redução dos limites de segurança.
