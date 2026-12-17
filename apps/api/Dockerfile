FROM node:24-alpine
ARG port
ARG service
ENV SERVICE=$service
ENV PORT=$port

WORKDIR /home/node/app
RUN chown node:node /home/node/app
USER node

# `npm ci` runs `prisma generate` (postinstall), which needs the schema and config first.
COPY --chown=node:node package*.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma
# Placeholder for this step only: generate never connects. The real URL is set at runtime.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm ci

COPY --chown=node:node . .
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate
RUN npm run build:${SERVICE}

EXPOSE ${PORT}

CMD ["sh", "-c", "npm run start:${SERVICE}:prod"]
