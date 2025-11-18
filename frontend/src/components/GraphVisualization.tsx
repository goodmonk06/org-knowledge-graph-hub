'use client';

import { useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { GraphData, NodeType } from '@/types';

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
});

interface GraphVisualizationProps {
  data: GraphData;
  onNodeClick?: (nodeId: string) => void;
  centerNodeId: string;
}

const NODE_COLORS: Record<NodeType, string> = {
  person: '#3b82f6',
  project: '#10b981',
  doc: '#f59e0b',
  system: '#8b5cf6',
  other: '#6b7280',
};

const NODE_ICONS: Record<NodeType, string> = {
  person: '👤',
  project: '📊',
  doc: '📄',
  system: '⚙️',
  other: '🔷',
};

export default function GraphVisualization({
  data,
  onNodeClick,
  centerNodeId,
}: GraphVisualizationProps) {
  const fgRef = useRef<any>();

  const graphData = {
    nodes: data.nodes.map((node) => ({
      id: node.id,
      name: node.name,
      type: node.type,
      val: node.id === centerNodeId ? 20 : 10,
    })),
    links: data.edges.map((edge) => ({
      source: edge.from_id,
      target: edge.to_id,
      label: edge.relation_type,
    })),
  };

  useEffect(() => {
    if (fgRef.current) {
      // Center the graph on the main node
      const centerNode = graphData.nodes.find((n) => n.id === centerNodeId);
      if (centerNode) {
        fgRef.current.centerAt(0, 0, 1000);
        fgRef.current.zoom(1.5, 1000);
      }
    }
  }, [centerNodeId]);

  const handleNodeClick = useCallback(
    (node: any) => {
      if (onNodeClick) {
        onNodeClick(node.id);
      }
    },
    [onNodeClick]
  );

  const nodeCanvasObject = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = node.name;
      const fontSize = 12 / globalScale;
      const isCenterNode = node.id === centerNodeId;

      ctx.font = `${fontSize}px Sans-Serif`;

      // Draw circle
      const nodeRadius = isCenterNode ? 8 : 5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = NODE_COLORS[node.type as NodeType] || NODE_COLORS.other;
      ctx.fill();

      // Draw border for center node
      if (isCenterNode) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      }

      // Draw label
      const textWidth = ctx.measureText(label).width;
      const bckgDimensions = [textWidth, fontSize].map((n) => n + fontSize * 0.4);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(
        node.x - bckgDimensions[0] / 2,
        node.y + nodeRadius + 2,
        bckgDimensions[0],
        bckgDimensions[1]
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000';
      ctx.fillText(label, node.x, node.y + nodeRadius + fontSize / 2 + 4);

      // Draw icon
      ctx.font = `${fontSize * 1.2}px Sans-Serif`;
      ctx.fillText(NODE_ICONS[node.type as NodeType] || '●', node.x, node.y);
    },
    [centerNodeId]
  );

  const linkCanvasObject = useCallback(
    (link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = link.label;
      const fontSize = 10 / globalScale;

      // Draw arrow
      const start = link.source;
      const end = link.target;

      // Calculate the direction vector
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const len = Math.sqrt(dx * dx + dy * dy);

      if (len === 0) return;

      // Normalize
      const nx = dx / len;
      const ny = dy / len;

      // Shorten the line to account for node size
      const startOffset = 6;
      const endOffset = 6;

      const startX = start.x + nx * startOffset;
      const startY = start.y + ny * startOffset;
      const endX = end.x - nx * endOffset;
      const endY = end.y - ny * endOffset;

      // Draw line
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = '#999';
      ctx.lineWidth = 1 / globalScale;
      ctx.stroke();

      // Draw arrowhead
      const arrowLength = 8 / globalScale;
      const arrowWidth = 5 / globalScale;

      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - arrowLength * nx + arrowWidth * ny,
        endY - arrowLength * ny - arrowWidth * nx
      );
      ctx.lineTo(
        endX - arrowLength * nx - arrowWidth * ny,
        endY - arrowLength * ny + arrowWidth * nx
      );
      ctx.closePath();
      ctx.fillStyle = '#999';
      ctx.fill();

      // Draw label
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;

      ctx.font = `${fontSize}px Sans-Serif`;
      const textWidth = ctx.measureText(label).width;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(
        midX - textWidth / 2 - 2,
        midY - fontSize / 2 - 1,
        textWidth + 4,
        fontSize + 2
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#666';
      ctx.fillText(label, midX, midY);
    },
    []
  );

  return (
    <div className="w-full h-full bg-white rounded-lg shadow-lg overflow-hidden">
      <ForceGraph2D
        ref={fgRef}
        graphData={graphData}
        nodeCanvasObject={nodeCanvasObject}
        linkCanvasObject={linkCanvasObject}
        onNodeClick={handleNodeClick}
        nodeLabel="name"
        linkDirectionalArrowLength={0}
        linkDirectionalArrowRelPos={1}
        enableNodeDrag={true}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        cooldownTime={3000}
        d3VelocityDecay={0.3}
      />
    </div>
  );
}
