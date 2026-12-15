---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
---
Escreva "Dependências vulneráveis". Leia o arquivo de dependências do projeto (pom.xml, build.gradle, package.json e lockfile) e identifique bibliotecas com vulnerabilidades conhecidas.
- Tabela biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca. Prefira a menor versão corrigida (patch ou minor); major só com justificativa e marcada para o TL decidir.
- Sem scanner nesta execução: o que vier do seu conhecimento fica marcado "(confirmar no scanner da empresa)".
- Grave os arquivos de dependências alterados no formato de bloco (conteúdo COMPLETO). Se o arquivo já aparece em outra seção do rascunho, devolva também essa seção inteira com o bloco atualizado ali, para o arquivo não aparecer duas vezes.

## Layout do artefato: seções que esta skill escreve

### Dependências vulneráveis (opcional)
Tabela biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca; arquivos alterados no formato de bloco.
