"use client";

import { useState } from "react";
import { Github, Rocket, Search, Zap, Shield, FileCode, Box, Settings } from "lucide-react";
import RepoAnalyzer from "@/components/RepoAnalyzer";

export default function Home() {
  const [showAnalyzer, setShowAnalyzer] = useState(false);

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-700/50 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">Autonomix</span>
            </div>
            <nav className="flex items-center gap-6">
              <a href="#features" className="text-gray-400 hover:text-white transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors">
                How it works
              </a>
              <button
                onClick={() => setShowAnalyzer(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                Get Started
              </button>
            </nav>
          </div>
        </div>
      </header>

      {showAnalyzer ? (
        <RepoAnalyzer onBack={() => setShowAnalyzer(false)} />
      ) : (
        <>
          {/* Hero Section */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
              <div className="text-center">
                <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
                  Deploy GitHub Repos
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                    {" "}in Seconds
                  </span>
                </h1>
                <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                  Autonomix analyzes your repository, validates deployment readiness, 
                  auto-generates missing files, and deploys with one click.
                </p>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => setShowAnalyzer(true)}
                    className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-lg font-semibold transition-all hover:scale-105 flex items-center gap-3"
                  >
                    <Search className="w-5 h-5" />
                    Analyze Repository
                  </button>
                  <a
                    href="#how-it-works"
                    className="px-8 py-4 border border-gray-600 hover:border-gray-400 text-white rounded-xl text-lg font-semibold transition-all"
                  >
                    Learn More
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Everything You Need to Deploy
                </h2>
                <p className="text-gray-400 text-lg">
                  From analysis to deployment, we've got you covered
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <FeatureCard
                  icon={<Search className="w-8 h-8" />}
                  title="Smart Analysis"
                  description="Automatically detect frameworks, dependencies, and project structure"
                />
                <FeatureCard
                  icon={<Shield className="w-8 h-8" />}
                  title="Pre-deployment Validation"
                  description="Check for missing files, configurations, and potential issues"
                />
                <FeatureCard
                  icon={<FileCode className="w-8 h-8" />}
                  title="Auto-generate Files"
                  description="Generate Dockerfile, CI/CD pipelines, and environment configs"
                />
                <FeatureCard
                  icon={<Box className="w-8 h-8" />}
                  title="Dependency Analysis"
                  description="Full breakdown of production and development dependencies"
                />
                <FeatureCard
                  icon={<Settings className="w-8 h-8" />}
                  title="Environment Management"
                  description="Detect and configure required environment variables"
                />
                <FeatureCard
                  icon={<Rocket className="w-8 h-8" />}
                  title="One-click Deploy"
                  description="Deploy your application and get a unique URL instantly"
                />
              </div>
            </div>
          </section>

          {/* How it Works Section */}
          <section id="how-it-works" className="py-24 bg-gray-800/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  How It Works
                </h2>
                <p className="text-gray-400 text-lg">
                  Three simple steps to deploy your project
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <StepCard
                  number={1}
                  title="Paste GitHub URL"
                  description="Enter your repository URL and we'll clone and analyze it"
                />
                <StepCard
                  number={2}
                  title="Review & Configure"
                  description="Check analysis results, generate missing files, set environment variables"
                />
                <StepCard
                  number={3}
                  title="Deploy"
                  description="Click deploy and get your unique URL in seconds"
                />
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-12 border border-blue-500/20">
                <Zap className="w-12 h-12 text-yellow-400 mx-auto mb-6" />
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Ready to Deploy?
                </h2>
                <p className="text-gray-400 text-lg mb-8">
                  Start analyzing your repository and deploy in minutes
                </p>
                <button
                  onClick={() => setShowAnalyzer(true)}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-lg font-semibold transition-all hover:scale-105 flex items-center gap-3 mx-auto"
                >
                  <Github className="w-5 h-5" />
                  Get Started Free
                </button>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-gray-700/50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-400">Autonomix</span>
                </div>
                <p className="text-gray-500 text-sm">
                  © 2024 Autonomix. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        </>
      )}
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 hover:border-blue-500/50 transition-all group">
      <div className="text-blue-500 mb-4 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
