---
ferramentas: ler-codigo, executar-comando
comandos: docker compose up -d --build | docker-compose up -d --build | docker compose ps | docker-compose ps
ao-concluir: pausar-para-aprovacao
---
Suba a aplicação localmente para o Dev conferir a mudança funcionando.
- Se o repositório tem docker-compose.yml (ou compose.yaml), rode `docker compose up -d --build` (ou `docker-compose up -d --build`) e depois `docker compose ps` para ver o status.
- Se não tem, não rode nada: explique o comando que o Dev deve usar (mvn spring-boot:run, npm start…), a porta e as variáveis de ambiente necessárias.
Escreva "Aplicação local": comando, status de cada serviço, URL e porta, e um roteiro curto para conferir (health check e um endpoint por CA). A fase pausa para o Dev conferir; para parar, `docker compose down`.

## Layout do artefato: seções que esta skill escreve

### Aplicação local (opcional)
Comando usado para subir, status, URL/porta e como conferir (health check, endpoint de teste).
