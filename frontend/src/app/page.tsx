'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Node, NodeType } from '@/types';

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

export default function HomePage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [filteredNodes, setFilteredNodes] = useState<Node[]>([]);
  const [selectedType, setSelectedType] = useState<NodeType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterNodes();
  }, [nodes, selectedType, searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [nodesData, statsData] = await Promise.all([
        api.getNodes(),
        api.getGraphStats(),
      ]);
      setNodes(nodesData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterNodes = () => {
    let filtered = nodes;

    if (selectedType !== 'all') {
      filtered = filtered.filter((node) => node.type === selectedType);
    }

    if (searchQuery) {
      filtered = filtered.filter((node) =>
        node.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredNodes(filtered);
  };

  const nodeTypes: Array<NodeType | 'all'> = ['all', 'person', 'project', 'doc', 'system', 'other'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Organization Knowledge Graph
          </h1>
          <p className="text-gray-600">
            Explore relationships between people, projects, documents, and systems
          </p>
        </header>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.total_nodes}</div>
              <div className="text-sm text-gray-600">Total Nodes</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.total_edges}</div>
              <div className="text-sm text-gray-600">Total Edges</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-blue-600">
                {stats.nodes_by_type?.person || 0}
              </div>
              <div className="text-sm text-gray-600">People</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-green-600">
                {stats.nodes_by_type?.project || 0}
              </div>
              <div className="text-sm text-gray-600">Projects</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-yellow-600">
                {stats.nodes_by_type?.doc || 0}
              </div>
              <div className="text-sm text-gray-600">Documents</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-4">
            {/* Search */}
            <div>
              <input
                type="text"
                placeholder="Search nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Type filter */}
            <div className="flex flex-wrap gap-2">
              {nodeTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    selectedType === type
                      ? 'bg-blue-500 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {type === 'all' ? '🌐 All' : `${NODE_ICONS[type]} ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Nodes List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Nodes ({filteredNodes.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredNodes.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500">
                No nodes found
              </div>
            ) : (
              filteredNodes.map((node) => (
                <Link
                  key={node.id}
                  href={`/nodes/${node.id}`}
                  className="block px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{NODE_ICONS[node.type]}</span>
                        <h3 className="text-lg font-medium text-gray-900">
                          {node.name}
                        </h3>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full border ${
                            NODE_COLORS[node.type]
                          }`}
                        >
                          {node.type}
                        </span>
                      </div>
                      {Object.keys(node.meta_json).length > 0 && (
                        <div className="text-sm text-gray-600">
                          {Object.entries(node.meta_json)
                            .slice(0, 3)
                            .map(([key, value]) => (
                              <span key={key} className="mr-4">
                                <span className="font-medium">{key}:</span> {String(value)}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                    <div className="text-gray-400">→</div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
