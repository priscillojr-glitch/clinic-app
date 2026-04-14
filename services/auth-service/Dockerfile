FROM node:18-alpine

WORKDIR /app

COPY ./services/auth-service/package*.json ./

RUN npm install --production
RUN npm install nodemailer@^6.9.8

COPY ./services/auth-service/src ./src
COPY ./services/auth-service/seed.js ./seed.js
COPY ./services/auth-service/migrate-loginId.js ./migrate-loginId.js
COPY ./shared/ ./shared/

EXPOSE 5001

CMD ["node", "src/server.js"]
