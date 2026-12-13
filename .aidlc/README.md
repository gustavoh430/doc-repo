# AI-DLC · estrutura do repositório

Gerenciada pela extensão AI-DLC Workbench. Cada alteração vira um commit.

- `squad.json`: squad, papéis e membros
- `catalog.json`: agentes e skills
- `workflows/<chave>/v<N>.json`: versões publicadas (imutáveis)
- `demands/<ID>/demand.json`: demanda e versão de workflow fixada
- `demands/<ID>/phases/<fase>.json`: estado de cada fase, histórico de artefatos e decisões
- `demands/<ID>/artefatos/*.md`: última versão de cada artefato (edite com trava pela extensão ou pelo chat @aidlc)
- `demands/<ID>/conversas/<fase>.md`: conversa de discovery com o PO
- `locks/<ID>/<fase>.json`: travas de edição (expiram em 2 h)
