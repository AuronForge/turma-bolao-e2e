# Configuração de bolões — TB-US-003

Três novos cenários Chromium, totalizando nove com cadastro/acesso:

- Configuração completa no celular, preço em centavos exatos, persistência, edição e histórico privado.
- Duas abas com a mesma revisão: recusa do segundo salvamento, preservação dos campos locais, recarregamento dos demais valores e nova confirmação explícita.
- Dois organizadores isolados: leitura, escrita e histórico alheios usam o mesmo 404 do inexistente; listagem própria e recusa de proprietário/estado/valores inválidos enviados pelo cliente.

A combinação real está em .ci/images.json, por digest de imagens privadas verificadas. Comandos e cleanup em docs/registration.md. Evidências detalhadas são retidas por 30 dias; uma repetição é diagnóstica.

O backend complementa o smoke com testes MariaDB de paginação, limites, prazos e restrições após abertura, rollback de histórico/avisos e concorrência com redefinição de senha. Estados OPEN/CLOSED são fixtures desses testes; abertura/página pública e materialização do encerramento automático são TB-US-004. Não há endpoint de preparação de dados de teste na aplicação.
