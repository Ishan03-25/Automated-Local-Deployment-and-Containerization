"use client";

import { Loader2, Rocket, CheckCircle, ExternalLink, Copy, Check } from "lucide-react";
import { useState } from "react";

interface DeploymentPanelProps {
  status: "deploying" | "deployed";
  url?: string;
}

export default function DeploymentPanel({ status, url }: DeploymentPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (url) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (status === "deploying") {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="bg-blue-500/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Deploying Your Application</h2>
        <p className="text-gray-400 mb-8">
          This usually takes 1-2 minutes. Please don't close this page.
        </p>

        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 max-w-md mx-auto">
          <div className="space-y-4">
            <DeployStep text="Building Docker image" status="active" />
            <DeployStep text="Pushing to registry" status="pending" />
            <DeployStep text="Deploying container" status="pending" />
            <DeployStep text="Configuring DNS" status="pending" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto text-center py-16">
      <div className="bg-green-500/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="w-12 h-12 text-green-500" />
      </div>
      <h2 className="text-3xl font-bold text-white mb-4">Deployment Successful! 🎉</h2>
      <p className="text-gray-400 mb-8">
        Your application is now live and accessible at:
      </p>

      {url && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 max-w-md mx-auto mb-8">
          <div className="flex items-center justify-between gap-4">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 font-mono text-lg truncate"
            >
              {url}
            </a>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                title="Copy URL"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-center gap-4">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Visit Site
        </a>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 border border-gray-600 hover:border-gray-400 text-white rounded-lg font-medium transition-colors"
        >
          Deploy Another
        </button>
      </div>

      <div className="mt-12 bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 text-left max-w-md mx-auto">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Rocket className="w-5 h-5 text-green-500" />
          What's Next?
        </h3>
        <ul className="space-y-3 text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-green-500">•</span>
            Set up a custom domain
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500">•</span>
            Configure auto-deployments from GitHub
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500">•</span>
            Set up monitoring and analytics
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500">•</span>
            Configure SSL certificate
          </li>
        </ul>
      </div>
    </div>
  );
}

function DeployStep({
  text,
  status,
}: {
  text: string;
  status: "complete" | "active" | "pending";
}) {
  return (
    <div className="flex items-center gap-3">
      {status === "complete" && (
        <CheckCircle className="w-5 h-5 text-green-500" />
      )}
      {status === "active" && (
        <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
      )}
      {status === "pending" && (
        <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
      )}
      <span
        className={
          status === "complete"
            ? "text-green-400"
            : status === "active"
            ? "text-white"
            : "text-gray-500"
        }
      >
        {text}
      </span>
    </div>
  );
}
