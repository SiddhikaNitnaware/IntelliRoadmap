"use client";

import { useState } from "react";

interface Node {
  id: string;
  title: string;
  children?: Node[];
}

interface Props {
  node: Node;
}

export default function RoadmapNode({ node }: Props) {
  const [openChildId, setOpenChildId] = useState<string | null>(null);

  const hasChildren = node.children && node.children.length > 0;

  const handleClick = () => {
    if (!hasChildren) return;

    setOpenChildId((prev) => (prev === node.id ? null : node.id));
  };

  return (
    <div className="ml-4 mt-2">
      <div
        onClick={handleClick}
        className={`cursor-pointer p-2 rounded-md transition-all 
        ${hasChildren ? "hover:bg-slate-700" : ""}`}
      >
        {hasChildren ? "▸ " : "• "} {node.title}
      </div>

      {hasChildren && openChildId === node.id && (
        <div className="ml-4 border-l border-slate-600 pl-4">
          {node.children!.map((child) => (
            <RoadmapNode key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}
