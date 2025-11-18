'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Node, GraphData, NodeType } from '@/types';
import GraphVisualization from '@/components/GraphVisualization';

const NODE_COLORS: Record<NodeType, string> = {
  person: 'bg-blue-100 text-blue-800 border-blue-300',
  project: 'bg-green-100 text-green-800 border-green-300',
  doc: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  system: 'bg-purple-100 text-purple-800 border-purple-300',
  other: 'bg-gray-100 text-gray-800 border-gray-300',
};

const NODE_ICONS: Record<NodeType, string> = {
  person: '👤',
  project: '📊',
  doc: '📄',
  system: '⚙️',
  other: '🔷',
};

export default function NodeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const nodeId = params?.id as string;

  const [node, setNode] = useState<Node | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [depth, setDepth] = useState(2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (nodeId) {
      loadNodeData();
    }
  }, [nodeId, depth]);

  const loadNodeData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [nodeData, graphDataResult] = await Promise.all([
        api.getNode(nodeId),
        api.getGraph(nodeId, depth),
      ]);
      setNode(nodeData);
      setGraphData(graphDataResult);
    } catch (error: any) {
      console.error('Failed to load node:', error);
      setError(error.message || 'Failed to load node');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = (clickedNodeId: string) => {
    router.push(`/nodes/${clickedNodeId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error || !node || !graphData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-red-600 mb-4">{error || 'Node not found'}</div>
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const relatedNodes = graphData.nodes.filter((n) => n.id !== nodeId);
  const outgoingEdges = graphData.edges.filter((e) => e.from_id === nodeId);
  const incomingEdges = graphData.edges.filter((e) => e.to_id === nodeId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to All Nodes
          </Link>
          <div className="flex items-center gap-4 mb-2">
            <span className="text-5xl">{NODE_ICONS[node.type]}</span>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{node.name}</h1>
              <span
                className={`inline-block px-3 py-1 text-sm font-semibold rounded-full border mt-2 ${
                  NODE_COLORS[node.type]
                }`}
              >
                {node.type}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Node Details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Properties */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Properties</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-600">ID:</span>
                  <div className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded mt-1 break-all">
                    {node.id}
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Type:</span>
                  <div className="text-sm text-gray-900 mt-1">{node.type}</div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Created:</span>
                  <div className="text-sm text-gray-900 mt-1">
                    {new Date(node.created_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Updated:</span>
                  <div className="text-sm text-gray-900 mt-1">
                    {new Date(node.updated_at).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Metadata */}
            {Object.keys(node.meta_json).length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Metadata</h2>
                <div className="space-y-2">
                  {Object.entries(node.meta_json).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-sm font-medium text-gray-600">{key}:</span>
                      <div className="text-sm text-gray-900 mt-1">
                        {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Relationships Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Relationships</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Outgoing:</span>
                  <span className="text-sm font-semibold text-gray-900">{outgoingEdges.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Incoming:</span>
                  <span className="text-sm font-semibold text-gray-900">{incomingEdges.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total:</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {outgoingEdges.length + incomingEdges.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Graph Visualization */}
          <div className="lg:col-span-2 space-y-6">
            {/* Depth Control */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Graph Depth:</label>
                <div className="flex items-center gap-4">
                  {[1, 2, 3].map((d) => (
                    <button
                      key={d}
                      onClick={() => setDepth(d)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        depth === d
                          ? 'bg-blue-500 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Graph */}
            <div className="h-[600px]">
              <GraphVisualization
                data={graphData}
                centerNodeId={nodeId}
                onNodeClick={handleNodeClick}
              />
            </div>

            {/* Related Nodes List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Related Nodes ({relatedNodes.length})
              </h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {relatedNodes.map((relatedNode) => {
                  const edgeToNode = graphData.edges.find(
                    (e) => e.from_id === nodeId && e.to_id === relatedNode.id
                  );
                  const edgeFromNode = graphData.edges.find(
                    (e) => e.from_id === relatedNode.id && e.to_id === nodeId
                  );

                  return (
                    <Link
                      key={relatedNode.id}
                      href={`/nodes/${relatedNode.id}`}
                      className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{NODE_ICONS[relatedNode.type]}</span>
                          <div>
                            <div className="font-medium text-gray-900">{relatedNode.name}</div>
                            <div className="text-xs text-gray-600">
                              {edgeToNode && `→ ${edgeToNode.relation_type}`}
                              {edgeFromNode && `← ${edgeFromNode.relation_type}`}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full border ${
                            NODE_COLORS[relatedNode.type]
                          }`}
                        >
                          {relatedNode.type}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
