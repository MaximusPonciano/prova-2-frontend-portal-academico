FROM node:25

WORKDIR /app

COPY src/package*.json ./

RUN npm install

CMD ["npx", "vite", "build", "--watch"]
