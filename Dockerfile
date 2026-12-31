FROM node:22.24.0-alpine3.25 AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ARG APP_PROFILE=develop
ARG VITE_API_BASE_URL=http://localhost:7070
ENV APP_PROFILE=${APP_PROFILE}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build

FROM nginx/nginx-unprivileged:1.31.11-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
