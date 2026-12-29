# Conteúdo do comprovante PNG — E2E-023 / TB-EN-005

Os seis casos existentes de participação (um/dez jogos em Mega-Sena, Lotofácil e Quina) agora releem o comprovante em uma consulta privada da API após o envio. Essa resposta deve ser idêntica ao recibo retornado no registro. O resumo final da interface é comparado com seus dados: identidade, modalidade/concurso, jogos, total, regra, Pix, favorecido, prazo e instruções.

O PNG baixado pela interface é processado pelo Tesseract local. Não são usados HTML, markup do renderer, metadados de texto embutidos ou serviço externo para inferir o conteúdo da imagem. A aplicação e as imagens de backend/frontend/infra não foram alteradas por este pacote.

## Dados comparados

São 17 grupos nos casos atuais: situação emitida pendente, identificador, emissão, fuso, apelido, modalidade/concurso, sorteio, identidade completa do participante, jogos, preço por jogo, total, regra de rateio, chave Pix, favorecido, prazo de pagamento, prazo de envio e instruções. Trata-se dos campos contratuais renderizados da jornada J05, não de todos os atributos internos do JSON. IDs de cada jogo e WhatsApp do organizador, por exemplo, não são impressos pelo renderer atual.

Jogos devem ter a mesma quantidade, ordem, posição e dezenas de dois dígitos. Valores em centavos usam BigInt. Datas são esperadas em pt-BR e America/Sao_Paulo, independentemente do fuso do runner. Um jogo usa rateio igual; dez jogos usam proporcional, em cada modalidade.

O e-mail sintético desses seis casos é curto e contém ponto e sufixo +. Isso evita que a quebra de uma identidade aleatória longa domine o reconhecimento. Outros cenários mantêm identidades aleatórias. O escopo não certifica toda combinação possível de Unicode, comprimento ou layout.

## Reconhecimento e comparação

O Tesseract usa eng e segmentação PSM 6. Há uma leitura geral e outra com alfabeto hexadecimal restrito para o UUID. Esta última evita a ambiguidade entre 0/O e 1/l. Deve haver exatamente um UUID reconhecido e ele deve ser igual ao identificador persistido; não há comparação aproximada entre valores hexadecimais válidos.

A comparação normaliza caixa, acentos e espaços. O separador visual entre modalidade e concurso aceita a leitura como ponto, hífen ou dois-pontos. Apenas o título fixo de instruções admite variação de reconhecimento; o conteúdo das instruções é comparado integralmente após normalização. Valores textuais são delimitados pelos campos vizinhos, evitando aceitar um valor errado que apenas contenha o esperado como prefixo. Isso não certifica fidelidade de cada acento, glifo ou caixa original.

Ausência de OCR, texto vazio, dado divergente, jogo ausente/duplicado/fora de ordem ou erro do processo reprova o teste. Não há fallback, limiar de similaridade nem alteração do PNG para fazê-lo coincidir. Um retry diagnóstico que passe continua bloqueando a qualificação como flaky, conforme a política vigente.

## Execução e evidências

Instalar Tesseract 5 e eng no PATH. Em Ubuntu, os pacotes são tesseract-ocr e tesseract-ocr-eng. O workflow instala esses pacotes somente nos jobs de participação. Depois de preparar a pilha isolada e o navegador conforme a qualificação, executar `npm run test:smoke` ou selecionar participation com scripts/run-suite.py. Homologação real continua exigindo seu destino e guardas próprios; instalar o leitor no runner não provisiona homologação.

Os testes Node de comparação usam um texto literal independente e recibos alterados para provar a rejeição de divergências, inclusive preço, total, UUID, datas, contato, instruções e valores maiores que contêm o esperado como prefixo. Eles são executados por `npm run test:policy` junto das políticas anteriores. Os testes Python de qualificação/guardas SMTP permanecem.

As contagens não mudam: 54 casos lógicos, 110 execuções em 18 pilhas no PR, full isolado 190 em 34 e homologação remota 187 coletados. No PR, são seis comparações de PNG em cada um dos cinco perfis, totalizando 30. Full/coleta não equivalem a execução integral.

Cada comparação anexa o texto OCR e uma prova com SHA-256 dos bytes baixados, identificador sintético, versão real do Tesseract, idioma, parâmetros, grupos conferidos e quantidade de jogos. Esses artefatos permanecem por 30 dias e contêm somente dados sintéticos. Trace continua desligado para não registrar credenciais dos recibos. O recibo da qualificação exige a mesma execução, commit e imagens para todos os jobs.

TEC-009 (OpenAPI integral) e TEC-010 (homologação real) continuam parciais. TB-EN-005 permanece em andamento. O destino mapeado de E2E-023 não é uma porcentagem de cobertura nem aprovação universal de legibilidade.
