FROM node:20-alpine

WORKDIR /app

# Copy server
COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm install --production

COPY server/src ./server/src
COPY server/tsconfig.json ./server/

# Copy built client
COPY client/dist ./client/dist

# Install tsx for running TypeScript
RUN cd server && npm install tsx

# Expose port
EXPOSE 3001

# Start server
WORKDIR /app/server
CMD ["npx", "tsx", "src/index.ts"]
