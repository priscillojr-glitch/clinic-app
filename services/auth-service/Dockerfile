FROM node:18-alpine

WORKDIR /app

COPY ./services/auth-service/package*.json ./

RUN npm install --production

COPY ./services/auth-service/src ./src
COPY ./services/auth-service/seed.js ./seed.js
COPY ./shared/ ./shared/

EXPOSE 5001

CMD ["node", "src/server.js"]
