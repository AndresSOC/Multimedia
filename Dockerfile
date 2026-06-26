FROM node:20-alpine

RUN apk add --no-cache python3 make g++ && \
    npm install -g pnpm

WORKDIR /app

COPY package.json ./

RUN pnpm install --prod --no-frozen-lockfile && \
    pnpm rebuild bcrypt && \
    apk del python3 make g++

COPY . .

RUN mkdir -p uploads

WORKDIR /app/frontend
RUN npm ci && npm run build

WORKDIR /app

EXPOSE 3000

CMD ["node", "10-autentificacion.js"]
