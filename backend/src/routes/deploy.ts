import express, { Request, Response } from "express";
import { deployRepository, getDeployment, getDeploymentStatus, listDeployments, updateDeployment } from "../services/deploy";

const router = express.Router();

// POST /api/deploy/start - Start deployment
router.post("/start", async (req: Request, res: Response) => {
  try {
    const { deploymentId, envVariables } = req.body;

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

    // Check if repo has been analyzed
    if (!deployment.repoFacts) {
      return res.status(400).json({
        success: false,
        error: "Repository has not been analyzed yet",
      });
    }

    // Never block deployment - always proceed regardless of validation status
    // Warnings are informational only

    // Get provided env variables (don't block on missing vars, just proceed)
    const providedEnvVars = { ...deployment.envVariables, ...envVariables };

    // Start deployment asynchronously
    console.log(`🚀 Starting deployment: ${deploymentId}`);
    updateDeployment(deploymentId, { status: "building" });

    // Deploy in background
    deployRepository(deploymentId, providedEnvVars)
      .then((result) => {
        console.log(`📦 Deployment ${deploymentId} completed:`, result);
      })
      .catch((error) => {
        console.error(`❌ Deployment ${deploymentId} failed:`, error);
        updateDeployment(deploymentId, {
          status: "failed",
          error: error.message,
        });
      });

    return res.status(200).json({
      success: true,
      message: "Deployment started",
      deploymentId,
      status: "building",
    });

  } catch (error: any) {
    console.error("Deployment start error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// GET /api/deploy/status/:deploymentId - Get deployment status
router.get("/status/:deploymentId", async (req: Request, res: Response) => {
  try {
    const { deploymentId } = req.params;

    const status = getDeploymentStatus(deploymentId);
    if (!status) {
      return res.status(404).json({
        success: false,
        error: "Deployment not found",
      });
    }

    return res.status(200).json({
      success: true,
      deploymentId,
      ...status,
    });

  } catch (error: any) {
    console.error("Get status error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// GET /api/deploy/list - List all deployments
router.get("/list", async (req: Request, res: Response) => {
  try {
    const deployments = listDeployments();

    return res.status(200).json({
      success: true,
      count: deployments.length,
      deployments: deployments.map((d) => ({
        id: d.id,
        repoUrl: d.repoUrl,
        status: d.status,
        url: d.url,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      })),
    });

  } catch (error: any) {
    console.error("List deployments error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

export { router };
