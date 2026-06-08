# Estágio de build
FROM node:20-alpine AS build
WORKDIR /app

# Definir argumentos para as variáveis de ambiente do Vite (bancadas no build de produção)
ARG VITE_API_URL=http://localhost:5000/api
ENV VITE_API_URL=$VITE_API_URL

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências de forma limpa baseada no lock file
RUN npm ci

# Copiar código fonte
COPY . .

# Compilar aplicação para produção
RUN npm run build

# Estágio de runtime (Nginx leve para servir os arquivos estáticos)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
