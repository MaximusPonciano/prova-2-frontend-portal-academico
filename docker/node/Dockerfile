FROM node:25

WORKDIR /app

# netcat-openbsd garante o teste 4 da secao 7.1 (nc -zv postgres_host 5432)
RUN apt-get update \
    && apt-get install -y --no-install-recommends netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

COPY src/package*.json ./

RUN npm install -g nodemon && npm install

CMD ["node", "_web.js"]
