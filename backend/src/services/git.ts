import { spawn } from "child_process";
import path from "path";
import fs from "fs/promises";
import simpleGit from "simple-git";

// Clone a repository to local disk
export async function cloneRepository(repoUrl: string, repoId: string): Promise<string> {
  const baseDir = path.join(process.cwd(), "repos");
  const repoPath = path.join(baseDir, repoId);

  // Create directory
  await fs.mkdir(repoPath, { recursive: true });

  // Use simple-git for cloning
  const git = simpleGit();
  
  try {
    await git.clone(repoUrl, repoPath, ["--depth", "1"]);
    console.log(`✅ Repository cloned to: ${repoPath}`);
    return repoPath;
  } catch (error: any) {
    console.error(`❌ Failed to clone repository: ${error.message}`);
    throw new Error(`Failed to clone repository: ${error.message}`);
  }
}

// Parse GitHub URL to extract owner and repo
export function parseGitHubUrl(url: string): { owner: string; repo: string } {
  // Remove .git suffix and trailing slash
  url = url.replace(/\.git$/, "").replace(/\/$/, "");

  // Handle SSH URLs
  if (url.startsWith("git@")) {
    const match = url.match(/git@github\.com:(.+)\/(.+)/);
    if (match) {
      return { owner: match[1], repo: match[2] };
    }
  }

  // Handle HTTPS URLs
  const parts = url.split("/");
  if (parts.length >= 5 && parts[2] === "github.com") {
    return { owner: parts[3], repo: parts[4] };
  }

  throw new Error("Invalid GitHub repository URL");
}

// Read package.json from cloned repo
export async function readPackageJson(repoPath: string): Promise<any | null> {
  try {
    const packageJsonPath = path.join(repoPath, "package.json");
    const content = await fs.readFile(packageJsonPath, "utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

// Read requirements.txt from cloned repo
export async function readRequirementsTxt(repoPath: string): Promise<string[] | null> {
  try {
    const requirementsPath = path.join(repoPath, "requirements.txt");
    const content = await fs.readFile(requirementsPath, "utf-8");
    return content.split("\n").filter((line) => line.trim() && !line.startsWith("#"));
  } catch {
    return null;
  }
}

// Read .env.example to extract required env variables
export async function readEnvExample(repoPath: string): Promise<string[] | null> {
  const envFiles = [".env.example", ".env.sample", ".env.template"];
  
  for (const file of envFiles) {
    try {
      const envPath = path.join(repoPath, file);
      const content = await fs.readFile(envPath, "utf-8");
      const vars = content
        .split("\n")
        .filter((line) => line.trim() && !line.startsWith("#"))
        .map((line) => line.split("=")[0].trim());
      return vars;
    } catch {
      continue;
    }
  }
  
  return null;
}

// Delete cloned repository
export async function deleteRepository(repoPath: string): Promise<void> {
  try {
    await fs.rm(repoPath, { recursive: true, force: true });
    console.log(`🗑️ Repository deleted: ${repoPath}`);
  } catch (error: any) {
    console.error(`Failed to delete repository: ${error.message}`);
  }
}
