FROM node:22.22.0-bookworm-slim AS dependencies
WORKDIR /site
COPY package*.json ./
RUN npm ci
COPY . .

FROM dependencies AS build
RUN npm run check && npm test && npm run build

FROM mcr.microsoft.com/playwright:v1.61.1-noble AS test
WORKDIR /site
COPY --from=build /site ./
RUN npm run e2e

FROM nginx:alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist/ /usr/share/nginx/html/
EXPOSE 8080
