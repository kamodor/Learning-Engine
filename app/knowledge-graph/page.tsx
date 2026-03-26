'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { DependencyMap } from '@/components/dependency-map';
import { Network, BookOpen, AlertTriangle } from 'lucide-react';
import { usePipeline } from '@/components/pipeline-provider';
import { db } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

interface Node {
  id: string;
  group: number;
  type: string;
  description: string;
}

interface Link {
  source: string;
  target: string;
  value: number;
}

interface GraphData {
  nodes: Node[];
  links: Link[];
}

const defaultGraphData = {
  nodes: [
    { id: 'MOD_SCI_LIT', group: 1, type: 'Module', description: 'Scientific Literacy & Empirical Reasoning' },
    { id: 'MOD_HIST_SOC', group: 1, type: 'Module', description: 'Historical & Societal Frameworks' },
    { id: 'MOD_MATH_COMP', group: 1, type: 'Module', description: 'Mathematical & Computational Thinking' },
    { id: 'MOD_PSYCH_COG', group: 1, type: 'Module', description: 'Human Psychology & Cognitive Science' },
    { id: 'MOD_COMM_RHET', group: 1, type: 'Module', description: 'Communication & Rhetorical Analysis' },
  ],
  links: []
};

export default function KnowledgeGraphPage() {
  const { sessionId } = usePipeline();
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const q = query(
          collection(db, 'nodes'),
          where('sessionId', '==', sessionId),
          where('nodeType', '==', 'N5')
        );
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
          setGraphData(null);
          setLoading(false);
          return;
        }

        const nodesMap = new Map<string, { id: string, cards: string[] }>();
        const allCards: { id: string, content: string, source: string, keywords: string[] }[] = [];

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const output = data.output || '';
          const lines = output.split('\n');
          
          let currentCard = '';
          let currentSource = 'Unknown';
          
          lines.forEach((line: string) => {
            if (line.includes('Q:') || line.includes('FRONT:') || line.includes('{{c1::')) {
              currentCard = line;
            } else if (line.includes('[SOURCE:')) {
              currentSource = line.match(/\[SOURCE: (.*?)\]/)?.[1] || 'Unknown';
            }
          });

          if (currentCard) {
            const words = currentCard.toLowerCase().match(/\b\w{5,}\b/g) || [];
            allCards.push({ id: doc.id, content: currentCard, source: currentSource, keywords: words });
            
            if (!nodesMap.has(currentSource)) {
              nodesMap.set(currentSource, { id: currentSource, cards: [] });
            }
            nodesMap.get(currentSource)?.cards.push(currentCard);
          }
        });

        const nodes: Node[] = Array.from(nodesMap.entries()).map(([id, data], index) => ({
          id,
          group: index + 1,
          type: 'Topic',
          description: `Cluster: ${data.cards.length} cards`
        }));

        const links: Link[] = [];
        const nodeIds = Array.from(nodesMap.keys());
        
        for (let i = 0; i < nodeIds.length; i++) {
          for (let j = i + 1; j < nodeIds.length; j++) {
            const sourceId = nodeIds[i];
            const targetId = nodeIds[j];
            
            const sourceKeywords = new Set(allCards.filter(c => c.source === sourceId).flatMap(c => c.keywords));
            const targetKeywords = new Set(allCards.filter(c => c.source === targetId).flatMap(c => c.keywords));
            
            let overlap = 0;
            for (const kw of sourceKeywords) {
              if (targetKeywords.has(kw)) overlap++;
            }
            
            if (overlap > 2) {
              links.push({ source: sourceId, target: targetId, value: overlap });
            }
          }
        }

        setGraphData({ nodes, links });
      } catch (error) {
        console.error('Error fetching graph data:', error);
        setGraphData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [sessionId]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <Network className="text-emerald-400" size={24} />
          </div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Knowledge Graph</h1>
        </div>
        <p className="text-slate-400 max-w-2xl">
          Visualizing the interconnected structure of the learning engine. 
          Modules and topics are linked by their conceptual dependencies.
        </p>
      </header>

      {!graphData && !loading && (
        <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-3">
          <AlertTriangle size={20} className="text-amber-500 shrink-0" />
          <p className="text-sm text-amber-400">
            Showing default curriculum map. Complete the pipeline to see your encoded knowledge graph.
          </p>
        </div>
      )}

      <div className="bg-[#111620] border border-slate-800 rounded-xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen size={18} className="text-emerald-400" />
          <h2 className="text-lg font-semibold text-slate-200">Ontology Map</h2>
        </div>
        <div className="h-[600px] bg-[#0a0d12] rounded-lg border border-slate-800/50 overflow-hidden relative">
          <DependencyMap data={graphData || defaultGraphData} />
        </div>
      </div>
    </div>
  );
}
