Escreva "Arquitetura" e "Integrações". Arquitetura: os componentes reais que mudam ou nascem (módulo, classe, endpoint), a responsabilidade de cada um e o fluxo principal em Mermaid. Integrações: tabela origem | destino | protocolo | dados | autenticação. Confirme os nomes lendo o código.
Cada componente novo com nome, pacote e caminho completo do arquivo (ex.: src/main/java/…/application/port/in/RegistrarUsuarioUseCase.java), no padrão do arquivo vizinho. Decida, não adie: pergunta em aberto (Q-n) traz a resposta proposta e o que muda se a resposta for outra; o trabalho segue com a proposta, marcada "(suposição)". Nunca escreva "a definir", "não definido" ou "depois da aprovação" no lugar de um nome ou caminho.

## Layout do artefato: seções que esta skill escreve

### Arquitetura (obrigatória)
Componentes reais (módulos, classes, endpoints), responsabilidades e fluxo principal (Mermaid).

### Integrações (opcional)
Origem, destino, protocolo, dados e autenticação.

### Aplicações impactadas (opcional)
Tabela | Repositório | O que muda |, um repositório por linha, como `owner/repo` (ou a URL de clone); inclua o repositório aberto quando ele muda. Contratos entre as aplicações (API, eventos, versão) e a ordem de deploy.
