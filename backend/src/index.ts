// Main entry point for Autonomix backend
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { router as repoRouter } from "./routes/repo";
import { router as deployRouter } from "./routes/deploy";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));
app.use(express.json());

// Routes
app.use("/api/repo", repoRouter);
app.use("/api/deploy", deployRouter);

// Health check
app.get("/", (req, res) => {
  res.json({ 
    message: "Autonomix API is running",
    version: "1.0.0",
    endpoints: [
      "POST /api/repo/analyze - Analyze a GitHub repository",
      "POST /api/repo/generate-files - Generate missing files",
      "POST /api/repo/set-env - Set environment variables",
      "POST /api/deploy/start - Deploy the repository",
      "GET /api/deploy/status/:deploymentId - Get deployment status"
    ]
  });
});

app.listen(port, () => {
  console.log(`🚀 Autonomix server is running on port: ${port}`);
});
