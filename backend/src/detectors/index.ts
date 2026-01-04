import { AnalysisContext } from "../types";
import { hasPath } from "../tree";

// ============ COMMON DETECTORS ============

export function hasPackageJson(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "package.json");
}

export function hasPackageLockJson(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "package-lock.json");
}

export function hasYarnLock(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "yarn.lock");
}

export function hasPnpmLock(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "pnpm-lock.yaml");
}

export function hasPyProjectToml(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "pyproject.toml");
}

export function hasRequirementsTxt(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "requirements.txt");
}

export function hasPython(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase().endsWith(".py"));
}

export function hasJavaScript(ctx: AnalysisContext): boolean {
  return ctx.files.some(
    (f) =>
      f.name.toLowerCase().endsWith(".js") ||
      f.name.toLowerCase().endsWith(".jsx")
  );
}

export function hasTypeScript(ctx: AnalysisContext): boolean {
  return ctx.files.some(
    (f) =>
      (f.name.toLowerCase().endsWith(".ts") &&
        !f.name.toLowerCase().endsWith(".d.ts")) ||
      f.name.toLowerCase().endsWith(".tsx")
  );
}

// ============ FRAMEWORK DETECTORS ============

export function hasNextConfig(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return (
      name === "next.config.js" ||
      name === "next.config.ts" ||
      name === "next.config.mjs"
    );
  });
}

export function hasAppRouter(ctx: AnalysisContext): boolean {
  return hasPath(ctx.root, ["app"]);
}

export function hasPagesRouter(ctx: AnalysisContext): boolean {
  return hasPath(ctx.root, ["pages"]);
}

export function hasNextApi(ctx: AnalysisContext): boolean {
  return hasPath(ctx.root, ["app", "api"]) || hasPath(ctx.root, ["pages", "api"]);
}

export function hasManagePy(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "manage.py");
}

export function hasDjangoSettings(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "settings.py");
}

export function hasExpressEntryPoint(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return (
      name === "app.js" ||
      name === "server.js" ||
      name === "index.js" ||
      name === "app.ts" ||
      name === "server.ts" ||
      name === "index.ts"
    );
  });
}

export function hasViteConfig(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return name === "vite.config.js" || name === "vite.config.ts";
  });
}

export function hasReactApp(ctx: AnalysisContext): boolean {
  // Check for React-specific files
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return name === "app.jsx" || name === "app.tsx" || name === "index.jsx" || name === "index.tsx";
  });
}

// ============ INFRA DETECTORS ============

export function hasDocker(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === "dockerfile");
}

export function hasDockerCompose(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return (
      name === "docker-compose.yml" ||
      name === "docker-compose.yaml" ||
      name === "compose.yml" ||
      name === "compose.yaml" ||
      name.startsWith("docker-compose.")
    );
  });
}

export function hasEnv(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === ".env");
}

export function hasEnvExample(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return name === ".env.example" || name === ".env.sample" || name === ".env.template";
  });
}

export function hasTests(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => {
    const name = f.name.toLowerCase();
    return (
      name.endsWith(".test.js") ||
      name.endsWith(".test.ts") ||
      name.endsWith(".test.jsx") ||
      name.endsWith(".test.tsx") ||
      name.endsWith(".spec.js") ||
      name.endsWith(".spec.ts") ||
      name.includes("__tests__")
    );
  });
}

export function hasCICD(ctx: AnalysisContext): boolean {
  return hasGitHubActions(ctx) || hasGitLabCI(ctx);
}

export function hasGitHubActions(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.path.includes(".github/workflows/"));
}

export function hasGitLabCI(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase() === ".gitlab-ci.yml");
}

// ============ META DETECTORS ============

export function hasReadme(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase().startsWith("readme"));
}

export function hasLicense(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase().startsWith("license"));
}

export function hasContributing(ctx: AnalysisContext): boolean {
  return ctx.files.some((f) => f.name.toLowerCase().startsWith("contributing"));
}

