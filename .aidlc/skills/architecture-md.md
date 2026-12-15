---
ferramentas: ler-codigo
---
Escreva "architecture.md": o contexto da aplicação para esta demanda e as próximas fases. O architecture.md é lido ANTES de mapear a aplicação.
- Se o contexto traz o architecture.md (seção "Contexto da aplicação: …"): NÃO mapeie a aplicação. Resuma do arquivo o que importa para esta demanda (camadas, módulos, padrões, integrações, onde a mudança se encaixa), diga se o desenho segue ou muda o que está lá e liste o que precisará ser atualizado no arquivo. Leia só os arquivos que precisar confirmar.
- Se não existe: mapeie a aplicação lendo só o necessário (arquivo de build, pacotes principais, pontos de entrada, configuração, integrações) e escreva o mapa: Visão geral, Módulos e responsabilidades, Fluxos principais (Mermaid), Integrações, Dados e Como rodar. Marque o que não confirmou como "(suposição)".
Não escreva o arquivo no formato de bloco: quem cria ou atualiza o architecture.md no repositório é a fase de Documentation, a partir desta seção.

## Layout do artefato: seções que esta skill escreve

### architecture.md (opcional)
Contexto da aplicação: o que o architecture.md diz e importa para a demanda (sem mapear o código), ou, se ele não existe, o mapa da aplicação. Sem bloco de arquivo: a Documentation cria ou atualiza o arquivo.
