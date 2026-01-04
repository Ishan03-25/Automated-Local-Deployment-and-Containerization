"use client";

import { useState } from "react";
import { Folder, File, ChevronRight, ChevronDown } from "lucide-react";
import { TreeNode } from "@/lib/api";

interface FileTreePanelProps {
  tree: TreeNode;
}

export default function FileTreePanel({ tree }: FileTreePanelProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Folder className="w-5 h-5 text-blue-500" />
        File Structure
      </h3>
      <div className="font-mono text-sm">
        <TreeNodeComponent node={tree} level={0} />
      </div>
    </div>
  );
}

function TreeNodeComponent({ node, level }: { node: TreeNode; level: number }) {
  const [expanded, setExpanded] = useState(level < 2);

  if (node.isFile) {
    return (
      <div
        className="flex items-center gap-2 py-1 text-gray-300 hover:text-white transition-colors cursor-pointer"
        style={{ paddingLeft: `${level * 16}px` }}
      >
        <FileIcon filename={node.name} />
        <span>{node.name}</span>
      </div>
    );
  }

  const children = node.children || [];
  const sortedChildren = [...children].sort((a, b) => {
    // Folders first, then files
    if (a.isFile !== b.isFile) return a.isFile ? 1 : -1;
    return a.name.localeCompare(b.name);
  });

  // Skip root node display
  if (node.name === "root") {
    return (
      <div>
        {sortedChildren.map((child) => (
          <TreeNodeComponent key={child.path || child.name} node={child} level={level} />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1 text-white hover:bg-gray-700/30 rounded cursor-pointer"
        style={{ paddingLeft: `${level * 16}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-500" />
        )}
        <Folder className="w-4 h-4 text-yellow-500" />
        <span className="font-medium">{node.name}</span>
        <span className="text-gray-500 text-xs">({children.length})</span>
      </div>
      {expanded && sortedChildren.length > 0 && (
        <div>
          {sortedChildren.map((child) => (
            <TreeNodeComponent key={child.path || child.name} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function FileIcon({ filename }: { filename: string }) {
  const ext = filename.split(".").pop()?.toLowerCase();

  const iconColors: Record<string, string> = {
    ts: "text-blue-400",
    tsx: "text-blue-400",
    js: "text-yellow-400",
    jsx: "text-yellow-400",
    json: "text-yellow-300",
    md: "text-gray-400",
    css: "text-pink-400",
    scss: "text-pink-400",
    html: "text-orange-400",
    py: "text-green-400",
    yml: "text-purple-400",
    yaml: "text-purple-400",
    env: "text-green-300",
    dockerfile: "text-blue-300",
    gitignore: "text-gray-500",
  };

  const color = iconColors[ext || ""] || "text-gray-400";

  return <File className={`w-4 h-4 ${color}`} />;
}
