# AI-DLC Workbench v2 — Planejamento do workflow configurável

Versão do documento: 3.14 (3.13 + **compilar e corrigir na 0.14.4**: a skill que grava código pode declarar `compilar:`; depois de gravar, a pipeline compila e, se falhar, manda o log ao modelo, grava a correção e compila de novo, até 3 vezes; sem JDK/Maven/rede, falha como ambiente — ver RN-136) | 3.13: (3.12 + **corrigir sem voltar fases na 0.14.3**: a fase que falhou pode ser executada de novo também pelo chat; dá para **retomar do passo que falhou** (os anteriores ficam como estavam), executar do início ou mandar uma **orientação sem limite de tamanho** que vai inteira para o modelo; a tela mostra exatamente o agente ou a skill que falhou, e o **log completo** da falha abre no editor — ver RN-135 e os fluxos 7.11 e 7.14; telas M5b–M5d no plugin do Figma e slide novo na apresentação) | 3.12: (3.11 + **conferência do código mais tolerante na 0.14.2**: arquivo repetido no rascunho vale o último bloco, e criar/alterar são decididos pelo repositório; só remover um arquivo inexistente trava a fase — ver RN-106) | 3.11: (3.10 + **correções do tour na 0.14.1**: o passo "Faixas de aviso" destaca todas as faixas juntas; na outra tela fica só um aviso com **Mostrar o painel**, sem repetir os botões do balão; e o balão não cobre mais o que a pessoa vai preencher quando a tela cresce — ver RN-134 e o fluxo 7.13; a apresentação ganhou o slide dos tours) | 3.10: (3.9 + **tours de configuração**: seis tours no painel, no modo demo, respondem como criar um workflow, criar um agente ou uma skill, pôr a skill no agente e o agente no workflow, configurar o comportamento, decidir o que cada um consome e produz, e manter a squad — ver RN-133 e D-33) | 3.9: (3.8 + **tours por funcionalidade e Ajuda**: o tour único virou três tours por objetivo (cadastrar a squad, conhecer a tela inicial e uma demanda do início ao fim em 9 capítulos); o do cadastro roda nas telas reais enquanto a squad está pendente; os outros usam o modo demo com cenários prontos e "Faça por mim"; o painel ganhou a Ajuda, de onde cada tour ou capítulo abre sozinho — ver RN-129 a RN-132, D-32 e o fluxo 7.13) | 3.8: (3.7 + **tour guiado com modo demo**: na primeira abertura a sidebar oferece um tour de uns 3 minutos; quem aceita percorre uma demanda fictícia em memória, com balões sobre os elementos reais, sem gravar nada no repositório da squad — ver RN-125 a RN-128, D-31 e o fluxo 7.12) | 3.7: (3.6 + **falha e atenção na pipe**: a execução que não dá certo deixa a fase "Falhou" e não libera o próximo estágio, salvo se o workflow permitir seguir; cada agente e skill diz quando é falha ou atenção e para qual fase a demanda volta, levando o log — ver RN-122 a RN-124, D-30 e o fluxo 7.11) | 3.6: (3.5 + **aviso pessoal no Teams a cada movimentação do card**: quem passa a ser responsável recebe "PIX-201 está com você" — ver RN-121 e D-29; fluxos 7.8 a 7.10 e telas M1–M4 para o Figma) | 3.5: (3.4 + **definições dos agentes e skills no repositório da squad**, `.aidlc/agentes|skills/<chave>.md`, sem texto da extensão em tempo de execução — ver RN-120 e D-28) | 3.4: (3.3 + **módulos da pipe padrão do MVP 1** e o workflow **AI-DLC MVP 1** que os usa (o AI-DLC Padrão não muda), **cancelar demanda** e **carregamento nos botões** — ver RN-118, RN-119 e D-25) | 3.3: (3.2 + **várias aplicações na mesma demanda**, sem cadastro: o Solution Design lista os repositórios, a fase marcada com `por-aplicacao` clona e trabalha em cada um em paralelo e abre um PR por repositório — ver RN-117 e D-24) | 3.2: (3.1 + **pipeline modular**: o que a fase faz vem da definição do agente e das skills — consome, produz, ferramentas, comandos, ações ao concluir, PR e layout do artefato; a Implementação aplica o código no repositório da máquina primeiro — ver RN-112..116 e D-23) | 3.1: (3.0 + **execução no chat do Copilot** e proteção contra duas janelas no mesmo clone — RN-110 e RN-111) | 3.0: (2.9 + **pipeline até o pull request**: agentes que leem o código da aplicação, fase de Implementação que entrega a mudança de código e abre o PR quando o TL aprova, e o AI-DLC Padrão v3 com agentes e skills encadeados por IDs — ver RN-105..109 e D-21) | 2.9: (2.8 + **tipos de artefato**: a saída da fase vira um contrato de seções; as skills escrevem só as próprias seções; as obrigatórias são validadas no fim — ver RN-100..104 e D-20) | 2.8: (2.7 + **agentes e skills reais e pipeline real**: instruções sem o limite de 300 caracteres e execução da fase no modelo do Copilot da máquina, agente e depois cada skill — ver RN-06, RN-42, RN-56, RN-57, RN-96..99 e D-19) | 2.7: (2.6 + **clone gerenciado**: o vínculo com o repositório da squad basta, e a pasta aberta no VS Code fica livre para o repositório do código — ver seções 2, 5.7, 7.6, 8.3, 10, 11 e 12) | 2.6: permissão por papel da fase e interface fiel ao Figma na PoC 0.4.0 (seções 5.8, 6, 7.7, 8) | 2.5 (repositório obrigatório para toda ação compartilhada, remoto divergente, aviso de "sem repositório" e telas/fluxos da v0.3) | Escopo: PoC local em VS Code | Interface: pt-BR
Base: `PLANEJAMENTO_EXTENSAO_VSCODE_AI_DLC.md` v1.0. Este documento substitui a v1 como plano de referência; restrições da v1 continuam valendo, salvo quando explicitamente alteradas aqui.

> Status: **refinamento em andamento, com duas PoCs experimentais** para validar as ideias antes da versão final:
> - `aidlc-workbench/` (v0.3.1): interface com as cores do tema do VS Code (`--vscode-*`). Congelada como referência.
> - `aidlc-workbench-figma/` (v0.14.4; a 0.14.4 compila depois de gravar o código e corrige com o log (`compilar:`); a 0.14.3 permite corrigir a fase que falhou sem voltar fases: retomar do passo que falhou, orientação para o agente e o log completo; a 0.14.2 deixa a conferência dos blocos de código mais tolerante (arquivo repetido e criar/alterar trocados não travam mais a fase); a 0.14.1 corrige o destaque das faixas, o balão repetido na outra tela e o balão que cobria a linha nova ao adicionar membro; a 0.14.0 traz os tours de configuração, planejamento 3.10; a 0.13.0 traz os tours por funcionalidade e a Ajuda, planejamento 3.9; a 0.12.0 traz o tour guiado com modo demo, planejamento 3.8; a 0.11.0 traz a falha e a atenção na pipe, planejamento 3.7; a 0.10.0 lê as definições dos agentes e skills do repositório da squad, planejamento 3.5; a 0.9.x traz a pipe do MVP 1, o cancelamento e o carregamento nos botões, planejamento 3.4; a 0.8.0 traz várias aplicações por demanda, planejamento 3.3; a 0.7.0, a pipeline modular, planejamento 3.2; a 0.5.0 traz o pipeline real e os tipos de artefato, planejamento 2.8 e 2.9; a 0.6.0, o pipeline até o pull request, planejamento 3.0; a 0.6.1, a execução no chat, planejamento 3.1): mesma base, com a interface seguindo estritamente o design system do Figma (seção 8), a **permissão por papel** (seção 5.8) e o **clone gerenciado** do repositório da squad (2.7, RN-92..95). IDs próprios (`aidlcFig.*`), instala ao lado da 0.3.1.
>
> Figma (3.6): as telas M1–M4 (aviso no Teams, definição no repositório, cancelar demanda, botão em gravação), o componente "Aviso Teams" e os fluxos 7.8–7.10 são aplicados pelo plugin local em `figma-plugin-mvp1/`, porque o limite de chamadas do plano Figma atual foi atingido.
>
> Figma: Telas da sidebar da 2.5 (05, 06, 11, 12, 15–17, 19) já estão no Figma; as telas de painel 22 e 29 e os fluxos novos do FigJam (seção 7.6) estão especificados aqui e aguardam a próxima rodada no Figma (o limite de chamadas do plano Figma atual foi atingido). A renumeração, a página única de telas e essas duas telas são aplicadas pelo plugin local em `figma-plugin/`.

