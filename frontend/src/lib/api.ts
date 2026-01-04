import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Types
export interface RepoInfo {
  owner: string;
  repo: string;
  url: string;
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: "production" | "development" | "peer";
}

export interface EnvVariable {
  key: string;
  value?: string;
  required: boolean;
  description?: string;
  source: "env-file" | "code-scan" | "user-provided";
}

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

export interface RepoFacts {
  ecosystem: {
    languages: string[];
    runtimes: string[];
    packageManagers: string[];
  };
  stack: {
    primary: string;
    frontend: string | null;
    backend: string | null;
    architecture: string;
  };
  monorepo?: MonorepoInfo;
  dependencies: {
    production: DependencyInfo[];
    development: DependencyInfo[];
    outdated: DependencyInfo[];
    security: any[];
  };
  infra: {
    hasDocker: boolean;
    hasDockerCompose: boolean;
    hasEnv: boolean;
    hasEnvExample: boolean;
    hasTests: boolean;
    hasCICD: boolean;
    ciProvider: string;
  };
  meta: {
    hasReadme: boolean;
    hasLicense: boolean;
    entryPoints?: {
      frontend?: string | null;
      backend?: string | null;
    };
  };
  support: {
    isSupported: boolean;
    unsupportedReasons?: string[];
  };
  envVariables: EnvVariable[];
}

export interface CheckResult {
  id: string;
  stage: string;
  severity: "BLOCKER" | "WARNING" | "RISK";
  title: string;
  passed: boolean;
  message: string;
}

export interface GenerateItem {
  type: "DOCKERFILE" | "CI" | "ENV" | "DOCKER_COMPOSE";
  reason: string;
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
    suggestUserFix: any[];
  };
  missingFiles: string[];
  requiredEnvVars: EnvVariable[];
}

export interface TreeNode {
  name: string;
  path: string;
  isFile: boolean;
  type: "blob" | "tree";
  children: TreeNode[];
}

export interface AnalyzeResponse {
  success: boolean;
  deploymentId: string;
  repoInfo: RepoInfo;
  repoFacts: RepoFacts;
  preDeploymentResult: PreDeploymentResult;
  tree: TreeNode;
}

export interface GenerateFilesResponse {
  success: boolean;
  message: string;
  generatedFiles: string[];
  updatedRepoFacts: RepoFacts;
  updatedPreDeploymentResult: PreDeploymentResult;
}

export interface DeploymentStatus {
  success: boolean;
  deploymentId: string;
  status: string;
  url?: string;
  error?: string;
}

// API functions
export async function analyzeRepository(repoUrl: string): Promise<AnalyzeResponse> {
  const response = await api.post("/api/repo/analyze", { repoUrl });
  return response.data;
}

export async function generateFiles(
  deploymentId: string,
  filesToGenerate?: GenerateItem[],
  envVariables?: Record<string, string>
): Promise<GenerateFilesResponse> {
  const response = await api.post("/api/repo/generate-files", {
    deploymentId,
    filesToGenerate,
    envVariables,
  });
  return response.data;
}

export async function setEnvVariables(
  deploymentId: string,
  envVariables: Record<string, string>
): Promise<{ success: boolean; message: string }> {
  const response = await api.post("/api/repo/set-env", {
    deploymentId,
    envVariables,
  });
  return response.data;
}

export async function startDeployment(
  deploymentId: string,
  envVariables?: Record<string, string>
): Promise<{ success: boolean; message: string; deploymentId: string; status: string }> {
  const response = await api.post("/api/deploy/start", {
    deploymentId,
    envVariables,
  });
  return response.data;
}

export async function getDeploymentStatus(deploymentId: string): Promise<DeploymentStatus> {
  const response = await api.get(`/api/deploy/status/${deploymentId}`);
  return response.data;
}

export async function getDeployment(deploymentId: string): Promise<any> {
  const response = await api.get(`/api/repo/${deploymentId}`);
  return response.data;
}
