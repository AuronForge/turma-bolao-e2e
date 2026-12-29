# TB-US-008 — Conferência e versões integradas

Sete casos reais no spec conference.spec.ts complementam os 35 anteriores. O workflow separa @conference (quatro) e @versions (três) em duas stacks próprias, mantendo os limites reais de sessão/rotas. O total é 42 casos, oito specs e sete stacks.

- Bloqueio com envios abertos e comprovantes pendentes. O organizador resolve pela tela de pagamento, revisa/finaliza no celular e consulta o histórico; nenhum snapshot antes da confirmação explícita.
- Confirmados agrupados por e-mail, cancelados preservados como exclusão, resumo original intacto e base elegível congelada.
- Composição sem elegíveis permitida, com aviso de bloqueio do cálculo financeiro posterior.
- Outro organizador não lê versões nem finaliza/reabre o bolão.
- Reabertura real, cancelamento após correção, finalização versão dois e preservação integral da versão um, marcada como histórica.
- Cancelamento por outra sessão após revisar a finalização torna o POST antigo inválido, exigindo recarga, nova declaração e revisão.
- Perda da resposta depois da finalização real exige recarga e não duplica a versão.

As capturas finalizacao-mobile.png e composicao-historica-mobile.png usam 390 px. Trace de rede fica desativado para não persistir credenciais sintéticas. Relatórios e capturas são retidos por 30 dias, e cada stack é removida mesmo em falha. Os testes usam aplicações reais, gateway, MariaDB e Mailpit, sem endpoints de preparação nem pagamento/mensagem reais.

Invalidação de apuração vigente, rollback e disputa simultânea são também verificados no MariaDB da API; a apuração usada nessa invalidação é fixture, porque criar/classificar/calcular a apuração pertence à TB-US-009. O smoke desta história não declara cálculo financeiro executado.
