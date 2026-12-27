# Cadastro/ativação — smoke integrado

TB-US-001: três cenários Chromium pelo gateway HTTPS, com backend real, MariaDB e Mailpit. A combinação é fixada em .ci/images.json por digest das imagens privadas aprovadas no CI dos PRs de backend, frontend e infra.

O pacote do infra contém a configuração exata; as migrações são extraídas da mesma imagem do backend testado. Não há cópia de fonte de aplicação nem serviços simulados neste teste.

## Executar

Node 24, Python 3, Docker/Compose e OpenSSL. Depois de autenticar o Docker para ler os três pacotes privados:

- npm ci
- npx playwright install --with-deps chromium
- python scripts/stack.py up
- npm run test:smoke
- python scripts/stack.py down

O projeto de teste recebe prefixo turmabolao-local-e2e com sufixo aleatório. down remove somente volumes/arquivos desse stack descartável. Não usar dados reais.

Os consumidores de GHCR precisam de leitura dos pacotes; o workflow usa GITHUB_TOKEN com packages:read e acesso concedido ao repositório E2E. A evidência (relatório, screenshots e traces de falha/repetição) é retida por 30 dias. Uma repetição serve a diagnóstico, conforme a política do discovery.

Casos: cadastro e link de uso único (E2E-001/E2E-002), erro de senha (E2E-001), reenvio genérico e intervalo (E2E-059/E2E-061). Expiração exata, substituição, concorrência e falhas transacionais são complementadas pelos testes SQL/HTTP do backend. Os demais cenários da matriz permanecem nas histórias correspondentes.