Artefatos de design (v2):
- Telas e componentes: [AI-DLC Workbench v2 — Telas](https://www.figma.com/design/hBWWeCTyccdiT24uHJQpcq) — duas páginas: `00 Fundamentos & Componentes` e `01 Telas (01–29)`, com todas as telas numeradas em sequência, na ordem da jornada (seção 8.3), em quatro faixas: primeiro uso (01–04), sidebar com repositório e trabalho (05–19), painel de workflows (20–24) e painel de catálogo e configurações (25–29). Cada tela traz na legenda as regras RN-xx que cobre.
- Fluxos: [AI-DLC Workbench v2 — Fluxos](https://www.figma.com/board/cA6JWz4vXjbATyADBOBq4J) (FigJam) — ciclo de vida da demanda com estágios em paralelo, estados da fase e do estágio, configuração do workflow com publicação por TL, migração, mapa de navegação, modelo de domínio, cadastro obrigatório da squad e marketplace.
- Limitação: o plano Figma atual permite um único modo de variáveis, então só o modo Dark foi criado. Na 0.3.1 os temas claro e alto contraste vêm do mapeamento para `--vscode-*`; na 0.4.0 a paleta Dark do Figma é fixa (seção 8.2). Os estados de permissão por papel (seção 5.8) ainda não estão no Figma.

---

## 1. O que muda em relação à v1

| Tema | v1 | v2 |
|---|---|---|
| Fases | 7 fases fixas no código (Discovery → Observability) | Fases definidas por um **Workflow** configurável; as 7 fases viram o template padrão `AI-DLC Padrão` |
| Paralelismo | Inexistente; uma fase por vez | Workflow é uma sequência de **Estágios**; fases do mesmo estágio rodam em paralelo |
| Agente por fase | Um simulador genérico | Cada fase aponta para um **Agente** do catálogo |
| Skills | Não existiam | Cada fase tem uma lista de **Skills** (capacidades) compatíveis com o agente; a ordem indica prioridade |
| Publicação de processo | — | Qualquer membro edita rascunhos; somente um membro com papel **TL** publica |
| Papéis | Lista fixa `PO/TL/Dev/QA/SRE` | Catálogo de papéis do workspace (padrão: PO, TL, Dev, QA, Delivery, SRE), editável |
| Artefato | Nome fixo por fase | Definido na fase (nome, tipo, entradas obrigatórias) |
| Mudança de processo | Exigia alterar código | Editar rascunho → validar → publicar nova versão; demandas existentes ficam fixadas na versão em que nasceram |
| Primeiro uso | Abria direto nas demandas de exemplo | **Cadastro da squad obrigatório**: nada é liberado até a squad ser cadastrada |
| Origem de agentes e skills | — | Criados localmente ou instalados de um **Marketplace** (simulado na PoC) |
| Quem age em cada fase | Qualquer pessoa | Papel **executor** executa, edita e conversa; papel **aprovador** aprova, rejeita e devolve (2.6, RN-86..88) |
| Rastreabilidade | Artefato com versão | Artefato com proveniência: workflow@versão, fase, agente@versão, skills@versão |

Princípio central: **configuração é dado versionado, execução é imutável**. Uma demanda nunca muda de processo "por baixo" sem uma ação explícita.

---

## 2. Objetivo e restrições (mantidas da v1)

- Validar navegação, gestão de demandas, fases, artefatos, execução simulada, aprovações, handoffs **e configuração do workflow**.
- Sem backend, banco, servidor, cloud runtime ou mensageria. **Alterado na 2.4:** o estado compartilhado (squad, catálogo, workflows publicados, demandas, artefatos e travas) fica no **repositório Git da squad**; o `context.globalState` guarda só o que é desta máquina (quem é você, rascunhos de workflow, eventos). **Alterado na 2.7:** na 0.4.0 a extensão mantém o **próprio clone** do repositório da squad, numa pasta dela (`globalStorage` do VS Code); a pasta aberta no VS Code pode ser qualquer uma, normalmente o repositório do código. Na 0.3.1 continua valendo a pasta aberta.
- PoC: dados fictícios. **Alterado na 2.4:** a extensão usa o `git` instalado (commit, push, pull, `ls-remote`) com as credenciais que o usuário já configurou, e o **modelo do Copilot** (`vscode.lm`) quando disponível. A extensão nunca pede, lê ou guarda senha ou token. Teams, MCP e pipeline continuam simulados ou fora.
- Agentes e skills na PoC são **metadados** (nome, descrição, versão, compatibilidade). **Alterado na 2.4:** com o Copilot disponível, a execução gera o artefato com o modelo a partir da orientação da fase, das skills, da conversa com o PO e das entradas aprovadas; sem Copilot, usa o template local. O progresso por skill continua simulado.
- O **Marketplace é simulado**: uma lista local e fictícia empacotada com a extensão. Buscar e instalar não fazem nenhuma requisição de rede. No produto final, a fonte passa a ser um registro real (repositório Git ou serviço do Harness).
- Produto futuro: GitHub como fonte oficial (workflows em `.aidlc/workflows/*.yaml`, catálogo vindo do Harness/OKF), Teams como canal.
- IntelliJ é a plataforma final; core continua independente da IDE. Há uma PoC do plugin em `aidlc-workbench-intellij/` que roda a v2 sem alterá-la (decisão D-IJ1).

---

## 3. Glossário

| Termo | Definição |
|---|---|
| **Workspace** | Configuração local: nome, repositórios (artefatos, Harness, OKF), branch, canal Teams, papéis, membros |
| **Papel (Role)** | Função de negócio (PO, TL, Dev…). Define quem executa e quem aprova uma fase. Demonstrativo na PoC |
| **Agente** | Unidade do catálogo que "executa" uma fase. Tem versão, descrição, papéis sugeridos e skills compatíveis |
| **Skill** | Capacidade reutilizável que o agente pode usar (ex.: `levantar-requisitos`, `gerar-casos-de-teste`). Tem versão, entradas, saídas e tags. Não é um passo de pipeline: a orquestração é do runtime real (Harness), fora da PoC |
| **Squad** | O time que usa a extensão: nome, repositórios, canal, papéis e membros. Cadastrá-la é o primeiro passo obrigatório |
| **Catálogo** | Agentes e skills **instalados** na squad e disponíveis para os workflows. Origem: `builtin` (fixture da PoC), `local` (criado pelo usuário), `marketplace` (instalado do marketplace) ou `harness` (futuro) |
| **Marketplace** | Vitrine de agentes e skills publicados por terceiros, de onde itens são buscados e instalados no catálogo. Simulado na PoC |
| **Workflow** | Template de processo: sequência ordenada de estágios |
| **Estágio** | Grupo de 1 a 4 fases que rodam em paralelo. O próximo estágio só libera quando todas as fases do estágio atual foram aprovadas ou puladas |
| **Versão de workflow** | Snapshot imutável publicado (`v1`, `v2`…). Só versões publicadas podem ser usadas por demandas |
| **Rascunho** | Cópia editável de um workflow. No máximo um rascunho por workflow |
| **Definição de fase** | Configuração de uma etapa: nome, papel executor, papel aprovador, agente, skills, entradas, artefato, política de aprovação, opcionalidade |
| **Demanda** | Item de trabalho. Fixada (pinned) em uma versão de workflow no momento da criação |
| **Instância de fase** | Estado de uma fase dentro de uma demanda (bloqueada, pronta, em revisão, aprovada, pulada) |
| **Artefato** | Documento Markdown gerado por uma fase, com versão e proveniência |
| **Handoff** | Registro da passagem de responsabilidade dos papéis de um estágio concluído para os papéis executores do próximo estágio |
| **Workflow derivado** | Cópia de um workflow (Duplicar) publicada como outro workflow, usada para casos especiais em vez de alterar agente/skills numa demanda |

---

## 4. Modelo de domínio

```mermaid
erDiagram
  WORKSPACE ||--o{ ROLE : define
  WORKSPACE ||--o{ MEMBER : possui
  MEMBER }o--|| ROLE : exerce
  CATALOG ||--o{ AGENT : contem
  CATALOG ||--o{ SKILL : contem
  MARKETPLACE_LISTING |o--o{ AGENT : "instalado como"
  MARKETPLACE_LISTING |o--o{ SKILL : "instalado como"
  AGENT }o--o{ SKILL : "compatível com"
  WORKFLOW ||--o{ WORKFLOW_VERSION : publica
  WORKFLOW ||--o| WORKFLOW_DRAFT : edita
  WORKFLOW_VERSION ||--|{ STAGE : ordena
  STAGE ||--|{ PHASE_DEF : "agrupa (paralelas)"
  PHASE_DEF }o--|| AGENT : usa
  PHASE_DEF }o--o{ SKILL : usa
  PHASE_DEF }o--|| ROLE : "executor/aprovador"
  DEMAND }o--|| WORKFLOW_VERSION : "fixada em"
  DEMAND ||--|{ PHASE_INSTANCE : contem
  PHASE_INSTANCE }o--|| PHASE_DEF : instancia
  PHASE_INSTANCE ||--o{ ARTIFACT : gera
  DEMAND ||--o{ EVENT : registra
```

### 4.1 Contratos (TypeScript como notação; a PoC continua em JS)

```ts
type ID = string;            // UUID v4 para novos registros
type ISO = string;           // data/hora ISO 8601 UTC

interface State {
  schemaVersion: 2;
  // marketplace NÃO fica no estado: é uma lista somente leitura empacotada com a extensão (MarketplaceListing[])
  workspace: Workspace;
  catalog: { agents: Agent[]; skills: Skill[] };
  workflows: Workflow[];
  demands: Demand[];
  events: Event[];           // retenção: últimos 500
}

interface Workspace {                  // = a squad
  name: string; repo: string; harness: string; okf: string; branch: string;
  channel: string; teamsSimulation: boolean;
  defaultWorkflowId: ID | null;
  roles: Role[]; members: Member[];
  currentMemberId: ID | null;          // "você": quem está usando a extensão
  setupStep: 1 | 2 | 3;                // passo do onboarding em andamento
  setupCompletedAt: ISO | null;        // null = cadastro pendente → tudo bloqueado (RN-65)
}
interface Role   { id: ID; key: string; name: string; builtin: boolean }        // key: 'PO','TL'...
interface Member { id: ID; name: string; roleId: ID; git: string; email: string }

interface Agent {
  id: ID; key: string; name: string; description: string; version: string;     // semver
  origin: 'builtin' | 'local' | 'marketplace' | 'harness';
  source?: MarketplaceSource;          // só quando origin = 'marketplace'
  suggestedRoleKeys: string[];
  compatibleSkillTags: string[];       // skill é compatível se tiver ao menos uma destas tags
  status: 'active' | 'deprecated';
}
interface Skill {
  id: ID; key: string; name: string; description: string; version: string;
  origin: 'builtin' | 'local' | 'marketplace' | 'harness';
  source?: MarketplaceSource;
  tags: string[]; inputs: string[]; outputs: string[];
  status: 'active' | 'deprecated';
}
interface MarketplaceSource { listingId: ID; publisher: string; installedAt: ISO }

interface MarketplaceListing {         // somente leitura, fictício na PoC
  id: ID; kind: 'agent' | 'skill'; key: string; name: string; description: string;
  version: string; changelog: string;
  publisher: { name: string; verified: boolean };
  tags: string[];                      // skill: tags; agente: área
  compatibleSkillTags?: string[];      // agente
  suggestedRoleKeys?: string[];        // agente
  recommendedSkillKeys?: string[];     // agente: skills sugeridas para instalar junto
  simulated: true;
}

interface Workflow {
  id: ID; key: string; name: string; description: string;
  versions: WorkflowVersion[];         // imutáveis, ordem crescente
  draft: WorkflowDraft | null;
  archived: boolean;
}
interface WorkflowVersion {
  number: number; publishedAt: ISO; changelog: string;
  publishedBy: { memberId: ID; name: string };   // membro com papel TL (RN-35)
  stages: Stage[];
}
interface WorkflowDraft { basedOn: number | null; updatedAt: ISO; stages: Stage[] }

interface Stage {
  id: ID;                              // estável entre versões
  name: string;                        // ex.: 'Validação'
  phases: PhaseDef[];                  // 1..4; rodam em paralelo; ordem só de exibição
}

interface PhaseDef {
  id: ID;                              // estável entre versões (base da migração)
  key: string;                         // slug único no workflow, ex.: 'solution-design'
  name: string;
  executorRoleId: ID;
  approverRoleId: ID;
  agent: { id: ID; version: string };  // versão travada na publicação
  skills: { id: ID; version: string }[]; // capacidades; ordem = prioridade sugerida; 0..8
  inputs: { phaseId: ID; required: boolean }[]; // somente fases de estágios anteriores
  artifact: { fileName: string; title: string; template: string };
  approval: { required: true; minApprovals: 1 };   // PoC: sempre 1 aprovação local
  optional: boolean;                   // pode ser pulada com justificativa
  guidance: string;                    // instrução exibida ao executor (texto puro)
}

type PhaseStatus = 'locked' | 'ready' | 'running' | 'review' | 'approved' | 'skipped';
interface Demand {
  id: ID; key: string; title: string; createdAt: ISO;
  workflow: { id: ID; version: number };
  phases: PhaseInstance[];             // todas as fases da versão fixada, achatadas
  currentStageId: ID | null;           // null quando done; derivável, guardado por conveniência
  status: 'active' | 'done';
}
interface PhaseInstance {
  phaseId: ID; status: PhaseStatus;
  artifacts: Artifact[];               // histórico; inclui rejeitados
  skippedReason?: string;
  run?: PhaseRun;                      // última execução (simulada); exibida no drill-down
}
interface PhaseRun {
  startedAt: ISO; finishedAt?: ISO;
  progress: number;                    // 0..100 da fase = progresso do agente
  steps: RunStep[];                    // 1 passo do agente + 1 por skill, na ordem de prioridade
}
interface RunStep {
  kind: 'agent' | 'skill'; refId: ID; name: string; version: string;
  status: 'queued' | 'running' | 'done';
  progress: number;                    // 0..100
}
interface Artifact {
  id: ID; version: number; fileName: string; content: string; createdAt: ISO;
  state: 'draft' | 'approved' | 'rejected';
  provenance: { workflowVersion: number; phaseKey: string;
                agent: string; skills: string[]; simulated: true };
  decision?: { by: string; at: ISO; note: string };
}
interface Event { id: ID; at: ISO; type: string; demandId?: ID; text: string; simulatedTeams: boolean }
```

### 4.2 Fixture inicial

- **Squad vazia na primeira execução**: `setupCompletedAt = null`, sem membros, nome, repositório ou workflow padrão. Papéis builtin já existem (PO, TL, Dev, QA, Delivery, SRE). O botão "Preencher com squad de exemplo" do onboarding carrega a squad fictícia "Squad Pix" (membros incluindo ao menos um TL), que o usuário revisa e conclui.
- Catálogo builtin (fictício), 7 agentes e ~14 skills:

| Agente | Skills compatíveis (exemplos) |
|---|---|
| Discovery Analyst | `mapear-problema`, `entrevistar-stakeholders`, `analisar-contexto` |
| Requirements Writer | `escrever-historias`, `criterios-de-aceite`, `priorizar-backlog` |
| Solution Architect | `desenhar-arquitetura`, `registrar-adr`, `avaliar-riscos` |
| Implementation Planner | `quebrar-tarefas`, `plano-de-implementacao` |
| QA Engineer | `gerar-casos-de-teste`, `relatorio-de-qualidade` |
| Release Coordinator | `plano-de-deploy`, `plano-de-rollback` |
| SRE Observer | `definir-slos`, `relatorio-de-observabilidade` |

- Workflow `AI-DLC Padrão` **v1** publicado: 7 estágios de uma fase cada (Discovery → Observability), papéis e artefatos idênticos à v1.
- Workflow `AI-DLC Padrão` **v2** publicado (exemplo de paralelismo): 7 estágios, 8 fases — Discovery · Inception · Solution Design · Engineering · **Validação = Quality (QA) ∥ Security Review (TL, opcional)** · Delivery · Observability.
- Workflow `Hotfix` **v1** publicado (processo curto, linear): Triagem (TL) → Correção (Dev) → Validação (QA) → Deploy (Delivery).
- Marketplace simulado (empacotado, fictício): 6 agentes (Threat Modeler, Accessibility Reviewer, Performance Analyst, Privacy Reviewer, Tech Writer, Code Reviewer) e 10 skills (`modelagem-de-ameacas`, `checklist-owasp`, `revisar-acessibilidade`, `testes-de-carga`, `mapear-dados-pessoais`, `documentar-api`, `revisar-codigo`, `checklist-lgpd`, `analisar-dependencias`, `gerar-changelog`). Publicadores fictícios, alguns marcados como verificados.
- `AI-DLC Padrão v2` usa o agente Threat Modeler e a skill `modelagem-de-ameacas` já instalados do marketplace, para a demo mostrar a origem `marketplace`.
- Demanda `PIX-123` fixada em `AI-DLC Padrão v1`, Discovery e Inception aprovados, Solution Design pronto.
- Demanda `PIX-200` fixada em `AI-DLC Padrão v2`, no estágio Validação: Quality em revisão, Security Review pronta.

---

## 5. Regras de negócio

Cada regra tem um ID para ser referenciada em testes (`RN-xx`) e nas telas.

### 5.0 Cadastro da squad (pré-requisito obrigatório)

- **RN-65** Enquanto a squad não estiver cadastrada (`setupCompletedAt = null`), a única funcionalidade disponível é o cadastro. A sidebar mostra só a tela de boas-vindas, o painel abre direto no onboarding e todo comando da extensão leva ao onboarding. O bloqueio não é só visual: o host recusa qualquer outra ação com o erro `SETUP_REQUIRED`.
- **RN-66** Para concluir são obrigatórios: nome da squad (2–60 caracteres), repositório de artefatos (`owner/repo`, fictício), workflow padrão (um workflow publicado), ao menos um membro com papel **TL** e a indicação de qual membro é **você**. Os demais campos (Harness, OKF, branch, canal Teams, simulação) são opcionais, com padrões (`main`, simulação ligada).
- **RN-67** O onboarding tem 3 passos: **1 Squad** (nome, repositórios, canal, workflow padrão) → **2 Equipe e papéis** (membros, papéis, "você") → **3 Revisar e concluir**. Cada passo é salvo ao avançar e pode ser revisitado; erros aparecem junto ao campo; **Concluir** só habilita com RN-66 atendida. "Preencher com squad de exemplo" carrega dados fictícios que o usuário revisa antes de concluir.
- **RN-68** Depois de concluído, os requisitos de RN-66 viram invariantes da tela Configurações e equipe: não é possível apagar o nome ou o repositório, remover o último TL ou remover o membro marcado como você (é preciso indicar outro antes). A edição é recusada com erro no campo; a squad nunca volta ao estado bloqueado por edição.
- **RN-69** Restaurar exemplo (RN-64) volta ao estado de primeira execução, com squad vazia e bloqueio ativo. Na migração de estado v1 → v2, os dados de workspace da v1 vêm preenchidos no onboarding, mas é preciso revisar e concluir.

### 5.1 Catálogo (agentes e skills)

- **RN-01** `key` de agente e de skill é única no catálogo, formato `kebab-case`, 3–48 caracteres.
- **RN-02** Uma skill é compatível com um agente se compartilha ao menos uma tag com `agent.compatibleSkillTags`.
- **RN-03** Itens `builtin`, `marketplace` e `harness` são somente leitura. Itens `local` podem ser editados. Qualquer item pode ser **duplicado como local** (nova `key`, versão `0.1.0`) para ser adaptado.
- **RN-04** Um item não pode ser removido se estiver referenciado por qualquer versão publicada não arquivada ou por qualquer rascunho. Pode ser marcado `deprecated`.
- **RN-05** Item `deprecated` não aparece como opção em novas seleções; referências existentes continuam válidas e exibem aviso.
- **RN-06** *(revisada na 2.8, D-19)* Criar agente ou skill local registra: `key`, nome (2–60), descrição (resumo, até 2.000), **instruções** (Markdown livre, até 100.000 caracteres: o prompt do agente ou o que a skill faz com o artefato), versão inicial `0.1.0`, tags (skill) ou tags de skills compatíveis, papéis sugeridos e **modelo preferido** opcional (agente). Itens builtin e do marketplace trazem instruções de exemplo, mostradas no detalhe do catálogo; "Duplicar como local" copia as instruções para edição. Continua sem campo de ferramenta, credencial ou endpoint.
- **RN-07** O marketplace é uma lista local, fictícia e somente leitura (simulada). Buscar filtra por texto, tipo (agente/skill), tag e publicador verificado, sem rede. Cada item mostra publicador, versão, changelog, tags e, se agente, skills compatíveis e recomendadas, além de indicar se já está instalado.
- **RN-08** Instalar exige confirmação que lista o que será adicionado ao catálogo. Instalar um agente oferece também suas skills recomendadas (marcadas por padrão, desmarcáveis). O item entra com `origin = 'marketplace'` e `source`. Se a `key` já existir no catálogo, a instalação é bloqueada (`CONFLICT`) com a opção de ver o item existente. Na PoC, nenhum conteúdo executável é instalado.
- **RN-09** Se o marketplace tiver versão mais nova de um item instalado, o catálogo mostra "Atualização disponível" com o changelog. Atualizar muda apenas a versão do catálogo: versões de workflow publicadas continuam com a versão travada (RN-31, RN-50), e rascunhos que usam o item mostram aviso até serem revisados. Desinstalar segue RN-04.

### 5.2 Edição de workflow

- **RN-10** Workflows publicados são imutáveis. Toda edição ocorre num rascunho, criado a partir da última versão (ou vazio, para workflow novo).
- **RN-11** No máximo um rascunho por workflow. Descartar rascunho exige confirmação.
- **RN-12** Um workflow tem de 1 a 10 estágios e de 1 a 15 fases no total. Cada estágio tem de 1 a 4 fases e um nome (1–40 caracteres).
- **RN-13** `key` e `artifact.fileName` de fase são únicos no workflow. `fileName` termina em `.md`.
- **RN-14** Toda fase tem exatamente um agente ativo, papel executor e papel aprovador existentes.
- **RN-15** Skills: 0 a 8 por fase, sem repetição, todas compatíveis com o agente da fase (RN-02). Ao trocar o agente, skills incompatíveis são marcadas e impedem a publicação até serem removidas ou substituídas.
- **RN-16** Entradas de uma fase só podem apontar para fases de **estágios anteriores**. Fases do mesmo estágio (paralelas) não podem depender umas das outras. Isso garante ausência de ciclos.
- **RN-17** Mover uma fase entre estágios, reordenar estágios ou remover fase/estágio invalida entradas que passem a apontar para o mesmo estágio, para frente ou para fase inexistente; o editor marca o erro, não corrige silenciosamente. Estágio que fica vazio é erro até receber uma fase ou ser removido.
- **RN-18** Uma fase só pode ser `optional` se nenhuma fase de estágio posterior a declarar como entrada `required`.
- **RN-19** Papel aprovador pode ser igual ao executor (aviso, não erro). Recomenda-se segregação.
- **RN-20** Se nenhum membro do workspace possui o papel executor ou aprovador de uma fase: aviso (a PoC permite que uma pessoa teste tudo).
- **RN-21** Reordenar estágios e mover fases entre estágios deve funcionar por arrastar **e** por botões/teclado (Mover para cima/baixo, Mover para estágio…) — WCAG 2.5.7.
- **RN-22** Estágio cujas fases são todas opcionais gera aviso (o estágio inteiro poderia ser pulado).
- **RN-23** A ordem das skills de uma fase indica prioridade sugerida e é exibida na proveniência; não define pipeline nem passagem de dados entre skills.
- **RN-24** Não existe ajuste de agente ou skills por demanda. Para um caso especial, duplica-se o workflow (workflow derivado), ajusta-se e publica-se.

### 5.3 Validação e publicação

- **RN-30** Publicar exige validação sem erros. Avisos não bloqueiam, mas são exibidos e precisam ser reconhecidos.
- **RN-31** Publicar cria `versão = última + 1`, trava as versões atuais de agente e skills em cada fase e grava changelog (obrigatório, 3–500 caracteres).
- **RN-32** Antes de publicar, a tela mostra o diff com a versão anterior: estágios e fases adicionados, removidos, movidos e alterados (agente, skills, papéis, entradas, artefato).
- **RN-33** Publicar não altera nenhuma demanda existente (RN-50).
- **RN-34** Arquivar um workflow impede novas demandas com ele; demandas em andamento continuam. O workflow padrão do workspace não pode ser arquivado.
- **RN-35** Qualquer membro pode criar e editar rascunhos. Publicar e arquivar exigem escolher um membro com papel **TL** como responsável (`publishedBy`). A squad sempre tem ao menos um TL (RN-66, RN-68). Na PoC isso é demonstrativo (não há autenticação); no produto final vira PR com aprovação obrigatória de TL.

### 5.4 Demandas e execução

- **RN-40** Criar demanda exige título (3–120 caracteres) e um workflow publicado não arquivado (padrão: `workspace.defaultWorkflowId`). A demanda é fixada na última versão desse workflow.
- **RN-41** Ao criar, todas as fases do primeiro estágio ficam `ready` e as demais `locked`.
- **RN-42** `run` só é permitido em fase `ready`. Gera artefato `draft` com conteúdo de exemplo a partir do template da fase, com proveniência (agente e skills da versão fixada), Passa a fase para `running` e executa uma **simulação com progresso** (RN-55..57); ao chegar a 100%, gera o artefato e muda a fase para `review`. Fases paralelas podem ser executadas em qualquer ordem e ao mesmo tempo, cada uma com seu progresso.
- **RN-55** **Drill-down por fase.** Toda fase do Lifecycle tem um botão pequeno de expandir (chevron, `aria-expanded`) que mostra, na mesma tela e abaixo da fase, o agente e as skills da versão fixada, cada um com seu status e porcentagem. Funciona em qualquer estado: antes de executar mostra "aguardando"; durante, o progresso ao vivo; depois, 100% e a duração. Mais de uma fase pode ficar expandida.
- **RN-56** **Indicador de progresso.** Fase, agente e cada skill exibem um anel de progresso determinado com a porcentagem ao lado ("Executando 62%"); nunca um spinner sem número. O agente passa pelas skills na ordem de prioridade (RN-23), sem passagem de dados; progresso da skill vai de 0 a 100; progresso do agente = média das skills (ou o próprio passo, se a fase não tiver skills); progresso da fase = progresso do agente. Status sempre com texto (Aguardando, Executando N%, Concluído). Com `prefers-reduced-motion`, o anel não anima, só atualiza; leitores de tela recebem `aria-live="polite"` a cada 25%.
- **RN-57** **Duração e interrupção.** *(2.8: com o pipeline real ligado, RN-96, cada passo dura o tempo da resposta do modelo e o progresso do passo acompanha o texto recebido; a simulação abaixo só vale com o pipeline desligado.)* Na PoC cada passo simulado dura de 2 a 4 segundos, só para demonstrar o progresso; nada é processado. Enquanto `running`, a fase oferece **Cancelar execução** (volta a `ready`, sem artefato). Se a extensão for recarregada durante a execução, a fase volta a `ready` com o evento "execução interrompida". Aprovar, rejeitar e pular não são permitidos em fase `running`.
- **RN-43** `run` é bloqueado se alguma entrada `required` da fase não estiver `approved`.
- **RN-44** `approve` só em `review` com artefato `draft`, com 1 aprovação: artefato vira `approved`, fase vira `approved`. Se ainda houver fases do estágio não concluídas, registra evento "aprovada; aguardando: …". Se o estágio ficou completo (todas `approved`/`skipped`), todas as fases do próximo estágio viram `ready` e é registrado um handoff para cada papel executor distinto do novo estágio.
- **RN-45** `reject` só em `review`, exige nota (3–500 caracteres): artefato vira `rejected` (preservado no histórico) e **somente essa fase** volta a `ready`. Fases irmãs do estágio e artefatos aprovados não mudam.
- **RN-46** `skip` só em fase `ready` marcada `optional`, exige justificativa; fase vira `skipped`, conta como concluída para fechar o estágio e registra evento.
- **RN-47** Quando o último estágio fica completo, a demanda vira `done`. Nenhuma ação de execução é permitida em demanda `done`. O handoff final é "conclusão para o time", nunca para papel inexistente.
- **RN-48** Uma ação conclui no máximo uma fase e libera no máximo um estágio. Progresso = (aprovadas + puladas) / total de fases; a interface mostra também "Estágio N de M".
- **RN-96** *(2.8)* **Pipeline real.** Com `aidlcFig.copilotGeneration` ligado (padrão), executar a fase chama o modelo do GitHub Copilot da máquina (`vscode.lm`), em sequência: (1) o **agente** escreve o artefato a partir das suas instruções, da demanda, da orientação da fase, da conversa com o PO e dos artefatos de entrada aprovados; (2) **cada skill**, na ordem do workflow, recebe as instruções do agente e as próprias, o mesmo contexto e o rascunho anterior, e devolve o artefato completo revisado. O resultado do último passo é o artefato `draft`.
- **RN-97** *(2.8)* **Modelo.** Usa a família do "modelo preferido" do agente; senão `aidlcFig.model`; senão o primeiro modelo do Copilot disponível. Na primeira execução o VS Code pede permissão para a extensão usar o Copilot.
- **RN-98** *(2.8)* **Falha explícita.** Sem modelo, sem permissão, limite do Copilot, resposta vazia ou mais de 3 min num passo: a fase volta a `ready`, sem artefato, com o motivo no histórico (`phase.failed`) e num aviso com "Tentar de novo", "Ver detalhes" e "Configurações". Não há mais queda silenciosa para o template. O template simulado só é usado com `aidlcFig.copilotGeneration` desligado.
- **RN-99** *(2.8)* **Rastreabilidade.** O artefato guarda na proveniência o modelo usado e os passos do pipeline (nome, caracteres, duração). O canal de saída "AI-DLC · Execução" registra cada passo.
- **RN-100** *(2.9)* **Tipo de artefato.** O catálogo tem uma terceira lista, "Tipos de artefato": chave, nome, descrição, formato (Markdown) e seções ordenadas (título, obrigatória, orientação; 1 a 30). Há 8 tipos de exemplo, somente leitura (Discovery, Histórias e critérios, Solution Design, Plano de implementação, Plano de testes, Modelo de ameaças, Plano de entrega, Observabilidade); "Duplicar como local" para adaptar. Tipo em uso por workflow não pode ser removido (RN-04).
- **RN-101** *(2.9)* **Tipo da fase.** No editor, cada fase escolhe o tipo: **Automático** (o tipo de exemplo pela chave da fase, ex.: `solution-design`), **Livre** (sem tipo e sem validação) ou um tipo do catálogo. Tipo inexistente é erro de publicação; deprecated é aviso. Mudança de tipo aparece no diff da versão.
- **RN-102** *(2.9)* **Skill dona de seções.** A skill declara as seções que escreve, no formato `tipo/seção` (checkboxes por tipo no formulário; as skills de exemplo já vêm mapeadas). No pipeline: o agente escreve o artefato inteiro, com as seções do tipo na ordem; cada skill com seções no tipo da fase reescreve **só essas seções**, que são mescladas no rascunho (ou inseridas na ordem do tipo); skill sem seções no tipo revisa o artefato inteiro (comportamento da 2.8).
- **RN-103** *(2.9)* **Validação do contrato.** No fim do pipeline, cada seção obrigatória precisa existir (título de nível 2) e ter conteúdo. Se faltar, há **uma** rodada de correção no modelo, só para as seções faltantes. O resultado fica na proveniência (`validation`) e aparece no artefato: "N seções obrigatórias ok" ou "Faltam: …". Não bloqueia a aprovação; o aprovador decide.
- **RN-104** *(2.9)* **Modo simulado com tipo.** Com o pipeline desligado, o template vira o esqueleto do tipo: título e uma seção por item, com a orientação de cada uma.
- **RN-105** *(3.0)* **Agente que lê o código.** O agente pode ter a ferramenta "Lê o código da aplicação". Com ela, o modelo recebe a lista de arquivos do repositório aberto no VS Code (a primeira pasta com Git que não é o clone da squad) e pode chamar três ferramentas somente leitura: listar arquivos, ler arquivo (por intervalo de linhas) e buscar no código. Ficam de fora `.git`, dependências, saídas de build, binários e arquivos que podem ter segredos (`.env`, chaves, keystores, `credentials`). Há um limite de idas e voltas e de volume lido por passo. Sem a pasta aberta, o agente trabalha só com as entradas e marca as suposições; a fase que abre PR falha com o motivo.
- **RN-106** *(3.0)* **Mudança de código no artefato.** Na fase que abre PR, o artefato traz um bloco por arquivo: `### \`caminho\` (criar|alterar|remover)` seguido do conteúdo **completo** num bloco de código (quatro crases quando o arquivo tem três). Caminhos relativos, sem `..` nem `.git`, até 40 arquivos e 400 KB. No fim do pipeline, cada bloco é conferido contra o repositório; se houver problema, há uma rodada de correção. *(3.12)* Criar e alterar gravam o arquivo inteiro do mesmo jeito, então a extensão decide a ação pelo repositório (existe → alterar; não existe → criar) em vez de travar a fase; arquivo repetido no rascunho vale o último bloco (o passo mais recente). Continuam sendo problema: remover um arquivo que não existe, caminho inválido, bloco sem fechar e os limites. A revisão mostra os arquivos, "Ver mudanças" (diff no editor contra a pasta aberta) e o resultado da conferência.
- **RN-107** *(3.0; substituída na 3.2 pela RN-116)* **Fase que abre PR.** No editor, a fase marca "Abrir pull request no repositório da aplicação ao aprovar" (o tipo passa a "Pull request" se estiver automático). É aviso de publicação quando o agente da fase não lê o código. O diff da versão registra a mudança.
- **RN-108** *(3.0)* **Abertura do PR.** Ao aprovar, na máquina de quem aprovou:
  1. a extensão cria a branch `aidlc/<demanda>-<título>` a partir de `origin/HEAD`, numa worktree temporária (a pasta de trabalho não muda);
  2. aplica os arquivos do artefato aprovado e faz o commit com a identidade Git da máquina;
  3. faz o push com a credencial da máquina; se for recusado, tenta com a sessão do GitHub do VS Code;
  4. cria o PR como rascunho pela API do GitHub com a sessão do GitHub do VS Code (o VS Code pede o consentimento). Se o repositório não aceitar rascunho, cria um PR normal; sem sessão, abre a página de comparação preenchida. A extensão não guarda o token.

  O resultado fica na fase (link, número, branch, base) e é avisado à squad. Se falhar, a fase continua aprovada e mostra "Tentar de novo" (papel aprovador). O link do PR vai junto nas entradas das fases seguintes. A extensão não roda build nem testes, não faz merge e não usa outros hosts além do GitHub (nos outros, só envia a branch).
- **RN-109** *(3.0)* **AI-DLC Padrão v3.** Discovery → Inception → Solution Design → Plano de implementação → Implementação (PR) → Validação (Quality ‖ Security Review opcional) → Delivery → Observability. Os agentes e skills de exemplo seguem uma convenção de IDs (RN, Q, HU, CA, ADR, RNF, R, T, CT, AM, M, SLO): cada fase cria os seus e cita os das entradas, sem renumerar. Squads que já tinham o workflow veem o banner "Pipeline de exemplo até o pull request", que cria um rascunho (local) com esse pipeline para o TL revisar e publicar. Novos itens de exemplo (Software Engineer; skills Implementar mudança, Escrever testes, Descrever PR; tipo Pull request) entram no catálogo automaticamente. Guia: `aidlc-workbench-figma/docs/GUIA_AGENTES_E_SKILLS.md`.
- **RN-110** *(3.1)* **Execução no chat do Copilot.** Com o pipeline real ligado, o botão **Executar** (e "Tentar de novo") abre o chat com `@aidlc /executar <demanda> <fase>`, que dispara a fase. Ela roda no modelo escolhido no chat, salvo quando o agente pede uma família de modelo. O chat mostra o plano (agente e skills), cada passo com o modelo, as leituras do código, o texto gerado e um resumo: versão do artefato, seções do tipo, leituras e, na fase que abre PR, os arquivos (ou o aviso de que não há nenhum), com botões para abrir o artefato, ver o diff e revisar. Parar a resposta do chat cancela a execução. As permissões e travas são as mesmas do botão. A configuração `aidlcFig.runInChat` desligada volta à execução em segundo plano, com log no canal "AI-DLC · Execução".
- **RN-111** *(3.1)* **Duas janelas no mesmo clone.** O clone da squad fica na pasta da extensão e é o mesmo para todas as janelas do VS Code. Antes de cada ação compartilhada, e de novo antes de gravar, a extensão compara o commit atual do clone com o último que ela conhece; se outra janela gravou, recarrega o estado do repositório e pede para tentar de novo, em vez de sobrescrever. Ao ler do repositório, a fase do estágio atual que estiver bloqueada volta a pronta.
- **RN-112** *(3.2)* **Definição com capacidades e composição da fase.** A definição de agentes e skills tem um cabeçalho entre linhas `---` com as chaves:
  - `consome`: chaves de artefato; `?` marca a opcional;
  - `produz`;
  - `ferramentas`: `listar-arquivos`, `ler-arquivo`, `buscar-no-codigo`, `ler-codigo`, `executar-comando`;
  - `comandos`;
  - `ao-concluir`: `aplicar-no-workspace`, `pausar-para-aprovacao`;
  - `pull-request`: `ao-aprovar` ou `ao-concluir`;
  - `modelo`.

  Depois do cabeçalho vêm as instruções e a seção `## Layout do artefato`, com `### Título (obrigatória|opcional)`. O cabeçalho não vai para o modelo: a extensão troca por uma nota com os acessos do passo.

  As capacidades da fase são compostas assim:
  - consome = a união do agente e das skills;
  - produz e layout = do agente; sem layout no agente, a união das skills; sem nenhum, o tipo da fase (legado);
  - cada passo recebe só as ferramentas declaradas pelo próprio item.

  Na execução, cada chave consumida traz o último artefato aprovado de uma fase anterior que a produz. Uma chave obrigatória que outra fase do workflow produz, e que ainda não foi aprovada, bloqueia a execução. São avisos de publicação (não erros):
  - chaves ou valores desconhecidos;
  - um item que consome o que nenhuma fase anterior produz;
  - uma fase que grava código sem nenhum item que leia o código.

  O editor mostra as capacidades da fase só para leitura. O catálogo mostra as de cada item.
- **RN-113** *(3.2)* **Aplicar no repositório da máquina.** Um passo com `aplicar-no-workspace` termina com a conferência dos blocos de arquivo (RN-106; uma rodada de correção se não baterem). Depois, a extensão grava os arquivos na pasta aberta no VS Code:
  - numa branch `aidlc/<demanda>-<título>` criada a partir da branch atual;
  - sem commit;
  - recusa se algum desses arquivos tiver mudanças não commitadas;
  - numa nova execução, continua na mesma branch.

  A proveniência registra a branch, a base e os arquivos.
- **RN-114** *(3.2)* **Pausa para aprovação.** Um passo com `pausar-para-aprovacao` espera uma decisão antes do próximo passo:
  - **continuar**;
  - **refazer com nota**: o passo roda de novo com a nota, até 5 vezes;
  - **parar**: a execução falha com o motivo e a fase volta a pronta.

  No chat, a decisão é por botões; em segundo plano, por um aviso do VS Code. Cancelar a execução encerra a pausa. A proveniência registra quem decidiu e a nota.
- **RN-115** *(3.2)* **Executar comandos.** Um passo com `executar-comando` ganha a ferramenta `executar_comando`, restrita aos comandos de `comandos:` (correspondência exata). Cada comando:
  - pede confirmação modal na primeira vez de cada execução;
  - roda na pasta da aplicação, com limite de 15 min;
  - devolve ao modelo a saída truncada.

  Recusar devolve "não autorizado" ao modelo. A proveniência registra o comando e o código de saída.
- **RN-116** *(3.2)* **PR declarado na definição.** O PR deixa de ser um campo da fase. `pull-request: ao-aprovar` abre o PR quando o aprovador aprova; `ao-concluir` abre o PR (rascunho) quando a fase termina, e a revisão acontece sobre ele.
  - Se as mudanças foram aplicadas na máquina (RN-113), o PR sai da própria branch `aidlc/…`: a pasta precisa estar nessa branch, e o commit leva só os arquivos da fase, como estão no disco.
  - Sem aplicação local, vale o fluxo da RN-108 (worktree temporária).

  Fases antigas com o campo fixo continuam funcionando como `ao-aprovar`.
- **RN-117** *(3.3)* **Várias aplicações, sem cadastro.**
  - **Identificação:** um artefato aprovado (no v4, o Solution Design) lista os repositórios na seção "Aplicações impactadas", como `owner/repo` ou URL de clone, com o que muda em cada um. Vale a lista do artefato aprovado mais recente de um estágio anterior.
  - **Execução:** com `por-aplicacao: sim` no agente ou numa skill, a fase roda uma vez por repositório, com até `aidlcFig.parallelApps` (padrão 3) ao mesmo tempo. Cada execução:
    - usa a pasta aberta no VS Code com o mesmo remoto; senão, um clone da extensão (Windows: `%LOCALAPPDATA%\aidlc\a\<hash>`), que numa execução nova parte da branch padrão atualizada;
    - recebe no prompt o seu repositório e os outros;
    - tem a própria branch, comandos e pausas.
  - **Falhas:** se uma aplicação falha e outra não, o artefato sai com uma parte de falha e validação não ok; se todas falham, a execução falha.
  - **Artefato:** um só, com uma parte por aplicação, marcada por `<!-- aidlc:aplicacao owner/repo -->`. A proveniência guarda, por aplicação, a branch, os arquivos, a validação e a origem (pasta aberta ou clone).
  - **PR:** ao abrir o PR, um por aplicação com arquivos, em paralelo:
    - da branch local; sem ela nesta máquina, montado a partir da parte, numa worktree;
    - cada corpo cita as outras aplicações e, pela API, recebe os links dos outros PRs;
    - a fase guarda o estado de cada um ("N de M abertos"), e tentar de novo reabre só os que faltam;
    - as fases seguintes recebem a lista dos PRs no contexto.
  - Sem lista, a fase usa a pasta aberta (RN-113).
- **RN-118** *(3.4)* **Cancelar demanda.** A demanda pode ser cancelada no Lifecycle. O cancelamento:
  - pede que a pessoa digite a chave da demanda (sem diferença de maiúsculas) e aceita um motivo opcional;
  - só é permitido ao TL ou ao PO (se ninguém da squad tem esses papéis, qualquer membro pode) e recusado com fase executando;
  - apaga do repositório da squad, num commit, a demanda, as fases, os artefatos, as conversas e as travas dela; branches e PRs nas aplicações ficam;
  - registra a chave, o título, quem cancelou, quando e o motivo em `squad.json` (`canceledDemands`), e a chave não volta a ser usada;
  - gera um evento, que também vai para o Teams simulado.
- **RN-119** *(3.4)* **Carregamento nos botões.** Enquanto uma ação não termina (inclusive o commit, o push e o pull no repositório da squad), o botão que a disparou fica desabilitado, com um indicador e `aria-busy`, mesmo que a tela seja redesenhada. Quando a ação vem de uma janela de confirmação, aparece "Gravando no repositório…" no topo. O indicador só aparece depois de 150 ms.
- **RN-120** *(3.5)* **Definições no repositório da squad.** Cada agente e skill tem a definição (cabeçalho, instruções e layout) em `.aidlc/agentes/<chave>.md` ou `.aidlc/skills/<chave>.md`. O `catalog.json` guarda só metadados.
  - A extensão lê as definições só desses arquivos, também depois de um pull; item sem arquivo fica sem definição, e arquivo sem item vira item local.
  - A extensão grava definições de exemplo só ao criar a estrutura e numa migração única de repositórios anteriores (marcada em `catalog.json` com `"definitions": "arquivos-v1"`); a exceção é o rascunho de exemplo do AI-DLC Padrão v4, que acrescenta os itens que faltarem.
  - Itens de exemplo podem ser editados na tela; itens do marketplace continuam somente leitura (substitui, para os de exemplo, a RN-03).
- **RN-121** *(3.6, MVP 1)* **Aviso pessoal no Teams a cada movimentação.** Sempre que o card de uma demanda muda de mãos, a pessoa que passa a ser responsável recebe uma mensagem **pessoal** no Teams (chat com o bot do AI-DLC). O resumo continua indo para o canal da squad (RN-62).
  - **Movimentações que avisam:**
    - demanda criada, para quem executa a primeira fase;
    - fase pronta para executar: handoff de estágio, aprovação da fase anterior, rejeição ou devolução que volta a fase;
    - artefato em revisão, para o aprovador;
    - pausa para conferência, para o executor (por exemplo, a Implementação aplicada no repositório da máquina);
    - PR aberto, para o aprovador da fase seguinte;
    - conversa de Discovery aguardando o PO.
  - **Quem recebe:** os membros com o papel da próxima ação, executor ou aprovador (RN-86). Se a trava da fase está com alguém (RN-76), só essa pessoa. Se ninguém tem o papel, o aviso vai só para o canal, com "ninguém com o papel X".
  - **Conteúdo:** título "PIX-201 está com você", o que fazer ("Revisar o Solution Design"), a fase e o estágio, quem moveu e por quê (aprovou, rejeitou com o motivo, devolveu) e o prazo da trava, quando houver. Botões **Abrir no VS Code** (link `vscode://` para a demanda na sidebar) e **Ver artefato**. O conteúdo do artefato não vai na mensagem.
  - **Sem repetição:** uma mensagem por pessoa e movimentação. A mesma movimentação recebida de novo pelo sync do Git não gera outro aviso (chave: demanda, fase, versão do artefato e tipo).
  - **Quem moveu não é avisado** da própria ação. O cancelamento (RN-118) avisa quem estava com o card.
  - Na PoC continua simulado: a linha vai para o canal de saída "AI-DLC · Teams (simulado)", com o destinatário. O envio real depende do bot e da permissão do Teams na empresa (questão em aberto 11).
- **RN-122** *(3.7)* **Falha bloqueia.** Uma execução que não dá certo deixa a fase **Falhou** (estado novo, vermelho), guarda o que foi escrito até a falha como artefato "Falhou", com o motivo e o log, e **não libera o próximo estágio**. Antes, a fase voltava a "pronta" sem registro.
  - **É falha:** um passo que termina com `SINAL: falha`; um comando com código de saída diferente de 0, recusado ou com tempo esgotado (a extensão decide sozinha, mesmo que o modelo diga ok); um erro da própria execução (sem modelo, tempo do passo esgotado, parada na pausa). Cancelar continua devolvendo a fase a "pronta".
  - **Depois da falha:** os passos seguintes da fase não rodam. A fase não pode ser aprovada nem pulada; o executor corrige e clica em **Executar de novo**, e o relatório da falha entra no prompt como "Falha a corrigir (prioridade)".
  - **Várias aplicações (RN-117):** a falha de uma aplicação faz a fase falhar.
- **RN-123** *(3.7)* **Seguir mesmo com falha só pelo workflow.** A fase do workflow tem a caixa **"Pode seguir mesmo se falhar"** (`"onFail": "seguir"` na versão publicada; o padrão é bloquear). Marcada, a falha fica registrada na fase, mas o estágio fecha como se ela estivesse resolvida. A decisão é de quem desenha o workflow, não do agente.
- **RN-124** *(3.7)* **Sinais na definição e volta para a fase indicada.**
  - **Cabeçalho do agente ou da skill (RN-112):** `sinais: falha, atencao` diz o que o item pode emitir; `falha-volta-para: <chave da fase>` diz para onde a demanda volta quando a falha é por causa do código. Os critérios ficam na seção `## Quando sinalizar` do texto.
  - **Formato:** a extensão acrescenta ao prompt o formato da resposta. O modelo termina com `SINAL: ok`, `SINAL: atencao | <motivo>` ou `SINAL: falha | causa: codigo|ambiente | <motivo>`; a linha sai do artefato.
  - **Volta:** com causa código, a demanda volta para a fase indicada, como numa devolução (RN-115): as fases seguintes ficam bloqueadas, o artefato aprovado dela fica "Devolvido" e o relatório (passo, motivo, comandos, código de saída, fim do log e diagnóstico) vai para a próxima execução dela. Quem executa a fase recebe o aviso no Teams (RN-121). Causa ambiente não volta.
  - **Mesma fase:** se o item falha dentro da fase para onde voltaria (ex.: "Buildar aplicação" na Implementação), a fase fica "Falhou" e a próxima execução dela recebe o log.
  - **Limite:** 3 voltas automáticas pelo mesmo item; na quarta, a fase fica "Falhou" e alguém decide.
  - **Atenção não bloqueia:** a fase segue para revisão com o ícone ⚠ na fase, no card e no artefato. Ao passar o mouse, aparece qual agente ou skill gerou cada advertência e por quê. O aprovador vê as advertências no topo do artefato.
  - **Validação:** sinal desconhecido é aviso no catálogo; `falha-volta-para` que não aponta para a fase dela ou uma anterior é aviso na publicação do workflow.
  - **Exemplos:** Validar build, Executar testes, Buildar aplicação e Subir aplicação localmente sinalizam falha e atenção e voltam para `implementacao`; Executar testes automatizados sinaliza falha e atenção e fica na fase; Avaliar riscos e Modelagem de ameaças só sinalizam atenção.
- **RN-125** *(3.8)* **Oferta do tour ao abrir.** Na primeira abertura (mesmo antes do cadastro da squad), a sidebar mostra no topo a faixa "Quer ver o AI-DLC Workbench funcionando?" com **Fazer o tour**, **Agora não** e **Não mostrar de novo**.
  - "Agora não" esconde a faixa nesta sessão e volta a oferecer na próxima. "Não mostrar de novo", concluir o tour ou sair no meio dele encerram a oferta.
  - A escolha é de cada pessoa e fica nesta máquina (`globalState`), não no repositório da squad.
  - O tour reabre a qualquer momento pelo comando **"Fazer o tour (modo demo)"** e pelo botão **Fazer o tour** em Configurações da squad.
  - *(3.9)* Com a squad pendente, a faixa oferece o tour do cadastro; depois do cadastro, o da tela inicial. Ela lembra que todos os tours ficam na Ajuda (RN-132). O comando passa a ser "Fazer um tour guiado" e o botão em Configurações, "Ajuda e tours".
- **RN-126** *(3.8)* **Modo demo isolado.** O tour roda num segundo motor, só em memória, com uma squad fictícia ("Você (demo)" e nenhum outro membro, então qualquer papel pode agir — RN-89), o workflow **Tour AI-DLC (demo)** (Discovery → Solution Design → Engineering → Validação) e a demanda **DEMO-001**.
  - Não há repositório: ações de Git, restaurar e cadastro são recusadas com "No modo demo isso fica desligado"; chat, editor, PR e Teams não são acionados.
  - O estado real não é lido nem alterado; ao sair, as telas voltam a ele e a demo é descartada.
  - As telas mostram o selo **DEMO** no lugar do chip do repositório e a faixa "Modo demo" com **Sair do tour**.
  - *(3.9)* A demo passa a começar num cenário (RN-130); a chave da demanda é gerada pela sigla da squad fictícia (DEMO-1); o cadastro deixa de ser recusado na demo, porque o tour do cadastro também roda nela.
- **RN-127** *(3.8)* **Respostas roteirizadas.** Na demo não há Copilot nem rede: cada fase devolve um texto já escrito, sempre igual, pelo mesmo contrato do pipeline real. Assim o tour passa pelas regras de verdade:
  - o Solution Design traz a advertência da skill Avaliar riscos (RN-124);
  - a primeira Implementação falha em Validar build (código 1, com o fim do log), a fase fica "Falhou" e o estágio seguinte não libera (RN-122);
  - a segunda execução recebe o log e passa, com "Corrige a falha de Implementação · Validar build".
- **RN-128** *(3.8)* **Roteiro e balão.** O tour tem 13 passos na sidebar e no painel: demandas, estágios, executar, aprovar, próximo estágio, advertência, aprovar com advertência, implementação, falha, executar de novo, editor do workflow ("Pode seguir mesmo se falhar"), catálogo e fim.
  - O balão mostra "Passo n de 13", título, texto e **Sair do tour · Voltar · Próximo** (no último, **Concluir**), com um destaque em volta do elemento real.
  - Passo de ação ("Clique em Executar") não tem Próximo: segue sozinho quando a demo chega ao estado esperado.
  - Passo no painel: o painel abre na tela certa e a sidebar mostra um lembrete pequeno com os mesmos botões.
  - Teclado: a cada passo o foco vai para o título do balão (o leitor de tela anuncia o passo); Esc sai. O foco não fica preso, porque alguns passos pedem para clicar no botão real. Sem animação quando o sistema pede menos movimento.
  - Os elementos destacados levam o atributo `data-tour`; um teste confere que cada passo aponta para um elemento que as telas desenham.
  - Junto: no detalhamento da execução, a skill que falhou aparece como "Falhou" e as seguintes como "Não rodou" (antes, todas apareciam como concluídas).
  - *(3.9)* O roteiro único de 13 passos foi substituído pelos tours da RN-129; o balão ganhou o que está na RN-131.
- **RN-129** *(3.9)* **Tours por funcionalidade.** Cada tour responde a uma pergunta e começa na tela onde aquilo acontece:
  - **Cadastrar a squad** (17 passos): as abas e o menu bloqueados até o cadastro; nome e workflow padrão; repositório de artefatos, Harness e OKF; branch e Teams; a equipe, como adicionar membro, por que o papel importa (quem executa, quem aprova, quem recebe o aviso, quem publica) e quem é você; revisar, **Voltar** ou Editar para corrigir, e concluir.
  - **Conhecer a tela inicial** (11 passos): cabeçalho, chip do repositório, atalhos, as quatro abas e quando cada uma libera, faixas de aviso, busca e filtros, o card da demanda, o selo Sua vez, Nova demanda, o painel e a Ajuda.
  - **Uma demanda do início ao fim** (44 passos em 9 capítulos, pelas abas Demandas, Lifecycle, Artefatos e Agente): criar a demanda; conversa com o PO (chat @aidlc e questionário, mínimo de respostas); executar e acompanhar; revisar e validar o artefato (origem, seções obrigatórias do tipo, aprovar ou rejeitar); advertência e trava de edição; devolver uma fase; falha e execução de novo, com o PR; abas Agente e Artefatos; fases em paralelo, pular, migrar e cancelar.
  - Os tours de configuração ficam para a 0.14.0 e aparecem na Ajuda como "Em breve": criar um workflow; criar um agente ou uma skill; colocar a skill no agente e o agente no workflow; configurar o comportamento; o que consome e o que produz; configurações e equipe. *(3.10: entregues, ver RN-133.)*
- **RN-130** *(3.9)* **Modo guia e modo demo.**
  - Com a squad pendente, o tour do cadastro roda **nas telas reais** (selo GUIA): a pessoa cadastra de verdade e o balão explica cada campo. "Salvar e continuar" e "Concluir" seguem quando o passo é salvo. Não há "Faça por mim".
  - Os outros tours, e o do cadastro aberto depois pela Ajuda, rodam no **modo demo** (RN-126), a partir de um cenário: squad pendente, squad pronta sem demandas, ou a tela inicial com DEMO-1 (Solution Design em revisão, com ⚠) e DEMO-2 (Discovery esperando você).
  - A squad da demo tem "Você (demo)", PO, e "Ana (demo)", num papel que o workflow do tour não usa: ninguém é TL, então qualquer membro aprova (RN-89), e a Ana pode abrir a trava.
  - Cada capítulo abre sozinho: o ponto de partida é o cenário do tour mais o efeito dos capítulos anteriores, montado na hora.
  - Na demo, a Ana edita com trava e publica a v2 do artefato; o PR da Implementação é simulado (#42, rascunho); uma v2 do workflow é publicada para mostrar a migração.
- **RN-131** *(3.9)* **Balão.** Mostra o modo (GUIA ou DEMO), o capítulo e "n de N", e **Sair · Voltar · Próximo**.
  - Passo que espera uma ação não tem Próximo, nem no lembrete da outra tela; na demo, tem **Faça por mim**, que executa a ação.
  - Voltar até um passo já cumprido mostra Próximo, em vez de seguir sozinho.
  - Passo com diálogo (Devolver, Pular): o balão entra no diálogo, explica o campo e fica fora da caixa, sem cobrir os botões.
  - No último passo: **Concluir** e, quando houver, **Próximo tour** (cadastro → tela inicial → demanda).
  - *(0.14.1)* Na outra tela, em vez do lembrete com os mesmos botões, só "Tour em andamento no painel" (ou na barra lateral) e **Mostrar o painel**, que reabre a tela do passo. Quando o elemento desce (ex.: linha nova na tabela), a tela rola para o balão continuar embaixo dele, em vez de pular para cima e cobrir o que a pessoa vai preencher; o passo pode pedir o balão acima (Equipe, para não cobrir **Adicionar membro**).
- **RN-132** *(3.9)* **Ajuda.** Item **Ajuda** no menu do painel (liberado mesmo com a squad pendente), ícone **?** no cabeçalho da sidebar e comando **"Ajuda: tours por funcionalidade"**.
  - Lista os tours por grupo (Primeiros passos, Demandas, Configuração), com a pergunta que cada um responde, os passos, a duração e o status: não visto, concluído ou parou no meio.
  - O tour da demanda lista os 9 capítulos, cada um com **Abrir**. Quem parou no meio vê **Continuar em "capítulo"**.
  - O **?** abre a Ajuda com "Para a tela em que você estava" no topo. A busca procura no título, na pergunta e nos capítulos.
  - A escolha passa a ser guardada por tour (concluído, ou o capítulo em que parou), nesta máquina; a da 0.12.0 é aproveitada.
- **RN-133** *(3.10)* **Tours de configuração.** Seis tours no painel, no modo demo, no grupo Configuração da Ajuda. Na squad da demo, "Você (demo)" é TL, porque publicar pede um TL (RN-35).
  - **Criar um workflow novo** (10 passos): a lista, o diálogo Criar workflow (copiar um workflow ou começar em branco), o rascunho salvo localmente, estágios e fases (paralelo, arrastar, limites), as propriedades, a validação ao vivo, publicar (changelog e TL), Duplicar e Arquivar, e o workflow padrão.
  - **Criar um agente ou uma skill** (12 passos): as três listas do catálogo; o formulário já preenchido com o "Revisor PIX" (chave e arquivo `.aidlc/agentes/…`, definição, tags de skills compatíveis, papéis sugeridos); salvar; criar a skill "Checklist PIX" com a tag que a liga ao agente; e o marketplace.
  - **Skill no agente, agente no workflow** (12 passos): a tag põe a skill ao alcance do agente; no rascunho do workflow, a pessoa cria uma fase no estágio Validação, escolhe o agente e as skills no seletor (a ordem é a prioridade), define quem executa e quem aprova e publica a v2.
  - **Configurar o comportamento** (12 passos): o resumo das capacidades no catálogo, a definição como arquivo no repositório, a referência das chaves, o cabeçalho (consome, produz, ferramentas, comandos, sinais, falha-volta-para), "## Quando sinalizar", o layout, o modelo preferido, o que é só da skill (ao-concluir, pull-request, por-aplicacao), a versão a cada salvamento e o que é da fase (opcional, "Pode seguir mesmo se falhar", conversa com o PO, orientação).
  - **O que consome e o que produz** (10 passos): o tipo de artefato como contrato; criar o tipo "Revisão PIX"; `consome:` e `produz:` na definição; as entradas extras da fase; o tipo e o arquivo do artefato; o aviso de entrada sem origem.
  - **Configurações e equipe** (9 passos): a squad, quem é você, a equipe, adicionar membro, criar um papel local, o repositório, o Teams e Restaurar exemplo (desligado na demo).
  - Os passos que pedem ação esperam o que a pessoa faz nas telas reais (o editor manda o rascunho inteiro, e o tour confere o resultado, não o clique) e têm "Faça por mim". Os formulários do catálogo abrem já preenchidos; o seletor de agente abre na fase nova.
  - A sequência "Próximo tour" segue: cadastro → tela inicial → demanda → os seis de configuração.
- **RN-134** *(3.11)* **Balão e destaque estáveis.** Correções da 0.14.1, vindas do uso:
  - **Faixas juntas.** As faixas da sidebar (Teams simulado, repositório do GitHub ou modo demo) ficam num só bloco, e o passo "Faixas de aviso" destaca todas.
  - **Uma tela por vez.** O balão aparece só na tela do passo. Na outra (sidebar ou painel) fica só "Tour em andamento no painel de configuração" (ou "na barra lateral"), o passo e o botão **Mostrar o painel** (ou **Mostrar a barra lateral**), que reabre a tela do passo. Sair, Voltar e Próximo ficam só no balão.
  - **Sem cobrir o que se preenche.** Quando o elemento destacado desce (por exemplo, linha nova na tabela de membros), a tela rola para o balão continuar embaixo dele, em vez de pular para cima e cobrir a linha nova. O passo pode pedir o balão acima do elemento: no cadastro, o passo Equipe põe o balão acima da tabela para não cobrir **Adicionar membro**.
  - Clicar em **Adicionar membro** não avança o tour; o texto do passo diz para preencher e depois clicar em Próximo.
- **RN-135** *(3.13)* **Corrigir a fase que falhou sem voltar fases.** Complementa RN-122:
  - **Mesma ação nos dois caminhos.** A fase "Falhou" pode ser executada de novo pela barra lateral, pelo aviso de falha e pelo chat (`/executar <demanda> <fase>`). Antes o chat recusava com "só fases prontas podem ser executadas".
  - **Onde falhou.** A tela mostra o agente ou a skill exata que falhou, inclusive quando o erro não vem de um sinal (por exemplo, mudanças que não puderam ser aplicadas no repositório, tempo esgotado do modelo). No detalhe da fase, o passo fica "Falhou", os anteriores "Concluído" e os seguintes "Não rodou".
  - **Retomar do passo que falhou.** A falha guarda um ponto de retomada: o rascunho do artefato antes do passo, os arquivos já gravados no repositório da máquina, os sinais e as pausas. **Retomar de <passo>** roda só dali em diante; **Executar do início** descarta o ponto. Não há ponto de retomada quando o erro acontece antes do primeiro passo, quando a demanda volta para outra fase, quando a fase roda por aplicação (RN-117) ou quando o rascunho passa de 250 KB: nesses casos a execução começa do início.
  - **Orientação para o agente.** **Com orientação…** abre um campo sem limite de tamanho; o texto vai inteiro para o modelo, como um pedido direto, na seção "Orientação de quem executou de novo (prioridade)", junto com o relatório da falha. No chat, o texto vai depois de `--`: `/executar PIX-201 implementacao -- use JUnit 5`. A orientação e o passo de onde a execução retomou ficam na proveniência do artefato.
  - **Log completo.** **Ver o log completo** abre um documento Markdown não salvo com onde e quando falhou, a causa, o motivo inteiro, todos os problemas (antes só os 3 primeiros), os comandos com o fim da saída, o diagnóstico do passo, a orientação usada e as linhas do log da execução (até 100 KB). O relatório que vai para o prompt também leva todos os problemas.
- **RN-136** *(3.14)* **Compilar e corrigir depois de gravar o código.** Complementa RN-106 e RN-112:
  - **Cabeçalho.** `compilar: <comando> | <comando>` numa skill (ou agente) com `ao-concluir: aplicar-no-workspace`. Vale o primeiro comando que serve ao projeto, pelo arquivo na raiz: `./mvnw` (mvnw), `mvn` (pom.xml), `./gradlew` (gradlew), `gradle` (build.gradle), `npm`/`yarn`/`pnpm` (package.json). Não depende de `executar-comando`: quem roda é a pipeline, com a mesma confirmação dos comandos.
  - **Por que não basta `comandos:`.** Os arquivos só são gravados depois que o modelo responde; um comando rodado pelo modelo no mesmo passo compila o código antigo, e um comando com código ≠ 0 já marca o passo como falha, sem chance de corrigir.
  - **Laço.** Depois de gravar: compila. Não compilou → o modelo recebe as linhas de erro, o fim do log e os arquivos citados (relativos à raiz), lê o código e devolve só os arquivos corrigidos, completos; a pipeline troca os blocos no rascunho (um bloco por arquivo), grava e compila de novo. Até 3 correções.
  - **Falha.** Continua sem compilar → o passo falha (causa código) com os erros e o log; os passos seguintes não rodam e dá para retomar do passo (RN-135). Sem JDK, Maven, Gradle, rede ou permissão → falha de ambiente, sem tentar corrigir. Comando não autorizado ou tempo esgotado → ambiente.
  - **Windows.** `./mvnw` e `./gradlew` rodam como `mvnw.cmd` e `gradlew.bat`.
  - **Exemplos da extensão.** Implementar mudança compila (`compile`) e Escrever testes compila os testes (`test-compile`).
- **RN-49** Abrir artefato no editor cria documento Markdown **não salvo**; nada é escrito no workspace do usuário.

### 5.5 Versão fixada e migração

- **RN-50** A demanda usa sempre a versão de workflow em que foi criada, inclusive agente e skills travados nessa versão.
- **RN-51** Migrar uma demanda para versão mais nova é ação explícita, com pré-visualização. Mapeamento por `phaseId`.
- **RN-52** Migração é bloqueada se: (a) alguma fase `approved`/`skipped` ou em `review` não existir no destino; (b) no destino, alguma fase concluída ficar num estágio posterior a uma fase não concluída da demanda (concluída "antes do tempo"); (c) alguma fase concluída passar a exigir entrada `required` que não está aprovada.
- **RN-53** Na migração: fases concluídas mantêm artefatos e status; fases em `review` mantêm o rascunho; o estágio atual passa a ser o primeiro estágio do destino com fase não concluída, cujas fases não concluídas ficam `ready`; estágios posteriores ficam `locked`. Evento `demand.migrated` registra origem, destino e fases novas.
- **RN-54** Não há migração em massa na PoC.

### 5.6 Workspace, equipe, notificações e reset

- **RN-60** Papéis builtin não podem ser removidos; papéis locais só se não estiverem em uso por membros, rascunhos ou versões publicadas não arquivadas.
- **RN-61** Membro: nome 2–80, papel existente, GitHub `^[A-Za-z0-9-]{1,39}$`, e-mail com formato válido. Dados fictícios; aviso para não usar dados reais.
- **RN-62** Handoffs, aprovações, rejeições e conclusões geram mensagem aos colaboradores **pelo Teams, em segundo plano**. A extensão não tem tela de mensagens (não existe Inbox). Na PoC o envio é simulado: nenhuma requisição de rede; a mensagem é registrada no canal de saída do VS Code "AI-DLC · Teams (simulado)", só para verificação. No produto final, o envio é real para o canal e as pessoas do papel de destino.
- **RN-63** Eventos: horário ISO UTC, exibição em horário local, retenção dos 500 mais recentes, sem dados sensíveis.
- **RN-64** Reset restaura a fixture após diálogo modal nativo. Estado inválido ao carregar: mensagem com opções "Restaurar exemplo" ou "Exportar estado bruto" (documento não salvo); nunca apagar automaticamente.

---

### 5.7 Colaboração pelo Git, devolução, travas e discovery conversacional (2.4)

| RN | Regra |
|---|---|
| RN-70 | Uma fase **aprovada ou pulada** do estágio atual ou de estágios anteriores pode ser **devolvida** pelo papel aprovador da fase (RN-87; até a 2.5, por qualquer membro), com motivo de 3 a 500 caracteres. A fase volta a `ready`, o estágio dela volta a ser o atual e a demanda volta a `active`. Para fases em revisão, continua valendo Rejeitar (RN-45). |
| RN-71 | Ao devolver, todas as fases dos estágios **posteriores** voltam a `locked`; execuções em andamento nelas são canceladas; seus artefatos ficam no histórico como **substituídos**; o último artefato da fase devolvida fica como **devolvido**, com quem e o motivo. Colaboradores são avisados pelo Teams (simulado). |
| RN-72 | Se a fase devolvida for conversacional, a conversa com o PO é reaberta para complemento; as respostas anteriores são mantidas. |
| RN-73 | Uma fase marcada como **conversacional** (no padrão: Discovery) só executa depois de a conversa com o PO ser **concluída**, com ao menos `min(3, perguntas do roteiro)` respostas do PO. A conversa acontece no chat `@aidlc` do Copilot (o agente faz uma pergunta por vez, aprofunda respostas vagas e propõe concluir quando o roteiro está coberto) ou, sem Copilot, num questionário na sidebar. A transcrição vai para o artefato e para `conversas/<fase>.md`. |
| RN-74 | O roteiro de uma fase conversacional tem de 1 a 15 perguntas, cada uma com 3 a 300 caracteres. É configurado no editor de workflow e faz parte da versão publicada. |
| RN-75 | Quem **começa a editar** um artefato (fase em revisão ou devolvida) pega uma **trava**: arquivo `locks/<ID>/<fase>.json` com autor, base (versão do artefato) e validade, enviado ao repositório. Editar o arquivo no VS Code pega a trava automaticamente. |
| RN-76 | A trava vale **2 horas**. Enquanto existir trava de outra pessoa, ninguém mais edita, aprova ou rejeita aquele artefato; só quem tem a trava a libera antes de expirar. Trava vencida é ignorada. |
| RN-77 | Salvar a edição (Ctrl+S, ou "Publicar nova versão") cria a **versão N+1** em rascunho, volta a fase para revisão e libera a trava, desde que a trava seja sua e a versão base ainda seja a última. Caso contrário, nada é publicado e o VS Code mostra o **diff** entre o repositório e a sua edição para mesclar. Autosave não publica versão. |
| RN-78 | Toda ação compartilhada faz `pull` antes e `commit + push` depois. Se chegaram mudanças da equipe antes da ação, ela é recusada com `STALE_STATE` e a tela atualiza. Se o push for recusado por conflito no mesmo arquivo, a ação local é desfeita, o estado é recarregado do repositório e o usuário recebe `CONFLICT`. |
| RN-79 | A extensão nunca pede, lê ou guarda credenciais. Falhas de acesso ao remoto aparecem como aviso; o commit fica local ("push pendente") e o envio é tentado na próxima sincronização. |
| RN-80 | Vão para o repositório: squad (sem "quem é você"), catálogo, workflows **publicados**, demandas, estado das fases, histórico de artefatos com decisões, conversas e travas. Ficam só na máquina: quem é você, rascunhos de workflow, eventos, progresso de execução em andamento. |
| RN-81 | Ao criar a primeira demanda (ou em Configurações → Repositório), a extensão **valida**: pasta aberta, git instalado, pasta é repositório, identidade do Git, remoto `origin` acessível (`ls-remote`), correspondência com o repositório cadastrado na squad, branch e estrutura `.aidlc/`. Sem pasta: oferece abrir pasta ou clonar. Sem git na pasta: oferece inicializar (teste local). Estrutura ausente: **cria** (commit + push). Estrutura presente: **reutiliza**, e os dados do repositório substituem os locais. Pastas com a estrutura conectam sozinhas ao abrir o VS Code. |
| RN-82 | Quem está conectado ao repositório recebe a **atualização de status das demandas a cada 60 s** (fetch + pull). Mudanças da equipe viram eventos ("Atualização da equipe: …") e um aviso no VS Code. |
| RN-83 | Depois do cadastro da squad, **toda ação compartilhada** (criar demanda, executar, aprovar, rejeitar, pular, devolver, editar artefato, conversar, publicar workflow, catálogo) exige repositório conectado; sem ele o host responde `REPO_REQUIRED` e a interface abre o diálogo de conexão e repete a ação ao conectar. Exceções, que funcionam antes de conectar: salvar configurações, membros e papéis, e concluir o cadastro. Ações só locais (rascunhos, busca no marketplace, abrir artefato, testar Teams) nunca exigem. |
| RN-84 | Se o remoto da pasta aberta for **diferente** do repositório cadastrado na squad, a validação falha (não é só aviso) e oferece duas saídas: **clonar** o repositório da squad numa pasta escolhida, ou **adotar** o remoto aberto e atualizar a squad. Nada é gravado antes da escolha. |
| RN-85 | Enquanto não houver repositório conectado, a sidebar mostra um **banner fixo** ("o estado está só nesta máquina") e o selo do repositório fica em alerta; o diálogo de conexão aparece ao concluir o onboarding e ao abrir o VS Code. Ao criar a estrutura, as demandas que existem só nesta máquina são **levadas para o repositório por padrão** (opção desmarcável). O chat `@aidlc` sem repositório responde apenas com o botão "Conectar ao repositório". Se o modelo escolhido no chat não estiver disponível, a extensão usa um modelo do Copilot e, sem nenhum, segue o roteiro. |

**Clone gerenciado (2.7, PoC 0.4.0).** As regras RN-81 e RN-84 foram escritas para a pasta aberta no VS Code e continuam valendo assim na 0.3.1. Na 0.4.0 o vínculo é só o cadastro da squad:

| RN | Regra |
|---|---|
| RN-92 | O repositório de artefatos da squad aceita `owner/repo` (GitHub) ou a URL de clone (https, ssh, `git@`, `file://` ou caminho local para teste). A extensão clona esse repositório numa pasta **dela** (`globalStorage/repos/<slug>-<hash>/`) e passa a usar só esse clone. A pasta aberta no VS Code não importa: o dev abre o repositório do código. Trocar o repositório no cadastro aponta para outro clone e pede nova conexão. Substitui, na 0.4.0, a validação de "pasta aberta" (RN-81) e a escolha clonar/adotar (RN-84). |
| RN-93 | O clone usa primeiro o `git` direto, sem prompt, com a credencial já salva na máquina (Keychain, gerenciador de credenciais, agente SSH). Só quando falta credencial ele tenta a API do Git do VS Code, que mostra o login (ex.: GitHub), com tempo limite de 5 min. Cada passo e cada falha ficam no canal de saída "AI-DLC · Git". Depois, todo Git roda em segundo plano **sem prompt**: HTTPS sem terminal e SSH em modo batch. Sem credencial, a operação falha com aviso em vez de travar esperando senha. A extensão continua sem pedir nem guardar senha ou token (RN-79). |
| RN-94 | O clone é **só da extensão**. Se ficar num estado que ela não sabe continuar (rebase ou merge pela metade, conflito ao integrar a equipe, `.git` danificado), a extensão **guarda antes** o que não foi publicado (arquivos de `.aidlc/` alterados e commits locais que não chegaram ao remoto, como diff), abre tudo como **documentos não salvos** com um aviso e volta o clone ao estado do remoto. "Clonar de novo" (Configurações → Repositório) faz o mesmo e baixa o repositório outra vez. Nada é descartado sem aviso. |
| RN-95 | O clone não aparece no explorador. Para o **Copilot Agent** editar artefatos, ou para usar a busca, o explorador e o histórico do Git, "Adicionar artefatos ao workspace" coloca o clone como pasta extra ("AI-DLC · artefatos"); "Abrir numa nova janela" abre o clone sozinho. A trava (RN-75..77) e a publicação ao salvar continuam valendo nos dois casos. Os botões da sidebar, `@aidlc /abrir` e `@aidlc /editar` funcionam sem nada disso. |

Estrutura no repositório:

```
.aidlc/
  README.md
  squad.json                      squad, papéis e membros
  catalog.json                    agentes e skills
  workflows/<chave>/workflow.json metadados
  workflows/<chave>/v<N>.json     versões publicadas (imutáveis)
  demands/<ID>/demand.json        demanda e versão fixada
  demands/<ID>/phases/<fase>.json estado, execução, histórico de artefatos e decisões
  demands/<ID>/artefatos/*.md     última versão de cada artefato (editável com trava)
  demands/<ID>/conversas/<fase>.md conversa com o PO
  locks/<ID>/<fase>.json          travas de edição
```

Chat `@aidlc` (Copilot): `/discovery <ID>` (conversa com o PO), `/status`, `/abrir <ID> [fase]` (abre o arquivo real do artefato), `/editar <ID> [fase] <pedido>` (pega a trava, o modelo reescreve, o usuário revisa e salva). O Copilot Edits/Agent também pode alterar os arquivos de `artefatos/` diretamente; as RN-75..77 valem igual.

### 5.8 Permissão por papel da fase (2.6)

Cada fase do workflow já tinha um papel executor e um aprovador (`executorRoleId`, `approverRoleId`), usados só em avisos e rótulos. A partir da 2.6 eles definem quem pode agir na fase. A pessoa é o membro indicado em "quem é você".

| RN | Regra |
|---|---|
| RN-86 | Só o **papel executor** da fase executa (`phase.run`), cancela (`phase.cancel`), edita o artefato (`artifact.lock`, `artifact.saveVersion`, edição do arquivo, `@aidlc /editar`) e conduz a conversa de discovery (`discovery.*`, chat e questionário). |
| RN-87 | Só o **papel aprovador** da fase aprova (`phase.approve`), rejeita (`phase.reject`) e devolve (`phase.reopen`). |
| RN-88 | Pular uma fase opcional (`phase.skip`) é permitido ao executor **ou** ao aprovador. |
| RN-89 | Se **nenhum membro** da squad tem o papel exigido, qualquer membro pode agir, e a interface avisa ("Ninguém com o papel X na squad"). Assim uma fase nunca fica sem dono. |
| RN-90 | Ver é livre: lifecycle, artefatos, histórico e conversas aparecem para todos. A interface mostra de quem é a vez em cada fase pronta ou em revisão ("Sua vez: revisar (TL)" ou "Vez do PO · Ana"), marca o card da demanda com **Sua vez** e desabilita os controles sem permissão, com o motivo no tooltip. |
| RN-91 | O host verifica a permissão **antes** das demais regras e recusa com `FORBIDDEN` e a frase do motivo ("Fase do TL para aprovar, rejeitar e devolver — você está como Dev"). A verificação vale para a sidebar, o chat `@aidlc` e a edição direta do arquivo no VS Code. A trava de edição (RN-75..77) continua valendo por cima: entre pessoas do mesmo papel, e entre quem edita e quem aprova. |

Limites conhecidos na PoC: "quem é você" é autodeclarado e fica só na máquina (RN-80), então a permissão organiza o fluxo mas não é controle de acesso; no produto final o papel viria do login (GitHub/SSO) e de proteção de branch/PR. Ausências (delegar ou assumir uma fase com justificativa) ficam em aberto (seção 12).

## 6. Ações (protocolo webview ↔ host)

Webview envia `{ requestId, action, payload, stateRevision }`. Host responde `{ type: 'state', requestId, state, revision }` ou `{ type: 'error', requestId, code, message }`. Host valida tipos, tamanhos, enumerações, IDs e regras antes de aplicar. Ações com `stateRevision` desatualizado retornam `STALE_STATE`.

| Grupo | Ação | Regras |
|---|---|---|
| Sessão | `ready` (resposta inclui `setupRequired`) | RN-65 |
| Onboarding | `setup.save(step, data)`, `setup.fillExample`, `setup.complete` | RN-65..69 |
| Demandas | `demand.create(title, workflowId)`, `demand.migrate(id, toVersion)` | RN-40/41, RN-51..53 |
| Execução | `phase.run`, `phase.cancel`, `phase.approve`, `phase.reject(note)`, `phase.skip(reason)`, `phase.reopen(reason)` (todas com `demandId, phaseId`) | RN-42..48, RN-55..57, RN-70..72, RN-86..88 |
| Colaboração | `artifact.lock`, `artifact.unlock`, `artifact.saveVersion(content, baseVersion, via)`, `discovery.ask(text)`, `discovery.answer(text)`, `discovery.answers(answers[])`, `discovery.complete`, `discovery.reopen` (todas com `demandId, phaseId`) | RN-73..77, RN-86 |
| Repositório | `repo.check`, `repo.init`, `repo.connect(adopt, includeLocal)`, `repo.sync` | RN-78..85 |
| Artefatos | `artifact.open(demandId, artifactId)` | RN-49 |
| Workflows | `workflow.create`, `workflow.duplicate`, `workflow.archive(publisherId)`, `draft.open`, `draft.update(stages)`, `draft.discard`, `draft.validate`, `draft.publish(changelog, publisherId)` | RN-10..35 |
| Catálogo | `agent.save`, `agent.deprecate`, `agent.remove`, `skill.save`, `skill.deprecate`, `skill.remove`, `item.duplicateAsLocal(id)` | RN-01..06 |
| Marketplace | `marketplace.search(query, kind, tags, verifiedOnly)`, `marketplace.install(listingId, recommendedSkillIds[])`, `marketplace.update(itemId)` | RN-07..09 |
| Workspace | `settings.save`, `role.save`, `role.remove`, `member.save`, `member.remove`, `teams.test`, `reset` | RN-60..64 |

Durante uma execução, o host envia mensagens `{ type: 'progress', demandId, phaseId, run }` (no máximo a cada 250 ms) para atualizar anéis e porcentagens sem recarregar o estado inteiro.

Códigos de erro: `VALIDATION`, `NOT_FOUND`, `INVALID_TRANSITION`, `IN_USE`, `CONFLICT`, `SETUP_REQUIRED`, `STALE_STATE`, `REPO_REQUIRED`, `FORBIDDEN` (2.6, papel sem permissão na fase), `PERSISTENCE_FAILED`, `UNKNOWN_ACTION`.

O estado enviado às webviews inclui `permissions[demandId][phaseId] = { execute, approve, skip }`, cada um com `{ ok, reason, unstaffed }`, calculado no host para o membro atual (RN-90).

Com a squad pendente, o host aceita apenas `ready`, `setup.*` e `reset`; qualquer outra ação retorna `SETUP_REQUIRED` (RN-65).

---

## 7. Fluxos

### 7.0 Primeiro uso: cadastro obrigatório da squad

```mermaid
flowchart TD
  A([Abrir a extensão]) --> B{Squad cadastrada?}
  B -->|Sim| Z([Demandas e demais funcionalidades])
  B -->|Não| C[Sidebar: boas-vindas; abas e comandos bloqueados]
  C --> D[Painel: onboarding]
  D --> E[Passo 1 Squad: nome, repositórios, canal, workflow padrão]
  E --> F[Passo 2 Equipe e papéis: membros, papéis, quem é você]
  F --> G[Passo 3 Revisar]
  D -.->|Preencher com squad de exemplo| G
  G --> H{RN-66 atendida? Nome, repo, workflow, 1 TL, você}
  H -->|Não| I[Erros junto ao campo; voltar ao passo] --> E
  H -->|Sim| J[Concluir: setupCompletedAt gravado]
  J --> Z
```

### 7.1 Ciclo de vida da demanda (estágios, guiado pela versão fixada)

```mermaid
flowchart TD
  A([Início]) --> B[Criar demanda: título + workflow]
  B --> C[Fixar na última versão publicada]
  C --> D[Fases do 1º estágio = ready]
  D --> E{Fases do estágio atual}
  E -->|para cada fase, em qualquer ordem| F[Executar agente simulado]
  F --> G[Artefato draft + proveniência]
  G --> H[Revisar no editor]
  H --> I{Decisão do aprovador}
  I -->|Rejeitar + nota| J[Só esta fase volta a ready] --> E
  I -->|Aprovar| K[Fase approved]
  E -->|Fase opcional: pular + justificativa| L[Fase skipped]
  K --> M{Estágio completo?}
  L --> M
  M -->|Não| W[Evento: aguardando fases irmãs] --> E
  M -->|Sim| X{Último estágio?}
  X -->|Não| N[Próximo estágio: todas as fases ready + handoff por papel] --> E
  X -->|Sim| O([Demanda done + conclusão para o time])
```

### 7.2 Máquina de estados da fase

```mermaid
stateDiagram-v2
  [*] --> locked
  locked --> ready: estágio anterior completo
  ready --> running: run (entradas obrigatórias aprovadas)
  running --> ready: cancelar ou interrupção
  running --> review: progresso 100%, artefato gerado
  review --> ready: reject (nota)
  review --> approved: approve
  ready --> skipped: skip (somente opcional)
  ready --> conversa: fase conversacional sem conversa concluída
  conversa --> ready: conversa concluída (mín. de respostas)
  review --> review: editar com trava e salvar (vN+1)
  approved --> ready: devolver (motivo)
  skipped --> ready: devolver (motivo)
  approved --> locked: estágio anterior devolvido
  approved --> [*]
  skipped --> [*]
```

Na 2.5: `conversa` é a espera pela conversa com o PO (RN-73); "devolver" vale para fases aprovadas ou puladas (RN-70); quando um estágio anterior é devolvido, as fases posteriores voltam a `locked` (RN-71).

Na 2.6, cada transição tem dono (RN-86..88): `run`, cancelar, conversa e "editar com trava" são do **executor**; `approve`, `reject` e "devolver" são do **aprovador**; `skip` é de qualquer um dos dois. Fluxo na seção 7.7.

### 7.3 Configurar workflow (rascunho → publicação)

```mermaid
flowchart TD
  A([Workflows]) --> B{Workflow existe?}
  B -->|Não| C[Criar: em branco, a partir de template ou duplicar]
  B -->|Sim| D[Abrir rascunho a partir da última versão]
  C --> E[Editor de workflow]
  D --> E
  E --> F[Adicionar / remover / reordenar estágios; mover fases entre estágios]
  E --> G[Configurar fase: papéis, agente, skills, entradas, artefato, opcional]
  G --> H[Selecionar agente no catálogo]
  H --> I[Skills filtradas por compatibilidade]
  F --> J[Validação contínua]
  I --> J
  J --> K{Erros?}
  K -->|Sim| E
  K -->|Não| L[Revisar diff + avisos]
  L --> M[Changelog + escolher TL responsável]
  M --> N[Publicar vN+1]
  N --> O([Novas demandas usam vN+1; existentes ficam fixadas])
```

### 7.4 Migração de demanda para nova versão

```mermaid
flowchart TD
  A([Lifecycle da demanda]) --> B[Banner: nova versão disponível]
  B --> C[Pré-visualizar mapeamento por phaseId]
  C --> D{RN-52 bloqueia?}
  D -->|Sim| E[Explicar motivo; manter versão atual]
  D -->|Não| F[Confirmar migração]
  F --> G[Aplicar RN-53 + evento demand.migrated]
```

### 7.4b Obter agentes e skills: criar ou instalar do marketplace

```mermaid
flowchart TD
  A([Catálogo ou Seletor de agente]) --> B{Como obter?}
  B -->|Criar| C[Formulário de agente/skill local, só metadados]
  B -->|Duplicar| D[Duplicar item existente como local]
  B -->|Buscar| E[Marketplace simulado: texto, tipo, tag, verificado]
  E --> F[Detalhe: publicador, versão, changelog, compatibilidade]
  F --> G{Key já existe no catálogo?}
  G -->|Sim| H[Bloqueado: CONFLICT; ver item existente]
  G -->|Não| I[Confirmar instalação + skills recomendadas]
  C --> J[Item no catálogo]
  D --> J
  I --> J
  J --> K([Disponível no seletor de agente e skills dos rascunhos])
```

### 7.5 Mapa de navegação

```mermaid
flowchart LR
  G0{Squad cadastrada?} -->|Não| OB[01 Boas-vindas → 02–04 Onboarding]
  OB --> D
  G0 -->|Sim| D
  subgraph Sidebar
    D[Demandas] --> L[Lifecycle]
    L --> AR[Artefatos]
    L --> AG[Agente da fase]
  end
  subgraph Painel amplo
    W[Workflows] --> WE[Editor de workflow]
    WE --> PS[Seletor de agente/skills]
    WE --> PB[Validar e publicar]
    C[Catálogo] --> MK[Marketplace]
    C --> CR[Criar agente/skill]
    PS --> MK
    S[Configurações e equipe]
  end
  L -->|Nova versão| M[Migrar demanda]
  D -->|Nova demanda| ND[Formulário + escolha de workflow]
```

Até a squad ser cadastrada, só o onboarding é acessível (RN-65). Depois, a sidebar foca no **trabalho** (demandas e execução). O painel amplo foca na **configuração** (workflows, catálogo, workspace), que precisa de largura. Ambos compartilham o mesmo estado via host.

### 7.6 Colaboração pelo Git (2.5)

Estes fluxos também devem ser levados ao FigJam (pendente pelo limite do plano Figma).

**Conectar e validar o repositório (RN-81, RN-83..85)** — fluxo da 0.3.1 (pasta aberta). Na 0.4.0 vale o fluxo do clone gerenciado, logo abaixo.

```mermaid
flowchart LR
  A["Ação compartilhada ou fim do onboarding"] --> B{"Repositório conectado?"}
  B -- "sim" --> Z["Executa a ação"]
  B -- "não" --> C["REPO_REQUIRED: abre diálogo de conexão"]
  C --> D{"Pasta aberta?"}
  D -- "não" --> D1["Abrir pasta ou clonar o repo da squad"]
  D -- "sim" --> E{"É repositório git?"}
  E -- "não" --> E1["Inicializar (teste local)"]
  E -- "sim" --> F{"Remoto igual ao da squad?"}
  F -- "não" --> F1["Erro: clonar o da squad ou adotar o aberto"]
  F1 -- "adotar" --> G
  F -- "sim" --> G{"Remoto acessível e branch ok?"}
  G -- "não" --> G1["Aviso de acesso: credenciais são do git do usuário"]
  G -- "sim" --> H{"Estrutura .aidlc/ existe?"}
  H -- "não" --> H1["Criar estrutura + levar demandas locais, commit e push"]
  H -- "sim" --> H2["Reutilizar: estado do repo prevalece"]
  H1 --> I["Conectado: repete a ação pendente"]
  H2 --> I
  I --> Z
```

**Conectar com clone gerenciado (2.7, RN-92..95, PoC 0.4.0)**

```mermaid
flowchart LR
  A["Ação compartilhada, fim do onboarding ou abrir o VS Code"] --> B{"Clone da extensão existe?"}
  B -- "não" --> C["Clonar o repo da squad (git direto; se faltar credencial, login pelo VS Code)"]
  C --> D{"Clonou?"}
  D -- "não" --> D1["Aviso: credenciais do Git desta máquina; tentar de novo"]
  D -- "sim" --> E
  B -- "sim" --> E{"Clone saudável?"}
  E -- "não" --> E1["Guarda edições e commits não publicados como documentos não salvos; volta ao remoto"]
  E1 --> F
  E -- "sim" --> F{"Remoto acessível, identidade e branch ok?"}
  F -- "não" --> F1["Checklist com o motivo; Clonar de novo"]
  F -- "sim" --> G{"Estrutura .aidlc/ existe?"}
  G -- "não" --> G1["Criar estrutura + levar demandas locais, commit e push"]
  G -- "sim" --> G2["Reutilizar: estado do repo prevalece"]
  G1 --> H["Conectado, com qualquer pasta aberta no VS Code"]
  G2 --> H
  H --> I["Opcional: adicionar artefatos ao workspace (Copilot Agent, busca)"]
```

**Ação compartilhada e sincronização de 60 s (RN-78, RN-82)**

```mermaid
flowchart LR
  A["Ação do usuário"] --> B["pull --rebase"]
  B --> C{"Chegou mudança da equipe?"}
  C -- "sim" --> C1["STALE_STATE: tela atualiza, usuário repete"]
  C -- "não" --> D["Aplica a ação no estado"]
  D --> E["Grava .aidlc/ e faz commit"]
  E --> F{"push aceito?"}
  F -- "sim" --> G["Pronto: equipe vê no próximo sync"]
  F -- "conflito" --> H["Desfaz o commit, recarrega do repo: CONFLICT"]
  F -- "sem acesso" --> I["Push pendente: tenta no próximo sync"]
  S["A cada 60 s: fetch + pull"] --> T{"Mudou algo?"}
  T -- "sim" --> U["Mescla com execuções locais e avisa: Atualização da equipe"]
```

**Editar artefato com trava (RN-75..77)**

```mermaid
flowchart LR
  A["Editar (sidebar, editor ou @aidlc /editar)"] --> B{"Trava de outra pessoa válida?"}
  B -- "sim" --> B1["Bloqueado: só leitura, decisões ocultas"]
  B -- "não" --> C["Pega a trava 2h: locks/ID/fase.json, push"]
  C --> D["Edita o arquivo em artefatos/"]
  D --> E{"Salvou manualmente?"}
  E -- "autosave" --> D
  E -- "sim" --> F{"Base ainda é a última versão?"}
  F -- "sim" --> G["Cria vN+1 em revisão, libera a trava"]
  F -- "não" --> H["Conflito: abre diff repo x edição"]
  C --> L["Liberar ou expirar"]
```

**Devolver fase (RN-70..72)**

```mermaid
flowchart LR
  A["Fase aprovada ou pulada"] --> B["Devolver + motivo"]
  B --> C["Fase volta a pronta; estágio dela vira o atual"]
  C --> D["Fases de estágios posteriores: bloqueadas, execuções canceladas"]
  D --> E["Artefatos posteriores: substituídos; o da fase: devolvido"]
  E --> F{"Fase conversacional?"}
  F -- "sim" --> G["Conversa reaberta para complemento"]
  F -- "não" --> H["Pronta para refazer"]
  G --> H
  H --> I["Commit, push e aviso no Teams (simulado)"]
```

**Discovery conversacional (RN-73, RN-74)**

```mermaid
flowchart LR
  A["Fase Discovery pronta"] --> B{"Canal"}
  B -- "chat" --> C["@aidlc /discovery ID"]
  B -- "sidebar" --> D["Questionário"]
  C --> E["Modelo escolhe a próxima pergunta do roteiro"]
  E --> F["PO responde: grava em conversas/discovery.md"]
  F --> G{"Roteiro coberto ou PO pede concluir?"}
  G -- "não" --> E
  D --> G
  G -- "sim" --> H{"Mínimo de respostas?"}
  H -- "não" --> E
  H -- "sim" --> I["Conversa concluída"]
  I --> J["Gerar história: Copilot ou simulado, com a transcrição"]
  J --> K["Artefato em revisão"]
```

### 7.7 Quem pode agir na fase (2.6)

```mermaid
flowchart LR
  A["Ação na fase (sidebar, chat @aidlc ou editor)"] --> B{"Membro atual tem o papel exigido?"}
  B -- "executar, editar, conversar" --> C{"É o papel executor?"}
  B -- "aprovar, rejeitar, devolver" --> D{"É o papel aprovador?"}
  B -- "pular" --> E{"Executor ou aprovador?"}
  C -- "não" --> N{"Alguém da squad tem o papel?"}
  D -- "não" --> N
  E -- "não" --> N
  N -- "sim" --> X["FORBIDDEN: botão desabilitado com o motivo; 'Vez do PAPEL · nomes'"]
  N -- "não" --> OK["Permitido, com aviso 'ninguém com o papel'"]
  C -- "sim" --> OK
  D -- "sim" --> OK
  E -- "sim" --> OK
  OK --> T{"Trava de outra pessoa válida? (RN-76)"}
  T -- "sim" --> Y["CONFLICT: espera publicar, liberar ou expirar"]
  T -- "não" --> R["Regras da transição (RN-42..48, RN-70..77)"]
```

### 7.8 Aviso pessoal no Teams a cada movimentação (3.6, RN-121)

```mermaid
flowchart LR
  A["Movimentação do card: criar, aprovar, rejeitar, devolver, handoff, pausa, PR"] --> B["Evento com demanda, fase e próxima ação"]
  B --> C{"Próxima ação é de quem?"}
  C -- "fase com trava" --> D["Quem tem a trava"]
  C -- "executar" --> E["Membros com o papel executor"]
  C -- "revisar ou aprovar" --> F["Membros com o papel aprovador"]
  C -- "ninguém com o papel" --> G["Só o canal: ninguém com o papel X"]
  D --> H{"Já avisado desta movimentação?"}
  E --> H
  F --> H
  H -- "sim, veio do sync" --> Z(("sem aviso"))
  H -- "não" --> I["Tira quem fez a ação"]
  I --> J["Mensagem pessoal: PIX-201 está com você"]
  J --> K["Botões: Abrir no VS Code e Ver artefato"]
  B --> L["Resumo no canal da squad (RN-62)"]
```

### 7.9 Definições dos agentes e skills vindas do repositório (3.5, RN-120)

```mermaid
flowchart LR
  A["Pull ou conexão com o repositório da squad"] --> B{"catalog.json no formato arquivos-v1?"}
  B -- "não: repositório 0.9 ou anterior" --> C["Migração única: grava agentes/ e skills/ e tira o texto do catalog.json"]
  C --> D["Commit e push"]
  B -- "sim" --> E["Lê .aidlc/agentes/*.md e .aidlc/skills/*.md"]
  D --> E
  E --> F{"Item do catálogo tem arquivo?"}
  F -- "sim" --> G["Definição = o arquivo"]
  F -- "não" --> H["Sem definição: o modelo recebe só o resumo"]
  E --> I{"Arquivo sem item?"}
  I -- "sim" --> J["Vira item local do catálogo"]
  G --> K["A fase usa a definição na próxima execução"]
  L["Squad edita o .md e faz push"] --> A
```

### 7.10 Cancelar demanda (3.4, RN-118)

```mermaid
flowchart LR
  A["Lifecycle: Cancelar demanda"] --> B{"TL ou PO? (ou ninguém com esses papéis)"}
  B -- "não" --> X["FORBIDDEN com o motivo"]
  B -- "sim" --> C{"Alguma fase executando?"}
  C -- "sim" --> Y["Recusado: espere terminar"]
  C -- "não" --> D["Diálogo: digite a chave e, se quiser, o motivo"]
  D --> E{"Chave confere?"}
  E -- "não" --> D
  E -- "sim" --> F["Botão em gravação (RN-119)"]
  F --> G["Apaga demanda, fases, artefatos, conversas e travas num commit"]
  G --> H["canceledDemands em squad.json; a chave não volta"]
  H --> I["Aviso a quem estava com o card e ao canal (RN-121)"]
```

### 7.11 Falha, atenção e volta para a fase indicada (3.7, RN-122 a RN-124)

```mermaid
flowchart TD
  A["Passo do agente ou skill termina"] --> B{"Comando com código ≠ 0,<br/>recusado ou sem tempo?"}
  B -- "sim" --> F["FALHA (a extensão decide)"]
  B -- "não" --> C{"Linha SINAL:"}
  C -- "falha" --> F
  C -- "atencao" --> W["Guarda a advertência<br/>(agente/skill e motivo)"]
  C -- "ok ou sem linha" --> N["Próximo passo"]
  W --> N
  N --> R["Fase em revisão<br/>⚠ se houver advertência"]
  F --> S["Passos seguintes não rodam<br/>artefato 'Falhou' com o log"]
  S --> O{"Fase marcada<br/>'Pode seguir mesmo se falhar'?"}
  O -- "sim" --> P["Falhou (marcada)<br/>o estágio fecha"]
  O -- "não" --> Q{"Causa código e<br/>falha-volta-para?"}
  Q -- "não" --> X["Fase 'Falhou'<br/>próximo estágio bloqueado<br/>Retomar ou Executar de novo<br/>leva o log (7.14)"]
  Q -- "sim" --> L{"Já voltou 3 vezes<br/>por este item?"}
  L -- "sim" --> X
  L -- "não" --> V["Volta para a fase indicada<br/>seguintes bloqueadas<br/>relatório 'Falha a corrigir'"]
  V --> T["Aviso no Teams para quem executa (RN-121)"]
```

### 7.12 Tour guiado com modo demo (3.8, RN-125 a RN-128)

```mermaid
flowchart TD
  A["Abre a sidebar"] --> B{"Escolha guardada<br/>nesta máquina?"}
  B -- "nova ou 'Agora não'" --> C["Faixa: Fazer o tour ·<br/>Agora não · Não mostrar de novo"]
  B -- "recusou, concluiu ou saiu" --> Z["Sem faixa<br/>(reabre pelo comando ou Configurações)"]
  C -- "Agora não" --> Y["Some nesta sessão<br/>volta na próxima"]
  C -- "Não mostrar de novo" --> Z
  C -- "Fazer o tour" --> D["Liga a demo em memória<br/>DEMO-001, selo DEMO"]
  D --> E["Passo: abre a tela,<br/>destaca o elemento, balão"]
  E --> F{"Passo pede ação?"}
  F -- "não" --> G["Próximo / Voltar"]
  F -- "sim" --> H["Pessoa clica no botão real<br/>(Executar, Aprovar…)"]
  H --> I["Respostas roteirizadas:<br/>advertência, falha do build, correção"]
  I --> J["Estado esperado → segue sozinho"]
  G --> K{"Último passo?"}
  J --> K
  K -- "não" --> E
  K -- "sim: Concluir" --> L["Descarta a demo<br/>telas voltam ao estado real"]
  E -- "Sair do tour ou Esc" --> L
```

### 7.13 Tours por funcionalidade e Ajuda (3.9, RN-129 a RN-132; 3.11, RN-134)

```mermaid
flowchart TD
  A["Abre a sidebar"] --> B{"Squad cadastrada?"}
  B -- "não" --> C["Faixa: tour do cadastro"]
  B -- "sim" --> D["Faixa: tour da tela inicial"]
  H["Ajuda: menu do painel,<br/>ícone ? ou comando"] --> I["Escolhe um tour<br/>ou um capítulo"]
  C -- "Fazer o tour" --> G["Modo guia: telas reais<br/>(selo GUIA)"]
  I -- "cadastro com a squad pendente" --> G
  D -- "Fazer o tour" --> E["Modo demo: cenário pronto<br/>(selo DEMO)"]
  I -- "os outros" --> E
  E --> F["Capítulo: cenário + efeito<br/>dos capítulos anteriores"]
  G --> P["Passo: abre a tela,<br/>destaca, balão"]
  F --> P
  P --> Q{"Espera uma ação?"}
  Q -- "não" --> R["Próximo / Voltar"]
  Q -- "sim" --> S["Pessoa faz no botão real<br/>ou Faça por mim (demo)"]
  S --> T{"Abre diálogo?"}
  T -- "sim" --> U["Balão dentro do diálogo,<br/>fora da caixa"]
  T -- "não" --> V["Estado esperado → segue"]
  U --> V
  R --> W{"Último passo?"}
  V --> W
  W -- "não" --> P
  W -- "sim" --> X["Concluir ou Próximo tour<br/>(guarda o status por tour)"]
  P -- "Sair ou Esc" --> Y["Guarda o capítulo<br/>Ajuda oferece Continuar"]
  P -- "passo na outra tela" --> Z["Na tela atual, só o aviso:<br/>Tour em andamento + Mostrar o painel"]
  Z -- "Mostrar o painel" --> P
  P -- "elemento desce<br/>(linha nova)" --> AA["Rola a tela: o balão segue<br/>embaixo, sem cobrir o que se preenche"]
```

### 7.14 Corrigir a fase que falhou sem voltar fases (3.13, RN-135)

```mermaid
flowchart TD
  A["Passo falha: sinal, comando<br/>ou erro ao aplicar o código"] --> B["Tela mostra o agente ou a skill exata<br/>anteriores Concluído, seguintes Não rodou"]
  B --> C{"Erro antes do 1º passo, volta para outra fase,<br/>por aplicação ou rascunho > 250 KB?"}
  C -- "não" --> D["Guarda o ponto de retomada:<br/>rascunho antes do passo, arquivos gravados,<br/>sinais e pausas"]
  C -- "sim" --> E["Sem ponto: a próxima execução<br/>começa do início"]
  D --> F{"Quem executa escolhe<br/>(sidebar, aviso ou chat /executar)"}
  E --> F
  F -- "Retomar de passo" --> G["Roda só dali em diante"]
  F -- "Executar do início" --> H["Descarta o ponto<br/>agente e todas as skills"]
  F -- "Com orientação…<br/>(sem limite)" --> I["Texto inteiro no prompt:<br/>Orientação de quem executou de novo"]
  I --> G
  I --> H
  G --> J["Relatório da falha<br/>com todos os problemas vai junto"]
  H --> J
  J --> K["Em revisão; a orientação e o passo<br/>retomado ficam na proveniência"]
  B --> L["Ver o log completo: motivo, problemas,<br/>comandos, diagnóstico, orientação<br/>e log da execução"]
```

---

## 8. UX/UI

Direção obtida com a skill **ui-ux-pro-max** (`--design-system`, densidade 8, variância 3, motion 2):

- Padrão: **App Shell** — navegação lateral, barra de filtros, faixa de status, lista principal e painel de detalhe.
- Estilo: **Minimalismo / Swiss** — superfícies neutras, bordas 1px, hierarquia tipográfica clara, badges semânticos.
- Paleta de referência (dark-first): fundo `#0F172A`, card `#1B2336`, muted `#272F42`, borda `#475569`, texto `#F8FAFC`, texto secundário `#94A3B8`, ação/sucesso `#22C55E`, destrutivo `#EF4444`. Na **0.3.1** a extensão mapeia para `--vscode-*`; na **0.4.0** usa os tokens do Figma literalmente (ver 8.2 e D-16).
- Tipografia: IBM Plex Sans (texto) e JetBrains Mono (IDs, chaves, versões). Na 0.3.1, `--vscode-font-family` e `--vscode-editor-font-family`; na 0.4.0, as duas fontes vão empacotadas na extensão (`media/fonts`, woff2, subconjunto latino, licença SIL OFL 1.1), sem CDN.
- Ícones: Lucide 24px, traço 2, exibidos a 12–16px (0.4.0; a 0.3.1 usa ícones próprios de 16px).
- Densidade: grid 4/8px, espaçamento 8–32px. Movimento: transições de 150–200ms, respeitar `prefers-reduced-motion`.

### 8.1 Regras de UX aplicadas

| Regra (ui-ux-pro-max) | Aplicação |
|---|---|
| Dragging Movements (WCAG 2.5.7) | Reordenar fases e skills por arrastar **e** por botões Mover para cima/baixo |
| Progress Indicators | Lifecycle mostra "Estágio 3 de 7" e barra de progresso; cada fase, agente e skill em execução mostra anel determinado com porcentagem |
| Confirmation Dialogs | Reset, descartar rascunho, remover fase, migrar demanda e publicar pedem confirmação |
| Confirmation Messages | Toast após salvar, publicar, aprovar |
| Empty States | Toda lista vazia explica e oferece ação ("Nenhum workflow. Criar a partir do AI-DLC Padrão") |
| Visible labels / erro junto ao campo | Formulários com label visível e erro abaixo do campo; resumo de erros no topo da validação |
| Status não depende só de cor | Badges com ícone + texto (Bloqueada, Pronta, Em revisão, Aprovada, Pulada) |
| Foco visível e navegação por teclado | Anel de foco de 2px (`--vscode-focusBorder` na 0.3.1, token `focus` na 0.4.0), ordem de tab lógica, atalhos documentados |
| Controles desabilitados explicam o motivo | Botões sem permissão de papel ficam desabilitados com o motivo no tooltip e uma linha "Vez do PAPEL · nomes" na fase (RN-90) |

### 8.2 Tokens e componentes

Tokens da coleção `Tokens` do Figma (modo Dark) e como cada PoC os aplica:

| Token Figma | Valor (Dark) | 0.4.0 (`aidlc-workbench-figma`) | 0.3.1 (`aidlc-workbench`) |
|---|---|---|---|
| bg | `#0F172A` | `--bg` | `--vscode-sideBar-background` / `--vscode-editor-background` |
| surface | `#1B2336` | `--surface` | `--vscode-editorWidget-background` |
| muted | `#272F42` | `--muted` | `--vscode-input-background` |
| border / border-strong | `#334155` / `#475569` | `--border` / `--border-strong` | `--vscode-widget-border` / `--vscode-input-border` |
| fg / fg-muted | `#F8FAFC` / `#94A3B8` | `--fg` / `--fg-muted` | `--vscode-foreground` / `--vscode-descriptionForeground` |
| accent / on-accent | `#22C55E` / `#0F172A` | `--accent` / `--on-accent` | `--vscode-button-background` / `--vscode-button-foreground` |
| info / warning / danger | `#60A5FA` / `#F59E0B` / `#EF4444` | `--info` / `--warning` / `--danger` | `--vscode-progressBar-background` / `--vscode-editorWarning-foreground` / `--vscode-errorForeground` |
| accent-soft / info-soft / warning-soft / danger-soft | `#14532D` / `#1E3A5F` / `#422006` / `#450A0A` | `--*-soft` | `color-mix` da cor com transparência |
| focus | `#60A5FA` | `--focus` (2px) | `--vscode-focusBorder` |

Espaçamento 4/8/12/16/24/32; raios 4 (controles), 6 (cartões), 8 (diálogos), 999 (pílulas). Componentes da página `00 Fundamentos & Componentes` reproduzidos na 0.4.0: Button (Primary, Secondary, Ghost, Danger), IconButton, Badge (ícone 12 + texto 11), Input e Select (com chevron), Checkbox, Toggle, Tab, NavItem, SkillChip, PhaseRow com drill-down, Toast, LocalBanner e o chip do repositório. Na 0.4.0 o texto do LocalBanner passou a ser "Teams simulado · avisos aparecem no canal de saída do VS Code", porque desde a 0.3 a extensão usa o Git e o Copilot de verdade.

Na 0.4.0 a sidebar segue a estrutura do Figma: cabeçalho "AI-DLC WORKBENCH" com o chip do repositório e dois IconButtons (abrir configuração no painel e configurações), abas **Demandas · Lifecycle · Artefatos · Agente** (as três últimas habilitam com uma demanda aberta) e o LocalBanner. Workflows, Catálogo, Marketplace e Configurações ficam só no painel, num trilho de 200px.

### 8.3 Telas (especificação para o Figma)

Larguras de referência: **sidebar 360px**, **painel 1280×800px**.

| # | Tela | Local | Conteúdo-chave | Regras |
|---|---|---|---|---|
| 01 | Boas-vindas (squad pendente) | Sidebar | Explica que a squad precisa ser cadastrada; abas visíveis porém bloqueadas (cadeado); CTA Cadastrar squad (abre o painel); passos do onboarding | RN-65 |
| 02 | Onboarding · 1 Squad | Painel | Stepper 1-2-3; nome da squad, repositório de artefatos, Harness, OKF, branch, canal Teams, simulação, workflow padrão; "Preencher com squad de exemplo"; navegação do painel bloqueada | RN-65..67 |
| 03 | Onboarding · 2 Equipe e papéis | Painel | Tabela de membros (nome, papel, GitHub, e-mail), papéis, seleção de "você", checklist ao vivo (ao menos 1 TL, você indicado), aviso de dados fictícios | RN-61, RN-66, RN-67 |
| 04 | Onboarding · 3 Revisar e concluir | Painel | Resumo dos passos com Editar, checklist de RN-66 com status, Concluir cadastro | RN-66, RN-67 |
| 05 | Repositório — sem conexão e remoto divergente | Sidebar (modal) | Selo "sem repositório" no cabeçalho; banner fixo com Conectar; diálogo com lista de verificações (pasta, git, identidade, branch, remoto ✗, estrutura); Clonar o repo da squad / Usar o remoto aberto e atualizar a squad / Cancelar; nota de credenciais. **0.4.0 (2.7):** sem "pasta aberta" nem "adotar"; o diálogo explica que a extensão guarda o próprio clone e oferece só "Clonar {repo}"; com o clone inválido, "Clonar de novo" | RN-79, RN-81, RN-84, RN-85, RN-92..94 · Figma ✓ (variante 2.7 pendente) |
| 06 | Repositório — validar e criar/reutilizar | Sidebar (modal) | Verificações ok; árvore da estrutura `.aidlc/`; "Levar as demandas desta máquina" marcado; Criar estrutura e conectar; nota de reutilização | RN-80, RN-81, RN-85 · Figma ✓ (0.4.0: primeira verificação vira "Clone da extensão", com o caminho) |
| 07 | Demandas | Sidebar | Busca, filtro por workflow/status, cards (ID, título, workflow@vN, estágio atual e suas fases, progresso, papéis responsáveis), botão Nova demanda, selo "Local · Simulado" | RN-40, RN-48 |
| 08 | Nova demanda | Sidebar | Título, seletor de workflow publicado (versão, nº de estágios e fases), prévia por estágio com fases paralelas marcadas, Criar | RN-40, RN-41 |
| 09 | Lifecycle (linear) | Sidebar | Cabeçalho da demanda, "Estágio 3 de 7", lista de fases com botão de drill-down em cada uma; fase atual executando com anel e %, expandida mostrando agente e skills com seus anéis; Cancelar execução; handoff; banner de nova versão | RN-42..48, RN-51, RN-55..57 |
| 10 | Lifecycle (estágio paralelo) | Sidebar | Estágio atual com 2 fases executando ao mesmo tempo, cada uma com seu anel e %; drill-down de uma aberto (agente + skills); fases concluídas expansíveis com 100%; aviso de fechamento do estágio | RN-41, RN-44..46, RN-55..57 |
| 11 | Discovery conversacional (fase) | Sidebar | Fase Discovery expandida com bloco "Conversa com o PO" (progresso x de y, mín.), última pergunta e resposta; Conversar no chat @aidlc / Questionário / Gerar história | RN-73, RN-74 · Figma ✓ |
| 12 | Questionário do discovery | Sidebar | Perguntas do roteiro com campo de resposta e autor/horário; progresso; Concluir conversa / Salvar respostas / Voltar | RN-73 · Figma ✓ |
| 13 | Agente da fase | Sidebar | Agente e skills da versão fixada, entradas obrigatórias e seu status, aviso de simulação, Gerar artefato de teste | RN-42, RN-43 |
| 14 | Revisão do artefato | Sidebar | Artefato draft, proveniência (agente, skills, versão), histórico de versões, Abrir no editor, Aprovar / Rejeitar com nota | RN-44, RN-45, RN-49 |
| 15 | Fase em revisão com trava | Sidebar | Arquivo e versão do artefato; linha de trava de outra pessoa (decisões bloqueadas) e variante "sua trava" (Publicar edição / Abrir / Liberar); Devolver nas fases concluídas; nota do sync de 60 s | RN-70, RN-75..77, RN-82 · Figma ✓ |
| 16 | Artefato — versões, trava e conflito | Sidebar | Origem (Copilot/simulado/editor); trava própria; cartão de conflito com Abrir diff / Descartar; lista de versões com Substituída/Devolvida; prévia; Aprovar/Reprovar | RN-75..78 · Figma ✓ |
| 17 | Devolver fase | Sidebar (modal) | Texto do que acontece; aviso das fases que voltam a bloqueadas; motivo obrigatório; Devolver fase (destrutivo) / Cancelar; badges Devolvida, Substituída, Travada | RN-70..72 · Figma ✓ |
| 18 | Migrar demanda | Sidebar (modal) | Contexto (versão atual, migração opcional) → resumo do que muda (Nova / Alterada / Movida) → garantia "nada que você já fez se perde" → workflow agrupado por estágio, com o estado de cada fase em destaque menor → regra de bloqueio → Manter na v1 / Migrar | RN-50..53 |
| 19 | Chat do Copilot `@aidlc` | Chat do VS Code | `/discovery` com uma pergunta por vez e registro em `conversas/`; botões de acompanhamento; lista de comandos; estado sem repositório | RN-73, RN-85 · Figma ✓ |
| 20 | Workflows | Painel | Tabela: nome, versão publicada, rascunho, nº fases, demandas ativas, padrão; ações Criar, Duplicar (workflow derivado), Editar, Arquivar | RN-10, RN-24, RN-34 |
| 21 | Editor de workflow | Painel | Coluna esquerda: estágios ordenáveis com suas fases (adicionar estágio, adicionar fase ao estágio, mover fase entre estágios); centro: propriedades da fase selecionada (nome, chave, papéis, agente, skills, entradas, artefato, opcional, orientação); direita: painel de validação ao vivo | RN-12..24 |
| 22 | Editor de workflow — conversa com o PO | Painel | Na fase: Agente; toggle "Conversa com o PO antes de executar"; roteiro (uma pergunta por linha); limites; diff "roteiro alterado" | RN-73, RN-74 · Figma pendente |
| 23 | Seletor de agente e skills | Painel (drawer) | Busca, filtro por origem/tags, cards de agente; ao escolher, lista de skills compatíveis com checkbox e ordenação | RN-02, RN-05, RN-15 |
| 24 | Validar e publicar | Painel (modal) | Erros/avisos com link para o campo, diff vs. versão anterior, changelog, escolha do TL responsável, Publicar vN+1 | RN-30..35 |
| 25 | Catálogo | Painel | Abas Agentes / Skills, origem (builtin/local/marketplace), versão, uso, status, "Atualização disponível"; ações Criar agente/skill, Buscar no marketplace, Duplicar como local | RN-01..09 |
| 26 | Marketplace | Painel | Busca, filtros (tipo, tag, verificado), resultados com publicador e "Instalado"; drawer de detalhe com changelog, compatibilidade, skills recomendadas e Instalar; selo SIMULADO | RN-07..09 |
| 27 | Criar agente local | Painel | Formulário: chave, nome, descrição, versão 0.1.0, papéis sugeridos, tags de skills compatíveis, prévia das skills compatíveis; aviso "somente metadados" | RN-01, RN-02, RN-06 |
| 28 | Configurações e equipe | Painel | Edição da squad já cadastrada: workspace (nome, repos, branch, canal, simulação, workflow padrão), papéis, membros, você, Testar Teams, Restaurar exemplo (volta ao onboarding) | RN-60..64, RN-68, RN-69 |
| 29 | Configurações — Repositório Git | Painel | Repo e branch da squad; situação (pasta, identidade, último sync, commits pendentes); Sincronizar agora / Verificar novamente / Trocar repositório; nota de credenciais | RN-79..83 · Figma pendente **0.4.0 (2.7):** linha "Clone da extensão" no lugar de "Pasta"; Clonar repositório da squad / Clonar de novo; bloco "Ver os artefatos fora da barra lateral" com Adicionar artefatos ao workspace / Abrir numa nova janela (RN-92..95) |
| M1 | Aviso no Teams · "está com você" | Teams (chat pessoal) | Cartão do bot AI-DLC: "PIX-201 está com você", o que fazer, fase e estágio, quem moveu e por quê, trava; botões Abrir no VS Code e Ver artefato; variações Revisar, Executar, Rejeitada (com motivo) e Pausa para conferência | RN-121 · plugin `figma-plugin-mvp1/` |
| M2 | Catálogo — definição no repositório | Painel | Detalhe do item com "Definição · .aidlc/skills/<chave>.md no repositório da squad"; item de exemplo com Editar habilitado; item sem arquivo com "Sem definição: crie .aidlc/…" | RN-120 · plugin |
| M3 | Lifecycle — cancelar demanda | Sidebar | Zona "Cancelar demanda" no fim do Lifecycle; diálogo que pede a chave e o motivo, com Confirmar desabilitado até a chave conferir | RN-118 · plugin |
| M4 | Botão em gravação | Sidebar | Botão desabilitado com indicador e `aria-busy`; barra "Gravando no repositório…" para ações de diálogo | RN-119 · plugin |
| M6 | Tour guiado e modo demo | Sidebar e painel | Faixa de aceite no topo da sidebar (Fazer o tour · Agora não · Não mostrar de novo); selo DEMO no lugar do chip do repositório e faixa "Modo demo" com Sair do tour; balão com "Passo n de 13", título, texto, aviso "Clique em…" nos passos de ação e Sair do tour · Voltar · Próximo/Concluir; destaque em volta do elemento; lembrete compacto na sidebar quando o passo está no painel; botão Fazer o tour em Configurações | RN-125..128 |
| M7 | Tours por funcionalidade e Ajuda (3.10: grupo Configuração com os seis tours; balão no editor do workflow e no seletor de agente) | Sidebar e painel | Faixa do cadastro (squad pendente) ou da tela inicial; balão com selo GUIA ou DEMO, capítulo e "n de N", "Faça por mim" nos passos de ação da demo e "Próximo tour" no fim; balão dentro do diálogo (Devolver, Pular) fora da caixa; tela Ajuda com busca, "Para a tela em que você estava", grupos, status, capítulos com Abrir, "Continuar em…" e os de configuração "Em breve"; ícone ? no cabeçalho da sidebar; Voltar na revisão do cadastro | RN-129..132 |
| M5 | Fase "Falhou" e advertência | Sidebar (lifecycle e card) | Estado "Falhou" em vermelho com o motivo, o passo e "A demanda voltou para…" ou "o próximo estágio não é liberado"; botões Executar de novo e Ver o log da falha. Ícone ⚠ ao lado do estado, com o texto ao passar o mouse ("Skill Avaliar riscos: 3 riscos altos…"). No artefato: faixa vermelha da falha, lista de advertências e "Corrige a falha de…". No editor do workflow: caixa "Pode seguir mesmo se falhar" e a linha "Sinais" nas capacidades da fase | RN-122..124 |
| M5b–M5d | Corrigir a fase que falhou (3.13) | Sidebar, diálogo, chat e editor | M5b: faixa com a skill exata, **Retomar de \<skill\>**, **Executar do início**, **Com orientação…** e **Ver o log completo**; detalhamento com Concluído / Falhou / Não rodou. M5c: diálogo com a orientação sem limite e "Por onde começar"; no chat, `/executar CORE-3 implementacao -- …`. M5d: documento "Log da falha" não salvo | RN-135 |

Numeração anterior (até a 2.5), para quem tiver links ou anotações antigas: 00→01, 00a→02, 00b→03, 00c→04, 14→05, 14b→06, 01→07, 02→08, 03→09, 03b→10, 15→11, 15b→12, 05→13, 04→14, 16→15, 18→16, 17→17, 13→18, 19→19, 07→20, 08→21, 08b→22, 09→23, 10→24, 11→25, 11b→26, 11c→27, 12→28, 12b→29. A antiga 06 (Inbox) foi removida pela D-10.

Estados obrigatórios por tela: vazio, erro, carregando (apenas se houver espera real do host), somente leitura (itens builtin), e foco de teclado.

**Estados de permissão por papel (2.6, RN-86..91), pendentes no Figma**, já implementados na 0.4.0:
- 07 Demandas: selo **Sua vez** no card quando o membro atual pode executar ou revisar uma fase do estágio atual.
- 09/10 Lifecycle: linha "Sua vez: executar (TL)" em verde ou "Vez do PO · Ana" com cadeado, abaixo de cada fase pronta ou em revisão; botões sem permissão desabilitados com o motivo; "Revisar artefato" vira "Ver artefato" para quem não aprova.
- 11/12 Discovery: para quem não é o executor, nota "você pode acompanhar a conversa, mas não responder"; campos e botões ocultos ou desabilitados.
- 14 Revisão do artefato: para quem não é o aprovador, nota com o motivo e quem decide, no lugar de Aprovar/Rejeitar.
- 19 Chat: `/discovery` e `/editar` respondem com o motivo quando o papel não permite.

---

## 9. Arquitetura (atualização)

```mermaid
flowchart LR
  U[Usuário] --> W[Webview: sidebar + painel]
  W <-->|postMessage + requestId| H[Extension Host]
  H --> Q[Fila de mutações]
  Q --> C[Core]
  subgraph Core [Core sem vscode/DOM]
    WF[workflow: rascunho, validação, publicação, diff]
    CT[catalog: agentes, skills, compatibilidade]
    LC[lifecycle: transições guiadas pela versão fixada]
    MG[migration]
    AS[agent simulator: progresso por passo + templates locais]
    NT[teams notifier: segundo plano]
  end
  C --> S[StateStore: globalState + schemaVersion + migração v1→v2]
  H --> E[Editor nativo: Markdown não salvo]
```

- Módulos do core: `catalog.js`, `workflow.js` (validate/diff/publish), `lifecycle.js`, `collab.js` (devolver, travas, versões editadas, conversa), `permissions.js` (2.6: papel executor/aprovador, `FORBIDDEN` e o resumo `permissions` para a interface), `migration.js`, `simulator.js`, `workspace.js`, `fixture.js`, `viewmodel.js`, além de `engine.js` (fila, Git) e `git/repo.js` fora do core.
- O despachante (`actions.js`) chama a verificação de papel antes de qualquer ação de fase; assim sidebar, chat e editor seguem a mesma regra sem duplicar código.
- Validação de workflow é uma função pura `validateWorkflow(draft, catalog, workspace) → { errors[], warnings[] }`, usada tanto no editor (feedback ao vivo via host) quanto na publicação.
- Migração de estado v1 → v2: as 7 fases fixas viram `AI-DLC Padrão v1`; demandas existentes são fixadas nela; `stage` vira status por fase; artefatos ganham proveniência `agent: 'legacy-simulator'`.
- Futuro: `CatalogProvider` (Harness/OKF em Git) e `WorkflowRepository` (`.aidlc/workflows/<key>/v<N>.yaml`) substituem a persistência local sem mudar as regras.

---

## 10. Backlog revisado

| Tarefa | Entrega | Depende de | Aceite |
|---|---|---|---|
| D01 | Este documento revisado e aprovado | — | Regras RN-xx aceitas ou ajustadas |
| D02 | Figma: fluxos + 29 telas + componentes | D01 | Telas cobrem todas as regras e estados |
| T01 | Scaffold, manifesto, contratos v2, fixture | D01, D02 | F5 abre extensão vazia |
| T02 | Core: catálogo, marketplace simulado e validação de workflow com estágios | T01 | Testes de RN-01..24 |
| T02b | Core: cadastro da squad e bloqueio `SETUP_REQUIRED` | T01 | Testes de RN-65..69; nenhuma ação passa com a squad pendente |
| T03 | Core: publicação (TL responsável), diff, versão fixada | T02 | Testes de RN-30..35, RN-50 |
| T04 | Core: lifecycle por estágios (paralelo) | T03 | Testes de RN-40..49, incluindo rejeição isolada e fechamento de estágio |
| T05 | Core: migração de demanda e de schema v1→v2 | T04 | Testes de RN-51..54 e dados v1 |
| T06 | StateStore, fila, protocolo com requestId | T01 | Falha não confirma alteração; STALE_STATE |
| T07 | Shell: sidebar, painel, CSP, design base, onboarding | T01, T02b | Temas, sidebar estreita, tudo bloqueado até concluir o cadastro |
| T08 | UI sidebar: Demandas, Lifecycle com drill-down e progresso, Artefato, Agente | T04, T06, T07 | Roteiro de demo da execução |
| T08b | Notificador Teams em segundo plano (simulado: canal de saída) | T04 | Cada handoff/aprovação gera uma linha no canal de saída; nenhuma tela de mensagens |
| T09 | UI painel: Workflows, Editor, Seletor, Publicar | T03, T06, T07 | Criar workflow, publicar v2, nova demanda usa v2 |
| T10 | UI painel: Catálogo, Marketplace, Criar item, Configurações, Migrar | T05, T09 | Roteiro de demo da configuração |
| T11 | Testes integrados, acessibilidade, segurança | T08–T10 | Checklist executado ou lacunas registradas |
| T12 | VSIX, README, evidências | T11 | VSIX instalável · Feito para a 0.4.0 (13/12/2026): `npm run package` gera `dist/aidlc-workbench-figma-0.4.0.vsix` sem dependências; instalação conferida numa pasta de extensões isolada |
| T13 | PoC 0.4.0: interface fiel ao Figma (tokens, fontes empacotadas, ícones Lucide, componentes, abas da sidebar) em pasta separada, sem alterar a 0.3.1 | D02 | Feito (13/12/2026): telas conferidas na prévia; IDs `aidlcFig.*` |
| T14 | Permissão por papel da fase (RN-86..91) no core, sidebar, chat e editor | T13 | Feito (13/12/2026): 14 testes, incluindo dois clones Git com PO e TL |
| T15 | Clone gerenciado do repositório da squad (RN-92..95): pasta aberta livre, clone pelo `git` direto com login do VS Code só se faltar credencial, Git sem prompt, recuperação com edições guardadas, artefatos no workspace sob demanda | T14 | Feito (13/12/2026): 15 testes, incluindo clone, conflito com recuperação e clone danificado. Correção no mesmo dia: a API de clone do VS Code podia não responder, e o clone nunca era salvo; agora o `git` direto vem primeiro e há o canal "AI-DLC · Git" |
| D03 | Figma: estados de permissão (Sua vez / Vez do papel / controles desabilitados) nas telas 07, 09–12, 14 e 19 | T14 | Plugin pronto em `figma-plugin/` (componentes, telas P1–P6, fluxo 7.7); falta rodar no Figma e conferir |
| T16 | Aviso pessoal no Teams a cada movimentação (RN-121): destinatário pela próxima ação, sem repetição no sync, link `vscode://` | T08b, T14 | MVP 1. Na PoC, a linha no canal de saída traz o destinatário; no produto, mensagem pelo bot do Teams |
| D04 | Figma: telas M1–M7 (M7d na 3.11) e componente "Aviso Teams"; FigJam: fluxos 7.8–7.13 | RN-118..134 | Plugin pronto em `figma-plugin-mvp1/`; falta rodar no Figma e no FigJam e conferir (o limite de chamadas do plano Figma foi atingido) |
| T17 | Falha e atenção na pipe (RN-122..124): estado Falhou, linha SINAL, código de saída decide, volta com relatório e limite de 3, "pode seguir se falhar" no workflow, ⚠ com o texto ao passar o mouse | T16 | Feito na PoC 0.11.0 (70 testes). Tela M5 no plugin `figma-plugin-mvp1/` (falta rodar no Figma). Falta: slide na apresentação; levar o cabeçalho e "Quando sinalizar" aos `.md` da squad que já existe |
| T18 | Tour guiado com modo demo (RN-125..128): faixa de aceite, segundo motor em memória, respostas roteirizadas, 13 passos com balão e destaque, comando e botão para reabrir | T17 | Feito na PoC 0.12.0 (74 testes). Tela M6 no plugin `figma-plugin-mvp1/` (falta rodar no Figma). O roteiro único foi substituído pelos tours do T19 |
| T19 | Tours por funcionalidade e Ajuda (RN-129..132): tours do cadastro (modo guia), da tela inicial e da demanda em 9 capítulos; cenários da demo; Faça por mim; balão em diálogos; tela Ajuda com capítulos e continuar | T18 | Feito na PoC 0.13.0 (76 testes). Tela M7 no plugin `figma-plugin-mvp1/` (falta rodar no Figma). Os tours de configuração estão no T20 |
| T20 | Tours de configuração (RN-133): criar workflow, criar agente ou skill, montar skill no agente e agente no workflow, comportamento, consome e produz, configurações e equipe | T19 | Feito na PoC 0.14.0 (78 testes; os seis percorridos na prévia, pelos botões reais e pelo Faça por mim). Tela M7c no plugin `figma-plugin-mvp1/` (falta rodar no Figma). Slide "Tours guiados" na apresentação (3.11) |
| T21 | Correções do tour (RN-134): faixas juntas no destaque, aviso com Mostrar o painel na outra tela, balão que rola com a tela e pode ficar acima | T20 | Feito na PoC 0.14.1 (79 testes; conferido na prévia com cliques reais no cadastro). Tela M7d e fluxo 7.13 no plugin `figma-plugin-mvp1/` (falta rodar no Figma) |
| T22 | Corrigir a fase que falhou sem voltar fases (RN-135): chat aceita fase que falhou, retomar do passo que falhou, orientação sem limite, skill exata na tela, log completo | T21 | Feito na PoC 0.14.3 (82 testes; conferido na prévia com um modelo falso que falha numa skill: `node dev/preview-server.js --falha`). Telas M5b–M5d e fluxo 7.14 no plugin `figma-plugin-mvp1/` (falta rodar no Figma); slide 12 da apresentação |
| T23 | Compilar e corrigir (RN-136): chave `compilar:`, laço de até 3 correções com o log, falha de ambiente, `./mvnw` no Windows, skill Implementar mudança no repositório da squad | T22 | Feito na PoC 0.14.4 (86 testes, com o erro `getRoles() cannot override`); falta rodar num projeto Maven de verdade |
| IJ1 | PoC do plugin IntelliJ (`aidlc-workbench-intellij/`): mesma lógica da v2 num processo Node, telas no JCEF | T15 | Em andamento (14/12/2026): plugin compila contra o IntelliJ 2026.1 instalado, sem Gradle nem downloads; 4 testes do processo Node; no IntelliJ isolado, o plugin carregou, achou o Node e ativou a extensão v2. Falta validar as telas e o fluxo de edição com trava no uso real |

## 11. Roteiro de demo (v2)

0. Primeira execução: sidebar e painel bloqueados → tentar abrir Workflows (bloqueado) → onboarding → "Preencher com squad de exemplo" → remover o TL e ver Concluir desabilitado → recolocar o TL → indicar você → Concluir → funcionalidades liberadas.
1. Abrir `PIX-123` (AI-DLC Padrão v1, linear) → executar Solution Design → abrir o drill-down e acompanhar agente e skills de 0 a 100% → rejeitar → reexecutar → aprovar.
2. Abrir **Workflows** → editar `AI-DLC Padrão` → criar estágio "Validação" com Quality e uma fase nova opcional "Security Review" (TL) em paralelo → em Quality ajustar skills → validar → ver diff → escolher TL responsável → publicar **v2**.
3. Criar demanda `PIX-200` → confirmar que usa v2: 7 estágios, 8 fases.
4. Levar `PIX-200` até Validação → executar Quality e Security Review em qualquer ordem → rejeitar só Security Review (Quality não muda) → aprovar Quality → estágio continua aberto → pular Security Review com justificativa → Delivery liberado com handoff.
5. Voltar a `PIX-123` → banner "v2 disponível" → pré-visualizar migração → confirmar → Security Review aparece no estágio Validação, futuro; a fase atual continua Solution Design.
6. Catálogo → Buscar no marketplace → instalar "Privacy Reviewer" com a skill recomendada `checklist-lgpd` → criar skill local `checklist-pix` → usar ambos num novo rascunho → tentar escolher skill incompatível (bloqueado) → tentar instalar item com `key` já existente (CONFLICT).
7. Duplicar `AI-DLC Padrão` como workflow derivado para um caso especial (em vez de trocar agente na demanda).
8. Em Configurações e equipe, tentar remover o único TL (recusado, RN-68).
9. Reiniciar IDE → verificar persistência → abrir o canal de saída "AI-DLC · Teams (simulado)" e conferir as mensagens de handoff (não há Inbox na extensão).
10. (0.4.0) Permissão por papel: como Bruno (TL), abrir `PIX-200` → "Sua vez" em Quality (revisar) e Security Review (executar); "Devolver" desabilitado no Solution Design (aprovador PO). Trocar "quem é você" para Carla (Dev) → "Vez do TL · Bruno" e, no artefato de Quality, a nota de quem decide. Com duas janelas (Ana PO e Bruno TL): Ana edita o Discovery com trava; Bruno não consegue editar (`FORBIDDEN`) nem aprovar enquanto ela edita (`CONFLICT`); Ana publica; Bruno aprova.
11. (0.4.0) Clone gerenciado: abrir o VS Code em **qualquer pasta** (ex.: o repositório do código) → concluir o cadastro com o repositório de artefatos (owner/repo ou URL; na demo, o caminho de `demo/remoto.git`) → "Clonar" → a extensão conecta sem trocar a pasta → Configurações → Repositório → "Adicionar artefatos ao workspace" e pedir ao Copilot Agent uma alteração num artefato (a trava é pega ao editar).

## 12. Decisões (12/12/2026; D-16 a D-18 em 13/12/2026; D-19 a D-25 em 14/12/2026; D-26 a D-33 em 15/12/2026)

| # | Questão | Decisão | Impacto no plano |
|---|---|---|---|
| D-01 | Fases em paralelo entram na PoC? | **Sim, modeladas como estágios.** O workflow é uma sequência de estágios; cada estágio tem 1–4 fases em paralelo; o próximo estágio libera quando todas foram aprovadas ou puladas. Grafo de dependências livre fica fora. | `Stage` no contrato; RN-12, RN-16..18, RN-21, RN-22, RN-41, RN-44, RN-46..48, RN-52, RN-53; telas 08, 09, 10, 18, 21 |
| D-02 | Rejeição numa fase paralela afeta as irmãs? | **Não.** Só a fase rejeitada volta a `ready`. | RN-45 |
| D-03 | Mais de uma aprovação por fase? | **Não na PoC** (`minApprovals = 1`). Múltiplas aprovações entram com revisões de PR no GitHub. | RN-44 |
| D-04 | Ajuste de agente/skills por demanda? | **Não.** Casos especiais usam workflow derivado (Duplicar). | RN-24; tela 20 |
| D-05 | O que significa a ordem das skills? | **Lista de capacidades**; ordem = prioridade sugerida, exibida na proveniência. Orquestração é do runtime real (Harness). | RN-23; glossário |
| D-06 | Quem edita e publica workflows? | **Qualquer membro edita rascunhos; somente TL publica/arquiva.** Na PoC, escolha de um membro TL como responsável; no produto final, PR com aprovação obrigatória de TL. | RN-35; `publishedBy`; tela 24 |
| D-07 | Como é o primeiro uso? | **Cadastro da squad obrigatório.** Nada é liberado (nem leitura de demandas) até concluir o onboarding; o host bloqueia com `SETUP_REQUIRED`. | RN-65..69; telas 01–04, 28 |
| D-08 | De onde vêm agentes e skills? | **Criados localmente ou instalados do marketplace.** Na PoC o marketplace é uma lista local fictícia, sem rede; publicar no marketplace fica fora. | RN-03, RN-06..09; telas 23, 25, 26, 27 |
| D-09 | Mostrar execução em andamento? | **Sim.** Cada fase tem drill-down com agente e skills; fase, agente e skills mostram anel de progresso com porcentagem (simulado na PoC). Substitui a regra anterior de não exibir "executando". | `running`, `PhaseRun`; RN-42, RN-55..57; telas 09, 10 |
| D-10 | Existe Inbox na extensão? | **Não.** Mensagens aos colaboradores vão pelo Teams em segundo plano; na PoC, simuladas no canal de saída. | RN-62; a antiga tela de Inbox foi removida (sem número na sequência atual) |
| D-11 | Onde fica o repositório de trabalho? | **Na pasta aberta no VS Code** (clone do repositório da squad). Sem clone, a extensão oferece abrir pasta ou clonar. **Substituída na 0.4.0 pela D-18.** | RN-81; selo do repositório; Configurações → Repositório |
| D-12 | Como volta um passo do workflow? | **Volta o estágio inteiro**: a fase devolvida reabre como pronta, os estágios posteriores voltam a bloqueados, artefatos ficam como substituídos, motivo obrigatório. | RN-70..72 |
| D-13 | Como é o Discovery conversacional? | **Chat do Copilot (`@aidlc`) com roteiro configurável**; sem Copilot, questionário na sidebar. | RN-73, RN-74 |
| D-14 | Como evitar sobrescrever artefatos? | **Trava de 2 h + checagem de versão base ao salvar**, com diff em caso de conflito. | RN-75..78 |
| D-15 | O estado pode ficar só local depois do cadastro? | **Não.** Toda ação compartilhada exige repositório conectado; remoto divergente é erro com clonar/adotar; demandas locais vão para o repositório ao conectar. | RN-83..85; telas 05, 06, 19 |
| D-16 | A extensão segue o tema do VS Code ou o design do Figma? | **As duas, em PoCs separadas.** A 0.3.1 continua com `--vscode-*`; a 0.4.0 segue estritamente o Figma (paleta Dark fixa, IBM Plex Sans e JetBrains Mono empacotadas, ícones Lucide, componentes e abas da sidebar). A escolha para a versão final fica em aberto. | Seção 8; T13 |
| D-17 | Papéis da fase são só rótulos? | **Não: viram permissão.** Executor executa, edita e conversa; aprovador aprova, rejeita e devolve; pular é de ambos; papel sem ninguém libera para todos. A trava continua por cima. | RN-86..91; seções 5.8, 6, 7.7; T14, D03 |
| D-18 | O dev precisa abrir no VS Code a pasta do repositório de artefatos? | **Não.** O vínculo com o repositório da squad (cadastro) basta: a extensão mantém o próprio clone, e o dev abre o repositório do código. Contornos: Copilot Agent e explorador via "Adicionar artefatos ao workspace"; recuperação que guarda edições antes de voltar ao remoto; clone pelo `git` direto (login do VS Code só se faltar credencial) e Git sem prompt depois. Fora de escopo por ora: mais de uma squad por máquina e ligar a demanda ao repositório/branch do código. | RN-92..95; telas 05, 06, 29; fluxo 7.6; T15 |
| D-19 | Agentes e skills são só metadados e a execução é simulada? | **Não (14/12/2026).** Agentes e skills têm instruções reais (prompt, até 100.000 caracteres) e a fase roda de verdade no modelo do Copilot da máquina: agente e depois cada skill, encadeados. Falha é explícita; o template só fica para o modo simulado (configuração). Substitui a parte de RN-06 que proibia prompt e a simulação de RN-57 quando o pipeline está ligado. | RN-06, RN-96..99 |
| D-20 | Como tornar a saída das fases modular? | **Tipos de artefato no catálogo (14/12/2026).** A fase aponta para um tipo (seções); as skills declaram as seções que escrevem e só reescrevem essas; as obrigatórias são validadas no fim, com uma rodada de correção. Próximos passos possíveis: contratos de entrada por tipo, várias saídas por fase e um arquivo `.md` por item do catálogo no repositório. | RN-100..104 |
| D-21 | Como a pipeline entrega a mudança na aplicação? | **PR ao aprovar a Implementação, com o login do GitHub do VS Code (14/12/2026).** O agente lê o código por ferramentas somente leitura e o artefato traz os arquivos completos; o TL revisa (com diff) e, ao aprovar, a extensão abre o PR como rascunho a partir de uma worktree temporária. Quality, Security e Delivery trabalham sobre esse PR. Alternativas descartadas: PR só ao fim do workflow (chega tarde para QA e segurança) e escrever direto na pasta do dev (mistura com trabalho local). | RN-105..109 |
| D-33 | Os tours de configuração gravam no catálogo e nos workflows reais? | **Não: rodam no modo demo, com uma squad em que você é TL (15/12/2026).** A pessoa cria o workflow, o agente, a skill e o tipo de verdade nas telas, mas na memória, e tudo some ao sair. Alternativas descartadas: rodar na squad real (publicaria workflows e itens de exemplo no repositório da squad) e só mostrar sem deixar fazer (a pessoa não aprende onde clicar). A pergunta 14 continua aberta: copiar o item criado na demo para o catálogo real ao sair. | RN-133 |
| D-32 | Um tour só ou vários? E o cadastro roda nas telas reais? | **Tours por funcionalidade, com capítulos e uma tela de Ajuda; o do cadastro roda nas telas reais enquanto a squad está pendente (15/12/2026).** Cada tour responde a uma pergunta e começa na tela onde aquilo acontece; cada capítulo abre sozinho a partir de um cenário montado na hora. No cadastro, a pessoa precisa cadastrar de qualquer jeito, então o balão explica enquanto ela preenche. Alternativas descartadas: um tour único e longo (cansa e não serve de consulta depois), o cadastro só na demo (a pessoa veria tudo e depois teria de cadastrar sozinha) e um capítulo dependente do anterior (obrigaria a refazer a demanda inteira para rever um ponto). | RN-129..132 |
| D-31 | Como apresentar o sistema a quem chega? | **Tour guiado dentro das telas com modo demo e respostas roteirizadas, em código próprio (15/12/2026).** O balão destaca os elementos reais da sidebar e do painel; a demo roda num motor em memória e passa pelas mesmas regras (advertência, falha, correção). Alternativas descartadas: walkthrough nativo do VS Code (abre numa aba separada e não destaca a sidebar), React Joyride (exige React e empacotador numa interface sem framework), driver.js (pede download e não resolve o roteiro entre as duas webviews nem a demo) e tour sobre os dados reais (gravaria no repositório da squad). | RN-125..128 |
| D-30 | O que fazer quando uma execução não dá certo? | **Falha bloqueia; quem decide o que é falha é a definição; quem decide se pode seguir é o workflow (15/12/2026).** O agente ou a skill declara `sinais` e `falha-volta-para` e escreve os critérios; a extensão acrescenta o formato, usa o código de saída dos comandos e devolve a demanda com o log. Atenção não bloqueia e mostra quem a gerou. Alternativas descartadas: voltar a "pronta" sem registro (perde o log e libera o estágio sem correção) e regras de falha fixas na extensão por tipo de skill (não é modular). | RN-122..124 |
| D-29 | Como avisar quem precisa agir? | **Mensagem pessoal no Teams a cada movimentação, para quem passa a ser responsável (15/12/2026).** O canal da squad continua com o resumo. A mensagem traz o título, o que fazer e os links, sem o conteúdo do artefato. Alternativas descartadas: só o canal (o responsável perde o aviso no meio das mensagens) e uma Inbox na extensão (D-10: exige abrir o VS Code para saber). | RN-121 |
| D-28 | Onde ficam as definições dos agentes e skills? | **No repositório Git da squad, um `.md` por item (15/12/2026).** A extensão só lê; semeia na criação da estrutura e numa migração única. Alternativas descartadas: manter as definições de exemplo no código com override pelo repositório (duas fontes) e guardar o texto dentro do `catalog.json` (difícil de revisar no Git). | RN-120 |
| D-27 | Como usar o architecture.md e o que a Implementation implementa? | **O architecture.md é lido antes de mapear a aplicação; a Implementation implementa tudo o que o plano mapeou (15/12/2026, AI-DLC MVP 1 v2).** A extensão injeta o architecture.md (raiz ou docs/) no contexto de toda fase que lê o código e instrui o agente a não varrer o repositório; sem ele, o agente mapeia o necessário e a Documentation cria o arquivo. A Implementation não escreve o architecture.md. Alternativas descartadas: a Implementation criar o architecture.md (desviava o foco das mudanças mapeadas) e só a skill do Solution Design ler o arquivo (as outras fases continuariam varrendo o código). | D-26 |
| D-26 | A pipe do MVP 1 vira um workflow pronto? | **Sim: workflow próprio, "AI-DLC MVP 1" v1, padrão da squad de exemplo (15/12/2026).** Squads existentes recebem o workflow sem trocar o padrão delas, e ele chega ao repositório da squad no próximo commit. Alternativa descartada: publicar como AI-DLC Padrão v5 (mudaria o workflow que as squads já usam e ofereceria migração às demandas em andamento). | D-25 |
| D-25 | Como entregar a pipe padrão do MVP 1 e o cancelamento de demandas? | **Só os módulos: agentes, skills e tipos de artefato novos, sem mudar o workflow publicado (14/12/2026).** A squad monta a pipe no editor. Seções novas só entram na fase que tem a skill delas, para não mudar as fases atuais. Fases que gravam código depois da Implementação continuam na branch da demanda e entram no mesmo PR. Cancelar apaga a demanda do repositório da squad, com a chave digitada como confirmação, e não reutiliza a chave. Alternativas descartadas: publicar um AI-DLC Padrão v5 (o pedido era não alterar a pipeline) e arquivar em vez de apagar (o pedido era apagar). | RN-118, RN-119 |
| D-24 | Como trabalhar em mais de uma aplicação na mesma demanda? | **A pipeline identifica as aplicações (Solution Design) e trabalha em todas em paralelo, sem cadastro (14/12/2026).** Uma fase com uma parte por aplicação e uma aprovação; um PR por repositório, ligados entre si. Alternativas descartadas: cadastro de aplicações da squad (mais configuração antes de começar) e uma instância de fase por aplicação (mudaria o ciclo de vida e as aprovações). | RN-117 |
| D-23 | Onde ficam as capacidades de uma fase (PR, pausa, acessos, entradas, layout)? | **Na definição do agente e das skills, num cabeçalho de texto (14/12/2026).** A fase só escolhe itens e papéis. A Implementação aplica o código no repositório da máquina primeiro, roda o build com confirmação e pausa para o Dev conferir, e o PR sai da branch local. Alternativas descartadas: campos fixos na fase (cada nova capacidade exigiria mudar a tela e o código) e um arquivo de configuração separado do item (duas fontes da verdade). | RN-112..116 |
| D-22 | Onde a pessoa acompanha a execução de uma fase? | **No chat do Copilot, com o modelo escolhido ali (14/12/2026).** O botão Executar abre `@aidlc /executar` e o chat mostra passos, leituras do código e o texto gerado. Alternativas descartadas: só o canal de saída (pouco visível) e o modo agente do Copilot escrevendo direto na pasta (sem trava, revisão nem rastreabilidade). | RN-110, RN-111 |
| D-IJ1 | Como levar a v2 ao IntelliJ sem duplicar a lógica? | **Rodar o mesmo `src/extension.js` num processo Node, com uma camada que imita a API do VS Code** e repassa ao plugin Java (janelas, editor, diff, avisos). Regras, Git e telas ficam numa só fonte. Custos: exige Node na máquina do dev; o chat `@aidlc` e o modelo do Copilot não existem para plugins do IntelliJ (o discovery fica no questionário e a geração usa o template). No produto final, portar o núcleo para Kotlin usando os testes como especificação. | IJ1 |

### Questões que continuam em aberto

1. Estágios com mais de 4 fases paralelas são necessários? (limite atual de RN-12)
2. Ao migrar, uma fase que muda de estágio mas continua futura deve gerar aviso explícito para o usuário? (proposta: sim, como "movida")
3. No produto final, qual é a fonte do marketplace (repositório Git da empresa, Harness, registro público) e quem aprova itens novos?
4. Publicar agentes e skills criados localmente no marketplace entra em alguma fase futura?
5. Cada ação vira um commit direto na branch configurada. No produto final, decisões (aprovar, publicar workflow) devem passar por PR com revisão obrigatória?
6. A trava deve poder ser "tomada" por um TL quando quem a pegou está ausente, antes das 2 h?
7. Quantas respostas mínimas a conversa de Discovery deve exigir, e quem pode responder além do PO? (Na 2.6, só o papel executor da fase conduz a conversa.)
8. Ausências: quem tem o papel pode **delegar** a fase a outra pessoa, ou um TL pode **assumir** com justificativa registrada?
9. No produto final, de onde vem o papel da pessoa: login GitHub/SSO, times do GitHub, ou o cadastro da squad conferido por PR?
10. A versão final segue o tema do VS Code (claro, escuro, alto contraste) ou o design fixo do Figma? Se for o Figma, os modos Light e alto contraste precisam ser criados no Figma.
11. Teams (RN-121): a empresa permite um bot com mensagens pessoais (chat 1:1) e links `vscode://`? Se não, o aviso vai por menção (@pessoa) no canal.
12. Falha (RN-124): 3 voltas automáticas pelo mesmo item é o limite certo? E a volta deve exigir confirmação do executor antes de bloquear as fases seguintes?
13. Tour (RN-125): oferecer um tour curto do "que mudou" quando sair uma versão com novidades? E o roteiro deve mudar conforme o papel (o PO vê mais a aprovação, o Dev mais a execução)?
14. Tours de configuração (RN-129): no tour "Criar um agente ou uma skill", o item criado na demo deve poder ser copiado para o catálogo real ao sair? E os tours de configuração devem exigir o papel TL, como a publicação?
