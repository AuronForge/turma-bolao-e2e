# Acesso e recuperação — TB-US-002

Três casos Chromium adicionais aos três casos de cadastro da TB-US-001:

1. Login pela interface em viewport móvel, cookie Secure/HttpOnly/SameSite, restauração sem atividade, validação CSRF, atividade sem renovar prazo absoluto e logout idempotente.
2. Recuperação pelo e-mail capturado, remoção do fragmento, redefinição explícita de uso único, revogação de duas sessões e entrada obrigatória com a nova senha.
3. Quinta falha de login inicia pausa e a interface respeita Retry-After.

A combinação de imagens está em .ci/images.json por digest. Executar conforme docs/registration.md; npm run test:smoke percorre os seis cenários. A stack real permanece descartável e os dados são sintéticos; sem publicação externa.

Expiração exata em 30/60 minutos, janela de tentativas, substituição/expiração de recuperação, falha SMTP, rollback do histórico e concorrência são complementados por integração real em MariaDB no backend. O smoke não substitui a matriz completa de homologação.
