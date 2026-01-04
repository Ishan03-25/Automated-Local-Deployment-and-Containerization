import express, { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { cloneRepository, parseGitHubUrl } from "../services/git";
import { analyzeRepository } from "../services/analyze";
import { runPreDeploymentValidation } from "../preDeploy/validation";
import { generateFiles } from "../services/generate";
import { createDeployment, updateDeployment, getDeployment } from "../services/deploy";
import { serializeTree } from "../tree";

const router = express.Router();

// POST /api/repo/analyze - Analyze a GitHub repository
router.post("/analyze", async (req: Request, res: Response) => {
  try {
    const { repoUrl } = req.body;

    if (!repoUrl) {
      return res.status(400).json({
        success: false,
        error: "Repository URL is required",
      });
    }

    // Validate GitHub URL
    let owner: string, repo: string;
    try {
      const parsed = parseGitHubUrl(repoUrl);
      owner = parsed.owner;
      repo = parsed.repo;
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    // Create deployment record
    const deploymentId = uuidv4();
    const repoPath = `repos/${deploymentId}`;

    // Clone repository
    console.log(`📥 Cloning repository: ${repoUrl}`);
    let clonedPath: string;
    try {
      clonedPath = await cloneRepository(repoUrl, deploymentId);
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: `Failed to clone repository: ${error.message}`,
      });
    }

    // Create deployment
    const deployment = createDeployment(repoUrl, clonedPath);
    updateDeployment(deployment.id, { status: "analyzing" });

    // Analyze repository
    console.log("🔍 Analyzing repository...");
    const { ctx, signals, repoFacts, tree } = await analyzeRepository(clonedPath);

    // Run pre-deployment validation
    console.log("✅ Running pre-deployment validation...");
    const preDeploymentResult = runPreDeploymentValidation(repoFacts);

    // Update deployment with analysis results
    updateDeployment(deployment.id, {
      repoFacts,
      preDeploymentResult,
    });

    // Return analysis results
    return res.status(200).json({
      success: true,
      deploymentId: deployment.id,
      repoInfo: {
        owner,
        repo,
        url: repoUrl,
      },
      repoFacts,
      preDeploymentResult,
      tree: serializeTree(tree),
    });

  } catch (error: any) {
    console.error("Analysis error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// POST /api/repo/generate-files - Generate missing files
router.post("/generate-files", async (req: Request, res: Response) => {
  try {
    const { deploymentId, filesToGenerate, envVariables } = req.body;

    if (!deploymentId) {
      return res.status(400).json({
        success: false,
        error: "Deployment ID is required",
      });
    }

    const deployment = getDeployment(deploymentId);
    if (!deployment) {
      return res.status(404).json({
        success: false,
        error: "Deployment not found",
      });
    }

    if (!deployment.repoFacts) {
      return res.status(400).json({
        success: false,
        error: "Repository has not been analyzed yet",
      });
    }

    // Determine which files to generate
    const itemsToGenerate = filesToGenerate || 
      deployment.preDeploymentResult?.nextActions.autoGenerate || [];

    if (itemsToGenerate.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No files need to be generated",
        generatedFiles: [],
      });
    }

    // Generate files
    console.log("📝 Generating files...");
    const generatedFiles = await generateFiles(
      deployment.repoPath,
      deployment.repoFacts,
      itemsToGenerate,
      envVariables
    );

    // Update deployment
    updateDeployment(deploymentId, {
      generatedFiles,
      envVariables,
      status: "generating",
    });

    // Re-analyze to update infra facts
    const { repoFacts } = await analyzeRepository(deployment.repoPath);
    const preDeploymentResult = runPreDeploymentValidation(repoFacts);

    updateDeployment(deploymentId, {
      repoFacts,
      preDeploymentResult,
    });

    return res.status(200).json({
      success: true,
      message: "Files generated successfully",
      generatedFiles,
      updatedRepoFacts: repoFacts,
      updatedPreDeploymentResult: preDeploymentResult,
    });

  } catch (error: any) {
    console.error("File generation error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// POST /api/repo/set-env - Set environment variables
router.post("/set-env", async (req: Request, res: Response) => {
  try {
    const { deploymentId, envVariables } = req.body;

    if (!deploymentId) {
      return res.status(400).json({
        success: false,
        error: "Deployment ID is required",
      });
    }

    if (!envVariables || typeof envVariables !== "object") {
      return res.status(400).json({
        success: false,
        error: "Environment variables must be an object",
      });
    }

    const deployment = getDeployment(deploymentId);
    if (!deployment) {
      return res.status(404).json({
        success: false,
        error: "Deployment not found",
      });
    }

    // Update deployment with env variables
    updateDeployment(deploymentId, {
      envVariables: {
        ...deployment.envVariables,
        ...envVariables,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Environment variables saved",
      envVariables: deployment.envVariables,
    });

  } catch (error: any) {
    console.error("Set env error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// GET /api/repo/:deploymentId - Get deployment details
router.get("/:deploymentId", async (req: Request, res: Response) => {
  try {
    const { deploymentId } = req.params;

    const deployment = getDeployment(deploymentId);
    if (!deployment) {
      return res.status(404).json({
        success: false,
        error: "Deployment not found",
      });
    }

    return res.status(200).json({
      success: true,
      deployment,
    });

  } catch (error: any) {
    console.error("Get deployment error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

export { router };
