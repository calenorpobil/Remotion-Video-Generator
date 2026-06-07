# Video Creator API Container
# Uses Node.js 20 with Cline CLI and Mimo v2 AI model

FROM node:20-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    wget \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Install Cline CLI globally
RUN npm install -g cline

# Install Remotion CLI globally
RUN npm install -g @remotion/cli

# Copy application code
COPY . .

# Build arguments for AI configuration
ARG AI_PROVIDER
ARG AI_API_KEY
ARG AI_MODEL

# Configure Cline with the specified AI provider (optional - can be set at runtime)
# This step is optional and can be skipped if using environment variables
# RUN if [ -n "$AI_API_KEY" ]; then cline auth -p ${AI_PROVIDER:-mimo} -k ${AI_API_KEY} -m ${AI_MODEL:-mimo-v2}; fi

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Start the server
CMD ["node", "server.js"]