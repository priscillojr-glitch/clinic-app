FROM node:18-alpine

WORKDIR /app

COPY ./services/appointment-service/package*.json ./

RUN npm install --production

COPY ./services/appointment-service/src ./src
COPY ./shared/ ./shared/

EXPOSE 5003

CMD ["node", "src/server.js"]
