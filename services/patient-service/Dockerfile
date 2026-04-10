FROM node:18-alpine

WORKDIR /app

COPY ./services/patient-service/package*.json ./

RUN npm install --production

COPY ./services/patient-service/src ./src
COPY ./shared/ ./shared/

EXPOSE 5002

CMD ["node", "src/server.js"]
