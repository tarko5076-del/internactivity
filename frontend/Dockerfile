FROM node:20-alpine

WORKDIR /app

# Copy dependency configs
COPY package.json /app/

# Install dependencies
RUN npm install

# Copy application code
COPY . /app/

EXPOSE 5173

CMD ["npm", "run", "dev"]
