FROM node:20-alpine

WORKDIR /app

COPY package.json server.js ./
COPY index.html products.html about.html admin.html ./
COPY css ./css
COPY js ./js
COPY uploads ./uploads

RUN mkdir -p /app/data /app/uploads

EXPOSE 3000

CMD ["node", "server.js"]
