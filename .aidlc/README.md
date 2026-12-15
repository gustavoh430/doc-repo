# AI-DLC · estrutura do repositório

Gerenciada pela extensão AI-DLC Workbench. Cada alteração vira um commit.

- `squad.json`: squad, papéis e membros
- `catalog.json`: metadados dos agentes e skills (nome, resumo, versão, tags) e os tipos de artefato
- `agentes/<chave>.md` e `skills/<chave>.md`: a definição de cada agente e skill (cabeçalho, instruções e layout do artefato). É daqui que a extensão lê o que cada item faz: edite, faça commit e push. Um arquivo novo aqui vira um item do catálogo
- `workflows/<chave>/v<N>.json`: versões publicadas (imutáveis)
- `demands/<ID>/demand.json`: demanda e versão de workflow fixada
- `demands/<ID>/phases/<fase>.json`: estado de cada fase, histórico de artefatos e decisões
- `demands/<ID>/artefatos/*.md`: última versão de cada artefato (edite com trava pela extensão ou pelo chat @aidlc)
- `demands/<ID>/conversas/<fase>.md`: conversa de discovery com o PO
- `locks/<ID>/<fase>.json`: travas de edição (expiram em 2 h)
