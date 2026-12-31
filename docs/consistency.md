# Consistência transacional — TB-EN-001

Esta combinação usa a imagem verificada pelo [backend #14](https://github.com/AuronForge/turma-bolao-backend/pull/14), mantendo os digests de frontend e infraestrutura já integrados. O backend passa a usar READ COMMITTED por transação, preservando o protocolo de locks, e revalida o relógio após bloquear os recursos de autorização. O [protocolo completo](https://github.com/AuronForge/turma-bolao-backend/blob/aea0e040e58b7c951fa34dbf2209055c27993f20/docs/consistency.md) registra as responsabilidades e os limites.

As sete regressões executadas no backend usam banco MariaDB real e HTTP com conformidade OpenAPI. Demonstram visibilidade de lista/histórico após envio concorrente, recusa de finalização com pendente e expiração de sessão/links durante agendamento de locks. Foram acrescentadas à rastreabilidade de E2E-002/004/005 e TEC-004/008 com commit e blob congelados; o CI deste repositório não tenta reproduzir a corrida de banco por sleeps no navegador.

O [CI API 52634555480](https://github.com/AuronForge/turma-bolao-backend/actions/runs/52634555480) aprovou 344 testes, 2.130 trocas HTTP conformes, 31 operações com sucesso/erro e 47 schemas. A combinação sintética ce1274cdfb7dade5508a5fbc2f3f859867129ecf tem pais develop d51e915148100c9e4b45efa38a49d370d9969045 e head aea0e040e58b7c951fa34dbf2209055c27993f20. A imagem publicada é ghcr.io/auronforge/turma-bolao-backend@sha256:2924d0917f9872c6d5373e264692c9b0bce66f2c02ca8d5745625f6956f7f0d1.

Os perfis e casos permanecem os mesmos: 54 cenários lógicos, 110 execuções de PR em 18 pilhas e 30 comparações PNG. O resultado de navegador pertence ao recibo da execução desta combinação, não ao mapeamento. O workflow exige todos os resultados limpos e da mesma combinação.

TEC-010 continua parcial até validar captura e controle de acesso na homologação real. Este pacote não certifica ambientes remotos ou produção, não configura SMTP real ou promoção e não fecha TB-EN-005 por consequência do fechamento proposto do TB-EN-001.

A qualificação identificou omissão de zeros pelo modelo de linha do OCR. As regressões preservam os PNGs originais; a leitura atual usa componentes de tinta e páginas individuais, com dois alfabetos fixos e concordância entre UUIDs válidos, sem receber o valor persistido. O [protocolo de OCR](receipt-ocr.md) documenta o procedimento e seus testes. O PNG original permanece intacto e qualquer resultado flaky continua reprovando a qualificação. As etapas de dependências mantêm seus timeouts.
