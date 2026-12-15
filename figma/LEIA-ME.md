# Figma: o que falta aplicar

## 0.14.3 (planejamento 3.13) · 15/12/2026

O plugin agora se chama **"AI-DLC Workbench — MVP 1 (3.13)"** (cópia em Downloads → aidlc-figma-plugin-mvp1 atualizada). Entra uma quarta linha, "PoC 0.14.3", para corrigir a fase que falhou sem voltar fases (RN-135):

| Tela | O que mostra | Regra |
|---|---|---|
| M5b · Lifecycle | Fase "Falhou" com a skill exata na faixa, **Retomar de \<skill\>**, **Executar do início**, **Com orientação…** e **Ver o log completo**; no detalhamento, anteriores "Concluído", a skill "Falhou" e as seguintes "Não rodou" | RN-135 |
| M5c · Diálogo e chat | Campo de orientação sem limite, seletor "Retomar de… / Do início" e o atalho do chat `/executar CORE-3 implementacao -- …` | RN-135 |
| M5d · Editor | Documento "Log da falha" não salvo: onde, causa, retomar, todos os problemas, comandos, diagnóstico, orientação e o log da execução | RN-135 |

No FigJam entra o fluxo **7.14 · Corrigir a fase que falhou sem voltar fases**, e o 7.11 passa a apontar para ele. Testado só no simulador da API do Figma (730 nós, 7 fluxos).

## 0.14.1 (planejamento 3.11) · 15/12/2026

O plugin agora se chama **"AI-DLC Workbench — MVP 1 (3.11)"** (cópia em Downloads → aidlc-figma-plugin-mvp1 atualizada). Na terceira linha entra a **M7d · Correções do tour (0.14.1)**: as duas faixas da sidebar dentro do mesmo destaque, o aviso "Tour em andamento no painel de configuração" com só **Mostrar o painel**, e o balão embaixo de **Adicionar membro** sem cobrir as linhas novas (RN-134). Na M6b, o lembrete compacto troca os botões Sair/Voltar/Próximo por **Mostrar o painel**. No FigJam, o fluxo 7.13 ganha os ramos "passo na outra tela" e "elemento desce". Testado só no simulador da API do Figma (628 nós).

## 0.14.0 (planejamento 3.10) · 15/12/2026

O plugin agora se chama **"AI-DLC Workbench — MVP 1 (3.10)"** (cópia em Downloads → aidlc-figma-plugin-mvp1 atualizada). Na terceira linha entra a **M7c · Painel — tour "Skill no agente, agente no workflow"**: rascunho do workflow, estágio Validação com a fase nova, seletor de agente e skills com o balão "Escolha as skills" e a lista dos seis tours de configuração (RN-133). Na M7a, os tours de configuração deixam de aparecer como "Em breve". Testado só no simulador da API do Figma.

## 0.13.0 (planejamento 3.9) · 15/12/2026

O plugin agora se chama **"AI-DLC Workbench — MVP 1 (3.9)"** (a cópia em Downloads → aidlc-figma-plugin-mvp1 já está atualizada) e acrescenta uma terceira linha na faixa "MVP 1":

| Tela | O que mostra | Regra |
|---|---|---|
| M7a · Painel → Ajuda | Busca, tours por grupo com status (concluído, não visto, parou no meio), os 9 capítulos da demanda com Abrir, "Continuar em…" e os tours de configuração "Em breve" | RN-129, RN-132 |
| M7b · Balões | GUIA no cadastro (telas reais), DEMO com "Faça por mim", balão fora da caixa do diálogo Devolver e o último passo com "Próximo tour" | RN-130, RN-131 |

No FigJam entra o fluxo 7.13 (tours por funcionalidade e Ajuda). Reimporte o manifest se o nome antigo continuar aparecendo. Testado só num simulador da API do Figma.

## 0.11.0 e 0.12.0 (planejamento 3.7–3.8) · 15/12/2026

O mesmo plugin, agora **"AI-DLC Workbench — MVP 1 (3.8)"** (em `figma-plugin-mvp1/` e na cópia em Downloads → aidlc-figma-plugin-mvp1, já atualizada), acrescenta uma segunda linha na faixa "MVP 1" do arquivo de Telas:

