FROM node:18-alpine

WORKDIR /app

COPY ./services/inventory-service/package*.json ./

RUN npm install --production

COPY ./services/inventory-service/src ./src
COPY ./shared/ ./shared/

EXPOSE 5006

CMD ["node", "src/server.js"]
