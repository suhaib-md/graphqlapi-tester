'use client';

import { useState, useCallback } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import { graphqlService } from '@/lib/graphqlService';
import MonacoEditor from '@monaco-editor/react';
import { 
  PlayIcon, 
  SparklesIcon, 
  CheckCircleIcon, 
  LinkIcon,
  TrashIcon 
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import type { GraphQLResponse, RequestMetrics } from '@/types';

interface QueryTabProps {
  onResult: (response: GraphQLResponse, metrics: RequestMetrics, type: 'success' | 'error' | 'warning') => void;
  onClearResult: () => void;
  onLoadingChange?: (loading: boolean) => void;
}

export default function QueryTab({ 
  onResult, 
  onClearResult, 
  onLoadingChange 
}: QueryTabProps) {
  const {
    query,
    variables,
    operationName,
    setQuery,
    setVariables,
    setOperationName,
    getCurrentEndpoint,
    getAuthHeaders,
    getCustomHeadersObject,
    settings,
    setConnectionStatus,
    addToHistory
  } = useGraphQLStore();

  const [isExecuting, setIsExecuting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const executeQuery = useCallback(async () => {
    const endpoint = getCurrentEndpoint();
    if (!endpoint) {
      toast.error('Please set a GraphQL endpoint');
      return;
    }

    if (!query.trim()) {
      toast.error('Please enter a GraphQL query');
      return;
    }

    setIsExecuting(true);
    onLoadingChange?.(true);
    setConnectionStatus('connecting');

    try {
      const headers = {
        ...getAuthHeaders(),
        ...getCustomHeadersObject()
      };

      let parsedVariables = {};
      if (variables.trim()) {
        try {
          parsedVariables = JSON.parse(variables);
        } catch (e) {
          throw new Error('Invalid JSON in variables: ' + (e instanceof Error ? e.message : 'Unknown error'));
        }
      }

      const { response, metrics } = await graphqlService.executeQuery(
        endpoint,
        {
          query: query.trim(),
          variables: parsedVariables,
          operationName: operationName.trim() || undefined
        },
        headers,
        settings.timeout
      );

      setConnectionStatus('connected');

      // Determine result type
      let resultType: 'success' | 'error' | 'warning' = 'success';
      if (response.errors && response.errors.length > 0) {
        resultType = response.data ? 'warning' : 'error';
      }

      onResult(response, metrics, resultType);

      // Add to history if enabled
      if (settings.saveHistory) {
        addToHistory({
          id: Date.now().toString(),
          query: query.trim(),
          variables: parsedVariables,
          response,
          metrics,
          timestamp: new Date(),
          endpoint
        });
      }

      // Show success toast
      if (resultType === 'success') {
        toast.success(`Query executed in ${metrics.duration}ms`);
      } else if (resultType === 'warning') {
        toast.error('Query completed with errors');
      }

    } catch (error) {
      setConnectionStatus('error');
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      onResult(
        { errors: [{ message: errorMessage }] },
        {
          duration: 0,
          status: 0,
          size: 0,
          timestamp: new Date()
        },
        'error'
      );

      toast.error(errorMessage);
    } finally {
      setIsExecuting(false);
      onLoadingChange?.(false);
    }
  }, [query, variables, operationName, getCurrentEndpoint, getAuthHeaders, getCustomHeadersObject, settings, onResult, onLoadingChange, setConnectionStatus, addToHistory]);

  const formatQuery = useCallback(() => {
    if (!query.trim()) return;
    
    try {
      const formatted = graphqlService.formatQuery(query);
      setQuery(formatted);
      toast.success('Query formatted successfully');
    } catch (error) {
      toast.error('Failed to format query: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }, [query, setQuery]);

  const validateQuery = useCallback(async () => {
    setIsValidating(true);
    
    try {
      const errors = graphqlService.validateQuery(query, variables);
      
      if (errors.length === 0) {
        toast.success('Query validation passed');
      } else {
        toast.error('Validation errors:\n' + errors.join('\n'));
      }
    } catch (error) {
      toast.error('Validation failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsValidating(false);
    }
  }, [query, variables]);

  const testConnection = useCallback(async () => {
    const endpoint = getCurrentEndpoint();
    if (!endpoint) {
      toast.error('Please set a GraphQL endpoint');
      return;
    }

    setIsTesting(true);
    setConnectionStatus('connecting');

    try {
      const headers = {
        ...getAuthHeaders(),
        ...getCustomHeadersObject()
      };

      const isConnected = await graphqlService.testConnection(endpoint, headers);
      
      if (isConnected) {
        setConnectionStatus('connected');
        toast.success('Connection successful!');
      } else {
        setConnectionStatus('error');
        toast.error('Connection failed');
      }
    } catch (error) {
      setConnectionStatus('error');
      toast.error('Connection error: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsTesting(false);
    }
  }, [getCurrentEndpoint, getAuthHeaders, getCustomHeadersObject, setConnectionStatus]);

  return (
    <div className="space-y-6">
      {/* Query Editor */}
      <div className="space-y-2">
        <label htmlFor="query-editor" className="block text-sm font-medium text-gray-700">
          GraphQL Query/Mutation:
        </label>
        <div className="monaco-editor-container">
          <MonacoEditor
            height="300px"
            language="graphql"
            theme="vs"
            value={query}
            onChange={(value) => setQuery(value || '')}
            options={{
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              fontFamily: 'Monaco, Consolas, monospace',
              wordWrap: 'on',
              lineNumbers: 'on',
              folding: true,
              matchBrackets: 'always',
              autoIndent: 'full'
            }}
          />
        </div>
      </div>

      {/* Variables Editor */}
      <div className="space-y-2">
        <label htmlFor="variables-editor" className="block text-sm font-medium text-gray-700">
          Variables (JSON):
        </label>
        <div className="monaco-editor-container">
          <MonacoEditor
            height="120px"
            language="json"
            theme="vs"
            value={variables}
            onChange={(value) => setVariables(value || '{}')}
            options={{
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              fontFamily: 'Monaco, Consolas, monospace',
              wordWrap: 'on',
              lineNumbers: 'on',
              folding: true
            }}
          />
        </div>
      </div>

      {/* Operation Name */}
      <div className="space-y-2">
        <label htmlFor="operation-name" className="block text-sm font-medium text-gray-700">
          Operation Name (optional):
        </label>
        <input
          id="operation-name"
          type="text"
          value={operationName}
          onChange={(e) => setOperationName(e.target.value)}
          placeholder="MyQuery"
          className="input-field"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={executeQuery}
          disabled={isExecuting}
          className="btn-primary flex items-center gap-2"
        >
          <PlayIcon className="w-4 h-4" />
          {isExecuting ? 'Executing...' : 'Execute Query'}
        </button>

        <button
          onClick={formatQuery}
          className="btn-secondary flex items-center gap-2"
        >
          <SparklesIcon className="w-4 h-4" />
          Format
        </button>

        <button
          onClick={validateQuery}
          disabled={isValidating}
          className="btn-secondary flex items-center gap-2"
        >
          <CheckCircleIcon className="w-4 h-4" />
          {isValidating ? 'Validating...' : 'Validate'}
        </button>

        <button
          onClick={testConnection}
          disabled={isTesting}
          className="btn-warning flex items-center gap-2"
        >
          <LinkIcon className="w-4 h-4" />
          {isTesting ? 'Testing...' : 'Test Connection'}
        </button>

        <button
          onClick={onClearResult}
          className="btn-danger flex items-center gap-2"
        >
          <TrashIcon className="w-4 h-4" />
          Clear
        </button>
      </div>

      {/* Quick Help */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Quick Tips:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use <kbd className="bg-blue-100 px-1 rounded">Ctrl+Enter</kbd> or <kbd className="bg-blue-100 px-1 rounded">Cmd+Enter</kbd> to execute</li>
          <li>• Variables should be valid JSON format</li>
          <li>• Operation name is useful for queries with multiple operations</li>
          <li>• Use the Format button to clean up your query syntax</li>
        </ul>
      </div>
    </div>
  );
}