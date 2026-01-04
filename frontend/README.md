# Autonomix Frontend

Next.js frontend for the Autonomix deployment platform.

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The app will be available at http://localhost:3001

## Features

- **Repository Input**: Enter any GitHub URL to analyze
- **Live Analysis**: Real-time analysis progress
- **Interactive Results**: View stack detection, dependencies, and validation
- **Environment Configuration**: Set required environment variables
- **File Tree View**: Explore the repository structure
- **One-click Deploy**: Deploy with a single click

## Project Structure

```
src/
├── app/
│   ├── layout.tsx    # Root layout
│   ├── page.tsx      # Home page
│   └── globals.css   # Global styles
├── components/
│   ├── RepoAnalyzer.tsx      # Main analyzer component
│   ├── DependencyPanel.tsx   # Dependencies view
│   ├── ValidationPanel.tsx   # Validation checks
│   ├── EnvVariablesPanel.tsx # Environment config
│   ├── FileTreePanel.tsx     # File structure
│   └── DeploymentPanel.tsx   # Deployment status
└── lib/
    ├── api.ts        # API client
    └── utils.ts      # Utilities
```

## Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```
