import { AnalysisContext, DependencyInfo, EnvVariable, RepoFacts, Signals, MonorepoInfo } from "../types";
import * as detectors from "../detectors";

// Extract ecosystem information
export function extractEcosystem(signals: Signals): RepoFacts["ecosystem"] {
  const languages: RepoFacts["ecosystem"]["languages"] = [];
  const runtimes: RepoFacts["ecosystem"]["runtimes"] = [];
  const packageManagers: RepoFacts["ecosystem"]["packageManagers"] = [];

  // Languages
  if (signals.hasTypeScript) {
    languages.push("typescript");
  }
  if (signals.hasJavaScript) {
    languages.push("javascript");
  }
  if (signals.hasPython) {
    languages.push("python");
  }

  // Runtimes
  if (signals.hasPackageJson) {
    runtimes.push("node");
  }
  if (signals.hasPython) {
    runtimes.push("python");
  }

  // Package Managers
  if (signals.hasPackageLockJson) {
    packageManagers.push("npm");
  }
  if (signals.hasYarnLock) {
    packageManagers.push("yarn");
  }
  if (signals.hasPnpmLock) {
    packageManagers.push("pnpm");
  }
  if (signals.hasRequirementsTxt || signals.hasPyProjectToml) {
    packageManagers.push("pip");
  }

  return { languages, runtimes, packageManagers };
}

// Classify the stack
export function stackClassification(signals: Signals): RepoFacts["stack"] {
  let primaryStack: RepoFacts["stack"]["primary"] = "unknown";
  let frontendStack: RepoFacts["stack"]["frontend"] = null;
  let backendStack: RepoFacts["stack"]["backend"] = null;
  let architecture: RepoFacts["stack"]["architecture"] = "unknown";

  // Frontend Stack
  if (signals.hasNextConfig) {
    frontendStack = "nextjs";
  } else if (signals.hasViteConfig) {
    frontendStack = "vite";
  } else if (signals.hasReactApp) {
    frontendStack = "react";
  }

  // Backend Stack
  if (signals.hasNextConfig && signals.hasNextApi) {
    backendStack = "next-api";
  } else if (signals.hasManagePy && signals.hasDjangoSettings) {
    backendStack = "django";
  } else if (signals.hasExpressEntryPoint && !signals.hasNextConfig) {
    backendStack = "express";
  }

  // Primary Stack
  if (frontendStack === "nextjs") {
    primaryStack = "nextjs";
  } else if (backendStack === "django") {
    primaryStack = "django";
  } else if (backendStack === "express") {
    primaryStack = "express";
  } else if (frontendStack === "vite") {
    primaryStack = "vite";
  } else if (frontendStack === "react") {
    primaryStack = "react";
  }

  // Architecture
  if (frontendStack && backendStack) {
    if (frontendStack === "nextjs" && backendStack === "next-api") {
      architecture = "monolith";
    } else {
      architecture = "hybrid";
    }
  } else if (primaryStack !== "unknown") {
    architecture = "monolith";
  }

  return { primary: primaryStack, frontend: frontendStack, backend: backendStack, architecture };
}

// Analyze dependencies from package.json
export function analyzeDependencies(packageJson?: any): RepoFacts["dependencies"] {
  const production: DependencyInfo[] = [];
  const development: DependencyInfo[] = [];

  if (packageJson) {
    // Production dependencies
    if (packageJson.dependencies) {
      for (const [name, version] of Object.entries(packageJson.dependencies)) {
        production.push({
          name,
          version: version as string,
          type: "production",
        });
      }
    }

    // Development dependencies
    if (packageJson.devDependencies) {
      for (const [name, version] of Object.entries(packageJson.devDependencies)) {
        development.push({
          name,
          version: version as string,
          type: "development",
        });
      }
    }
  }

  return {
    production,
    development,
    outdated: [],
    security: [],
  };
}

// Evaluate infrastructure signals
export function evaluateInfra(signals: Signals): RepoFacts["infra"] {
  let ciProvider: RepoFacts["infra"]["ciProvider"] = "none";
  
  if (signals.hasGitHubActions) {
    ciProvider = "github-actions";
  } else if (signals.hasGitLabCI) {
    ciProvider = "gitlab-ci";
  }

  return {
    hasDocker: signals.hasDocker,
    hasDockerCompose: signals.hasDockerCompose,
    hasEnv: signals.hasEnv,
    hasEnvExample: signals.hasEnvExample,
    hasTests: signals.hasTests,
    hasCICD: signals.hasCICD,
    ciProvider,
  };
}

