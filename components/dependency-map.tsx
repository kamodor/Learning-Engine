'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Filter, Info, X } from 'lucide-react';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group?: number;
  description?: string;
  type?: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string;
  target: string;
  value?: number;
}

interface DependencyMapProps {
  data: {
    nodes: Node[];
    links: Link[];
  };
}

export function DependencyMap({ data }: DependencyMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeGroups, setActiveGroups] = useState<Set<number>>(() => new Set(data.nodes.map(n => n.group || 0)));
  const [activeTypes, setActiveTypes] = useState<Set<string>>(() => new Set(data.nodes.map(n => n.type || 'Concept')));

  const getConnections = (nodeId: string) => {
    return data.links.filter(l => 
      (typeof l.source === 'string' ? l.source : (l.source as any).id) === nodeId ||
      (typeof l.target === 'string' ? l.target : (l.target as any).id) === nodeId
    ).map(l => {
      const sourceId = typeof l.source === 'string' ? l.source : (l.source as any).id;
      const targetId = typeof l.target === 'string' ? l.target : (l.target as any).id;
      return sourceId === nodeId ? targetId : sourceId;
    });
  };

  const [prevNodes, setPrevNodes] = useState(data.nodes);

  if (data.nodes !== prevNodes) {
    setPrevNodes(data.nodes);
    setActiveGroups(new Set(data.nodes.map(n => n.group || 0)));
    setActiveTypes(new Set(data.nodes.map(n => n.type || 'Concept')));
  }

  const filteredData = useMemo(() => {
    const nodes = data.nodes.filter(n => 
      activeGroups.has(n.group || 0) && 
      activeTypes.has(n.type || 'Concept')
    );
    const nodeIds = new Set(nodes.map(n => n.id));
    const links = data.links.filter(l => 
      nodeIds.has(typeof l.source === 'string' ? l.source : (l.source as any).id) && 
      nodeIds.has(typeof l.target === 'string' ? l.target : (l.target as any).id)
    );
    return { nodes, links };
  }, [data, activeGroups, activeTypes]);

  const toggleGroup = (group: number) => {
    const next = new Set(activeGroups);
    if (next.has(group)) {
      if (next.size > 1) next.delete(group);
    } else {
      next.add(group);
    }
    setActiveGroups(next);
  };

  const toggleType = (type: string) => {
    const next = new Set(activeTypes);
    if (next.has(type)) {
      if (next.size > 1) next.delete(type);
    } else {
      next.add(type);
    }
    setActiveTypes(next);
  };

  useEffect(() => {
    if (!svgRef.current || !filteredData.nodes.length) {
      d3.select(svgRef.current).selectAll('*').remove();
      return;
    }

    const width = 800;
    const height = 400;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Create a container for the zoom
    const g = svg.append('g');

    // Add zoom behavior
    svg.call(d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      }));

    const simulation = d3.forceSimulation<Node>(filteredData.nodes)
      .force('link', d3.forceLink<Node, Link>(filteredData.links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    const link = g.append('g')
      .attr('stroke', '#475569')
      .attr('stroke-opacity', 0.4)
      .selectAll('line')
      .data(filteredData.links)
      .join('line')
      .attr('stroke-width', d => Math.sqrt(d.value || 1) + 1);

    const node = g.append('g')
      .selectAll('g')
      .data(filteredData.nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (event, d) => {
        setSelectedNode(d);
        event.stopPropagation();
      })
      .on('mouseover', (event, d) => {
        setHoveredNode(d);
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200)
          .attr('r', 12)
          .attr('stroke-width', 3);
      })
      .on('mousemove', (event) => {
        const [x, y] = d3.pointer(event, containerRef.current);
        setMousePos({ x, y });
      })
      .on('mouseout', (event, d) => {
        setHoveredNode(null);
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200)
          .attr('r', 8)
          .attr('stroke-width', 1.5);
      })
      .call(drag(simulation));

    node.append('circle')
      .attr('r', 8)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .attr('fill', d => {
        if (d.group === 1) return '#f59e0b'; // Amber
        if (d.group === 2) return '#10b981'; // Emerald
        if (d.group === 3) return '#8b5cf6'; // Violet
        return '#3b82f6'; // Blue
      });

    node.append('text')
      .attr('dx', 14)
      .attr('dy', '.35em')
      .attr('fill', '#cbd5e1')
      .attr('font-size', '10px')
      .attr('font-family', 'var(--font-mono)')
      .attr('font-weight', 'bold')
      .text(d => d.id);

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    function drag(simulation: d3.Simulation<Node, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag<any, Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended);
    }
  }, [filteredData]);

  const uniqueGroups = Array.from(new Set(data.nodes.map(n => n.group || 0))).sort();
  const uniqueTypes = Array.from(new Set(data.nodes.map(n => n.type || 'Concept'))).sort();

  return (
    <div 
      ref={containerRef}
      className="relative bg-[#0a0d12] border border-[#1f2937] rounded-xl overflow-hidden group/map"
    >
      {/* Controls Overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-[#111827]/80 backdrop-blur-md border border-[#1f2937] rounded-lg p-2 shadow-xl">
          <div className="flex items-center gap-2 mb-2 px-1">
            <Filter size={14} className="text-slate-400" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Filters</span>
          </div>
          
          <div className="space-y-3">
            <div>
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-1 px-1">Groups</div>
              <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                {uniqueGroups.map(group => (
                  <button
                    key={group}
                    onClick={() => toggleGroup(group)}
                    className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition-all border ${
                      activeGroups.has(group)
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-500'
                    }`}
                  >
                    G{group}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-1 px-1">Types</div>
              <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                {uniqueTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition-all border ${
                      activeTypes.has(type)
                        ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-500'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Overlay */}
      <div className="absolute top-4 right-4 z-10">
        <div className="bg-[#111827]/80 backdrop-blur-md border border-[#1f2937] rounded-lg p-2 shadow-xl text-[10px] text-slate-400 font-mono">
          Scroll to Zoom • Drag to Pan
        </div>
      </div>

      {/* Floating Tooltip */}
      {hoveredNode && (
        <div 
          className="pointer-events-none absolute z-50 bg-[#111827]/95 backdrop-blur-md border border-blue-500/50 rounded-lg p-3 shadow-2xl max-w-[250px] animate-in fade-in zoom-in-95 duration-200"
          style={{ 
            left: mousePos.x + 15, 
            top: mousePos.y + 15,
            transform: 'translate(0, 0)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${
              hoveredNode.group === 1 ? 'bg-amber-500' :
              hoveredNode.group === 2 ? 'bg-emerald-500' :
              hoveredNode.group === 3 ? 'bg-violet-500' : 'bg-blue-500'
            }`} />
            <h4 className="text-xs font-bold text-white font-mono">{hoveredNode.id}</h4>
          </div>
          <div className="flex gap-2 mb-2">
            <span className="text-[8px] px-1.5 py-0.5 bg-slate-800 rounded text-slate-400 uppercase font-bold border border-slate-700">
              {hoveredNode.type || 'Concept'}
            </span>
            <span className="text-[8px] px-1.5 py-0.5 bg-slate-800 rounded text-slate-400 uppercase font-bold border border-slate-700">
              Group {hoveredNode.group || 0}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight mb-2 italic">
            {hoveredNode.description || 'No description available.'}
          </p>
          <div className="pt-2 border-t border-slate-800">
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">Direct Connections</div>
            <div className="flex flex-wrap gap-1">
              {getConnections(hoveredNode.id).map(connId => (
                <span key={connId} className="px-1.5 py-0.5 bg-slate-800 rounded text-[8px] text-slate-400 border border-slate-700">
                  {connId}
                </span>
              ))}
              {getConnections(hoveredNode.id).length === 0 && (
                <span className="text-[8px] text-slate-600 italic">None</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Details Panel (for selected node) */}
      {selectedNode && (
        <div className="absolute bottom-4 left-4 right-4 z-10 animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-[#111827]/90 backdrop-blur-xl border border-blue-500/30 rounded-xl p-4 shadow-2xl relative">
            <button 
              onClick={() => setSelectedNode(null)}
              className="absolute top-2 right-2 p-1 text-slate-500 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
            <div className="flex items-start gap-3">
              <div className={`mt-1 w-3 h-3 rounded-full shrink-0 ${
                selectedNode.group === 1 ? 'bg-amber-500' :
                selectedNode.group === 2 ? 'bg-emerald-500' :
                selectedNode.group === 3 ? 'bg-violet-500' : 'bg-blue-500'
              }`} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-bold text-white font-mono">{selectedNode.id}</h4>
                  <span className="text-[10px] px-1.5 py-0.5 bg-slate-800 rounded text-slate-400 uppercase font-bold">
                    Type: {selectedNode.type || 'Concept'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {selectedNode.description || 'No detailed description available for this node.'}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-4">
                  <div className="text-[10px] text-slate-500">
                    <span className="font-bold text-slate-400">Total Connections:</span> {
                      getConnections(selectedNode.id).length
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="w-full h-auto cursor-grab active:cursor-grabbing"
        style={{ maxHeight: '500px' }}
        onClick={() => setSelectedNode(null)}
      />
    </div>
  );
}
