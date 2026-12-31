# Conteúdo do comprovante PNG — E2E-023 / TB-EN-005

Os seis casos existentes de participação (um/dez jogos em Mega-Sena, Lotofácil e Quina) agora releem o comprovante em uma consulta privada da API após o envio. Essa resposta deve ser idêntica ao recibo retornado no registro. O resumo final da interface é comparado com seus dados: identidade, modalidade/concurso, jogos, total, regra, Pix, favorecido, prazo e instruções.

O PNG baixado pela interface é processado pelo Tesseract local. Não são usados HTML, markup do renderer, metadados de texto embutidos ou serviço externo para inferir o conteúdo da imagem. O renderer apresenta o mesmo UUID em maiúsculas, preservando o valor canônico em minúsculas no JSON e no banco. A API aceita seus parâmetros UUID em qualquer caixa. A consulta privada dos seis cenários usa caixa alta e deve retornar o recibo original. A combinação atual e a correção do logout estão no [pacote OpenAPI](openapi-conformance.md).

## Dados comparados

São 17 grupos nos casos atuais: situação emitida pendente, identificador, emissão, fuso, apelido, modalidade/concurso, sorteio, identidade completa do participante, jogos, preço por jogo, total, regra de rateio, chave Pix, favorecido, prazo de pagamento, prazo de envio e instruções. Trata-se dos campos contratuais renderizados da jornada J05, não de todos os atributos internos do JSON. IDs de cada jogo e WhatsApp do organizador, por exemplo, não são impressos pelo renderer atual.

Jogos devem ter a mesma quantidade, ordem, posição e dezenas de dois dígitos. Valores em centavos usam BigInt. Datas são esperadas em pt-BR e America/Sao_Paulo, independentemente do fuso do runner. Um jogo usa rateio igual; dez jogos usam proporcional, em cada modalidade.

O e-mail sintético desses seis casos é curto e contém ponto e sufixo +. Isso evita que a quebra de uma identidade aleatória longa domine o reconhecimento. Outros cenários mantêm identidades aleatórias. O escopo não certifica toda combinação possível de Unicode, comprimento ou layout.

## Reconhecimento e comparação

O texto geral usa Tesseract eng/PSM 6. Para o UUID, o TSV encontra um único rótulo Identificador e delimita a região rasterizada à direita. O leitor segmenta componentes de tinta com vizinhança de oito pixels e limiar 128, recorta seus pixels nativos e grava uma página TIFF por componente, com borda branca de 10 px. Componentes podem conter letras que se tocam. O reconhecimento usa PSM 10 por página, evitando que o modelo de linha elimine zeros visíveis. Dois alfabetos fixos (hexadecimal com ambas as caixas e somente caixa alta) são sempre executados, com dicionários desligados, para suportar também PNGs históricos em minúsculas. Cada leitura deve ter todas as páginas, sem caracteres desconhecidos, e formar um UUID completo. As leituras válidas devem concordar após normalização de caixa; divergência ou ausência de UUID válido reprova a leitura. A função recebe somente o caminho da imagem: nunca usa o UUID persistido para escolher texto, reparar caracteres ou completar zeros. O UUID reconhecido continua comparado integralmente com o recibo privado.

A comparação normaliza caixa, acentos e espaços. O separador visual entre modalidade e concurso aceita a leitura como ponto, hífen ou dois-pontos. Apenas o título fixo de instruções admite variação de reconhecimento; o conteúdo das instruções é comparado integralmente após normalização. Valores textuais são delimitados pelos campos vizinhos, evitando aceitar um valor errado que apenas contenha o esperado como prefixo. Isso não certifica fidelidade de cada acento, glifo ou caixa original.

Ausência de OCR, texto vazio, dado divergente, jogo ausente/duplicado/fora de ordem ou erro do processo reprova o teste. Não há fallback para metadados, limiar de similaridade nem mudança dos valores esperados. O PNG baixado é preservado; o recorte é apenas uma entrada derivada de leitura, com parâmetros fixos e independente do valor esperado. Um retry diagnóstico que passe continua bloqueando a qualificação como flaky, conforme a política vigente.

## Execução e evidências

Instalar Tesseract 5, eng e ImageMagick com convert no PATH. Em Ubuntu, os pacotes são tesseract-ocr, tesseract-ocr-eng e imagemagick. O workflow instala esses pacotes nos jobs de participação e no job checks, que executa a regressão local de OCR. Depois de preparar a pilha isolada e o navegador conforme a qualificação, executar `npm run test:smoke` ou selecionar participation com scripts/run-suite.py. Homologação real continua exigindo seu destino e guardas próprios; instalar o leitor no runner não provisiona homologação.

Os testes Node de comparação usam um texto literal independente e recibos alterados para provar a rejeição de divergências, inclusive preço, total, UUID, datas, contato, instruções e valores maiores que contêm o esperado como prefixo. Eles são executados por `npm run test:policy` junto das políticas anteriores. `npm run test:ocr` lê 16 PNGs sintéticos congelados, com hashes e UUIDs esperados independentes do leitor: seis casos anteriores de modalidades/quantidades e três que reproduziam ambiguidades de reconhecimento e três exemplos da apresentação em maiúsculas e dois casos de omissão de zeros, incluindo o PNG que falhou no CI 52635150431 (artefato 18245756359). Dois casos adicionais preservam os PNGs originais das falhas 52963130981 (Firefox, zero após E) e 52964380243 (WebKit móvel, zero inicial), com hashes e identificadores registrados nos snapshots do Playwright. As regressões usam os executáveis reais, sem serviço externo. Os testes Python de qualificação/guardas SMTP permanecem.

As contagens não mudam: 54 casos lógicos, 110 execuções em 18 pilhas no PR, full isolado 190 em 34 e homologação remota 187 coletados. No PR, são seis comparações de PNG em cada um dos cinco perfis, totalizando 30. Full/coleta não equivalem a execução integral.

Cada comparação anexa o texto OCR e uma prova com SHA-256 dos bytes baixados, identificador sintético, versão real do Tesseract, idioma, parâmetros, retângulo de leitura, hash do PNG derivado e do TIFF efetivamente reconhecido, componentes, alfabetos fixos e política de concordância, grupos conferidos e quantidade de jogos. Esses artefatos permanecem por 30 dias e contêm somente dados sintéticos. Trace continua desligado para não registrar credenciais dos recibos. O recibo da qualificação exige a mesma execução, commit e imagens para todos os jobs.

TEC-009 passa a ter destino no gate OpenAPI. TEC-010 (homologação real) continua parcial. TB-EN-005 permanece em andamento. O destino mapeado de E2E-023 não é uma porcentagem de cobertura nem aprovação universal de legibilidade.

## Correção da omissão de zeros — PR #15

As falhas foram reproduzidas a partir dos artefatos oficiais. Os zeros estavam presentes no PNG e no recorte anterior; o modelo de linha os omitia. O novo processamento altera somente o leitor de teste, preservando os PNGs originais, as imagens das aplicações e as comparações exatas dos 17 grupos. Os testes incluem rejeição de páginas ausentes/duplicadas, caracteres desconhecidos, UUIDs conflitantes e omissão de zeros. O gate continua reprovando qualquer caso flaky.

Referência: [segmentação e alfabetos do Tesseract](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html#page-segmentation-method).
