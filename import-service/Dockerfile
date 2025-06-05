FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Le service d'importation s'exécute une fois puis se termine
CMD ["node", "index.js"] 