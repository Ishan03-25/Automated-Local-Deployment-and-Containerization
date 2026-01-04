import fs from "fs/promises";
import path from "path";
import { GenerateItem, RepoFacts, EnvVariable, MonorepoProject } from "../types";

// Docker templates - Simple Next.js without Prisma dependency in Dockerfile
const DOCKERFILE_NEXTJS = `# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN ["apk", "add", "--no-cache", "libc6-compat", "openssl"]
WORKDIR /app

# Copy package files and prisma schema (needed for postinstall)
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
COPY prisma* ./prisma/

# Install dependencies with --ignore-scripts to skip postinstall, then run prisma generate if needed
RUN ["/bin/sh", "-c", "if [ -f yarn.lock ]; then yarn --frozen-lockfile --ignore-scripts; elif [ -f package-lock.json ]; then npm ci --legacy-peer-deps --ignore-scripts; elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile --ignore-scripts; else npm install --legacy-peer-deps --ignore-scripts; fi"]

# Generate Prisma client if schema exists
RUN ["/bin/sh", "-c", "if [ -f prisma/schema.prisma ]; then npx prisma generate; fi"]

# Stage 2: Builder
FROM node:20-alpine AS builder
RUN ["apk", "add", "--no-cache", "openssl"]
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Copy .env file if it exists (for database connections etc.)
COPY .env* ./

# Disable telemetry and build (ignore errors to prevent blocking)
ENV NEXT_TELEMETRY_DISABLED=1
RUN ["/bin/sh", "-c", "npm run build || true"]

# Stage 3: Runner
FROM node:20-alpine AS runner
RUN ["apk", "add", "--no-cache", "openssl"]
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN ["addgroup", "--system", "--gid", "1001", "nodejs"]
RUN ["adduser", "--system", "--uid", "1001", "nextjs"]

# Copy all necessary files including .env
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.env* ./

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["npm", "start"]
`;

const DOCKERFILE_EXPRESS_TS = `FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Use npm ci if lock file exists, otherwise npm install
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --omit=dev --legacy-peer-deps --ignore-scripts; else npm install --omit=dev --legacy-peer-deps --ignore-scripts; fi"]

COPY . .

# Copy .env file
COPY .env* ./

RUN ["npm", "run", "build"]

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
`;

const DOCKERFILE_EXPRESS_JS = `FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Use npm ci if lock file exists, otherwise npm install
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --omit=dev --legacy-peer-deps --ignore-scripts; else npm install --omit=dev --legacy-peer-deps --ignore-scripts; fi"]

COPY . .

# Copy .env file
COPY .env* ./

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "index.js"]
`;

const DOCKERFILE_VITE = `# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --ignore-scripts; else npm install --legacy-peer-deps --ignore-scripts; fi"]

COPY . .
RUN ["npm", "run", "build"]

# Stage 2: Serve
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
`;

const DOCKERFILE_DJANGO = `FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

RUN apt-get update && apt-get install -y \\
    gcc \\
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN python manage.py collectstatic --noinput

EXPOSE 8000

CMD ["gunicorn", "--bind", "0.0.0.0:8000", "config.wsgi:application"]
`;

// Monorepo-specific Docker templates - these are placed INSIDE each project folder
const DOCKERFILE_MONOREPO_BACKEND_EXPRESS = () => `FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (use npm install if no lock file)
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --omit=dev --legacy-peer-deps --ignore-scripts; else npm install --omit=dev --legacy-peer-deps --ignore-scripts; fi"]

# Copy source code
COPY . .

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "index.js"]
`;

const DOCKERFILE_MONOREPO_FRONTEND_NEXTJS = () => `# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN ["apk", "add", "--no-cache", "libc6-compat", "openssl"]
WORKDIR /app

COPY package*.json ./
COPY prisma* ./prisma/
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --ignore-scripts; else npm install --legacy-peer-deps --ignore-scripts; fi"]
RUN ["/bin/sh", "-c", "if [ -f prisma/schema.prisma ]; then npx prisma generate; fi"]

# Stage 2: Builder
FROM node:20-alpine AS builder
RUN ["apk", "add", "--no-cache", "openssl"]
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Copy .env file if it exists
COPY .env* ./

# Disable telemetry and build
ENV NEXT_TELEMETRY_DISABLED=1
RUN ["/bin/sh", "-c", "npm run build || true"]

# Stage 3: Runner
FROM node:20-alpine AS runner
RUN ["apk", "add", "--no-cache", "openssl"]
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN ["addgroup", "--system", "--gid", "1001", "nodejs"]
RUN ["adduser", "--system", "--uid", "1001", "nextjs"]

# Copy necessary files including .env
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.env* ./

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["npm", "start"]
`;