| Tela | O que mostra | Regra |
|---|---|---|
| M5 · Lifecycle | Fase "Falhou" com a faixa vermelha, Executar de novo e Ver o log da falha; skill Validar build como "Falhou" no detalhamento; ⚠ com o texto ao passar o mouse; caixa "Pode seguir mesmo se falhar" e linha "Sinais" | RN-122..124 |
| M6a · Sidebar | Faixa de aceite do tour: Fazer o tour · Agora não · Não mostrar de novo | RN-125 |
| M6b · Sidebar | Selo DEMO, faixa "Modo demo" com Sair do tour, destaque no botão Executar, balão "Passo 3 de 13" e o lembrete compacto quando o passo está no painel | RN-126..128 |

No FigJam, entram os fluxos 7.11 (falha, atenção e volta) e 7.12 (tour com modo demo).

Como antes: reimporte o manifest se o nome antigo (3.6) continuar aparecendo, rode no arquivo de Telas e depois no FigJam. Rodar de novo substitui só o que o plugin criou. Testado apenas num simulador da API do Figma.

## MVP 1 (planejamento 3.6, PoC 0.10.0) · 15/12/2026

O limite de chamadas do plano Figma foi atingido, então esta rodada vai por um plugin local novo, **"AI-DLC Workbench — MVP 1 (3.6)"**, em `figma-plugin-mvp1/`, com uma cópia em Downloads → aidlc-figma-plugin-mvp1. Ele não mexe no que já existe: só acrescenta, e rodar de novo substitui apenas o que ele criou.

**Como rodar**
1. No Figma desktop: Plugins → Development → Import plugin from manifest → `manifest.json` da pasta aidlc-figma-plugin-mvp1.
2. No arquivo **"AI-DLC Workbench v2 — Telas"**, rode **AI-DLC Workbench — MVP 1 (3.6)**.
3. No FigJam **"AI-DLC Workbench v2 — Fluxos"**, rode o mesmo plugin.

**No arquivo de Telas**
- Página 00: componente **Aviso Teams**, a mensagem pessoal do bot AI-DLC ("PIX-201 está com você"). Propriedades de texto: Título, O que fazer, Contexto, Detalhe e Hora. Botões Abrir no VS Code e Ver artefato.
- Página de telas, numa faixa nova no fim, "MVP 1":

| Tela | O que mostra | Regra |
|---|---|---|
| M1 · Teams | Chat com o bot: quatro avisos (revisar, executar, conferir a Implementação, rejeitada com o motivo) e as regras de quem recebe | RN-121 (proposta) |
| M2 · Catálogo | Definição lida de `.aidlc/skills/<chave>.md`; item de exemplo com Editar; item sem arquivo | RN-120 |
| M3 · Lifecycle | Zona "Cancelar demanda" e o diálogo que pede a chave, com Confirmar desabilitado | RN-118 |
| M4 · Botão em gravação | Botão com indicador e a barra "Gravando no repositório…" | RN-119 |

**No FigJam:** fluxos 7.8 (aviso no Teams), 7.9 (definições vindas do repositório) e 7.10 (cancelar demanda), com o mesmo texto do planejamento.

**Conferir:** o plugin foi testado só num simulador da API do Figma. Se algo sair fora do lugar, me mande um print.

---

## Rodada anterior (2.6–2.7)

Atualizado para o planejamento 2.7 e a PoC 0.4.0 (13/12/2026).

Tudo abaixo é feito pelo plugin local "AI-DLC Workbench — telas e fluxos (2.6)". Ele fica em `figma-plugin/`, com uma cópia em Downloads → aidlc-figma-plugin.

## Como rodar

1. No Figma desktop, abra o arquivo **"AI-DLC Workbench v2 — Telas"**.
2. Vá em Plugins → Development → **AI-DLC Workbench — telas e fluxos (2.6)**. Se o plugin não aparecer, importe-o de novo: Plugins → Development → Import plugin from manifest → `manifest.json` da pasta em Downloads.
3. Abra o FigJam **"AI-DLC Workbench v2 — Fluxos"** e rode o mesmo plugin.

