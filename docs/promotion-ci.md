# CI dos commits integrados — TB-EN-004

O job obrigatório checks valida a origem dos PRs antes da qualificação. São aceitas features de história para develop, develop para release, releases versionadas para main e hotfixes de história para main/develop, com origem no mesmo repositório. As regras do GitHub continuam impondo PR, resolução de conversas, checks atualizados e merge commit. O verificador não infere o ponto original de criação de uma branch.

O workflow executa em PRs, pushes de develop/release/hotfix e acionamento manual nas branches previstas. O push confere checks ao commit efetivamente integrado, permitindo usá-lo como base elegível de uma release protegida. Plan, checks, suítes e qualification permanecem em runners hospedados; nenhum deploy ou Secret de produção é utilizado.

A qualificação continua exigindo todos os resultados da mesma combinação e recusando falhas, ausências, skipped ou flaky. Seus recibos declaram target=isolated e não certificam homologação/produção. O [gate operacional no infra](https://github.com/AuronForge/turma-bolao-infra/pull/5) exige separadamente evidência oficial de homologação real.

## Evidência de bloqueio por instabilidade

Na [execução 52963130981](https://github.com/AuronForge/turma-bolao-e2e/actions/runs/52963130981), a política de branches e os demais checks passaram. A suíte de participação Firefox teve uma falha de leitura do UUID no PNG de Lotofácil com um jogo. O teste passou na repetição diagnóstica, foi classificado como flaky e o job terminou reprovado. Qualification também reprovou.

O log confirma AssertionError: PNG identifier must be one exact UUID. É a classe de instabilidade histórica de OCR acompanhada no TB-EN-005, usando as imagens já fixadas em .ci/images.json; o pacote de política não alterou imagem, gerador de PNG, leitura OCR ou tolerâncias.

A execução falha permanece preservada e não é declarada aprovada pelo sucesso da repetição. A revisão exige nova qualificação limpa da mesma combinação antes de integrar o pacote. Um resultado limpo posterior não encerra a investigação de robustez do OCR no TB-EN-005 nem certifica ambiente remoto.