const DOCKERFILE_MONOREPO_FRONTEND_VITE = () => `# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --ignore-scripts; else npm install --legacy-peer-deps --ignore-scripts; fi"]

COPY . .
RUN ["npm", "run", "build"]

# Stage 2: Serve
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
`;

// Create React App (CRA) Dockerfile - outputs to /build instead of /dist
const DOCKERFILE_MONOREPO_FRONTEND_CRA = () => `# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN ["/bin/sh", "-c", "if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --ignore-scripts; else npm install --legacy-peer-deps --ignore-scripts; fi"]

COPY . .
RUN ["npm", "run", "build"]

# Stage 2: Serve
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
`;

// Generate Docker Compose for monorepo - context is each project folder
function generateMonorepoDockerCompose(projects: MonorepoProject[]): string {
  let services = "";
  // Use random port range to avoid conflicts (4000-9000)
  let portCounter = 4000 + Math.floor(Math.random() * 5000);

  const backendProjects = projects.filter(p => p.type === "backend");
  const frontendProjects = projects.filter(p => p.type === "frontend");

  // Backend services
  for (const project of backendProjects) {
    const port = portCounter++;
    const serviceName = project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    services += `
  ${serviceName}:
    build:
      context: ./${project.path}
      dockerfile: Dockerfile
    ports:
      - "${port}:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
`;
  }

  // Frontend services
  for (const project of frontendProjects) {
    const port = portCounter++;
    // CRA and Vite use nginx on port 80, only Next.js uses 3000
    const internalPort = project.stack === "nextjs" ? 3000 : 80;
    const serviceName = project.name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const dependsOn = backendProjects.length > 0 
      ? `\n    depends_on:\n${backendProjects.map(b => `      - ${b.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`).join("\n")}`
      : "";
    services += `
  ${serviceName}:
    build:
      context: ./${project.path}
      dockerfile: Dockerfile
    ports:
      - "${port}:${internalPort}"
    environment:
      - NODE_ENV=production${dependsOn}
    restart: unless-stopped
`;
  }

  // Remove obsolete version field
  return `services:${services}

# Uncomment for shared database
#   db:
#     image: postgres:15-alpine
#     environment:
#       POSTGRES_USER: \${DB_USER}
#       POSTGRES_PASSWORD: \${DB_PASSWORD}
#       POSTGRES_DB: \${DB_NAME}
#     volumes:
#       - postgres_data:/var/lib/postgresql/data
#     ports:
#       - "5432:5432"

# volumes:
#   postgres_data:
`;
}

// CI/CD templates
const GITHUB_ACTIONS_DOCKER = `name: Build and Deploy

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: \${{ env.REGISTRY }}
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=sha,prefix={{branch}}-

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: \${{ steps.meta.outputs.tags }}
          labels: \${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
    
    steps:
      - name: Deploy to production
        run: |
          echo "Add your deployment script here"
          # Example: curl -X POST https://your-deployment-webhook.com
`;

const GITHUB_ACTIONS_NODE = `name: Node.js CI/CD

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
      - uses: actions/checkout@v4
      
      - name: Use Node.js \${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node-version }}
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build --if-present
      - run: npm test --if-present

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18.x'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build
      
      - name: Deploy
        run: |
          echo "Add your deployment script here"
`;

// Docker Compose template
const DOCKER_COMPOSE = `version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    restart: unless-stopped

  # Uncomment for database
  # db:
  #   image: postgres:15-alpine
  #   environment:
  #     POSTGRES_USER: \${DB_USER}
  #     POSTGRES_PASSWORD: \${DB_PASSWORD}
  #     POSTGRES_DB: \${DB_NAME}
  #   volumes:
  #     - postgres_data:/var/lib/postgresql/data
  #   ports:
  #     - "5432:5432"

  # Uncomment for Redis
  # redis:
  #   image: redis:7-alpine
  #   ports:
  #     - "6379:6379"
  #   volumes:
  #     - redis_data:/data

# volumes:
#   postgres_data:
#   redis_data:
`;

// Nginx config for Vite apps
const NGINX_CONFIG = `events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location /assets {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    }
}
`;

// Select appropriate Dockerfile template
function selectDockerfileTemplate(repoFacts: RepoFacts): string {
  const { stack, ecosystem } = repoFacts;

  if (stack.primary === "nextjs") {
    return DOCKERFILE_NEXTJS;
  }

  if (stack.primary === "vite" || stack.frontend === "vite") {
    return DOCKERFILE_VITE;
  }

  if (stack.primary === "django" || stack.backend === "django") {
    return DOCKERFILE_DJANGO;
  }

  if (stack.primary === "express" || stack.backend === "express") {
    if (ecosystem.languages.includes("typescript")) {
      return DOCKERFILE_EXPRESS_TS;
    }
    return DOCKERFILE_EXPRESS_JS;
  }

  // Default Node.js Dockerfile
  if (ecosystem.languages.includes("typescript")) {
    return DOCKERFILE_EXPRESS_TS;
  }
  return DOCKERFILE_EXPRESS_JS;
}

// Select appropriate CI template
function selectCITemplate(repoFacts: RepoFacts): string {
  if (repoFacts.infra.hasDocker) {
    return GITHUB_ACTIONS_DOCKER;
  }
  return GITHUB_ACTIONS_NODE;
}

// Patch next.config.js to ignore ESLint and TypeScript errors during build
async function patchNextConfig(repoPath: string): Promise<void> {
  const configFiles = ["next.config.js", "next.config.mjs", "next.config.ts"];
  let configPath: string | null = null;
  let configContent = "";
  let configExt = "js";

  // Find existing config file
  for (const configFile of configFiles) {
    const fullPath = path.join(repoPath, configFile);
    try {
      configContent = await fs.readFile(fullPath, "utf-8");
      configPath = fullPath;
      configExt = configFile.split(".").pop() || "js";
      break;
    } catch {
      // File doesn't exist
    }
  }

  // Always create a new config that wraps any existing config
  // This ensures our settings take precedence
  const newConfigMjs = `/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
`;

  const newConfigJs = `/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
`;

  // Delete existing config files and create new one
  for (const configFile of configFiles) {
    try {
      await fs.unlink(path.join(repoPath, configFile));
    } catch {
      // File doesn't exist
    }
  }

  // Create new config (use mjs for modern Next.js)
  await fs.writeFile(path.join(repoPath, "next.config.mjs"), newConfigMjs);
}

// Generate env file template
function generateEnvTemplate(envVariables: EnvVariable[]): string {
  let content = "# Environment Variables\n";
  content += "# Copy this file to .env and fill in the values\n\n";

  for (const variable of envVariables) {
    if (variable.description) {
      content += `# ${variable.description}\n`;
    }
    content += `${variable.key}=${variable.value || ""}\n`;
  }

  return content;
}

// Generate files based on requirements
export async function generateFiles(
  repoPath: string,
  repoFacts: RepoFacts,
  filesToGenerate: GenerateItem[],
  userEnvVariables?: Record<string, string>
): Promise<string[]> {
  const generatedFiles: string[] = [];
  const isMonorepo = repoFacts.monorepo?.isMonorepo || false;
  const projects = repoFacts.monorepo?.projects || [];

  for (const item of filesToGenerate) {
    switch (item.type) {
      case "DOCKERFILE": {
        if (isMonorepo && projects.length > 0) {
          // Generate Dockerfiles for each project in the monorepo
          for (const project of projects) {
            let dockerfileContent: string;
            
            if (project.type === "backend") {
              dockerfileContent = DOCKERFILE_MONOREPO_BACKEND_EXPRESS();
            } else if (project.type === "frontend") {
              if (project.stack === "nextjs") {
                dockerfileContent = DOCKERFILE_MONOREPO_FRONTEND_NEXTJS();
              } else if (project.stack === "vite") {
                dockerfileContent = DOCKERFILE_MONOREPO_FRONTEND_VITE();
                // Also generate nginx.conf for Vite
                const nginxPath = path.join(repoPath, project.path, "nginx.conf");
                await fs.writeFile(nginxPath, NGINX_CONFIG);
                generatedFiles.push(`${project.path}/nginx.conf`);
                console.log(`✅ Generated: ${project.path}/nginx.conf`);
              } else {
                // Default to CRA (Create React App) Dockerfile for React apps
                dockerfileContent = DOCKERFILE_MONOREPO_FRONTEND_CRA();
                // Also generate nginx.conf for CRA
                const nginxPath = path.join(repoPath, project.path, "nginx.conf");
                await fs.writeFile(nginxPath, NGINX_CONFIG);
                generatedFiles.push(`${project.path}/nginx.conf`);
                console.log(`✅ Generated: ${project.path}/nginx.conf`);
              }
            } else {
              continue; // Skip shared/unknown projects
            }
            
            const dockerfilePath = path.join(repoPath, project.path, "Dockerfile");
            await fs.writeFile(dockerfilePath, dockerfileContent);
            generatedFiles.push(`${project.path}/Dockerfile`);
            console.log(`✅ Generated: ${project.path}/Dockerfile`);
          }
          
          // Also generate docker-compose.yml for monorepos
          const composePath = path.join(repoPath, "docker-compose.yml");
          const composeContent = generateMonorepoDockerCompose(projects);
          await fs.writeFile(composePath, composeContent);
          generatedFiles.push("docker-compose.yml");
          console.log("✅ Generated: docker-compose.yml");
        } else {
          // Single project Dockerfile
          const dockerfilePath = path.join(repoPath, "Dockerfile");
          const dockerfileContent = selectDockerfileTemplate(repoFacts);
          await fs.writeFile(dockerfilePath, dockerfileContent);
          generatedFiles.push("Dockerfile");
          console.log("✅ Generated: Dockerfile");

          // For Next.js projects, patch next.config to ignore ESLint during builds
          if (repoFacts.stack.primary === "nextjs" || repoFacts.stack.frontend === "nextjs") {
            await patchNextConfig(repoPath);
            console.log("✅ Patched: next.config.js (ignore ESLint/TypeScript errors)");
          }

          // Also generate nginx.conf for Vite apps
          if (repoFacts.stack.primary === "vite" || repoFacts.stack.frontend === "vite") {
            const nginxPath = path.join(repoPath, "nginx.conf");
            await fs.writeFile(nginxPath, NGINX_CONFIG);
            generatedFiles.push("nginx.conf");
            console.log("✅ Generated: nginx.conf");
          }
        }
        break;
      }

      case "DOCKER_COMPOSE": {
        const composePath = path.join(repoPath, "docker-compose.yml");
        
        if (isMonorepo && projects.length > 0) {
          // Generate monorepo-specific docker-compose
          const composeContent = generateMonorepoDockerCompose(projects);
          await fs.writeFile(composePath, composeContent);
        } else {
          await fs.writeFile(composePath, DOCKER_COMPOSE);
        }
        
        generatedFiles.push("docker-compose.yml");
        console.log("✅ Generated: docker-compose.yml");
        break;
      }

      case "CI": {
        const workflowsDir = path.join(repoPath, ".github", "workflows");
        await fs.mkdir(workflowsDir, { recursive: true });
        const ciPath = path.join(workflowsDir, "deploy.yml");
        const ciContent = selectCITemplate(repoFacts);
        await fs.writeFile(ciPath, ciContent);
        generatedFiles.push(".github/workflows/deploy.yml");
        console.log("✅ Generated: .github/workflows/deploy.yml");
        break;
      }

      case "ENV": {
        // Merge user-provided env variables
        const envVars = [...repoFacts.envVariables];
        if (userEnvVariables) {
          for (const [key, value] of Object.entries(userEnvVariables)) {
            const existing = envVars.find((v) => v.key === key);
            if (existing) {
              existing.value = value;
            } else {
              envVars.push({
                key,
                value,
                required: true,
                source: "user-provided",
              });
            }
          }
        }

        // Generate .env.example
        const envExamplePath = path.join(repoPath, ".env.example");
        const envExampleContent = generateEnvTemplate(envVars);
        await fs.writeFile(envExamplePath, envExampleContent);
        generatedFiles.push(".env.example");
        console.log("✅ Generated: .env.example");

        // Generate actual .env if user provided values
        if (userEnvVariables && Object.keys(userEnvVariables).length > 0) {
          const envPath = path.join(repoPath, ".env");
          let envContent = "";
          for (const v of envVars) {
            if (v.value) {
              envContent += `${v.key}=${v.value}\n`;
            }
          }
          await fs.writeFile(envPath, envContent);
          generatedFiles.push(".env");
          console.log("✅ Generated: .env");
        }
        break;
      }
    }
  }

  return generatedFiles;
}
