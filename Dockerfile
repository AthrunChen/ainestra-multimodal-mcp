FROM node:22-alpine
LABEL io.modelcontextprotocol.server.name="io.github.AthrunChen/ainestra-multimodal-mcp"
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src
USER node
ENTRYPOINT ["node", "/app/bin/ainestra-mcp.mjs"]
