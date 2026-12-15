// AI-DLC Workbench — plugin local (desenvolvimento) para o Figma desktop. Planejamento 3.13 / PoC 0.14.3 · MVP 1.
// Acrescenta, sem mexer no que já existe (rodar de novo substitui só o que este plugin criou, marcado com pluginData):
//   - Figma Design (arquivo "AI-DLC Workbench v2 — Telas"):
//       página 00: componente "Aviso Teams" (mensagem pessoal "PIX-201 está com você", RN-121);
//       página de telas: faixa "MVP 1 (3.4–3.6)" com M1 Aviso no Teams, M2 Catálogo com a definição no
//       repositório (RN-120), M3 Cancelar demanda (RN-118) e M4 Botão em gravação (RN-119);
//       segunda linha com M5 Fase "Falhou" e advertência (RN-122..124) e M6 Tour guiado com modo demo (RN-125..128);
//       terceira linha com M7 Tours por funcionalidade e Ajuda (RN-129..132), M7c Tour de configuração (RN-133)
//       e M7d Correções do tour na 0.14.1 (faixas juntas, aviso na outra tela, balão que não cobre a linha nova);
//       quarta linha com M5b Corrigir a fase que falhou (0.14.3, RN-135): skill exata, Retomar, orientação e log completo.
//   - FigJam ("AI-DLC Workbench v2 — Fluxos"): fluxos 7.8 (aviso no Teams), 7.9 (definições do repositório)
//       7.10 (cancelar demanda), 7.11 (falha, atenção e volta), 7.12 (tour com modo demo) e 7.13 (tours por
//       funcionalidade e Ajuda) e 7.14 (corrigir a fase que falhou sem voltar fases), com o texto do planejamento.

const TAG = 'aidlc-v36';

const FLOWS = [
  {
    title: '7.8 · Aviso pessoal no Teams a cada movimentação (RN-121)',
    src: `flowchart LR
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
  B --> L["Resumo no canal da squad (RN-62)"]`,
  },
  {
    title: '7.9 · Definições dos agentes e skills vindas do repositório (RN-120)',
    src: `flowchart LR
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
  L["Squad edita o .md e faz push"] --> A`,
  },
  {
    title: '7.10 · Cancelar demanda (RN-118)',
    src: `flowchart LR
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
  H --> I["Aviso a quem estava com o card e ao canal (RN-121)"]`,
  },
  {
    title: '7.11 · Falha, atenção e volta para a fase indicada (RN-122 a RN-124)',
    src: `flowchart LR
  A["Passo do agente ou skill termina"] --> B{"Comando com código ≠ 0, recusado ou sem tempo?"}
  B -- "sim" --> F["FALHA (a extensão decide)"]
  B -- "não" --> C{"Linha SINAL:"}
  C -- "falha" --> F
  C -- "atencao" --> W["Guarda a advertência (agente/skill e motivo)"]
  C -- "ok ou sem linha" --> N["Próximo passo"]
  W --> N
  N --> R["Fase em revisão, ⚠ se houver advertência"]
  F --> S["Passos seguintes não rodam; artefato 'Falhou' com o log"]
  S --> O{"Fase marcada 'Pode seguir mesmo se falhar'?"}
  O -- "sim" --> P["Falhou (marcada); o estágio fecha"]
  O -- "não" --> Q{"Causa código e falha-volta-para?"}
  Q -- "não" --> X["Fase 'Falhou'; próximo estágio bloqueado; Retomar ou Executar de novo leva o log (7.14)"]
  Q -- "sim" --> L{"Já voltou 3 vezes por este item?"}
  L -- "sim" --> X
  L -- "não" --> V["Volta para a fase indicada; seguintes bloqueadas; 'Falha a corrigir'"]
  V --> T["Aviso no Teams para quem executa (RN-121)"]`,
  },
  {
    title: '7.14 · Corrigir a fase que falhou sem voltar fases (RN-135)',
    src: `flowchart LR
  A["Passo falha: sinal, comando ou erro ao aplicar"] --> B["Tela mostra o agente ou a skill exata; anteriores Concluído, seguintes Não rodou"]
  B --> C{"Erro antes do 1º passo, volta para outra fase, por aplicação ou rascunho > 250 KB?"}
  C -- "não" --> D["Guarda ponto de retomada: rascunho antes do passo, arquivos gravados, sinais e pausas"]
  C -- "sim" --> E["Sem ponto: a próxima execução começa do início"]
  D --> F{"Quem executa escolhe (sidebar, aviso ou chat /executar)"}
  E --> F
  F -- "Retomar de <passo>" --> G["Roda só dali em diante"]
  F -- "Executar do início" --> H["Descarta o ponto; agente e todas as skills"]
  F -- "Com orientação… (sem limite)" --> I["Texto inteiro no prompt: 'Orientação de quem executou de novo'"]
  I --> G
  I --> H
  G --> J["Relatório da falha com todos os problemas vai junto"]
  H --> J
  J --> K["Em revisão (a orientação e o passo retomado ficam na proveniência)"]
  B --> L["Ver o log completo: motivo, problemas, comandos, diagnóstico, orientação e log da execução"]`,
  },
  {
    title: '7.12 · Tour guiado com modo demo (RN-125 a RN-128)',
    src: `flowchart LR
  A["Abre a sidebar"] --> B{"Escolha guardada nesta máquina?"}
  B -- "nova ou 'Agora não'" --> C["Faixa: Fazer o tour · Agora não · Não mostrar de novo"]
  B -- "recusou, concluiu ou saiu" --> Z["Sem faixa (reabre pelo comando ou Configurações)"]
  C -- "Agora não" --> Y["Some nesta sessão; volta na próxima"]
  C -- "Não mostrar de novo" --> Z
  C -- "Fazer o tour" --> D["Liga a demo em memória: DEMO-001, selo DEMO"]
  D --> E["Passo: abre a tela, destaca o elemento, balão"]
  E --> F{"Passo pede ação?"}
  F -- "não" --> G["Próximo / Voltar"]
  F -- "sim" --> H["Pessoa clica no botão real (Executar, Aprovar…)"]
  H --> I["Respostas roteirizadas: advertência, falha do build, correção"]
  I --> J["Estado esperado: segue sozinho"]
  G --> K{"Último passo?"}
  J --> K
  K -- "não" --> E
  K -- "sim: Concluir" --> L["Descarta a demo; telas voltam ao estado real"]
  E -- "Sair do tour ou Esc" --> L`,
  },
  {
    title: '7.13 · Tours por funcionalidade e Ajuda (RN-129 a RN-132)',
    src: `flowchart LR
  A["Abre a sidebar"] --> B{"Squad cadastrada?"}
  B -- "não" --> C["Faixa: tour do cadastro"]
  B -- "sim" --> D["Faixa: tour da tela inicial"]
  H["Ajuda: menu do painel, ícone ? ou comando"] --> I["Escolhe um tour ou um capítulo"]
  C -- "Fazer o tour" --> G["Modo guia: telas reais (selo GUIA)"]
  I -- "cadastro com a squad pendente" --> G
  D -- "Fazer o tour" --> E["Modo demo: cenário pronto (selo DEMO)"]
  I -- "os outros" --> E
  E --> F["Capítulo: cenário + efeito dos capítulos anteriores"]
  G --> P["Passo: abre a tela, destaca, balão"]
  F --> P
  P --> Q{"Espera uma ação?"}
  Q -- "não" --> R["Próximo / Voltar"]
  Q -- "sim" --> S["Pessoa faz no botão real ou Faça por mim (demo)"]
  S --> T{"Abre diálogo?"}
  T -- "sim" --> U["Balão dentro do diálogo, fora da caixa"]
  T -- "não" --> V["Estado esperado: segue"]
  U --> V
  R --> W{"Último passo?"}
  V --> W
  W -- "não" --> P
  W -- "sim" --> X["Concluir ou Próximo tour (status por tour)"]
  P -- "Sair ou Esc" --> Y["Guarda o capítulo; Ajuda oferece Continuar"]
  P -- "passo na outra tela" --> Z["Na tela atual, só o aviso: Tour em andamento e Mostrar o painel"]
  Z -- "Mostrar o painel" --> P
  P -- "elemento desce (linha nova)" --> AA["Rola a tela: o balão segue embaixo, sem cobrir o que se preenche"]`,
  },
];

