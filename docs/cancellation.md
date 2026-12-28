# TB-US-007 — Cancelamento geral integrado

O spec cancellation.spec.ts usa a aplicação real, gateway, MariaDB e Mailpit com dados sintéticos. Cinco casos complementam os 30 existentes:

1. Pendente no celular: motivo/declaração, revisão sem escrita, volta à revisão, cancelamento, histórico e novo envio. Resumo/PNG original preservado e apenas as reservas canceladas liberadas.
2. Confirmado após fechamento: cancelamento funciona, outro confirmado da pessoa permanece e os envios continuam encerrados.
3. Confirmação por outra sessão durante a revisão: cancelamento desatualizado é recusado, exige recarga, nova declaração e nova revisão antes de cancelar o confirmado.
4. Resposta perdida após o POST real: a interface bloqueia outra escrita, recarrega CANCELLED e não duplica ação/histórico. A falha é simulada no navegador depois da resposta real do servidor.
5. Motivo ausente/branco/excedente é rejeitado; outro organizador não cancela o comprovante.

O workflow usa uma quinta stack independente para estes casos, com os limites reais da aplicação. Trace de rede fica desativado neste spec para não persistir as credenciais sintéticas de recuperação. Relatórios e captura cancelamento-mobile.png são retidos por 30 dias; a stack é removida mesmo em falha. Não há pagamento, devolução ou mensagem reais.

Finalização de conferência ainda é fixture dos testes MariaDB/estado da interface aprovados na TB-US-006. A implementação de composição/rateio continua nas TB-US-008 e TB-US-009. Preservar outro confirmado prepara a regra de elegibilidade; não representa cálculo financeiro já executado.
