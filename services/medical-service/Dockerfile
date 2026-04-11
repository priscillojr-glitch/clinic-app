FROM node:18-alpine

WORKDIR /app

COPY ./services/medical-service/package*.json ./

RUN npm install --production

COPY ./services/medical-service/src ./src
COPY ./shared/ ./shared/

EXPOSE 5005

CMD ["node", "src/server.js"]
