FROM node:18-alpine

WORKDIR /app

COPY ./bff/web/package*.json ./

RUN npm install --production

COPY ./bff/web/src ./src

EXPOSE 5000

CMD ["node", "src/server.js"]
