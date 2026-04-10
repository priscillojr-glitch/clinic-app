FROM node:18-alpine

WORKDIR /app

COPY ./services/billing-service/package*.json ./

RUN npm install --production

COPY ./services/billing-service/src ./src
COPY ./shared/ ./shared/

EXPOSE 5004

CMD ["node", "src/server.js"]
