"use client";

import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { CheckResult } from "@/lib/api";

interface ValidationPanelProps {
  checks: CheckResult[];
}

export default function ValidationPanel({ checks }: ValidationPanelProps) {
  const passed = checks.filter((c) => c.passed);
  const blockers = checks.filter((c) => !c.passed && c.severity === "BLOCKER");
  const warnings = checks.filter((c) => !c.passed && c.severity === "WARNING");

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard
          title="Passed"
          count={passed.length}
          icon={<CheckCircle className="w-5 h-5" />}
          color="green"
        />
        <SummaryCard
          title="Blockers"
          count={blockers.length}
          icon={<XCircle className="w-5 h-5" />}
          color="red"
        />
        <SummaryCard
          title="Warnings"
          count={warnings.length}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="yellow"
        />
      </div>

      {/* Blockers */}
      {blockers.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            Blockers
          </h3>
          <div className="space-y-3">
            {blockers.map((check) => (
              <CheckItem key={check.id} check={check} />
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-yellow-400 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Warnings
          </h3>
          <div className="space-y-3">
            {warnings.map((check) => (
              <CheckItem key={check.id} check={check} />
            ))}
          </div>
        </div>
      )}

      {/* Passed */}
      {passed.length > 0 && (
        <div className="bg-green-500/10 border border-green-500/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-green-400 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Passed Checks
          </h3>
          <div className="space-y-3">
            {passed.map((check) => (
              <CheckItem key={check.id} check={check} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  count,
  icon,
  color,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  color: "green" | "red" | "yellow";
}) {
  const colorClasses = {
    green: "bg-green-500/20 text-green-400 border-green-500/50",
    red: "bg-red-500/20 text-red-400 border-red-500/50",
    yellow: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
  };

  return (
    <div className={`${colorClasses[color]} border rounded-xl p-4 text-center`}>
      <div className="flex items-center justify-center gap-2 mb-2">
        {icon}
        <span className="font-medium">{title}</span>
      </div>
      <p className="text-3xl font-bold">{count}</p>
    </div>
  );
}

function CheckItem({ check }: { check: CheckResult }) {
  return (
    <div className="p-3 bg-gray-900/50 rounded-lg">
      <div className="flex items-start gap-3">
        {check.passed ? (
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
        ) : check.severity === "BLOCKER" ? (
          <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-white font-medium">{check.title}</span>
            <span className="text-xs px-2 py-0.5 bg-gray-700 rounded text-gray-400">
              {check.stage}
            </span>
          </div>
          <p className="text-gray-400 text-sm mt-1">{check.message}</p>
        </div>
      </div>
    </div>
  );
}