// ---------------------------------------------------------------- parser e layout (iguais aos do plugin 2.6)
const NODE_RE = /^(\w+)(\["[^"]*"\]|\{"[^"]*"\}|\(\("[^"]*"\)\))?/;
function parseNodeRef(s, nodes, order) {
  const m = s.trim().match(NODE_RE);
  if (!m) throw new Error('Nó inválido: ' + s);
  const id = m[1];
  if (!nodes[id]) { nodes[id] = { id, label: id, kind: 'box' }; order.push(id); }
  if (m[2]) {
    const raw = m[2];
    const kind = raw[0] === '{' ? 'decision' : raw[0] === '(' ? 'terminal' : 'box';
    nodes[id].label = raw.replace(/^[\[{(]+"/, '').replace(/"[\]})]+$/, '');
    nodes[id].kind = kind;
  }
  return id;
}
function parseMermaid(src) {
  const nodes = {}; const order = []; const edges = [];
  const lines = src.split('\n').map((l) => l.trim()).filter((l) => l && !/^flowchart|^graph/.test(l));
  for (const line of lines) {
    const m = line.match(/^(.+?)\s*(?:--\s*"([^"]*)"\s*)?-->\s*(.+)$/);
    if (m) {
      const a = parseNodeRef(m[1], nodes, order);
      const b = parseNodeRef(m[3], nodes, order);
      edges.push({ from: a, to: b, label: m[2] || '' });
    } else parseNodeRef(line, nodes, order);
  }
  return { nodes, order, edges };
}
// Camadas da esquerda para a direita: nível = maior caminho a partir das raízes, ignorando arestas de retorno.
function layout(g) {
  const out = {}; for (const id of g.order) out[id] = [];
  for (const e of g.edges) out[e.from].push(e.to);
  const state = {}; const back = new Set();
  const visit = (id) => {
    state[id] = 1;
    for (const t of out[id]) {
      if (state[t] === 1) back.add(id + '>' + t);
      else if (!state[t]) visit(t);
    }
    state[id] = 2;
  };
  const indeg = {}; for (const id of g.order) indeg[id] = 0;
  for (const e of g.edges) indeg[e.to]++;
  for (const id of g.order) if (!state[id] && indeg[id] === 0) visit(id);
  for (const id of g.order) if (!state[id]) visit(id);
  const level = {}; for (const id of g.order) level[id] = 0;
  const fwd = g.edges.filter((e) => !back.has(e.from + '>' + e.to) && e.from !== e.to);
  for (let i = 0; i < g.order.length; i++) for (const e of fwd) level[e.to] = Math.max(level[e.to], level[e.from] + 1);
  const cols = {}; const pos = {};
  for (const id of g.order) { const l = level[id]; cols[l] = cols[l] || []; pos[id] = { col: l, row: cols[l].length }; cols[l].push(id); }
  return { pos, back };
}



// ---------------------------------------------------------------- FigJam e kit de desenho (iguais aos do plugin 2.6)
async function removeTagged(parent, tag = TAG) {
  for (const n of [...parent.children]) if (n.getPluginData && n.getPluginData('tag') === tag) n.remove();
}
const COLORS = {
  box: { r: 0.87, g: 0.93, b: 1 },
  decision: { r: 1, g: 0.95, b: 0.78 },
  terminal: { r: 0.85, g: 0.96, b: 0.87 },
  section: { r: 0.97, g: 0.97, b: 0.98 },
};
async function buildFigJam() {
  const page = figma.currentPage;
  await page.loadAsync();
  await removeTagged(page);
  await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  let startX = 0;
  for (const n of page.children) startX = Math.max(startX, n.x + n.width);
  startX += 400;
  let y = 0; const made = [];
  const W = 240, H = 110, GX = 120, GY = 70, PAD = 80;
  for (const flow of FLOWS) {
    const g = parseMermaid(flow.src); const { pos } = layout(g);
    const section = figma.createSection();
    section.name = flow.title; section.setPluginData('tag', TAG);
    section.fills = [{ type: 'SOLID', color: COLORS.section }];
    page.appendChild(section);
    const shapes = {}; let maxC = 0, maxR = 0;
    for (const id of g.order) {
      const n = g.nodes[id]; const p = pos[id];
      maxC = Math.max(maxC, p.col); maxR = Math.max(maxR, p.row);
      const s = figma.createShapeWithText();
      s.shapeType = n.kind === 'decision' ? 'DIAMOND' : n.kind === 'terminal' ? 'ELLIPSE' : 'ROUNDED_RECTANGLE';
      const w = n.kind === 'terminal' ? 120 : W; const h = n.kind === 'terminal' ? 80 : (n.kind === 'decision' ? H + 30 : H);
      s.resize(w, h);
      s.fills = [{ type: 'SOLID', color: COLORS[n.kind] }];
      s.text.fontName = { family: 'Inter', style: 'Medium' };
      s.text.characters = n.label; s.text.fontSize = 14;
      section.appendChild(s);
      s.x = PAD + p.col * (W + GX) + (W - w) / 2;
      s.y = PAD + 40 + p.row * (H + 30 + GY) + (H + 30 - h) / 2;
      shapes[id] = s;
    }
    for (const e of g.edges) {
      const c = figma.createConnector();
      c.connectorStart = { endpointNodeId: shapes[e.from].id, magnet: 'AUTO' };
      c.connectorEnd = { endpointNodeId: shapes[e.to].id, magnet: 'AUTO' };
      c.connectorLineType = 'ELBOWED';
      c.connectorEndStrokeCap = 'ARROW_LINES';
      if (e.label) { c.text.fontName = { family: 'Inter', style: 'Regular' }; c.text.characters = e.label; c.text.fontSize = 12; }
      try { section.appendChild(c); } catch (err) { page.appendChild(c); }
    }
    const sw = PAD * 2 + (maxC + 1) * (W + GX) - GX;
    const sh = PAD * 2 + 40 + (maxR + 1) * (H + 30 + GY) - GY;
    section.resizeWithoutConstraints(sw, sh);
    section.x = startX; section.y = y;
    y += sh + 160; made.push(section);
  }
  figma.viewport.scrollAndZoomIntoView(made);
  return made.length + ' fluxos criados no FigJam.';
}

// Helpers de desenho ligados às variáveis e componentes do arquivo de Telas.
async function makeKit(page, tag) {
  const CV = { bg: '1:8', surface: '1:9', muted: '1:10', border: '1:11', borderStrong: '1:12', fg: '1:13', fgMuted: '1:14', accent: '1:15', info: '1:17', warning: '1:18', accentSoft: '1:21', infoSoft: '1:22' };
  const VV = {};
  for (const [k, id] of Object.entries(CV)) {
    VV[k] = await figma.variables.getVariableByIdAsync('VariableID:' + id);
    if (!VV[k]) throw new Error('Variável color/' + k + ' não encontrada. Abra o arquivo "AI-DLC Workbench v2 — Telas".');
  }
  const P = (k) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', VV[k]);
  for (const s of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'IBM Plex Sans', style: s });
  for (const s of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'JetBrains Mono', style: s });
  const CMP = {};
  async function comp(id) {
    if (!CMP[id]) { CMP[id] = await figma.getNodeByIdAsync(id); if (!CMP[id]) throw new Error('Componente ' + id + ' não encontrado.'); }
    return CMP[id];
  }
  const IC = { lock: '2:11', play: '2:15', eye: '2:19', check: '2:23', bot: '2:45', file: '2:55', info: '2:117', compare: '2:149', git: '36:413', sync: '36:430' };
  function T(s, o = {}) {
    const t = figma.createText();
    t.fontName = { family: o.mono ? 'JetBrains Mono' : 'IBM Plex Sans', style: o.w || 'Regular' };
    t.fontSize = o.size || 12; t.characters = s; t.fills = [P(o.c || 'fg')];
    t.lineHeight = { unit: 'PERCENT', value: 140 };
    return t;
  }
  function AL(dir, o = {}) {
    const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.fills = [];
    for (const [k, v] of Object.entries(o)) f[k] = v;
    return f;
  }
  function put(parent, child, fill) {
    parent.appendChild(child);
    if (fill) { child.layoutSizingHorizontal = 'FILL'; if (child.type === 'TEXT') child.textAutoResize = 'HEIGHT'; }
    return child;
  }
  async function icon(key, color, size = 16) {
    const i = (await comp(IC[key])).createInstance(); i.resize(size, size);
    if (color) for (const v of i.findAll((n) => 'strokes' in n && n.strokes.length)) v.strokes = [P(color)];
    return i;
  }
  async function btn(label, variant = 'Primary') {
    const set = await comp('2:239');
    const v = set.children.find((c) => c.name === 'Variante=' + variant) || set.defaultVariant;
    const i = v.createInstance(); i.setProperties({ 'Label#2:0': label }); return i;
  }
  function card(o = {}) {
    const pad = o.pad ?? 12;
    const f = AL('VERTICAL', { itemSpacing: o.gap ?? 8, paddingTop: pad, paddingBottom: pad, paddingLeft: pad, paddingRight: pad });
    f.fills = [P(o.fill || 'surface')]; f.strokes = [P(o.stroke || 'border')]; f.strokeWeight = 1; f.cornerRadius = o.r ?? 6;
    if (o.name) f.name = o.name; return f;
  }
  async function row(parent, iconKey, iconColor, text, o = {}) {
    const r = AL('HORIZONTAL', { itemSpacing: 8 }); r.name = 'Linha'; put(parent, r, true);
    if (iconKey) r.appendChild(await icon(iconKey, iconColor, 14));
    put(r, T(text, o), true); return r;
  }
  async function chip(text, iconKey, fill, color) {
    const c = AL('HORIZONTAL', { itemSpacing: 4, paddingLeft: 6, paddingRight: 6, paddingTop: 2, paddingBottom: 2, counterAxisAlignItems: 'CENTER' });
    c.fills = [P(fill)]; c.cornerRadius = 10; c.name = 'Chip · ' + text;
    c.appendChild(await icon(iconKey, color, 12)); c.appendChild(T(text, { size: 10, mono: true, c: color, w: 'Medium' }));
    return c;
  }
  async function input(label, value, help, state = 'Padrão') {
    const set = await comp('2:262');
    const x = set.children.find((c) => c.name === 'Estado=' + state).createInstance();
    x.setProperties({ 'Label#2:5': label, 'Valor#2:9': value, 'Ajuda#2:13': help });
    for (const t of x.findAll((n) => n.type === 'TEXT' && n.characters === 'Texto de ajuda')) { await figma.loadFontAsync(t.fontName); t.characters = help; }
    return x;
  }
  async function actions(parent, list) {
    const r = AL('HORIZONTAL', { itemSpacing: 8, layoutWrap: 'WRAP', counterAxisSpacing: 8 }); r.name = 'Ações'; put(parent, r, true);
    for (const [l, v] of list) r.appendChild(await btn(l, v));
    return r;
  }
  function frame(name, x, y, w = 640) {
    const f = AL('VERTICAL', { itemSpacing: 16, paddingTop: 24, paddingBottom: 24, paddingLeft: 24, paddingRight: 24 });
    f.name = name; f.fills = [P('bg')]; f.strokes = [P('border')]; f.strokeWeight = 1;
    page.appendChild(f);
    f.counterAxisSizingMode = 'FIXED'; f.resize(w, 100); f.primaryAxisSizingMode = 'AUTO';
    f.x = x; f.y = y; f.setPluginData('tag', tag);
    return f;
  }
  function caption(text, x, y, w) {
    const t = T(text, { size: 12, w: 'Medium', c: 'fgMuted' }); page.appendChild(t);
    t.resize(w, 20); t.textAutoResize = 'HEIGHT'; t.x = x; t.y = y - t.height - 12; t.setPluginData('tag', tag);
    return t;
  }
  return { P, T, AL, put, icon, btn, card, row, chip, input, actions, frame, caption, comp };
}

