FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p data
ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_PATH=/app/data/waste.db
EXPOSE 3000
CMD ["npm", "start"]
