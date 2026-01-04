"use client";

import { Terminal, AlertCircle, CheckCircle } from "lucide-react";
import { EnvVariable } from "@/lib/api";

interface EnvVariablesPanelProps {
  envVariables: EnvVariable[];
  values: Record<string, string>;
  onUpdate: (key: string, value: string) => void;
}

export default function EnvVariablesPanel({
  envVariables,
  values,
  onUpdate,
}: EnvVariablesPanelProps) {
  const required = envVariables.filter((v) => v.required);
  const optional = envVariables.filter((v) => !v.required);

  const filledRequired = required.filter((v) => values[v.key]);

  return (
    <div className="space-y-6">
      {/* Status */}
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-blue-500" />
          <span className="text-white">Environment Variables</span>
        </div>
        <div className="text-sm">
          {required.length > 0 ? (
            <span className={filledRequired.length === required.length ? "text-green-400" : "text-yellow-400"}>
              {filledRequired.length}/{required.length} required filled
            </span>
          ) : (
            <span className="text-gray-400">No required variables</span>
          )}
        </div>
      </div>

      {/* Required Variables */}
      {required.length > 0 && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Required Variables
          </h3>
          <div className="space-y-4">
            {required.map((variable) => (
              <EnvInput
                key={variable.key}
                variable={variable}
                value={values[variable.key] || ""}
                onChange={(value) => onUpdate(variable.key, value)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Optional Variables */}
      {optional.length > 0 && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-gray-500" />
            Optional Variables
          </h3>
          <div className="space-y-4">
            {optional.map((variable) => (
              <EnvInput
                key={variable.key}
                variable={variable}
                value={values[variable.key] || ""}
                onChange={(value) => onUpdate(variable.key, value)}
              />
            ))}
          </div>
        </div>
      )}

      {envVariables.length === 0 && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 text-center">
          <Terminal className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No environment variables detected</p>
          <p className="text-gray-500 text-sm mt-2">
            Add a .env.example file to your repo to define required variables
          </p>
        </div>
      )}
    </div>
  );
}

function EnvInput({
  variable,
  value,
  onChange,
}: {
  variable: EnvVariable;
  value: string;
  onChange: (value: string) => void;
}) {
  const isFilled = value.trim().length > 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-white flex items-center gap-2">
          <code className="text-blue-400">{variable.key}</code>
          {variable.required && (
            <span className="text-xs text-red-400">Required</span>
          )}
          {isFilled && <CheckCircle className="w-4 h-4 text-green-500" />}
        </label>
        <span className="text-xs text-gray-500 capitalize">{variable.source.replace("-", " ")}</span>
      </div>
      {variable.description && (
        <p className="text-gray-400 text-sm mb-2">{variable.description}</p>
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${variable.key}`}
        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white font-mono text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