export function detectBackendEntry(ctx: AnalysisContext): string | null {
  if (hasNextApi(ctx)) return "app/api";
  if (hasManagePy(ctx)) return "manage.py";

  const common = [
    "app.js",
    "server.js",
    "index.js",
    "app.ts",
    "server.ts",
    "index.ts",
  ];
  const match = ctx.files.find((f) => common.includes(f.name.toLowerCase()));
  return match ? match.name : null;
}

export function detectFrontendEntry(ctx: AnalysisContext): string | null {
  if (hasNextConfig(ctx)) {
    if (hasAppRouter(ctx)) {
      return "app";
    } else if (hasPagesRouter(ctx)) {
      return "pages";
    }
  }

  if (hasViteConfig(ctx)) {
    return "src";
  }

  return null;
}

// ============ MONOREPO DETECTORS ============

export interface MonorepoProject {
  name: string;
  path: string;
  type: "frontend" | "backend" | "shared" | "unknown";
  stack: string | null;
  hasPackageJson: boolean;
}

// Detect if the repository is a monorepo
export function isMonorepo(ctx: AnalysisContext): boolean {
  // Check for common monorepo patterns
  const knownMonorepoFolders = ["frontend", "backend", "client", "server", "web", "api", "apps", "packages"];
  
  // Check if root has subdirectories with their own package.json
  const packageJsonFiles = ctx.files.filter(f => f.name === "package.json");
  
  if (packageJsonFiles.length <= 1) {
    return false;
  }
  
  // Check if any package.json is in a known monorepo folder
  const hasMonorepoStructure = packageJsonFiles.some(f => {
    const parts = f.path.split("/");
    return parts.length === 2 && knownMonorepoFolders.some(folder => 
      parts[0].toLowerCase() === folder
    );
  });

  return hasMonorepoStructure;
}

// Detect all projects in a monorepo
export function detectMonorepoProjects(ctx: AnalysisContext): MonorepoProject[] {
  const projects: MonorepoProject[] = [];
  const packageJsonFiles = ctx.files.filter(f => f.name === "package.json");
  
  for (const pkg of packageJsonFiles) {
    const parts = pkg.path.split("/");
    
    // Skip root package.json
    if (parts.length === 1) continue;
    
    const projectPath = parts[0];
    const projectName = projectPath;
    
    // Determine project type based on folder name
    let projectType: MonorepoProject["type"] = "unknown";
    let stack: string | null = null;
    
    const lowerPath = projectPath.toLowerCase();
    
    if (["frontend", "client", "web", "app", "ui"].some(n => lowerPath.includes(n))) {
      projectType = "frontend";
      // Check for specific frontend frameworks
      if (ctx.files.some(f => f.path.startsWith(projectPath + "/") && 
          (f.name === "next.config.js" || f.name === "next.config.ts" || f.name === "next.config.mjs"))) {
        stack = "nextjs";
      } else if (ctx.files.some(f => f.path.startsWith(projectPath + "/") && 
          (f.name === "vite.config.js" || f.name === "vite.config.ts"))) {
        stack = "vite";
      } else {
        stack = "react";
      }
    } else if (["backend", "server", "api", "service"].some(n => lowerPath.includes(n))) {
      projectType = "backend";
      // Check for specific backend frameworks
      if (ctx.files.some(f => f.path.startsWith(projectPath + "/") && f.name === "manage.py")) {
        stack = "django";
      } else if (ctx.files.some(f => f.path.startsWith(projectPath + "/") && 
          ["index.js", "app.js", "server.js", "index.ts", "app.ts", "server.ts"].includes(f.name))) {
        stack = "express";
      }
    } else if (["shared", "common", "lib", "packages"].some(n => lowerPath.includes(n))) {
      projectType = "shared";
    }
    
    projects.push({
      name: projectName,
      path: projectPath,
      type: projectType,
      stack,
      hasPackageJson: true,
    });
  }
  
  return projects;
}
