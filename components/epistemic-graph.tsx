'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';

interface GraphNode {
  id: string;
  type: 'h1' | 'h2' | 'h3' | 'bullet';
  label: string;
  children: GraphNode[];
}

interface EpistemicGraphProps {
  markdown: string;
}

export function EpistemicGraph({ markdown }: EpistemicGraphProps) {
  // Enhanced markdown parsing logic
  const rootNodes = useMemo(() => {
    const lines = markdown.split('\n');
    
    // We'll create a dummy root to hold everything if there's no single H1, 
    // but usually we just return an array of root nodes.
    const roots: GraphNode[] = [];
    
    // Track the most recent node at each level to build the hierarchy
    let currentH1: GraphNode | null = null;
    let currentH2: GraphNode | null = null;
    let currentH3: GraphNode | null = null;
    let nodeIdCounter = 0;

    const createNode = (type: GraphNode['type'], label: string): GraphNode => {
      nodeIdCounter++;
      return { id: `node-${nodeIdCounter}`, type, label, children: [] };
    };

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Extract headers and bullets with regex to handle multiple spaces
      const h1Match = trimmed.match(/^#\s+(.+)$/);
      const h2Match = trimmed.match(/^##\s+(.+)$/);
      const h3Match = trimmed.match(/^###\s+(.+)$/);
      const bulletMatch = trimmed.match(/^[-*+]\s+(.+)$/);

      if (h1Match) {
        const node = createNode('h1', h1Match[1]);
        roots.push(node);
        currentH1 = node;
        currentH2 = null;
        currentH3 = null;
      } else if (h2Match) {
        const node = createNode('h2', h2Match[1]);
        if (currentH1) {
          currentH1.children.push(node);
        } else {
          roots.push(node);
        }
        currentH2 = node;
        currentH3 = null;
      } else if (h3Match) {
        const node = createNode('h3', h3Match[1]);
        if (currentH2) {
          currentH2.children.push(node);
        } else if (currentH1) {
          currentH1.children.push(node);
        } else {
          roots.push(node);
        }
        currentH3 = node;
      } else if (bulletMatch) {
        const node = createNode('bullet', bulletMatch[1]);
        if (currentH3) {
          currentH3.children.push(node);
        } else if (currentH2) {
          currentH2.children.push(node);
        } else if (currentH1) {
          currentH1.children.push(node);
        } else {
          roots.push(node);
        }
      }
    });

    return roots;
  }, [markdown]);

  return (
    <div className="w-full min-h-[200px] max-h-[500px] border border-slate-700 bg-slate-900 rounded-xl overflow-auto relative font-mono text-xs">
      <div className="p-4 flex flex-col gap-8">
        {rootNodes.map(root => (
          <GraphTree key={root.id} node={root} level={0} />
        ))}
        {rootNodes.length === 0 && (
          <div className="text-slate-500 flex items-center justify-center h-full">
            No graphable headers or bullet points found in payload.
          </div>
        )}
      </div>
    </div>
  );
}

function GraphTree({ node, level }: { node: GraphNode, level: number }) {
  const isLeaf = node.children.length === 0;
  
  const colors = {
    h1: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    h2: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    h3: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
    bullet: 'text-slate-300 border-slate-600/30 bg-slate-800'
  };

  const ringColors = {
    h1: 'ring-blue-500/50',
    h2: 'ring-emerald-500/50',
    h3: 'ring-purple-500/50',
    bullet: 'ring-slate-500/50'
  }

  return (
    <div className="flex flex-col items-start relative ml-4 mt-2">
      <div 
        className={`relative z-10 px-3 py-2 rounded-lg border animate-in fade-in slide-in-from-left-4 duration-300 ${colors[node.type]} ${!isLeaf ? 'ring-1 ' + ringColors[node.type] : ''}`}
      >
        <span className="font-semibold">{node.label}</span>
      </div>
      
      {node.children.length > 0 && (
        <div className="flex flex-col ml-6 pl-4 border-l border-slate-700 mt-2 relative">
          {/* Connector line dot */}
          <div className="absolute -left-1 top-0 w-2 h-2 rounded-full bg-slate-600" />
          
          <div className="gap-2 flex flex-col pb-2">
            {node.children.map(child => (
              <GraphTree key={child.id} node={child} level={level + 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
