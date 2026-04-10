FROM node:18-alpine

WORKDIR /app

COPY ./bff/web/package*.json ./
COPY ./bff/web/tsconfig.json ./

RUN npm install

COPY ./bff/web/src ./src

RUN npm run build

EXPOSE 5000

CMD ["node", "dist/server.js"]
