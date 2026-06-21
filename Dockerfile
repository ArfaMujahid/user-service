# user-service container image.
# Zero runtime dependencies, so this is just: copy source + run node.
FROM node:20-alpine
WORKDIR /app

# Copy manifest first to leverage Docker layer caching (no deps to install here,
# but this keeps the pattern correct for when dependencies are added later).
COPY package.json ./
COPY src ./src

# Documented in shared-contracts/api-specs/user-service.openapi.yaml
EXPOSE 8081
CMD ["node", "src/index.js"]
