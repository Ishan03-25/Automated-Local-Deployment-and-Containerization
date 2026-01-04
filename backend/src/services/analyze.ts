import { AnalysisContext, RepoFacts, Signals, TreeNode } from "../types";
import { buildTreeFromFileSystem } from "../tree";
import { createAnalysisContext, collectSignals } from "../analysis/context";
import { assembleRepoFacts } from "../evaluators/repoFacts";
import { readPackageJson, readEnvExample } from "./git";

// Full repository analysis
export async function analyzeRepository(repoPath: string): Promise<{
  ctx: AnalysisContext;
  signals: Signals;
  repoFacts: RepoFacts;
  tree: TreeNode;
}> {
  // Build tree from file system
  const tree = await buildTreeFromFileSystem(repoPath);

  // Read package.json if exists
  const packageJson = await readPackageJson(repoPath);

  // Create analysis context
  const ctx = createAnalysisContext(tree, packageJson);

  // Collect signals
  const signals = collectSignals(ctx);

  // Assemble repo facts
  const repoFacts = assembleRepoFacts(ctx, signals);

  // Add env variables from .env.example if exists
  const envExampleVars = await readEnvExample(repoPath);
  if (envExampleVars) {
    for (const key of envExampleVars) {
      const exists = repoFacts.envVariables.find((v) => v.key === key);
      if (!exists) {
        repoFacts.envVariables.push({
          key,
          required: true,
          source: "env-file",
        });
      }
    }
  }

  return { ctx, signals, repoFacts, tree };
}
