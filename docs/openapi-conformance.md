# Conformidade OpenAPI — TEC-009

O [backend #13](https://github.com/AuronForge/turma-bolao-backend/pull/13) acrescenta validação das trocas HTTP contra os dois contratos OpenAPI 3.1.2 congelados. Os destinos de TEC-009 apontam para seus testes, wrapper e agregador no commit `e61ec37e53c31583102d1181899d91007599842d`, com blobs registrados no índice de fontes.

O [CI API 52588439403](https://github.com/AuronForge/turma-bolao-backend/actions/runs/52588439403) aprovou 336 testes e 2.108 trocas conformes, com sucesso e erro em cada uma das 31 operações. Compilou os 47 schemas e passou o gate de cobertura de 85% nas quatro métricas. O artefato `backend-coverage`, ID `18172988887`, contém `openapi.json`, contagens por operação/status, commit testado e hashes dos contratos.

Os testes validam schemas aninhados, parâmetros, cabeçalhos, tipos, formatos, propriedades extras, erros, correlação e assinatura PNG. Os controles negativos demonstram recusa de divergências. A execução inicial encontrou ausência de CSRF no logout de sessão inativa. A correção preserva o contrato: cabeçalho não vazio obrigatório e 204 idempotente com ele; sessão ativa continua exigindo correspondência. GET e DELETE da sessão passam a declarar o 429 já implementado.

## Combinação de navegador

`.ci/images.json` usa a imagem de backend publicada pelo CI acima, digest `sha256:7bd4833a2d9f502ff33cc3a40f75b585076c91cf4220c2184db24073278aba38`. Frontend e infraestrutura conservam os digests anteriores. A matriz do PR precisa qualificar essa nova combinação em 110 execuções isoladas, incluindo 30 comparações de PNG. Contagens lógicas e perfis não mudam.

O relatório do backend é independente do recibo da qualificação E2E. A qualificação não reexecuta os testes externos usando o token do E2E; valida os destinos congelados e executa suas próprias jornadas com a imagem indicada. Conferir ambas as evidências, sem confundir seus commits.

A jornada de acesso exige 403 ao repetir logout sem CSRF e 204 ao repetir com o token obtido anteriormente, depois da sessão encerrada. A saída pela interface permanece coberta na mesma jornada. São novas asserções no cenário existente, sem aumento da contagem de casos.

## Limites

`mapped` identifica um destino executável para TEC-009. Não certifica todas as entradas, combinações, status não exercitados ou semântica do modelo. A revisão cruzada de modelo/transações continua no TB-EN-001. TEC-010 permanece parcial até captura e controle de acesso na homologação real, dependentes do TB-EN-006. TB-EN-005 continua em andamento, sem crédito parcial de pontos, e a entrega não implanta ambientes.

A qualificação encontrou instabilidade da leitura do UUID no OCR anterior. O mesmo PR acrescenta o recorte rasterizado independente do valor esperado e oito PNGs de regressão, conforme [OCR](receipt-ocr.md). A comparação permanece exata e falhas/instabilidade continuam bloqueando o gate.
