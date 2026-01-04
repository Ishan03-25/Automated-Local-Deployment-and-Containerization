"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Github,
  Loader2,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileCode,
  Rocket,
  Settings,
  FolderTree,
  Package,
  Terminal,
} from "lucide-react";
import {
  analyzeRepository,
  generateFiles,
  startDeployment,
  getDeploymentStatus,
  AnalyzeResponse,
  RepoFacts,
  PreDeploymentResult,
  TreeNode,
  GenerateItem,
} from "@/lib/api";
import DependencyPanel from "./DependencyPanel";
import ValidationPanel from "./ValidationPanel";
import EnvVariablesPanel from "./EnvVariablesPanel";
import FileTreePanel from "./FileTreePanel";
import DeploymentPanel from "./DeploymentPanel";

type Step = "input" | "analyzing" | "results" | "deploying" | "deployed";
type Tab = "overview" | "dependencies" | "validation" | "env" | "files";

interface RepoAnalyzerProps {
  onBack: () => void;
}

export default function RepoAnalyzer({ onBack }: RepoAnalyzerProps) {
  const [step, setStep] = useState<Step>("input");
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [repoUrl, setRepoUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Analysis data
  const [deploymentId, setDeploymentId] = useState<string | null>(null);
  const [repoFacts, setRepoFacts] = useState<RepoFacts | null>(null);
  const [preDeploymentResult, setPreDeploymentResult] = useState<PreDeploymentResult | null>(null);
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<string[]>([]);
  const [envVariables, setEnvVariables] = useState<Record<string, string>>({});
  const [deploymentUrl, setDeploymentUrl] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    setError(null);
    setStep("analyzing");

    try {
      const response = await analyzeRepository(repoUrl);
      
      if (response.success) {
        setDeploymentId(response.deploymentId);
        setRepoFacts(response.repoFacts);
        setPreDeploymentResult(response.preDeploymentResult);
        setTree(response.tree);
        setStep("results");
      } else {
        throw new Error("Analysis failed");
      }
    } catch (err: any) {
      console.error("Analysis error:", err);
      setError(err.response?.data?.error || err.message || "Failed to analyze repository");
      setStep("input");
    }
  };

  const handleGenerateFiles = async () => {
    if (!deploymentId || !preDeploymentResult) return;

    try {
      const filesToGenerate = preDeploymentResult.nextActions.autoGenerate;
      const response = await generateFiles(deploymentId, filesToGenerate, envVariables);

      if (response.success) {
        setGeneratedFiles(response.generatedFiles);
        setRepoFacts(response.updatedRepoFacts);
        setPreDeploymentResult(response.updatedPreDeploymentResult);
      }
    } catch (err: any) {
      console.error("Generate files error:", err);
      setError(err.response?.data?.error || "Failed to generate files");
    }
  };

  const handleDeploy = async () => {
    if (!deploymentId) return;

    setStep("deploying");
    setError(null);

    try {
      const response = await startDeployment(deploymentId, envVariables);

      if (response.success) {
        // Poll for deployment status
        const pollStatus = async () => {
          const status = await getDeploymentStatus(deploymentId);
          
          if (status.status === "success") {
            setDeploymentUrl(status.url || null);
            setStep("deployed");
          } else if (status.status === "failed") {
            setError(status.error || "Deployment failed");
            setStep("results");
          } else {
            // Continue polling
            setTimeout(pollStatus, 2000);
          }
        };

        pollStatus();
      }
    } catch (err: any) {
      console.error("Deployment error:", err);
      setError(err.response?.data?.error || "Deployment failed");
      setStep("results");
    }
  };

  const handleUpdateEnv = (key: string, value: string) => {
    setEnvVariables((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      {step === "input" && (
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <Github className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">
              Analyze Your Repository
            </h1>
            <p className="text-gray-400">
              Enter a GitHub repository URL to analyze and deploy
            </p>
          </div>

          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              GitHub Repository URL
            </label>
            <div className="flex gap-4">
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
              />
              <button
                onClick={handleAnalyze}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Analyze
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">
                {error}
              </div>
            )}

            <div className="mt-6 text-sm text-gray-500">
              <p>Supported repositories:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Next.js applications</li>
                <li>Express.js backends</li>
                <li>Vite/React frontends</li>
                <li>Django backends</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {step === "analyzing" && (
        <div className="max-w-2xl mx-auto text-center py-16">
          <Loader2 className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2">Analyzing Repository</h2>
          <p className="text-gray-400">
            Cloning and analyzing your repository...
          </p>
          <div className="mt-8 space-y-3 text-left max-w-md mx-auto">
            <AnalyzingStep text="Cloning repository" done />
            <AnalyzingStep text="Analyzing file structure" />
            <AnalyzingStep text="Detecting frameworks" pending />
            <AnalyzingStep text="Checking dependencies" pending />
            <AnalyzingStep text="Validating deployment readiness" pending />
          </div>
        </div>
      )}

      {step === "results" && repoFacts && preDeploymentResult && (
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">
                Analysis Results
              </h1>
              <p className="text-gray-400">
                {repoUrl}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {preDeploymentResult.nextActions.autoGenerate.length > 0 && (
                <button
                  onClick={handleGenerateFiles}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <FileCode className="w-4 h-4" />
                  Generate Missing Files
                </button>
              )}
              <button
                onClick={handleDeploy}
                disabled={false}
                className="px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
              >
                <Rocket className="w-4 h-4" />
                Deploy
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">
              {error}
            </div>
          )}

          {generatedFiles.length > 0 && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
              <div className="flex items-center gap-2 text-green-400 mb-2">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Files Generated Successfully</span>
              </div>
              <ul className="text-green-300 text-sm list-disc list-inside">
                {generatedFiles.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Status Banner */}
          <StatusBanner status={preDeploymentResult.status} />

          {/* Tabs */}
          <div className="border-b border-gray-700 mb-6">
            <nav className="flex gap-6">
              <TabButton
                active={activeTab === "overview"}
                onClick={() => setActiveTab("overview")}
                icon={<Settings className="w-4 h-4" />}
              >
                Overview
              </TabButton>
              <TabButton
                active={activeTab === "dependencies"}
                onClick={() => setActiveTab("dependencies")}
                icon={<Package className="w-4 h-4" />}
              >
                Dependencies ({repoFacts.dependencies.production.length + repoFacts.dependencies.development.length})
              </TabButton>
              <TabButton
                active={activeTab === "validation"}
                onClick={() => setActiveTab("validation")}
                icon={<CheckCircle className="w-4 h-4" />}
              >
                Validation ({preDeploymentResult.checks.length})
              </TabButton>
              <TabButton
                active={activeTab === "env"}
                onClick={() => setActiveTab("env")}
                icon={<Terminal className="w-4 h-4" />}
              >
                Environment ({repoFacts.envVariables.length})
              </TabButton>
              <TabButton
                active={activeTab === "files"}
                onClick={() => setActiveTab("files")}
                icon={<FolderTree className="w-4 h-4" />}
              >
                Files
              </TabButton>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {activeTab === "overview" && (
                <OverviewPanel repoFacts={repoFacts} preDeploymentResult={preDeploymentResult} />
              )}
              {activeTab === "dependencies" && (
                <DependencyPanel dependencies={repoFacts.dependencies} />
              )}
              {activeTab === "validation" && (
                <ValidationPanel checks={preDeploymentResult.checks} />
              )}
              {activeTab === "env" && (
                <EnvVariablesPanel
                  envVariables={repoFacts.envVariables}
                  values={envVariables}
                  onUpdate={handleUpdateEnv}
                />
              )}
              {activeTab === "files" && tree && (
                <FileTreePanel tree={tree} />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <QuickStats repoFacts={repoFacts} preDeploymentResult={preDeploymentResult} />
              <MissingFilesCard
                files={preDeploymentResult.missingFiles}
                onGenerate={handleGenerateFiles}
              />
            </div>
          </div>
        </div>
      )}

      {step === "deploying" && (
        <DeploymentPanel status="deploying" />
      )}

      {step === "deployed" && (
        <DeploymentPanel status="deployed" url={deploymentUrl || undefined} />
      )}
    </div>
  );
}

function AnalyzingStep({
  text,
  done,
  pending,
}: {
  text: string;
  done?: boolean;
  pending?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 text-gray-400">
      {done ? (
        <CheckCircle className="w-5 h-5 text-green-500" />
      ) : pending ? (
        <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
      ) : (
        <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
      )}
      <span className={done ? "text-green-400" : pending ? "" : "text-white"}>
        {text}
      </span>
    </div>
  );
}

function StatusBanner({ status }: { status: "BLOCKED" | "WARNING" | "PASS" }) {
  const config = {
    BLOCKED: {
      bg: "bg-red-500/10",
      border: "border-red-500/50",
      text: "text-red-400",
      icon: XCircle,
      message: "Deployment Blocked - Missing required configurations",
    },
    WARNING: {
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/50",
      text: "text-yellow-400",
      icon: AlertTriangle,
      message: "Ready with Warnings - Review recommendations before deploying",
    },
    PASS: {
      bg: "bg-green-500/10",
      border: "border-green-500/50",
      text: "text-green-400",
      icon: CheckCircle,
      message: "Ready for Deployment - All checks passed",
    },
  };

  const { bg, border, text, icon: Icon, message } = config[status];

  return (
    <div className={`${bg} ${border} border rounded-lg p-4 mb-6 flex items-center gap-3`}>
      <Icon className={`w-6 h-6 ${text}`} />
      <span className={text}>{message}</span>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
        active
          ? "border-blue-500 text-white"
          : "border-transparent text-gray-400 hover:text-white"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function OverviewPanel({
  repoFacts,
  preDeploymentResult,
}: {
  repoFacts: RepoFacts;
  preDeploymentResult: PreDeploymentResult;
}) {
  return (
    <div className="space-y-6">
      {/* Monorepo Info */}
      {repoFacts.monorepo?.isMonorepo && (
        <div className="bg-purple-500/10 border border-purple-500/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-purple-400 mb-4 flex items-center gap-2">
            <FolderTree className="w-5 h-5" />
            Monorepo Detected
          </h3>
          <p className="text-gray-300 mb-4">
            This repository contains multiple projects that will be deployed together.
          </p>
          <div className="space-y-3">
            {repoFacts.monorepo.projects.map((project) => (
              <div
                key={project.path}
                className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      project.type === "frontend"
                        ? "bg-blue-500/20 text-blue-400"
                        : project.type === "backend"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {project.type}
                  </span>
                  <span className="text-white font-medium">{project.name}</span>
                </div>
                <span className="text-gray-400 text-sm">
                  {project.stack || "Unknown stack"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stack Info */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Stack Detection</h3>
        <div className="grid grid-cols-2 gap-4">
          <InfoItem label="Primary Stack" value={repoFacts.stack.primary || "Unknown"} />
          <InfoItem label="Architecture" value={repoFacts.stack.architecture} />
          <InfoItem label="Frontend" value={repoFacts.stack.frontend || "None"} />
          <InfoItem label="Backend" value={repoFacts.stack.backend || "None"} />
        </div>
      </div>

      {/* Ecosystem */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Ecosystem</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-400 mb-2">Languages</p>
            <div className="flex flex-wrap gap-2">
              {repoFacts.ecosystem.languages.map((lang) => (
                <span
                  key={lang}
                  className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-sm"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-2">Runtimes</p>
            <div className="flex flex-wrap gap-2">
              {repoFacts.ecosystem.runtimes.map((runtime) => (
                <span
                  key={runtime}
                  className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm"
                >
                  {runtime}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-2">Package Managers</p>
            <div className="flex flex-wrap gap-2">
              {repoFacts.ecosystem.packageManagers.map((pm) => (
                <span
                  key={pm}
                  className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-sm"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Infrastructure */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Infrastructure</h3>
        <div className="grid grid-cols-2 gap-4">
          <InfraItem label="Dockerfile" present={repoFacts.infra.hasDocker} />
          <InfraItem label="Docker Compose" present={repoFacts.infra.hasDockerCompose} />
          <InfraItem label="CI/CD" present={repoFacts.infra.hasCICD} />
          <InfraItem label="Tests" present={repoFacts.infra.hasTests} />
          <InfraItem label="Environment File" present={repoFacts.infra.hasEnv} />
          <InfraItem label=".env.example" present={repoFacts.infra.hasEnvExample} />
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-white font-medium capitalize">{value}</p>
    </div>
  );
}

function InfraItem({ label, present }: { label: string; present: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {present ? (
        <CheckCircle className="w-4 h-4 text-green-500" />
      ) : (
        <XCircle className="w-4 h-4 text-red-500" />
      )}
      <span className={present ? "text-white" : "text-gray-400"}>{label}</span>
    </div>
  );
}

function QuickStats({
  repoFacts,
  preDeploymentResult,
}: {
  repoFacts: RepoFacts;
  preDeploymentResult: PreDeploymentResult;
}) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Quick Stats</h3>
      <div className="space-y-3">
        <StatRow
          label="Production Deps"
          value={repoFacts.dependencies.production.length}
        />
        <StatRow
          label="Dev Dependencies"
          value={repoFacts.dependencies.development.length}
        />
        <StatRow
          label="Checks Passed"
          value={`${preDeploymentResult.checks.filter((c) => c.passed).length}/${preDeploymentResult.checks.length}`}
        />
        <StatRow
          label="Blockers"
          value={preDeploymentResult.summary.blocker}
          highlight={preDeploymentResult.summary.blocker > 0 ? "red" : undefined}
        />
        <StatRow
          label="Warnings"
          value={preDeploymentResult.summary.warning}
          highlight={preDeploymentResult.summary.warning > 0 ? "yellow" : undefined}
        />
      </div>
    </div>
  );
}

function StatRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number | string;
  highlight?: "red" | "yellow";
}) {
  const valueColor =
    highlight === "red"
      ? "text-red-400"
      : highlight === "yellow"
      ? "text-yellow-400"
      : "text-white";

  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-400">{label}</span>
      <span className={`font-medium ${valueColor}`}>{value}</span>
    </div>
  );
}

function MissingFilesCard({
  files,
  onGenerate,
}: {
  files: string[];
  onGenerate: () => void;
}) {
  if (files.length === 0) return null;

  return (
    <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-yellow-400 mb-4 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5" />
        Missing Files
      </h3>
      <ul className="space-y-2 mb-4">
        {files.map((file) => (
          <li key={file} className="text-yellow-300 text-sm flex items-center gap-2">
            <FileCode className="w-4 h-4" />
            {file}
          </li>
        ))}
      </ul>
      <button
        onClick={onGenerate}
        className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors"
      >
        Generate Files
      </button>
    </div>
  );
}
