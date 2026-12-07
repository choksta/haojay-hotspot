FROM node:24-alpine
WORKDIR /app
COPY server.mjs .
ENV PROXY_PORT=8317
ENV PROXY_HOST=0.0.0.0
EXPOSE 8317
CMD ["node", "server.mjs"]
