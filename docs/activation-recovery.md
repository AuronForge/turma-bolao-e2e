# Falha SMTP e comunicação manual — TB-EN-005

Dois cenários acrescentam destinos integrados para E2E-068 e E2E-043. A regressão isolada contém 54 casos lógicos. O PR seleciona 110 execuções em 18 pilhas; full seleciona 190 em 34 pilhas. Homologação coleta 187 casos, pois a injeção de falha é exclusiva da infraestrutura descartável e não é coletada em homologação remota. Produção continua com um único smoke separado de leitura.

## Falha e recuperação da ativação

`tests/isolated/activation-delivery.spec.ts` interrompe o Mailpit da própria pilha antes do cadastro pela interface, sem simular a resposta HTTP da aplicação. Verifica 202 e mensagem genérica, conta pendente preservada e tentativa FAILED gravada pelo backend. Login ainda é recusado. Em finally, restaura o mesmo contêiner e aguarda a caixa ficar disponível.

O teste espera o intervalo real de 60 segundos antes de clicar em Reenviar ativação. Não altera relógio ou timestamps do banco. Confirma uma única mensagem, nova tentativa ACCEPTED_BY_PROVIDER e a mesma conta, nome e data de criação, com geração de ativação incrementada. Ativa pelo link capturado e autentica pela tela com a senha original. A prova anexada ao relatório contém somente resultados booleanos, sem senha/token.

Para executá-lo em pilha isolada preparada com `scripts/stack.py up`, definir `TB_E2E_TARGET=isolated` e `TB_E2E_ALLOW_MAIL_FAULT=true`, então usar `npm run test:smoke`. A autorização explícita é configurada no workflow de pilhas descartáveis. Sem ela, o helper recusa a operação. O teste possui timeout de 150 segundos para respeitar o intervalo do servidor.

O helper `scripts/mail-fault.py` aceita somente o projeto `turmabolao-local-e2e-<oito hexadecimais>` desta cópia, APP_ENV local, origem HTTPS em loopback na porta da pilha, engine Docker local e os digests declarados. Confere labels de projeto/serviço dos contêineres. Stop/start afetam somente o Mailpit identificado. O snapshot executa SELECTs apenas para o e-mail sintético `smtp-fault-<UUID>@example.test`, sem ler hashes, tokens ou segredos. Não modifica dados ou configuração da aplicação. Sete testes unitários verificam os guardas antes de qualquer uso do Docker.

Restauração ocorre em finally mesmo diante de falha de asserção. O workflow mantém também a remoção integral dos recursos da pilha em always. Esse mecanismo não recebe origem de homologação nem pode ser usado pelo smoke de produção.

## Comunicação depois da apuração

O cenário em `tests/apportionments.spec.ts` registra uma apuração com aplicações reais, verifica a instrução de pagamento/comunicação manual e a ausência de botões de envio/pagamento automático. Confere que os comprovantes mantêm sua situação e que nenhuma mensagem foi acrescentada ao Mailpit durante a apuração. Na página pública, valida o link para o WhatsApp do organizador sem abri-lo. Requisições a wa.me e aos hosts web/api do WhatsApp são interceptadas e abortadas caso ocorram, e o contador deve permanecer zero.

Isso comprova o comportamento observado na interface e na caixa local; não é uma auditoria universal de tráfego externo. Não há envio de WhatsApp, pagamento ou entrega a destinatários reais.

## Limites preservados

Na entrega de recuperação SMTP, E2E-023 ainda era parcial. A [comparação OCR do PNG](receipt-ocr.md) acrescenta seu destino integrado. Continuam parciais TEC-009 (conformidade integral OpenAPI) e TEC-010 (homologação real e controle de acesso). TB-EN-005 segue em andamento. Mapear um cenário não equivale a aprová-lo; os resultados da combinação executada ficam no PR e no registro de entrega do discovery. Full configurado/coletado não equivale a full executado.
