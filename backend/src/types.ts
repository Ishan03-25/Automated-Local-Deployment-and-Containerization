// Tree node representation
export type TreeNode = {
  name: string;
  path: string;
  isFile: boolean;
  type: "blob" | "tree";
  children: Map<string, TreeNode>;
};

// Analysis context for repository
export interface AnalysisContext {
  root: TreeNode;
  files: TreeNode[];
  packageJson?: PackageJsonData;
}

// Package.json structure
export interface PackageJsonData {
  name?: string;
  version?: string;
  description?: string;
  main?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  engines?: Record<string, string>;
}

// Signals collected from the repository
export interface Signals {
  // Ecosystem
  hasPackageJson: boolean;
  hasPackageLockJson: boolean;
  hasYarnLock: boolean;
  hasPnpmLock: boolean;
  hasPyProjectToml: boolean;
  hasRequirementsTxt: boolean;
  hasPython: boolean;
  hasJavaScript: boolean;
  hasTypeScript: boolean;

  // Framework
  hasNextConfig: boolean;
  hasAppRouter: boolean;
  hasPagesRouter: boolean;
  hasNextApi: boolean;
  hasManagePy: boolean;
  hasDjangoSettings: boolean;
  hasExpressEntryPoint: boolean;
  hasViteConfig: boolean;
  hasReactApp: boolean;

  // Infra
  hasDocker: boolean;
  hasDockerCompose: boolean;
  hasEnv: boolean;
  hasEnvExample: boolean;
  hasTests: boolean;
  hasCICD: boolean;
  hasGitHubActions: boolean;
  hasGitLabCI: boolean;

  // Meta
  hasReadme: boolean;
  hasLicense: boolean;
  hasContributing: boolean;
}

// Repository facts derived from signals
export interface RepoFacts {
  // Ecosystem and Language
  ecosystem: {
    languages: Array<"typescript" | "javascript" | "python">;
    runtimes: Array<"node" | "python">;
    packageManagers: Array<"npm" | "yarn" | "pip" | "pnpm">;
  };

  // Stack Classification
  stack: {
    primary: "nextjs" | "express" | "django" | "vite" | "react" | "unknown";
    frontend: "react" | "nextjs" | "vite" | null;
    backend: "express" | "django" | "next-api" | null;
    architecture: "monolith" | "hybrid" | "decoupled" | "monorepo" | "unknown";
  };

  // Monorepo information
  monorepo?: MonorepoInfo;

  // Dependencies Analysis
  dependencies: {
    production: DependencyInfo[];
    development: DependencyInfo[];
    outdated: DependencyInfo[];
    security: SecurityIssue[];
  };

  // Infra/Repo Capabilities
  infra: {
    hasDocker: boolean;
    hasDockerCompose: boolean;
    hasEnv: boolean;
    hasEnvExample: boolean;
    hasTests: boolean;
    hasCICD: boolean;
    ciProvider: "github-actions" | "gitlab-ci" | "none";
  };

  // Quality and Metadata
  meta: {
    hasReadme: boolean;
    hasLicense: boolean;
    entryPoints?: {
      frontend?: string | null;
      backend?: string | null;
    };
  };

  // Safety/Support
  support: {
    isSupported: boolean;
    unsupportedReasons?: string[];
  };

  // Environment Variables
  envVariables: EnvVariable[];
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: "production" | "development" | "peer";
  isOutdated?: boolean;
  latestVersion?: string;
  description?: string;
}

export interface SecurityIssue {
  package: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
}

export interface EnvVariable {
  key: string;
  value?: string;
  required: boolean;
  description?: string;
  source: "env-file" | "code-scan" | "user-provided";
}

// Monorepo types
export interface MonorepoProject {
  name: string;
  path: string;
  type: "frontend" | "backend" | "shared" | "unknown";
  stack: string | null;
  hasPackageJson: boolean;
}

export interface MonorepoInfo {
  isMonorepo: boolean;
  projects: MonorepoProject[];
}

// Pre-deployment types
export type Stage = "SOURCE" | "INFRA" | "CI" | "TEST" | "ENV" | "BUILD";
export type Severity = "BLOCKER" | "WARNING" | "RISK";

export interface Rule {
  id: string;
  stage: Stage;
  severity: Severity;
  title: string;
  condition: (facts: RepoFacts) => boolean;
  message: string;
  autoGenerate?: {
    type: "DOCKERFILE" | "CI" | "ENV" | "DOCKER_COMPOSE";
    reason: string;
  };
  suggestFix?: {
    type: "TEST" | "CODE" | "CONFIG";
    message: string;
  };
}

export interface CheckResult {
  id: string;
  stage: Stage;
  severity: Severity;
  title: string;
  passed: boolean;
  message: string;
}

export interface GenerateItem {
  type: "DOCKERFILE" | "CI" | "ENV" | "DOCKER_COMPOSE";
  reason: string;
}

export interface SuggestedFix {
  type: "TEST" | "CODE" | "CONFIG";
  message: string;
}

export interface PreDeploymentResult {
  status: "BLOCKED" | "WARNING" | "PASS";
  readyForDeployment: boolean;
  summary: {
    blocker: number;
    warning: number;
    autoGeneratable: number;
    manualFixRequired: number;
  };
  checks: CheckResult[];
  nextActions: {
    autoGenerate: GenerateItem[];
    suggestUserFix: SuggestedFix[];
  };
  missingFiles: string[];
  requiredEnvVars: EnvVariable[];
}

// Deployment types
export type DeploymentStatus = "pending" | "cloning" | "analyzing" | "generating" | "building" | "deploying" | "success" | "failed";

export interface DeploymentInfo {
  id: string;
  repoUrl: string;
  repoPath: string;
  status: DeploymentStatus;
  url?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  repoFacts?: RepoFacts;
  preDeploymentResult?: PreDeploymentResult;
  generatedFiles?: string[];
  envVariables?: Record<string, string>;
}

// API Response types
export interface AnalyzeResponse {
  success: boolean;
  deploymentId: string;
  repoFacts: RepoFacts;
  preDeploymentResult: PreDeploymentResult;
  tree: any;
}

export interface GenerateFilesRequest {
  deploymentId: string;
  filesToGenerate: GenerateItem[];
  envVariables?: Record<string, string>;
}

export interface DeployRequest {
  deploymentId: string;
}

export interface DeployResponse {
  success: boolean;
  deploymentId: string;
  status: DeploymentStatus;
  url?: string;
  message: string;
}
