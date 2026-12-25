FROM node:22-alpine
LABEL org.opencontainers.image.source="https://github.com/AthrunChen/ainestra-multimodal-mcp" \
      org.opencontainers.image.description="Zero-dependency stdio MCP server for unified video, 4K image, Suno music, and 3D mesh generation via Ainestra Cloud" \
      org.opencontainers.image.licenses="MIT" \
      io.modelcontextprotocol.server.name="io.github.AthrunChen/ainestra-multimodal-mcp"
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src
USER node
ENTRYPOINT ["node", "/app/bin/ainestra-mcp.mjs"]