// Evaluate metadata
export function evaluateMeta(ctx: AnalysisContext, signals: Signals): RepoFacts["meta"] {
  return {
    hasReadme: signals.hasReadme,
    hasLicense: signals.hasLicense,
    entryPoints: {
      frontend: detectors.detectFrontendEntry(ctx),
      backend: detectors.detectBackendEntry(ctx),
    },
  };
}

// Evaluate support status
export function evaluateSupport(signals: Signals): RepoFacts["support"] {
  const unsupportedReasons: string[] = [];
  const stack = stackClassification(signals);

  if (stack.primary === "unknown") {
    unsupportedReasons.push("Unsupported primary stack - unable to detect framework");
  }

  // Check for multiple backends
  const backendCount =
    Number(signals.hasNextConfig && signals.hasNextApi) +
    Number(signals.hasManagePy && signals.hasDjangoSettings) +
    Number(signals.hasExpressEntryPoint && !signals.hasNextConfig);

  if (backendCount > 1) {
    unsupportedReasons.push("Multiple backends detected (current version only supports single backend)");
  }

  return {
    isSupported: unsupportedReasons.length === 0,
    unsupportedReasons,
  };
}

// Extract environment variables from various sources
export function extractEnvVariables(ctx: AnalysisContext, packageJson?: any): EnvVariable[] {
  const envVars: EnvVariable[] = [];

  // Common env variables based on stack
  if (ctx.packageJson) {
    const deps = { ...ctx.packageJson.dependencies, ...ctx.packageJson.devDependencies };

    // Database
    if (deps["prisma"] || deps["@prisma/client"]) {
      envVars.push({ key: "DATABASE_URL", required: true, description: "Database connection string", source: "code-scan" });
    }
    if (deps["mongoose"] || deps["mongodb"]) {
      envVars.push({ key: "MONGODB_URI", required: true, description: "MongoDB connection string", source: "code-scan" });
    }
    if (deps["pg"] || deps["postgres"]) {
      envVars.push({ key: "POSTGRES_URL", required: true, description: "PostgreSQL connection string", source: "code-scan" });
    }

    // Auth
    if (deps["next-auth"] || deps["@auth/core"]) {
      envVars.push({ key: "NEXTAUTH_SECRET", required: true, description: "NextAuth.js secret", source: "code-scan" });
      // NEXTAUTH_URL is optional - defaults to http://localhost:3000 in dev, auto-detected in Vercel
      // Only add as optional since many deployments don't need it explicitly set
    }

    // APIs
    if (deps["openai"]) {
      envVars.push({ key: "OPENAI_API_KEY", required: true, description: "OpenAI API key", source: "code-scan" });
    }
    if (deps["stripe"]) {
      envVars.push({ key: "STRIPE_SECRET_KEY", required: true, description: "Stripe secret key", source: "code-scan" });
      envVars.push({ key: "STRIPE_PUBLISHABLE_KEY", required: false, description: "Stripe publishable key", source: "code-scan" });
    }

    // Storage
    if (deps["@aws-sdk/client-s3"] || deps["aws-sdk"]) {
      envVars.push({ key: "AWS_ACCESS_KEY_ID", required: true, description: "AWS access key", source: "code-scan" });
      envVars.push({ key: "AWS_SECRET_ACCESS_KEY", required: true, description: "AWS secret key", source: "code-scan" });
      envVars.push({ key: "AWS_REGION", required: false, description: "AWS region", source: "code-scan" });
    }

    // Redis
    if (deps["redis"] || deps["ioredis"]) {
      envVars.push({ key: "REDIS_URL", required: true, description: "Redis connection URL", source: "code-scan" });
    }
  }

  return envVars;
}

// Detect monorepo structure
export function detectMonorepo(ctx: AnalysisContext): MonorepoInfo {
  const isMonorepoResult = detectors.isMonorepo(ctx);
  const projects = isMonorepoResult ? detectors.detectMonorepoProjects(ctx) : [];
  
  return {
    isMonorepo: isMonorepoResult,
    projects,
  };
}

// Assemble all repo facts
export function assembleRepoFacts(ctx: AnalysisContext, signals: Signals): RepoFacts {
  const monorepoInfo = detectMonorepo(ctx);
  const stack = stackClassification(signals);
  
  // If monorepo, override architecture
  if (monorepoInfo.isMonorepo) {
    stack.architecture = "monorepo";
  }

  return {
    ecosystem: extractEcosystem(signals),
    stack,
    monorepo: monorepoInfo,
    dependencies: analyzeDependencies(ctx.packageJson),
    infra: evaluateInfra(signals),
    meta: evaluateMeta(ctx, signals),
    support: evaluateSupport(signals),
    envVariables: extractEnvVariables(ctx, ctx.packageJson),
  };
}
