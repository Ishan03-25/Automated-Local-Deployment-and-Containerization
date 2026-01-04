# Autonomix 🚀

**Automated GitHub Repository Analysis and Deployment Platform**

Autonomix is a comprehensive platform that analyzes GitHub repositories, validates deployment readiness, auto-generates missing files (Docker, CI/CD, env configs), and deploys applications with a single click.

## Features

### 1. Repository Cloning
- Clone any public GitHub repository
- Support for HTTPS and SSH URLs
- Fast shallow cloning for quick analysis

### 2. Comprehensive Analysis
- **Stack Detection**: Automatically detect Next.js, Express, Django, Vite, React
- **Dependency Analysis**: Full breakdown of production and dev dependencies
- **Infrastructure Detection**: Docker, CI/CD, tests, environment files
- **Architecture Classification**: Monolith, hybrid, or decoupled

### 3. Pre-deployment Validation
- Check for required configurations
- Identify blockers and warnings
- Suggest fixes for common issues

### 4. Auto-generation
- **Dockerfile**: Framework-optimized Docker configurations
- **CI/CD**: GitHub Actions workflows
- **Environment**: .env.example templates
- **Docker Compose**: Multi-service orchestration

### 5. One-click Deployment
- Docker-based containerized deployments
- Automatic URL generation
- Environment variable injection

## Project Structure

```
autonomix/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── index.ts        # Entry point
│   │   ├── types.ts        # TypeScript types
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── analysis/       # Analysis utilities
│   │   ├── detectors/      # Framework detectors
│   │   ├── evaluators/     # RepoFacts evaluators
│   │   ├── preDeploy/      # Validation rules
│   │   └── tree/           # Tree utilities
│   └── package.json
│
└── frontend/               # Next.js web app
    ├── src/
    │   ├── app/            # Next.js app router
    │   ├── components/     # React components
    │   └── lib/            # API client & utils
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- Git
- Docker (for deployment)

### Backend Setup

```bash
cd autonomix/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Build and run
npm run dev
```

The API will be available at http://localhost:4000

### Frontend Setup

```bash
cd autonomix/frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The web app will be available at http://localhost:3001

## API Endpoints

### Repository Analysis

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/repo/analyze` | Analyze a GitHub repository |
| POST | `/api/repo/generate-files` | Generate missing files |
| POST | `/api/repo/set-env` | Set environment variables |
| GET | `/api/repo/:deploymentId` | Get deployment details |

### Deployment

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/deploy/start` | Start deployment |
| GET | `/api/deploy/status/:id` | Get deployment status |
| GET | `/api/deploy/list` | List all deployments |

## Supported Stacks

### Frontend Frameworks
- ✅ Next.js (App Router & Pages Router)
- ✅ Vite + React
- ✅ Create React App

### Backend Frameworks
- ✅ Express.js (TypeScript & JavaScript)
- ✅ Next.js API Routes
- ✅ Django

### Package Managers
- ✅ npm
- ✅ yarn
- ✅ pnpm
- ✅ pip

## How It Works

1. **Clone**: Enter a GitHub URL and we clone the repository
2. **Analyze**: We scan the codebase for frameworks, dependencies, and configurations
3. **Validate**: Check if the repo is ready for deployment
4. **Generate**: Auto-generate missing Docker, CI/CD, and env files
5. **Deploy**: Build and deploy with Docker to get a unique URL

## Environment Variables

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 4000 |
| `GITHUB_API_URL` | GitHub API URL | https://api.github.com/repos |
| `DEPLOYMENT_DOMAIN` | Domain for deployments | localhost |

### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | http://localhost:4000 |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Acknowledgments

This project was inspired by GitFetch and aims to provide a complete deployment solution for GitHub repositories.
