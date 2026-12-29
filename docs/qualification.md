# Perfis e qualificação — TB-EN-005

O repertório contém 54 casos lógicos para as nove histórias. O CI dos PRs para develop seleciona 110 execuções em 18 pilhas: 54 em Chromium e 14 jornadas de participantes em cada perfil adicional. PRs para main ou acionamento manual full selecionam 190 execuções em 34 pilhas: três desktops completos e dois perfis móveis de participantes.

## Comandos

| Uso | Comando | Configuração de ambiente |
| --- | --- | --- |
| Smoke Chromium isolado | npm run test:smoke | TB_E2E_TARGET=isolated, TB_E2E_ALLOW_MAIL_FAULT=true; BASE_URL HTTPS em loopback, padrão https://localhost:8443 |
| Cinco perfis em pilha isolada | npm run test:homologation | TB_E2E_TARGET=isolated, TB_E2E_ALLOW_MAIL_FAULT=true |
| Homologação autorizada | npm run test:homologation | TB_E2E_TARGET=homologation, HOMOLOGATION_ORIGIN, CF_ACCESS_CLIENT_ID e CF_ACCESS_CLIENT_SECRET |
| Smoke não destrutivo de produção | npm run test:production | PRODUCTION_ORIGIN e CONFIRM_PRODUCTION_SMOKE=true |
| Verificar políticas locais | npm run test:policy | Não requer navegador instalado nem servidor |
| Validar recibo/matriz | python3 -m unittest discover -s script-tests -v | Dados sintéticos em diretório temporário |
| Conferir destinos | python3 scripts/check-traceability.py | [Índice de 78 itens](rastreabilidade.md) |

Defina as variáveis no processo ou no mecanismo de segredos do CI; o Playwright não carrega automaticamente o .env do Compose. Homologação exige HTTPS com TLS válido, origem explícita diferente de produção e Access. Antes de escrever, o global setup exige GET /healthz com status 200 e X-TurmaBolao-Environment: homologation, sem seguir redirecionamento. Esse marcador e o ambiente serão provisionados no TB-EN-006.

Produção usa diretório e configuração separados. O único teste executa GET /api/v1/health e GET do HTML estático do frontend. Leituras de bolões públicos podem materializar encerramento e ficam excluídas. As suítes de cadastro/participação/pagamentos/cancelamento não são coletadas nessa configuração. O smoke não foi executado em um servidor de produção por esta entrega.

## Projetos

- chromium: Desktop Chrome.
- firefox: Desktop Firefox.
- webkit: Desktop Safari.
- mobile-chromium: Pixel 7, somente página pública/participação.
- mobile-webkit: iPhone 13, somente página pública/participação.

Locale pt-BR e fuso America/Sao_Paulo. Emulação não comprova execução em aparelho físico. Há até uma repetição diagnóstica, mas failOnFlakyTests reprova uma execução instável. O teste controlado de política executa o runner para verificar esse comportamento.

## Gates e evidências

MVP qualification planeja a matriz, valida código/políticas/índice, chama o workflow reutilizável por projeto/suíte e qualifica os resultados. Cada pilha usa os digests de .ci/images.json, dados próprios e limpeza no bloco always. Não há deploy nem escolha de origem remota no CI isolado.

qualification.json exige sucesso da matriz e todos os resultados esperados, mesma execução/commit/combinação, sem falhas, skipped, flaky, duplicatas ou arquivos ausentes. Os detalhes comprovam projeto correto e primeira tentativa aprovada. Relatórios e recibo são retidos por 30 dias. O recibo declara target=isolated e productionOrHomologationCertified=false: não autoriza promoção de ambientes.

A matriz completa pode ser acionada manualmente quando o workflow estiver disponível na branch padrão. Um resultado de PR não substitui homologação real. Uma repetição diagnóstica não aprova promoção; investigue e execute novamente a combinação completa.

O [mapeamento](rastreabilidade.md) identifica uma cobertura parcial (homologação real). Os estados mapped/partial não são resultados de teste nem porcentagem de cobertura. Revisão e evidências consolidadas ficam no [discovery #23](https://github.com/AuronForge/turma-bolao-discovery/pull/23).

## Cenários de falha e comunicação

[Recuperação SMTP e comunicação manual](activation-recovery.md) acrescenta dois casos. A falha exige autorização explícita e opera somente sobre o Mailpit do projeto descartável. Homologação remota exclui tests/isolated e coleta 187 casos, sem skipped artificiais. Produção continua coletando apenas seu smoke separado.

## Conteúdo do PNG

A suíte de participação requer Tesseract 5 com eng e ImageMagick/convert no PATH para [comparar os seis PNGs por perfil](receipt-ocr.md). O CI instala os leitores nesses cinco jobs e em checks, que também executa oito PNGs de regressão. A matriz PR permanece com 110 execuções, incluindo 30 comparações de imagem. A contagem full e a coleta de homologação não aumentam. Falta de OCR ou divergência reprova o teste, sem fallback para comparação de metadados.
