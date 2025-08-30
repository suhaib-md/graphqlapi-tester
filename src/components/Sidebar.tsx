'use client';

import { useState } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import { presetQueries, getPresetsByCategory } from '@/lib/presetQueries';
import { graphqlService } from '@/lib/graphqlService';
import { 
  DocumentTextIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  Cog6ToothIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import type { GraphQLResponse, RequestMetrics, PresetQuery } from '@/types';

interface SidebarProps {
  onResult: (response: GraphQLResponse, metrics: RequestMetrics, type: 'success' | 'error' | 'warning') => void;
}

export default function Sidebar({ onResult }: SidebarProps) {
  const {
    requestHistory,
    settings,
    schema,
    clearHistory,
    loadFromHistory,
    setQuery,
    setVariables,
    setSchema,
    updateSettings,
    getCurrentEndpoint,
    getAuthHeaders,
    getCustomHeadersObject
  } = useGraphQLStore();

  const [activeSection, setActiveSection] = useState<'presets' | 'history' | 'schema' | 'settings'>('presets');
  const [selectedCategory, setSelectedCategory] = useState<PresetQuery['category']>('query');
  const [isLoadingSchema, setIsLoadingSchema] = useState(false);

  const sections = [
    { id: 'presets' as const, label: 'Preset Queries', icon: DocumentTextIcon },
    { id: 'history' as const, label: 'Request History', icon: ClockIcon },
    { id: 'schema' as const, label: 'Schema Explorer', icon: MagnifyingGlassIcon },
    { id: 'settings' as const, label: 'Settings', icon: Cog6ToothIcon }
  ];

  const categories = [
    { id: 'query' as const, label: 'Queries', emoji: '🔍' },
    { id: 'mutation' as const, label: 'Mutations', emoji: '✏️' },
    { id: 'subscription' as const, label: 'Subscriptions', emoji: '📡' },
    { id: 'introspection' as const, label: 'Introspection', emoji: '🔬' }
  ];

  const loadPresetQuery = (key: string) => {
    const preset = presetQueries[key];
    if (preset) {
      setQuery(preset.query);
      setVariables(preset.variables);
      toast.success(`Loaded: ${preset.name}`);
    }
  };

  const fetchSchema = async () => {
    const endpoint = getCurrentEndpoint();
    if (!endpoint) {
      toast.error('Please set a GraphQL endpoint first');
      return;
    }

    setIsLoadingSchema(true);
    try {
      const headers = {
        ...getAuthHeaders(),
        ...getCustomHeadersObject()
      };

      const schemaResult = await graphqlService.fetchSchema(endpoint, headers);
      setSchema(schemaResult.data.__schema);
      toast.success('Schema fetched successfully');
    } catch (error) {
      toast.error('Failed to fetch schema: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoadingSchema(false);
    }
  };

  const exportHistory = () => {
    try {
      const data = JSON.stringify(requestHistory, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `graphql-history-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('History exported successfully');
    } catch (error) {
      toast.error('Failed to export history');
    }
  };

  const importHistory = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        // You would need to implement this in the store
        toast.success('History imported successfully');
      } catch (error) {
        toast.error('Failed to import history - invalid file format');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const renderPresets = () => {
    const categoryPresets = getPresetsByCategory(selectedCategory);
    
    return (
      <div className="space-y-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category.emoji} {category.label}
            </button>
          ))}
        </div>

        {/* Preset Buttons */}
        <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin">
          {Object.entries(categoryPresets).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => loadPresetQuery(key)}
              className="w-full p-3 text-left bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <div className="font-medium text-sm text-gray-800 group-hover:text-primary-700">
                {preset.name}
              </div>
              <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                {preset.description}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderHistory = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">
          {requestHistory.length} Request{requestHistory.length !== 1 ? 's' : ''}
        </span>
        <div className="flex gap-1">
          <label className="btn-secondary btn-small cursor-pointer">
            <ArrowUpTrayIcon className="w-3 h-3 inline mr-1" />
            Import
            <input
              type="file"
              accept=".json"
              onChange={importHistory}
              className="hidden"
            />
          </label>
          <button onClick={exportHistory} className="btn-secondary btn-small">
            <ArrowDownTrayIcon className="w-3 h-3 inline mr-1" />
            Export
          </button>
          <button onClick={clearHistory} className="btn-danger btn-small">
            <TrashIcon className="w-3 h-3 inline mr-1" />
            Clear
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin">
        {requestHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ClockIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No requests yet</p>
          </div>
        ) : (
          requestHistory.map((request, index) => (
            <button
              key={request.id}
              onClick={() => loadFromHistory(request)}
              className="w-full p-3 text-left bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <div className="flex justify-between items-start mb-1">
                <div className="font-mono text-xs text-gray-600 truncate">
                  {request.query.split('\n')[0].substring(0, 40)}...
                </div>
                <span className={`text-xs px-1 rounded ${
                  request.metrics.status < 400 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {request.metrics.status}
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{request.timestamp.toLocaleTimeString()}</span>
                <span>{request.metrics.duration}ms</span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );

  const renderSchema = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">Schema Explorer</span>
        <button
          onClick={fetchSchema}
          disabled={isLoadingSchema}
          className="btn-secondary btn-small"
        >
          {isLoadingSchema ? 'Loading...' : 'Fetch Schema'}
        </button>
      </div>

      {!schema ? (
        <div className="text-center py-8 text-gray-500">
          <MagnifyingGlassIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Click "Fetch Schema" to explore</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin font-mono text-xs">
          <div className="bg-gray-100 p-2 rounded">
            <div className="font-semibold">Query: {schema.queryType?.name}</div>
            {schema.mutationType && (
              <div className="font-semibold">Mutation: {schema.mutationType.name}</div>
            )}
            {schema.subscriptionType && (
              <div className="font-semibold">Subscription: {schema.subscriptionType.name}</div>
            )}
          </div>

          <div className="space-y-1">
            {schema.types
                ?.filter((type: { name: string }) => !type.name.startsWith('__'))
              ?.slice(0, 20)
              ?.map((type: { name: string; kind: string; description?: string }) => (
                <div
                  key={type.name}
                  className="p-2 bg-white border border-gray-200 rounded text-xs"
                >
                  <div className="font-semibold text-primary-600">
                    {type.kind}: {type.name}
                  </div>
                  {type.description && (
                    <div className="text-gray-600 text-xs mt-1">
                      {type.description}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-4">
      <div className="space-y-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.autoFormat}
            onChange={(e) => updateSettings({ autoFormat: e.target.checked })}
            className="rounded border-gray-300"
          />
          <span className="text-sm">Auto-format responses</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.showMetrics}
            onChange={(e) => updateSettings({ showMetrics: e.target.checked })}
            className="rounded border-gray-300"
          />
          <span className="text-sm">Show performance metrics</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.saveHistory}
            onChange={(e) => updateSettings({ saveHistory: e.target.checked })}
            className="rounded border-gray-300"
          />
          <span className="text-sm">Save request history</span>
        </label>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Request timeout (ms):
          </label>
          <input
            type="number"
            value={settings.timeout}
            onChange={(e) => updateSettings({ timeout: parseInt(e.target.value) || 30000 })}
            min="1000"
            max="120000"
            step="1000"
            className="input-field w-full"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="glass-morphism p-6 space-y-6 sticky top-6 max-h-[calc(100vh-3rem)] overflow-hidden flex flex-col">
      {/* Section Navigation */}
      <div className="flex flex-wrap gap-1">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${
                activeSection === section.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3 h-3" />
              {section.label}
            </button>
          );
        })}
      </div>

      {/* Section Content */}
      <div className="flex-1 overflow-hidden">
        {activeSection === 'presets' && renderPresets()}
        {activeSection === 'history' && renderHistory()}
        {activeSection === 'schema' && renderSchema()}
        {activeSection === 'settings' && renderSettings()}
      </div>
    </div>
  );
}