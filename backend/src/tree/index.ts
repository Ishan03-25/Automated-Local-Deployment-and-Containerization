import { TreeNode } from "../types";

// Build tree from paths and types
export function buildTree(pathsAndTypes: { path: string; type: string }[]): TreeNode {
  const root: TreeNode = {
    name: "root",
    path: "",
    isFile: false,
    type: "tree",
    children: new Map(),
  };

  for (const { path, type } of pathsAndTypes) {
    if (!path) continue;
    const parts = path.split("/");
    let currentNode = root;
    let currentPath = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      if (!currentNode.children.has(part)) {
        currentNode.children.set(part, {
          name: part,
          path: currentPath,
          isFile: false,
          type: isLast ? (type as "blob" | "tree") : "tree",
          children: new Map(),
        });
      }
      currentNode = currentNode.children.get(part)!;
    }
  }
  return root;
}

// Mark files based on type
export function markFiles(node: TreeNode): void {
  node.isFile = node.type === "blob";
  for (const child of node.children.values()) {
    markFiles(child);
  }
}

// Collect all files from tree
export function collectFiles(root: TreeNode): TreeNode[] {
  const files: TreeNode[] = [];
  function dfs(node: TreeNode) {
    if (node.isFile) {
      files.push(node);
      return;
    }
    for (const child of node.children.values()) dfs(child);
  }
  dfs(root);
  return files;
}

// Check if path exists in tree
export function hasPath(root: TreeNode, paths: string[]): boolean {
  let currentNode: TreeNode | undefined = root;
  for (const part of paths) {
    if (!currentNode || currentNode.isFile) return false;
    currentNode = currentNode.children.get(part);
    if (!currentNode) return false;
  }
  return currentNode !== undefined;
}

// Serialize tree for JSON response
export function serializeTree(node: TreeNode): any {
  return {
    name: node.name,
    path: node.path,
    isFile: node.isFile,
    type: node.type,
    children: Array.from(node.children.values()).map(serializeTree),
  };
}

// Build tree from local file system
import fs from "fs/promises";
import path from "path";

export async function buildTreeFromFileSystem(rootPath: string): Promise<TreeNode> {
  const pathsAndTypes: { path: string; type: string }[] = [];

  async function walkDir(dir: string, relativePath: string = "") {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      // Skip node_modules, .git, and other common ignored directories
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist" || entry.name === "build") {
        continue;
      }

      const entryPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
      
      if (entry.isDirectory()) {
        pathsAndTypes.push({ path: entryPath, type: "tree" });
        await walkDir(path.join(dir, entry.name), entryPath);
      } else {
        pathsAndTypes.push({ path: entryPath, type: "blob" });
      }
    }
  }

  await walkDir(rootPath);
  const tree = buildTree(pathsAndTypes);
  markFiles(tree);
  return tree;
}