Rodar de novo é seguro: o plugin não renumera duas vezes e recria só o que ele mesmo criou.

## O que o plugin faz no arquivo de Telas

**Organização (v0.3)**
- Junta as telas numa única página, "01 Telas (01–29)".
- Cria as telas 22 e 29.
- Renumera as telas de 01 a 29 e as organiza em quatro faixas.
- Separa as cópias duplicadas numa linha final, "DUPLICADAS".

**Componentes novos na página 00 (2.6)**

Ficam abaixo do conteúdo que já existe, sob o título "PERMISSÃO POR PAPEL (2.6)":
- **Nota neutra:** fundo muted, cadeado e texto 11 em fg-muted. Tem a propriedade de texto "Texto".
- **Linha de vez da fase:** variantes `Tipo=Sua vez` (accent, Medium, ícone circle-play) e `Tipo=Outros` (fg-muted, cadeado). O recuo é de 34px e a propriedade de texto é "Texto".
- **Badge · Sua vez:** mesma anatomia do Badge, em accent sobre accent-soft.
- **Tooltip do motivo:** o texto exibido nos botões desabilitados por papel.

**Faixa nova na página de telas (2.6)**

Fica abaixo de todas as faixas, com o título "PERMISSÃO POR PAPEL":

| Tela | O que mostra |
|---|---|
| P1 · Demandas (tela 07) | Card com o selo **Sua vez** |
| P2 · Lifecycle como TL (telas 09/10) | "Sua vez: revisar/executar (TL)"; Devolver desabilitado, com tooltip |
| P3 · Lifecycle como Dev (telas 09/10) | "Vez do TL · Bruno"; "Ver artefato"; Executar e Pular desabilitados; caso "Ninguém com o papel SRE" |
| P4 · Discovery (telas 11/12) | Nota "você pode acompanhar a conversa, mas não responder"; botões desabilitados |
| P5 · Revisão do artefato (tela 14) | Nota com o motivo e quem decide, no lugar de Aprovar/Rejeitar |
| P6 · Chat `@aidlc` (tela 19) | Resposta de `/editar` com o motivo |

Os botões desabilitados usam o componente Button com opacidade de 45%.

**Texto do LocalBanner**

O plugin troca o texto antigo, "nada é enviado para GitHub, Teams ou LLM", por "Teams simulado · avisos aparecem no canal de saída do VS Code". A troca vale para o componente e para as instâncias em todas as páginas.

## O que o plugin faz no FigJam

- Os 5 fluxos da seção 7.6.
- **Novo (2.7):** o fluxo "Conectar com clone gerenciado" (RN-92..95).
- **Novo:** o fluxo 7.7, "Quem pode agir na fase" (papel, depois trava, depois regra da transição).
- **Novo:** a máquina de estados 7.2 com o dono de cada transição (executor ou aprovador).

## Ainda falta

- **Telas do clone gerenciado (2.7), fora do plugin.** Ajustar à mão ou pedir uma nova versão do plugin:
  - **05 Repositório — sem conexão:** sem "pasta aberta" nem "Usar o remoto aberto". O texto explica que a extensão guarda o próprio clone e que a pasta aberta é livre; um único botão, "Clonar {repo}". Variante "clone inválido", com "Clonar de novo".
  - **06 Validar e criar/reutilizar:** a primeira verificação vira "Clone da extensão (independe da pasta aberta)", com o caminho.
  - **29 Configurações → Repositório Git:** linha "Clone da extensão" no lugar de "Pasta"; botões "Clonar repositório da squad" e "Clonar de novo"; bloco "Ver os artefatos fora da barra lateral", com "Adicionar artefatos ao workspace" e "Abrir numa nova janela".
- **Conferir o resultado no Figma.** O plugin foi testado só num simulador da API do Figma, fora do Figma. Se algo sair fora do lugar, rode o inspetor (Downloads → aidlc-figma-inspetor) e envie o JSON.
- **Encaixar os estados P1–P6 nas telas originais**, se preferir assim. Hoje eles ficam numa faixa separada, para não mexer nas telas aprovadas.
