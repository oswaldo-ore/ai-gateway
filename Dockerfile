FROM node:24-bookworm@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624 AS base
WORKDIR /app
RUN npm install --global npm@10.9.4
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/

FROM base AS dev-deps
RUN npm ci

FROM dev-deps AS build
COPY apps/backend/ apps/backend/
RUN npm run build --workspace=@api-starter-kit/backend

FROM base AS runtime
RUN npm ci --omit=dev
COPY --from=build /app/apps/backend/build/ /app/apps/backend/build/
WORKDIR /app/apps/backend/build
USER node
CMD ["node", "bin/server.js"]