// ---------------------------------------------------------------- Figma Design: MVP 1
const bottomOf = (pg) => { let b = 0; for (const n of pg.children) b = Math.max(b, n.y + n.height); return b; };
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const SOLID = (h) => [{ type: 'SOLID', color: hex(h) }];
// Cores do mock do Teams (fora dos tokens da extensão: é a tela do Teams, em tema claro).
const TM = { bg: '#F5F5F5', card: '#FFFFFF', line: '#E0E0E0', text: '#242424', muted: '#616161', brand: '#5B5FC7', brandSoft: '#E8EBFA', onBrand: '#FFFFFF' };

async function buildMvp1() {
  const p0 = figma.root.children.find((p) => /^00\b/.test(p.name));
  if (!p0) throw new Error('Página "00 Fundamentos & Componentes" não encontrada. Abra o arquivo "AI-DLC Workbench v2 — Telas".');
  const page = figma.root.children.find((p) => /^01\b/.test(p.name)) || figma.currentPage;
  await p0.loadAsync(); await page.loadAsync();
  await removeTagged(p0); await removeTagged(page);
  const K = await makeKit(page, TAG);
  const { P, T, AL, put, icon, btn, card, row, chip, input, actions, frame, caption } = K;
  const tag = (n) => { n.setPluginData('tag', TAG); return n; };
  const TX = (s, o = {}) => { const t = T(s, o); if (o.hex) t.fills = SOLID(o.hex); return t; };
  const off = (n) => { n.opacity = 0.45; n.name += ' (desabilitado)'; return n; };
  const hrow = (parent, gap = 8) => { const r = AL('HORIZONTAL', { itemSpacing: gap, counterAxisAlignItems: 'CENTER' }); put(parent, r, true); return r; };

  // ---- componente "Aviso Teams" na página 00
  let cy = bottomOf(p0) + 200;
  const title = tag(T('MVP 1 (3.6) — Aviso pessoal no Teams a cada movimentação (RN-121)', { size: 20, w: 'SemiBold' }));
  p0.appendChild(title); title.x = 0; title.y = cy; cy += 64;

  const c = figma.createComponent(); c.name = 'Aviso Teams';
  p0.appendChild(c);
  c.layoutMode = 'VERTICAL'; c.itemSpacing = 10; c.paddingTop = c.paddingBottom = 16; c.paddingLeft = c.paddingRight = 16;
  c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED'; c.resize(440, 200);
  c.fills = SOLID(TM.card); c.strokes = SOLID(TM.line); c.strokeWeight = 1; c.cornerRadius = 8;
  const top = AL('HORIZONTAL', { itemSpacing: 8, counterAxisAlignItems: 'CENTER' }); top.name = 'Remetente'; put(c, top, true);
  const av = AL('HORIZONTAL', { primaryAxisAlignItems: 'CENTER', counterAxisAlignItems: 'CENTER' }); av.name = 'Avatar';
  av.primaryAxisSizingMode = 'FIXED'; av.counterAxisSizingMode = 'FIXED'; av.resize(28, 28); av.cornerRadius = 14; av.fills = SOLID(TM.brand);
  av.appendChild(TX('AI', { size: 11, w: 'SemiBold', hex: TM.onBrand })); top.appendChild(av);
  top.appendChild(TX('AI-DLC', { size: 12, w: 'SemiBold', hex: TM.text }));
  const when = TX('15:42', { size: 11, hex: TM.muted }); when.name = 'Hora'; top.appendChild(when);
  const tTitle = TX('PIX-201 está com você', { size: 16, w: 'SemiBold', hex: TM.text }); tTitle.name = 'Título'; put(c, tTitle, true);
  const tWhat = TX('Revisar o Solution Design (TL) · estágio Design', { size: 13, w: 'Medium', hex: TM.brand }); tWhat.name = 'O que fazer'; put(c, tWhat, true);
  const tCtx = TX('Ana (PO) concluiu o Solution Design: 2 aplicações, org/api-pix e org/app-mobile.', { size: 12, hex: TM.text }); tCtx.name = 'Contexto'; put(c, tCtx, true);
  const tMeta = TX('Limite noturno configurável · trava livre', { size: 11, hex: TM.muted }); tMeta.name = 'Detalhe'; put(c, tMeta, true);
  const bt = AL('HORIZONTAL', { itemSpacing: 8 }); bt.name = 'Botões'; put(c, bt, true);
  for (const [label, primary] of [['Abrir no VS Code', true], ['Ver artefato', false]]) {
    const b = AL('HORIZONTAL', { paddingTop: 6, paddingBottom: 6, paddingLeft: 12, paddingRight: 12, counterAxisAlignItems: 'CENTER' });
    b.name = 'Botão · ' + label; b.cornerRadius = 4;
    b.fills = primary ? SOLID(TM.brand) : SOLID(TM.card); if (!primary) { b.strokes = SOLID(TM.line); b.strokeWeight = 1; }
    b.appendChild(TX(label, { size: 12, w: 'SemiBold', hex: primary ? TM.onBrand : TM.text })); bt.appendChild(b);
  }
  const props = {};
  for (const [name, node] of [['Título', tTitle], ['O que fazer', tWhat], ['Contexto', tCtx], ['Detalhe', tMeta], ['Hora', when]]) {
    props[name] = c.addComponentProperty(name, 'TEXT', node.characters); node.componentPropertyReferences = { characters: props[name] };
  }
  c.description = 'Mensagem pessoal do bot AI-DLC no Teams para quem passa a ser responsável pelo card (RN-121). Sem conteúdo do artefato: só o título, o que fazer, quem moveu e os links. "Abrir no VS Code" usa um link vscode:// para a demanda na sidebar.';
  tag(c); c.x = 0; c.y = cy;
  const aviso = (o) => { const i = c.createInstance(); const set = {}; for (const [k, v] of Object.entries(o)) set[props[k]] = v; i.setProperties(set); return i; };

  // ---- faixa de telas
  const Y0 = bottomOf(page) + 240;
  const header = tag(T('MVP 1 (planejamento 3.4–3.6, PoC 0.9–0.10) — M1 aviso no Teams (proposta), M2 definição no repositório, M3 cancelar demanda, M4 botão em gravação', { size: 20, w: 'SemiBold', c: 'fgMuted' }));
  page.appendChild(header); header.x = 0; header.y = Y0;
  const Y = Y0 + 120; const made = [];

  { // M1 · Teams
    const f = frame('M1 Teams — "PIX-201 está com você"', 0, Y, 520);
    f.fills = SOLID(TM.bg); f.strokes = SOLID(TM.line);
    const h = hrow(f, 8); put(h, TX('Chat · AI-DLC', { size: 16, w: 'SemiBold', hex: TM.text }), true);
    const pill = AL('HORIZONTAL', { paddingLeft: 8, paddingRight: 8, paddingTop: 2, paddingBottom: 2 }); pill.cornerRadius = 10; pill.fills = SOLID(TM.brandSoft);
    pill.appendChild(TX('Bot · mensagem pessoal', { size: 10, w: 'Medium', hex: TM.brand })); h.appendChild(pill);
    put(f, TX('Uma mensagem a cada movimentação do card, para quem passa a ser responsável.', { size: 12, hex: TM.muted }), true);
    for (const o of [
      { 'Hora': '09:12', 'Título': 'PIX-201 está com você', 'O que fazer': 'Revisar o Solution Design (TL) · estágio Design', 'Contexto': 'Ana (PO) concluiu o Solution Design: 2 aplicações, org/api-pix e org/app-mobile.', 'Detalhe': 'Limite noturno configurável · trava livre' },
      { 'Hora': '10:05', 'Título': 'PIX-201 está com você', 'O que fazer': 'Executar a Implementação (Dev) · estágio Construção', 'Contexto': 'Bruno (TL) aprovou o Implementation Plan.', 'Detalhe': 'Limite noturno configurável · 2 aplicações em paralelo' },
      { 'Hora': '11:40', 'Título': 'PIX-201 está com você', 'O que fazer': 'Conferir a Implementação no seu repositório (Dev)', 'Contexto': 'A pipe aplicou as mudanças em api-pix e app-mobile e pausou para você conferir antes do PR.', 'Detalhe': 'Trava com você até 13:40' },
      { 'Hora': '14:18', 'Título': 'PIX-201 voltou para você', 'O que fazer': 'Refazer a Implementação (Dev)', 'Contexto': 'Bruno (TL) rejeitou: "Falta o teste do limite às 20h."', 'Detalhe': 'Só esta fase volta a pronta' },
    ]) put(f, aviso(o), true);
    const n = card({ gap: 4, name: 'Regras' }); n.fills = SOLID(TM.card); n.strokes = SOLID(TM.line); put(f, n, true);
    for (const t of [
      'Quem recebe: o papel da próxima ação; com trava, só quem tem a trava.',
      'Quem moveu não recebe. O canal da squad continua com o resumo (RN-62).',
      'Sem papel na squad: só o canal, com "ninguém com o papel X".',
      'Na PoC: simulado no canal de saída "AI-DLC · Teams (simulado)".',
    ]) put(n, TX('• ' + t, { size: 11, hex: TM.muted }), true);
    caption('M1 · Teams, chat pessoal com o bot — aviso a cada movimentação do card (RN-121, proposta do MVP 1)', 0, Y, 520);
    made.push(f);
  }
  { // M2 · Catálogo
    const x = 600;
    const f = frame('M2 Catálogo — definição no repositório da squad', x, Y, 640);
    const h = hrow(f, 8); put(h, T('Implementar mudança', { size: 16, w: 'SemiBold' }), true); h.appendChild(await chip('exemplo', 'file', 'infoSoft', 'info'));
    put(f, T('Implementa todas as mudanças mapeadas no plano (T-nn, O que fazer e onde, Passo a passo).', { size: 12, c: 'fgMuted' }), true);
    await row(f, 'git', 'accent', 'Definição · .aidlc/skills/implementar-mudanca.md no repositório da squad', { size: 12, mono: true, c: 'accent' });
    const pre = card({ fill: 'bg', gap: 2, pad: 10, name: 'Definição' }); put(f, pre, true);
    for (const l of ['---', 'consome: plano-de-implementacao', 'produz: pull-request', 'ferramentas: ler-codigo, executar-comando', 'ao-concluir: aplicar-no-workspace, pausar-para-aprovacao', '---', 'Implemente TODAS as mudanças mapeadas…']) put(pre, T(l, { size: 11, mono: true, c: 'fgMuted' }), true);
    await actions(f, [['Editar', 'Primary'], ['Duplicar como local', 'Secondary'], ['Marcar deprecated', 'Ghost'], ['Remover', 'Danger']]);
    await row(f, 'info', 'info', 'Itens de exemplo agora são editáveis: salvar grava o .md num commit. Pelo Git: edite o arquivo, faça commit e push; vale na próxima sincronização.', { size: 11, c: 'fgMuted' });
    const miss = card({ gap: 6, name: 'Item sem arquivo' }); put(f, miss, true);
    const mh = hrow(miss, 8); put(mh, T('Atualizar Vault', { size: 13, w: 'SemiBold' }), true);
    await row(miss, 'lock', 'warning', 'Sem definição: crie .aidlc/skills/atualizar-vault.md no repositório da squad', { size: 11, mono: true, c: 'warning' });
    put(miss, T('Sem arquivo, o modelo recebe só o resumo. Um .md novo na pasta vira item local do catálogo.', { size: 11, c: 'fgMuted' }), true);
    caption('M2 · Painel → Catálogo — a definição vem do .md no repositório da squad; a extensão não completa com texto próprio (RN-120)', x, Y, 640);
    made.push(f);
  }
  { // M3 · Cancelar
    const x = 1320;
    const f = frame('M3 Lifecycle — cancelar demanda', x, Y, 360);
    put(f, T('PIX-201 · Limite noturno configurável', { size: 14, w: 'SemiBold' }), true);
    const z = card({ gap: 8, name: 'Zona de cancelamento' }); put(f, z, true);
    put(z, T('Cancelar demanda', { size: 13, w: 'SemiBold' }), true);
    put(z, T('Apaga do repositório da squad a demanda, as fases, os artefatos e as conversas. Branches e PRs nas aplicações ficam.', { size: 11, c: 'fgMuted' }), true);
    const zb = AL('HORIZONTAL', {}); put(z, zb, true); zb.appendChild(await btn('Cancelar demanda…', 'Danger'));
    const d = card({ gap: 10, r: 8, name: 'Diálogo' }); d.strokes = [P('borderStrong')]; put(f, d, true);
    put(d, T('Cancelar PIX-201?', { size: 14, w: 'SemiBold' }), true);
    put(d, T('Não dá para desfazer. A chave PIX-201 não volta a ser usada.', { size: 12, c: 'fgMuted' }), true);
    put(d, await input('Digite PIX-201 para confirmar', 'PIX-20', 'Sem diferença de maiúsculas'), true);
    put(d, await input('Motivo (opcional)', 'Escopo absorvido pela PIX-210', 'Vai para canceledDemands em squad.json'), true);
    const da = AL('HORIZONTAL', { itemSpacing: 8 }); put(d, da, true);
    da.appendChild(await btn('Voltar', 'Secondary')); da.appendChild(off(await btn('Cancelar demanda', 'Danger')));
    put(d, T('Confirmar fica desabilitado até a chave conferir.', { size: 11, c: 'fgMuted' }), true);
    caption('M3 · Sidebar → Lifecycle — só TL ou PO; recusado com fase executando (RN-118)', x, Y, 360);
    made.push(f);
  }
  { // M4 · Botão em gravação
    const x = 1760;
    const f = frame('M4 Botão em gravação', x, Y, 360);
    const bar = card({ fill: 'infoSoft', stroke: 'info', gap: 0, pad: 8, name: 'Barra · Gravando no repositório' }); put(f, bar, true);
    await row(bar, 'sync', 'info', 'Gravando no repositório…', { size: 12, w: 'Medium', c: 'info' });
    put(f, T('Nova demanda', { size: 14, w: 'SemiBold' }), true);
    put(f, await input('Título', 'Limite noturno configurável', ''), true);
    const b = AL('HORIZONTAL', { itemSpacing: 8, paddingTop: 6, paddingBottom: 6, paddingLeft: 12, paddingRight: 12, counterAxisAlignItems: 'CENTER' });
    b.name = 'Button · Primary · is-busy (aria-busy, desabilitado)'; b.cornerRadius = 4; b.fills = [P('accent')]; b.opacity = 0.7;
    const sp = figma.createEllipse(); sp.name = 'Spinner'; sp.resize(12, 12); sp.fills = []; sp.strokes = [P('bg')]; sp.strokeWeight = 2;
    sp.arcData = { startingAngle: 0, endingAngle: 4.7, innerRadius: 0.75 }; sp.fills = [P('bg')]; sp.strokes = [];
    b.appendChild(sp); b.appendChild(T('Criar demanda', { size: 12, w: 'Medium', c: 'bg' })); put(f, b);
    const n = card({ gap: 4, name: 'Regras' }); put(f, n, true);
    for (const t of ['O botão que disparou a ação fica desabilitado, com indicador e aria-busy, até o commit, o push e o pull terminarem.', 'O indicador só aparece depois de 150 ms.', 'Ação vinda de diálogo: a barra "Gravando no repositório…" no topo.'])
      put(n, T('• ' + t, { size: 11, c: 'fgMuted' }), true);
    caption('M4 · Sidebar e painel — carregamento nos botões que gravam no Git (RN-119)', x, Y, 360);
    made.push(f);
  }

  // ---- segunda linha: 0.11.0 e 0.12.0 (sem variável de perigo no arquivo: vermelho e fundos suaves em hex, iguais ao CSS)
  const RED = '#EF4444', RED_SOFT = '#450A0A', AMBER = '#F59E0B', AMBER_SOFT = '#422006';
  const Y2 = bottomOf(page) + 240;
  const header2 = tag(T('PoC 0.11.0–0.12.0 (planejamento 3.7–3.8) — M5 fase "Falhou" e advertência, M6 tour guiado com modo demo', { size: 20, w: 'SemiBold', c: 'fgMuted' }));
  page.appendChild(header2); header2.x = 0; header2.y = Y2 - 120;
  const tone = (n, fill, stroke) => { n.fills = SOLID(fill); n.strokes = SOLID(stroke); return n; };
  const say = (parent, text, o) => put(parent, TX(text, o), true);
  const status = (parent, text, color) => { const r = hrow(parent, 6); put(r, T(text.split('|')[0], { size: 13, w: 'SemiBold' }), true); r.appendChild(TX(text.split('|')[1], { size: 11, w: 'Medium', hex: color })); return r; };

  { // M5 · Falhou e advertência
    const f = frame('M5 Lifecycle — fase "Falhou" e advertência', 0, Y2, 360);
    put(f, T('DEMO-001 · Limite noturno configurável no PIX', { size: 14, w: 'SemiBold' }), true);
    const sd = card({ gap: 6, name: 'Fase · Solution Design (com advertência)' }); put(f, sd, true);
    status(sd, 'Solution Design|◉ Em revisão  ⚠', AMBER);
    const tip = card({ gap: 2, pad: 8, name: 'Tooltip do ⚠ (ao passar o mouse)' }); tone(tip, '#0F172A', '#475569'); put(sd, tip, true);
    say(tip, 'Atenção: Skill Avaliar riscos: 3 riscos altos sem mitigação (R-02, R-04, R-05)', { size: 11, hex: '#F8FAFC' });
    const im = card({ gap: 8, name: 'Fase · Implementação (Falhou)' }); put(f, im, true);
    status(im, 'Implementação|⊗ Falhou', RED);
    const band = card({ gap: 0, pad: 8, name: 'Faixa da falha' }); tone(band, RED_SOFT, RED); put(im, band, true);
    say(band, 'Falhou (skill Validar build): `./mvnw -q -B test` terminou com código 1. O próximo estágio só é liberado depois que ela passar.', { size: 11, hex: RED });
    await actions(im, [['Executar de novo', 'Primary'], ['Ver o log da falha', 'Ghost'], ['Agente da fase', 'Ghost']]);
    const steps = card({ gap: 2, pad: 8, fill: 'bg', name: 'Detalhamento da execução' }); put(im, steps, true);
    for (const [n, st, c] of [['Software Engineer · agente', 'Concluído', null], ['Implementar mudança', 'Concluído', null], ['Escrever testes', 'Concluído', null], ['Validar build', 'Falhou', RED]]) {
      const r = hrow(steps, 8); put(r, T(n, { size: 11, mono: true, c: 'fgMuted' }), true); r.appendChild(c ? TX(st, { size: 11, w: 'Medium', hex: c }) : T(st, { size: 11, c: 'accent' }));
    }
    const ws = card({ gap: 4, name: 'Workflow · fase' }); put(f, ws, true);
    say(ws, 'Editor do workflow: ◯ Pode seguir mesmo se falhar (a falha fica marcada, mas não segura o estágio)', { size: 11, hex: '#94A3B8' });
    say(ws, 'Capacidades: Sinais · Validar build: falha, atenção (volta para implementacao)', { size: 11, hex: '#94A3B8' });
    caption('M5 · Sidebar → Lifecycle — falha bloqueia o estágio; ⚠ não bloqueia e diz quem avisou (RN-122..124)', 0, Y2, 360);
    made.push(f);
  }
  { // M6a · Faixa de aceite
    const x = 440;
    const f = frame('M6a Sidebar — faixa de aceite do tour', x, Y2, 360);
    const off2 = hrow(f, 12); for (const t of ['Demandas', 'Lifecycle', 'Artefatos', 'Agente']) off2.appendChild(T(t, { size: 12, c: 'fgMuted' }));
    const o = card({ gap: 8, stroke: 'info', name: 'Faixa · Quer ver o AI-DLC Workbench funcionando?' }); put(f, o, true);
    await row(o, 'play', 'fg', 'Quer ver o AI-DLC Workbench funcionando?', { size: 13, w: 'SemiBold' });
    put(o, T('Um tour de uns 3 minutos com uma demanda fictícia. Nada vai para o repositório da squad nem para o Teams.', { size: 11 }), true);
    await actions(o, [['Fazer o tour', 'Primary'], ['Agora não', 'Ghost'], ['Não mostrar de novo', 'Ghost']]);
    put(f, T('Boas-vindas', { size: 16, w: 'SemiBold' }), true);
    put(f, T('Antes de usar a extensão, cadastre a sua squad…', { size: 12, c: 'fgMuted' }), true);
    const n = card({ gap: 4, name: 'Regras' }); put(f, n, true);
    for (const t of ['Aparece na primeira abertura, mesmo antes do cadastro.', '"Agora não": some nesta sessão e volta na próxima.', 'Recusar, concluir ou sair no meio encerram a oferta.', 'A escolha fica nesta máquina, por pessoa.'])
      put(n, T('• ' + t, { size: 11, c: 'fgMuted' }), true);
    caption('M6a · Sidebar — oferta do tour ao abrir (RN-125)', x, Y2, 360);
    made.push(f);
  }
  { // M6b · Balão sobre o elemento real
    const x = 880;
    const f = frame('M6b Sidebar — modo demo e balão do tour', x, Y2, 360);
    const h = hrow(f, 8); put(h, T('AI-DLC WORKBENCH', { size: 11, w: 'SemiBold', c: 'fgMuted' }), true); h.appendChild(await chip('DEMO', 'play', 'infoSoft', 'info'));
    const db = card({ gap: 6, fill: 'infoSoft', stroke: 'info', name: 'Faixa · Modo demo' }); put(f, db, true);
    await row(db, 'info', 'info', 'Modo demo. Demanda e squad fictícias, só na memória: nada vai para o repositório, o chat ou o Teams.', { size: 11, c: 'info' });
    const dba = AL('HORIZONTAL', {}); put(db, dba, true); dba.appendChild(await btn('Sair do tour', 'Secondary'));
    const ph = card({ gap: 6, name: 'Fase · Discovery' }); put(f, ph, true);
    status(ph, 'Discovery|◉ Pronta', '#60A5FA');
    const hl = AL('HORIZONTAL', { paddingTop: 3, paddingBottom: 3, paddingLeft: 3, paddingRight: 3 }); hl.name = 'Destaque (anel 2px info + fundo escurecido)';
    hl.strokes = [P('info')]; hl.strokeWeight = 2; hl.cornerRadius = 8; put(ph, hl); hl.appendChild(await btn('Executar', 'Primary'));
    const pop = card({ gap: 8, stroke: 'info', r: 8, name: 'Balão do tour' }); put(f, pop, true);
    const ph2 = hrow(pop, 8); ph2.appendChild(await chip('DEMO', 'play', 'infoSoft', 'info')); put(ph2, T('Passo 3 de 13', { size: 11, c: 'fgMuted' }), true);
    put(pop, T('Executar a fase', { size: 14, w: 'SemiBold' }), true);
    put(pop, T('Clique em Executar. O agente e as skills da fase rodam um depois do outro; aqui as respostas são de exemplo.', { size: 11 }), true);
    const wait = card({ gap: 0, pad: 8, fill: 'infoSoft', stroke: 'info', name: 'Aviso do passo de ação' }); put(pop, wait, true);
    await row(wait, 'info', 'info', 'Clique em Executar para continuar.', { size: 11, c: 'info' });
    await actions(pop, [['Sair do tour', 'Ghost'], ['Voltar', 'Secondary']]);
    const mini = card({ gap: 6, stroke: 'borderStrong', r: 8, name: 'Lembrete compacto (passo no painel)' }); put(f, mini, true);
    const mh = hrow(mini, 8); mh.appendChild(await chip('DEMO', 'play', 'infoSoft', 'info')); put(mh, T('Tour em andamento no painel de configuração', { size: 11, c: 'fgMuted' }), true);
    put(mini, T('Passo 7 de 13: O workflow decide', { size: 12 }), true);
    await actions(mini, [['Mostrar o painel', 'Secondary']]); // 0.14.1: sem repetir Sair/Voltar/Próximo do balão
    caption('M6b · Sidebar e painel — 13 passos; ação real segue sozinha; Esc sai; foco no título a cada passo (RN-126..128)', x, Y2, 360);
    made.push(f);
  }

  // ---- terceira linha: 0.13.0 (tours por funcionalidade e Ajuda)
  const Y3 = bottomOf(page) + 240;
  const header3 = tag(T('PoC 0.13.0–0.14.1 (planejamento 3.9–3.11) — M7 tours por funcionalidade, Ajuda, tours de configuração e correções', { size: 20, w: 'SemiBold', c: 'fgMuted' }));
  page.appendChild(header3); header3.x = 0; header3.y = Y3 - 120;
  { // M7a · Ajuda no painel
    const f = frame('M7a Painel — Ajuda (tours por funcionalidade)', 0, Y3, 720);
    put(f, T('Ajuda', { size: 20, w: 'SemiBold' }), true);
    put(f, T('Tours guiados por funcionalidade. Os de demanda e configuração usam o modo demo: nada vai para o repositório nem para o Teams.', { size: 12, c: 'fgMuted' }), true);
    const q = card({ gap: 0, pad: 8, fill: 'bg', name: 'Busca' }); put(f, q, true);
    put(q, T('Buscar: "pular uma fase", "trava", "membros"…', { size: 12, c: 'fgMuted' }), true);
    const tourCard = async (title, badge, badgeHex, question, meta, buttons) => {
      const k = card({ gap: 6, name: 'Tour · ' + title }); put(f, k, true);
      const r = hrow(k, 8); put(r, T(title, { size: 13, w: 'SemiBold' }), true); r.appendChild(TX(badge, { size: 11, w: 'Medium', hex: badgeHex }));
      put(k, T(question, { size: 12 }), true);
      put(k, T(meta, { size: 11, c: 'fgMuted' }), true);
      await actions(k, buttons);
      return k;
    };
    put(f, T('Primeiros passos', { size: 14, w: 'SemiBold' }), true);
    await tourCard('Cadastrar a squad', 'Concluído', '#4ADE80', 'Como cadastro a squad, a equipe e os papéis?', '17 passos · uns 4 min · com a squad pendente, roda nas telas reais', [['Ver de novo', 'Primary']]);
    await tourCard('Conhecer a tela inicial', 'Não visto', '#94A3B8', 'O que é cada parte da barra lateral e para que servem as abas?', '11 passos · uns 3 min · modo demo, nada é gravado', [['Começar', 'Primary']]);
    put(f, T('Demandas', { size: 14, w: 'SemiBold' }), true);
    const dm = await tourCard('Uma demanda do início ao fim', 'Parou no meio', AMBER, 'Como a demanda passa por conversa, validação, trava, devolução e falha?', '44 passos · uns 11 min · modo demo, nada é gravado', [['Começar', 'Primary'], ['Continuar em "Devolver uma fase"', 'Secondary']]);
    const chapters = ['Criar a demanda', 'Conversa com o PO', 'Executar e acompanhar', 'Revisar e validar o artefato', 'Advertência e trava de edição', 'Devolver uma fase', 'Falha e execução de novo', 'Abas Agente e Artefatos', 'Paralelo, pular, migrar e cancelar'];
    for (let i = 0; i < chapters.length; i += 1) { const r = hrow(dm, 8); put(r, T(`${i + 1}. ${chapters[i]}`, { size: 11 }), true); put(r, T('Abrir', { size: 11, w: 'Medium', c: 'accent' }), true); }
    put(f, T('Configuração', { size: 14, w: 'SemiBold' }), true);
    for (const t of ['Criar um workflow novo', 'Criar um agente ou uma skill', 'Skill no agente, agente no workflow', 'Configurar o comportamento', 'O que consome e o que produz', 'Configurações e equipe']) {
      const r = hrow(f, 8); put(r, T(t, { size: 12 }), true); put(r, T('Começar', { size: 11, w: 'Medium', c: 'accent' }), true);
    }
    caption('M7a · Painel → Ajuda — também pelo ícone ? da sidebar ("Para a tela em que você estava") e pelo comando (RN-132)', 0, Y3, 720);
    made.push(f);
  }
  { // M7b · Balões: GUIA no cadastro, DEMO com "Faça por mim", diálogo e "Próximo tour"
    const x = 800;
    const f = frame('M7b Balões — guia, demo, diálogo e próximo tour', x, Y3, 360);
    const pop = async (badge, badgeFill, badgeFg, where, title, body, waitText, buttons, extra) => {
      const p = card({ gap: 8, stroke: 'info', r: 8, name: 'Balão · ' + title }); put(f, p, true);
      const r = hrow(p, 8); r.appendChild(await chip(badge, 'info', badgeFill, badgeFg)); put(r, T(where, { size: 11, c: 'fgMuted' }), true);
      put(p, T(title, { size: 14, w: 'SemiBold' }), true);
      put(p, T(body, { size: 11 }), true);
      if (waitText) { const w = card({ gap: 0, pad: 8, fill: 'infoSoft', stroke: 'info', name: 'Aviso do passo de ação' }); put(p, w, true); await row(w, 'info', 'info', waitText, { size: 11, c: 'info' }); }
      await actions(p, buttons);
      if (extra) await actions(p, [[extra, 'Primary']]);
    };
    await pop('GUIA', 'accentSoft', 'accent', 'Passo 8 de 17', 'Salvar e continuar', 'Os campos com * são obrigatórios. Se faltar algo, o erro aparece embaixo do campo.', 'Preencha e clique em Salvar e continuar.', [['Sair', 'Ghost'], ['Voltar', 'Secondary']]);
    await pop('DEMO', 'infoSoft', 'info', 'Conversa com o PO · 9 de 44', 'Questionário', 'As mesmas perguntas numa página. Responda ao menos três e salve.', 'Responda e clique em Salvar respostas, ou use Faça por mim.', [['Sair', 'Ghost'], ['Voltar', 'Secondary'], ['Faça por mim', 'Secondary']]);
    const dlg = card({ gap: 6, stroke: 'borderStrong', name: 'Diálogo · Devolver Solution Design' }); put(f, dlg, true);
    put(dlg, T('Devolver Solution Design', { size: 13, w: 'SemiBold' }), true);
    const hl = card({ gap: 0, pad: 8, fill: 'bg', name: 'Motivo da devolução (destacado)' }); hl.strokes = [P('info')]; hl.strokeWeight = 2; put(dlg, hl, true);
    put(hl, T('Motivo da devolução *', { size: 11, c: 'fgMuted' }), true);
    await actions(dlg, [['Cancelar', 'Ghost'], ['Devolver fase', 'Primary']]);
    await pop('DEMO', 'infoSoft', 'info', 'Devolver uma fase · 23 de 44', 'Devolver', 'Escreva o motivo: ele vai para o histórico e para o aviso no Teams. Depois, clique em Devolver fase. (O balão fica fora da caixa do diálogo.)', null, [['Sair', 'Ghost'], ['Voltar', 'Secondary']]);
    await pop('GUIA', 'accentSoft', 'accent', 'Passo 17 de 17', 'Abas liberadas', 'Pronto: Demandas, Lifecycle, Artefatos e Agente estão liberadas. O próximo tour mostra cada parte desta tela.', null, [['Sair', 'Ghost'], ['Voltar', 'Secondary'], ['Concluir', 'Primary']], 'Próximo tour: Conhecer a tela inicial');
    caption('M7b · Sidebar e painel — GUIA nas telas reais (cadastro), DEMO com Faça por mim, balão fora do diálogo e Próximo tour (RN-130, RN-131)', x, Y3, 360);
    made.push(f);
  }
  { // M7c · Tour de configuração no editor do workflow (seletor de agente e skills)
    const x = 1240;
    const f = frame('M7c Painel — tour "Skill no agente, agente no workflow"', x, Y3, 560);
    const h = hrow(f, 8); put(h, T('Tour AI-DLC (demo)', { size: 16, w: 'SemiBold' }), true); h.appendChild(TX('Rascunho a partir da v1', { size: 11, w: 'Medium', hex: AMBER }));
    const st = card({ gap: 4, name: 'Estágio 4 · Validação (PARALELO)' }); put(f, st, true);
    for (const n of ['Quality · QA', 'Security Review · opc.', 'Revisão PIX · TL']) put(st, T(n, { size: 12 }), true);
    const pk = card({ gap: 6, name: 'Seletor · Agente e skills · Revisão PIX' }); put(f, pk, true);
    put(pk, T('Agente e skills · Revisão PIX', { size: 13, w: 'SemiBold' }), true);
    for (const [n, sel] of [['Revisor PIX (demo) · Local · tags: pix, compliance', true], ['Solution Architect · Builtin · tags: architecture', false]]) {
      const r = card({ gap: 0, pad: 8, fill: sel ? 'infoSoft' : 'bg', stroke: sel ? 'info' : 'border', name: 'Agente' }); put(pk, r, true); put(r, T((sel ? '◉ ' : '○ ') + n, { size: 11 }), true);
    }
    put(pk, T('Skills compatíveis com Revisor PIX (1/8, ordem = prioridade)', { size: 11, c: 'fgMuted' }), true);
    const sk = card({ gap: 0, pad: 8, fill: 'bg', name: 'Skill (destacada)' }); sk.strokes = [P('info')]; sk.strokeWeight = 2; put(pk, sk, true);
    put(sk, T('☑ Checklist PIX (demo) · #1', { size: 11 }), true);
    await actions(pk, [['Cancelar', 'Ghost'], ['Aplicar à fase', 'Primary']]);
    const pop = card({ gap: 8, stroke: 'info', r: 8, name: 'Balão · Escolha as skills' }); put(f, pop, true);
    const r = hrow(pop, 8); r.appendChild(await chip('DEMO', 'info', 'infoSoft', 'info')); put(r, T('Passo 7 de 12', { size: 11, c: 'fgMuted' }), true);
    put(pop, T('Escolha as skills', { size: 14, w: 'SemiBold' }), true);
    put(pop, T('Só aparecem as skills compatíveis com o agente. Marque até 8: a ordem em que você marca é a prioridade (#1, #2…).', { size: 11 }), true);
    await actions(pop, [['Sair', 'Ghost'], ['Voltar', 'Secondary'], ['Próximo', 'Primary']]);
    const n = card({ gap: 4, name: 'Grupo Configuração na Ajuda' }); put(f, n, true);
    for (const t of ['Criar um workflow novo · 10 passos', 'Criar um agente ou uma skill · 12', 'Skill no agente, agente no workflow · 12', 'Configurar o comportamento · 12', 'O que consome e o que produz · 10', 'Configurações e equipe · 9'])
      put(n, T('• ' + t, { size: 11, c: 'fgMuted' }), true);
    caption('M7c · Painel — tours de configuração no modo demo (você é TL); ação real ou Faça por mim; o seletor abre na fase nova (RN-133)', x, Y3, 560);
    made.push(f);
  }
  { // M7d · Correções da 0.14.1
    const x = 1880;
    const f = frame('M7d Correções do tour (0.14.1)', x, Y3, 400);
    put(f, T('1 · Faixas de aviso destacadas juntas', { size: 13, w: 'SemiBold' }), true);
    const ring = AL('VERTICAL', { itemSpacing: 6, paddingTop: 4, paddingBottom: 4, paddingLeft: 4, paddingRight: 4 }); ring.name = 'Destaque (anel 2px) · as duas faixas';
    ring.strokes = [P('info')]; ring.strokeWeight = 2; ring.cornerRadius = 8; put(f, ring, true);
    const lb = card({ gap: 0, pad: 6, fill: 'infoSoft', name: 'Faixa · Teams simulado' }); put(ring, lb, true);
    put(lb, T('Teams simulado: avisos aparecem no canal de saída do VS Code.', { size: 11, c: 'info' }), true);
    const rb = card({ gap: 0, pad: 6, fill: 'bg', stroke: 'border', name: 'Faixa · Repositório do GitHub (ou modo demo)' }); put(ring, rb, true);
    put(rb, T('Repositório Git não conectado. (No tour: a faixa do modo demo.)', { size: 11, c: 'fgMuted' }), true);
    put(f, T('2 · Na outra tela, só um aviso', { size: 13, w: 'SemiBold' }), true);
    const mini = card({ gap: 6, stroke: 'borderStrong', r: 8, name: 'Aviso · tour em outra tela' }); put(f, mini, true);
    const mh = hrow(mini, 8); mh.appendChild(await chip('GUIA', 'info', 'accentSoft', 'accent')); put(mh, T('Tour em andamento no painel de configuração', { size: 11, c: 'fgMuted' }), true);
    put(mini, T('Passo 9 de 17: Equipe', { size: 12 }), true);
    await actions(mini, [['Mostrar o painel', 'Secondary']]);
    put(f, T('3 · O balão não cobre a linha nova', { size: 13, w: 'SemiBold' }), true);
    const tb = card({ gap: 4, name: 'Equipe e papéis · 3 linhas' }); put(f, tb, true);
    for (let i = 0; i < 3; i += 1) put(tb, T('○  Nome  ·  Papel  ·  GitHub  ·  E-mail  ✕', { size: 11, c: 'fgMuted' }), true);
    const hl = AL('HORIZONTAL', { paddingTop: 3, paddingBottom: 3, paddingLeft: 3, paddingRight: 3 }); hl.name = 'Destaque · Adicionar membro';
    hl.strokes = [P('info')]; hl.strokeWeight = 2; hl.cornerRadius = 8; put(f, hl); hl.appendChild(await btn('+ Adicionar membro', 'Ghost'));
    const pop = card({ gap: 8, stroke: 'info', r: 8, name: 'Balão · Adicionar membro (embaixo do botão)' }); put(f, pop, true);
    const r = hrow(pop, 8); r.appendChild(await chip('GUIA', 'info', 'accentSoft', 'accent')); put(r, T('Passo 10 de 17', { size: 11, c: 'fgMuted' }), true);
    put(pop, T('Adicionar membro', { size: 14, w: 'SemiBold' }), true);
    put(pop, T('Clique para abrir uma linha nova e preencha nome, papel, GitHub e e-mail. Quando terminar, clique em Próximo.', { size: 11 }), true);
    await actions(pop, [['Sair', 'Ghost'], ['Voltar', 'Secondary'], ['Próximo', 'Primary']]);
    caption('M7d · 0.14.1 — faixas juntas no destaque; na outra tela só "Mostrar o painel"; a tela rola e o balão segue embaixo (no passo Equipe, fica acima)', x, Y3, 400);
    made.push(f);
  }
  // ---- quarta linha: 0.14.3 (corrigir a fase que falhou sem voltar fases)
  const Y4 = bottomOf(page) + 240;
  const header4 = tag(T('PoC 0.14.3 (planejamento 3.13) — M5b corrigir a fase que falhou sem voltar fases', { size: 20, w: 'SemiBold', c: 'fgMuted' }));
  page.appendChild(header4); header4.x = 0; header4.y = Y4 - 120;
  { // M5b · Falhou numa skill, com Retomar
    const f = frame('M5b Lifecycle — Retomar do passo que falhou (0.14.3)', 0, Y4, 380);
    put(f, T('CORE-3 · Observabilidade no serviço de pagamentos', { size: 14, w: 'SemiBold' }), true);
    const im = card({ gap: 8, name: 'Fase · Implementação (Falhou numa skill)' }); put(f, im, true);
    status(im, 'Implementação|⊗ Falhou', RED);
    const band = card({ gap: 0, pad: 8, name: 'Faixa da falha (com a skill exata)' }); tone(band, RED_SOFT, RED); put(im, band, true);
    say(band, 'Falhou (skill Aplicar lib de observabilidade): não pôde aplicar as mudanças no repositório: 4 problemas. O próximo estágio só é liberado depois que ela passar. Dá para retomar de Aplicar lib de observabilidade: os passos anteriores ficam como estavam.', { size: 11, hex: RED });
    await actions(im, [['Retomar de Aplicar lib de observabilidade', 'Primary'], ['Executar do início', 'Secondary']]);
    await actions(im, [['Com orientação…', 'Ghost'], ['Ver o log completo', 'Ghost'], ['Agente da fase', 'Ghost']]);
    const steps = card({ gap: 2, pad: 8, fill: 'bg', name: 'Detalhamento da execução' }); put(im, steps, true);
    for (const [n, st, c] of [['Software Engineer · agente', 'Concluído 100%', null], ['Implementar mudança', 'Concluído 100%', null], ['Aplicar lib de observabilidade', 'Falhou', RED], ['Escrever testes', 'Não rodou', '#94A3B8'], ['Validar build', 'Não rodou', '#94A3B8']]) {
      const r = hrow(steps, 8); put(r, T(n, { size: 11, mono: true, c: 'fgMuted' }), true); r.appendChild(c ? TX(st, { size: 11, w: 'Medium', hex: c }) : T(st, { size: 11, c: 'accent' }));
    }
    say(steps, 'Parou em 42s: o passo marcado "Falhou" é onde a execução parou; os seguintes não rodaram.', { size: 11, hex: '#94A3B8' });
    caption('M5b · Sidebar → Lifecycle — a skill exata, Retomar (só dali em diante), Executar do início, Com orientação e Ver o log completo (RN-135)', 0, Y4, 380);
    made.push(f);
  }
  { // M5c · Diálogo Com orientação
    const x = 460;
    const f = frame('M5c Diálogo — Executar de novo com orientação', x, Y4, 380);
    const dlg = card({ gap: 8, stroke: 'borderStrong', r: 8, name: 'Diálogo · Executar Implementação de novo' }); put(f, dlg, true);
    put(dlg, T('Executar Implementação de novo', { size: 14, w: 'SemiBold' }), true);
    put(dlg, T('Orientação para o agente', { size: 12, w: 'Medium' }), true);
    const ta = card({ gap: 2, pad: 8, fill: 'bg', stroke: 'border', name: 'Campo · sem limite de tamanho' }); put(dlg, ta, true);
    for (const t of ['Use o pacote io.micrometer já declarado no pom;', 'não crie OtelConfig.java de novo, ele já existe;', 'rode ./mvnw -q -B test antes de terminar.'])
      put(ta, T(t, { size: 11 }), true);
    put(dlg, T('Escreva como num pedido ao agente: o que corrigir, o que evitar, qual comando usar. O texto vai inteiro, junto com o log da falha.', { size: 11, c: 'fgMuted' }), true);
    put(dlg, T('Por onde começar', { size: 12, w: 'Medium' }), true);
    const sel = card({ gap: 0, pad: 8, fill: 'bg', stroke: 'border', name: 'Seletor' }); put(dlg, sel, true);
    put(sel, T('Retomar de Aplicar lib de observabilidade  ▾', { size: 11 }), true);
    await actions(dlg, [['Cancelar', 'Secondary'], ['Executar', 'Primary']]);
    const chat = card({ gap: 4, name: 'No chat' }); put(f, chat, true);
    put(chat, T('No chat @aidlc', { size: 12, w: 'SemiBold' }), true);
    put(chat, T('/executar CORE-3 implementacao -- use o pacote io.micrometer…', { size: 11, mono: true, c: 'fgMuted' }), true);
    put(chat, T('A fase que falhou é aceita; retoma se houver ponto de retomada ("do início" recomeça).', { size: 11, c: 'fgMuted' }), true);
    caption('M5c · Sidebar e chat — orientação sem limite que vai inteira para o modelo (RN-135)', x, Y4, 380);
    made.push(f);
  }
  { // M5d · Log completo
    const x = 920;
    const f = frame('M5d Editor — Log da falha (documento não salvo)', x, Y4, 460);
    put(f, T('# Log da falha · CORE-3 · Implementação', { size: 13, w: 'SemiBold', mono: true }), true);
    for (const t of ['- Quando: 15/12/2026, 10:42', '- Onde: skill Aplicar lib de observabilidade', '- Causa: execução', '- Retomar: disponível a partir de Aplicar lib de observabilidade (passo 3)', '', '## O que falhou', '"Aplicar lib de observabilidade" não pôde aplicar as mudanças…', '', '## Problemas encontrados', '- src/main/…/OtelConfig.java: marcado como remover, mas não existe', '- … (todos, não só os 3 primeiros)', '', '## Comandos · ## Diagnóstico do passo · ## Orientação usada', '', '## Log da execução', '[10:41:58] CORE-3 · Implementação · passo 3: Aplicar lib… → modelo…', '[10:42:31] falhou (skill Aplicar lib de observabilidade): …'])
      put(f, T(t || ' ', { size: 11, mono: true, c: t.startsWith('#') ? 'fg' : 'fgMuted' }), true);
    caption('M5d · Ver o log completo — abre no editor; até 100 KB do log da execução (RN-135)', x, Y4, 460);
    made.push(f);
  }
  return { made: made.concat([c]) };
}

if (typeof module !== 'undefined') module.exports = { FLOWS, parseMermaid, layout, buildMvp1: () => buildMvp1(), buildFigJam: () => buildFigJam() };

// ---------------------------------------------------------------- entrada
if (typeof figma !== 'undefined' && typeof module === 'undefined') {
  (async () => {
    try {
      let msg;
      if (figma.editorType === 'figjam') msg = await buildFigJam();
      else {
        const r = await buildMvp1();
        figma.viewport.scrollAndZoomIntoView(r.made);
        msg = 'Componente "Aviso Teams" na página 00 e telas M1–M7 e M5b–M5d na página de telas.';
      }
      figma.closePlugin(msg);
    } catch (err) {
      figma.closePlugin('Erro: ' + (err && err.message ? err.message : String(err)));
    }
  })();
}
