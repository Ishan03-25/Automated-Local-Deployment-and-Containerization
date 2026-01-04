"use client";

import { Package } from "lucide-react";
import { DependencyInfo } from "@/lib/api";

interface DependencyPanelProps {
  dependencies: {
    production: DependencyInfo[];
    development: DependencyInfo[];
    outdated: DependencyInfo[];
    security: any[];
  };
}

export default function DependencyPanel({ dependencies }: DependencyPanelProps) {
  return (
    <div className="space-y-6">
      {/* Production Dependencies */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-green-500" />
          Production Dependencies ({dependencies.production.length})
        </h3>
        {dependencies.production.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {dependencies.production.map((dep) => (
              <DependencyItem key={dep.name} dep={dep} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No production dependencies found</p>
        )}
      </div>

      {/* Development Dependencies */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-500" />
          Development Dependencies ({dependencies.development.length})
        </h3>
        {dependencies.development.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {dependencies.development.map((dep) => (
              <DependencyItem key={dep.name} dep={dep} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No development dependencies found</p>
        )}
      </div>

      {/* Security Issues */}
      {dependencies.security.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-red-400 mb-4">
            Security Issues ({dependencies.security.length})
          </h3>
          <ul className="space-y-2">
            {dependencies.security.map((issue, index) => (
              <li key={index} className="text-red-300 text-sm">
                {issue.package}: {issue.description}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function DependencyItem({ dep }: { dep: DependencyInfo }) {
  return (
    <div className="flex items-center justify-between p-2 bg-gray-900/50 rounded">
      <span className="text-white text-sm font-mono">{dep.name}</span>
      <span className="text-gray-400 text-xs font-mono">{dep.version}</span>
    </div>
  );
}
