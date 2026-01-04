# Autonomix Backend

Automated GitHub repository analysis and deployment platform.

## Features

- **Repository Cloning**: Clone any public GitHub repository
- **Comprehensive Analysis**: Detect frameworks, dependencies, and infrastructure
- **Pre-deployment Validation**: Check if the repository is ready for deployment
- **Auto-generation**: Generate missing Docker, CI/CD, and environment files
- **One-click Deployment**: Deploy your application with a single click

## API Endpoints

### Repository Analysis

- `POST /api/repo/analyze` - Analyze a GitHub repository
- `POST /api/repo/generate-files` - Generate missing files
- `POST /api/repo/set-env` - Set environment variables
- `GET /api/repo/:deploymentId` - Get deployment details

### Deployment

- `POST /api/deploy/start` - Start deployment
- `GET /api/deploy/status/:deploymentId` - Get deployment status
- `GET /api/deploy/list` - List all deployments

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Build and run:
```bash
npm run dev
```

## Environment Variables

- `PORT` - Server port (default: 4000)
- `GITHUB_API_URL` - GitHub API base URL
- `DEPLOYMENT_DOMAIN` - Domain for deployed apps

## Project Structure

```
src/
├── index.ts           # Entry point
├── types.ts           # TypeScript types
├── routes/            # API routes
│   ├── repo.ts        # Repository endpoints
│   └── deploy.ts      # Deployment endpoints
├── services/          # Business logic
│   ├── git.ts         # Git operations
│   ├── analyze.ts     # Repository analysis
│   ├── generate.ts    # File generation
│   └── deploy.ts      # Deployment service
├── analysis/          # Analysis utilities
│   └── context.ts     # Analysis context
├── detectors/         # Detection logic
│   └── index.ts       # All detectors
├── evaluators/        # Repo facts evaluation
│   └── repoFacts.ts   # Facts assembly
├── preDeploy/         # Pre-deployment validation
│   └── validation.ts  # Validation rules
└── tree/              # Tree utilities
    └── index.ts       # Tree operations
```
