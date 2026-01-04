import { AnalysisContext, Signals } from "../types";
import * as detectors from "../detectors";
import { collectFiles } from "../tree";
import { TreeNode } from "../types";

// Create analysis context from tree
export function createAnalysisContext(root: TreeNode, packageJson?: any): AnalysisContext {
  return {
    root,
    files: collectFiles(root),
    packageJson,
  };
}

// Collect all signals from the repository
export function collectSignals(ctx: AnalysisContext): Signals {
  return {
    // Ecosystem
    hasPackageJson: detectors.hasPackageJson(ctx),
    hasPackageLockJson: detectors.hasPackageLockJson(ctx),
    hasYarnLock: detectors.hasYarnLock(ctx),
    hasPnpmLock: detectors.hasPnpmLock(ctx),
    hasPyProjectToml: detectors.hasPyProjectToml(ctx),
    hasRequirementsTxt: detectors.hasRequirementsTxt(ctx),
    hasPython: detectors.hasPython(ctx),
    hasJavaScript: detectors.hasJavaScript(ctx),
    hasTypeScript: detectors.hasTypeScript(ctx),

    // Framework
    hasNextConfig: detectors.hasNextConfig(ctx),
    hasAppRouter: detectors.hasAppRouter(ctx),
    hasPagesRouter: detectors.hasPagesRouter(ctx),
    hasNextApi: detectors.hasNextApi(ctx),
    hasManagePy: detectors.hasManagePy(ctx),
    hasDjangoSettings: detectors.hasDjangoSettings(ctx),
    hasExpressEntryPoint: detectors.hasExpressEntryPoint(ctx),
    hasViteConfig: detectors.hasViteConfig(ctx),
    hasReactApp: detectors.hasReactApp(ctx),

    // Infra
    hasDocker: detectors.hasDocker(ctx),
    hasDockerCompose: detectors.hasDockerCompose(ctx),
    hasEnv: detectors.hasEnv(ctx),
    hasEnvExample: detectors.hasEnvExample(ctx),
    hasTests: detectors.hasTests(ctx),
    hasCICD: detectors.hasCICD(ctx),
    hasGitHubActions: detectors.hasGitHubActions(ctx),
    hasGitLabCI: detectors.hasGitLabCI(ctx),

    // Meta
    hasReadme: detectors.hasReadme(ctx),
    hasLicense: detectors.hasLicense(ctx),
    hasContributing: detectors.hasContributing(ctx),
  };
}
