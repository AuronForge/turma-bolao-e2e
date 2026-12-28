# TB-US-005 — Participação e PNG

Dez novos casos em `tests/participation.spec.ts`, somados aos 13 anteriores:

- Um e dez jogos nas três modalidades: seleção/revisão no celular, POST real, resumo imutável, download PNG com largura de 1080 px, artefatos de imagem e encaminhamento manual ao WhatsApp.
- Resposta de registro perdida depois do 201 real: a aba preserva chave/segredo/corpo, recarrega sem enviar automaticamente e recupera o mesmo recibo com 200; outra aba sem os dados não consulta histórico de participantes.
- Resposta do PNG indisponível após renderização real: ID/resumo permanecem, nova tentativa chama somente imagem, contato público atualizado é usado e snapshot anterior permanece original.
- Novo envio para o mesmo e-mail recusa combinação ativa repetida; correção explícita permite registrar combinação diferente.
- Formulário já revisado antes do encerramento não grava novo envio depois de CLOSED.

A regressão executa core (nove), public (quatro) e participation (dez) em stacks próprias. Limites de IP da aplicação são mantidos. Sem serviços de pagamento reais; dados sintéticos e e-mail Mailpit. Falhas de resposta são controladas no navegador, após operações reais de backend, sem endpoint de preparação/falha na aplicação.

`mvp-evidence-participation` conserva relatório, capturas e seis PNGs de um/dez jogos por 30 dias; os outros relatórios permanecem. Trace de rede é desativado no spec de participação para não persistir os segredos de recibo sintéticos; capturas e relatório de asserções continuam disponíveis. A stack de cada job é removida integralmente ao final.

Os detalhes transacionais (falha de escrita, concorrência, divergência, normalização e reserva de confirmados/cancelados) também são verificados em MariaDB no backend. A matriz completa do discovery e a operação de produção continuam pendentes. Não se declara que os 68 cenários candidatos foram executados integralmente.
