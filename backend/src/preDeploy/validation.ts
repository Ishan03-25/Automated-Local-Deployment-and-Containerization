import { Rule, RepoFacts, PreDeploymentResult, CheckResult, GenerateItem, SuggestedFix, EnvVariable } from "../types";

// Pre-deployment validation rules
// All rules are WARNINGs - never block deployment, auto-generate missing files
export const rules: Rule[] = [
  // 1. Supported Stack
  {
    id: "SOURCE_SUPPORTED_STACK",
    stage: "SOURCE",
    severity: "WARNING",
    title: "Supported Stack Check",
    condition: (f) => f.support?.isSupported === false,
    message: "Repository stack may not be fully supported - will attempt deployment anyway",
  },

  // 2. Dockerfile Missing
  {
    id: "INFRA_DOCKERFILE_MISSING",
    stage: "INFRA",
    severity: "WARNING",
    title: "Dockerfile Missing",
    condition: (f) => f.infra?.hasDocker === false,
    message: "Dockerfile is missing - will be auto-generated",
    autoGenerate: {
      type: "DOCKERFILE",
      reason: "Dockerfile will be auto-generated for deployment",
    },
  },

  // 3. Docker Compose Missing (for multi-service apps)
  {
    id: "INFRA_DOCKER_COMPOSE_MISSING",
    stage: "INFRA",
    severity: "WARNING",
    title: "Docker Compose Missing",
    condition: (f) => f.infra?.hasDockerCompose === false && f.stack?.architecture === "hybrid",
    message: "Docker Compose is missing - will be auto-generated",
    autoGenerate: {
      type: "DOCKER_COMPOSE",
      reason: "Docker Compose will be auto-generated for multi-service apps",
    },
  },

  // 4. CI/CD Missing
  {
    id: "CI_MISSING",
    stage: "CI",
    severity: "WARNING",
    title: "CI/CD Configuration Missing",
    condition: (f) => f.infra?.hasCICD === false,
    message: "CI/CD pipeline is missing - will be auto-generated",
    autoGenerate: {
      type: "CI",
      reason: "CI configuration will be auto-generated",
    },
  },

  // 5. Tests Missing
  {
    id: "TESTS_MISSING",
    stage: "TEST",
    severity: "WARNING",
    title: "Tests Absence Warning",
    condition: (f) => f.infra?.hasTests === false,
    message: "No tests detected in the repository",
    suggestFix: {
      type: "TEST",
      message: "Consider adding tests to improve code reliability and maintainability",
    },
  },

  // 6. Environment File Missing
  {
    id: "ENV_FILE_MISSING",
    stage: "ENV",
    severity: "WARNING",
    title: "Environment Configuration Missing",
    condition: (f) => f.infra?.hasEnv === false && f.infra?.hasEnvExample === false,
    message: "No environment configuration file detected",
    autoGenerate: {
      type: "ENV",
      reason: "Environment file template helps manage configuration settings",
    },
  },

  // 7. Build Script Missing
  {
    id: "BUILD_SCRIPT_MISSING",
    stage: "BUILD",
    severity: "WARNING",
    title: "Build Script Check",
    condition: (f) => {
      const stack = f.stack?.primary;
      // Only check for stacks that typically need build scripts
      if (stack === "nextjs" || stack === "vite" || stack === "react") {
        return false; // These have build scripts by default
      }
      return false;
    },
    message: "No build script detected in package.json",
    suggestFix: {
      type: "CONFIG",
      message: "Add a build script to package.json for production builds",
    },
  },
];

// Get missing files based on repo facts
function getMissingFiles(repoFacts: RepoFacts): string[] {
  const missing: string[] = [];

  if (!repoFacts.infra.hasDocker) {
    missing.push("Dockerfile");
  }
  if (!repoFacts.infra.hasCICD) {
    missing.push(".github/workflows/deploy.yml");
  }
  if (!repoFacts.infra.hasEnv && !repoFacts.infra.hasEnvExample) {
    missing.push(".env.example");
  }
  if (!repoFacts.infra.hasDockerCompose && repoFacts.stack.architecture === "hybrid") {
    missing.push("docker-compose.yml");
  }

  return missing;
}

// Run pre-deployment validation
export function runPreDeploymentValidation(repoFacts: RepoFacts): PreDeploymentResult {
  const checks: CheckResult[] = [];
  const autoGenerate: GenerateItem[] = [];
  const suggestFix: SuggestedFix[] = [];

  for (const rule of rules) {
    const failed = rule.condition(repoFacts);
    
    checks.push({
      id: rule.id,
      stage: rule.stage,
      severity: rule.severity,
      title: rule.title,
      passed: !failed,
      message: rule.message,
    });

    if (failed) {
      if (rule.autoGenerate) {
        autoGenerate.push({
          type: rule.autoGenerate.type,
          reason: rule.autoGenerate.reason,
        });
      }
      if (rule.suggestFix) {
        suggestFix.push({
          type: rule.suggestFix.type,
          message: rule.suggestFix.message,
        });
      }
    }
  }

  const blockerCount = checks.filter((c) => c.severity === "BLOCKER" && !c.passed).length;
  const warningCount = checks.filter((c) => c.severity === "WARNING" && !c.passed).length;
  
  // Never block - always show as WARNING or PASS, auto-generate missing files
  const status = warningCount > 0 || blockerCount > 0 ? "WARNING" : "PASS";

  // Always ready for deployment - generate missing files automatically
  // Never block deployment, just warn and proceed
  const readyForDeployment = true;

  return {
    status,
    readyForDeployment,
    summary: {
      blocker: blockerCount,
      warning: warningCount,
      autoGeneratable: autoGenerate.length,
      manualFixRequired: suggestFix.length,
    },
    checks,
    nextActions: {
      autoGenerate,
      suggestUserFix: suggestFix,
    },
    missingFiles: getMissingFiles(repoFacts),
    requiredEnvVars: repoFacts.envVariables.filter((v) => v.required),
  };
}
