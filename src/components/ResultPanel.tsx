'use client';

import { useState } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import MonacoEditor from '@monaco-editor/react';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon, 
  ExclamationTriangleIcon,
  ClipboardDocumentIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import type { GraphQLResponse, RequestMetrics } from '@/types';

interface ResultPanelProps {
  result: GraphQLResponse | null;
  metrics: RequestMetrics | null;
  type: 'success' | 'error' | 'warning';
  onClear: () => void;
}

export default function ResultPanel({ 
  result, 
  metrics, 
  type, 
  onClear 
}: ResultPanelProps) {
  const { settings } = useGraphQLStore();
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!result) {
    return null;
  }

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'error':
        return <ExclamationCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      default:
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
  };

  const getTitle = () => {
    switch (type) {
      case 'success':
        return 'Success';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Warning - Check Errors';
      default:
        return 'Result';
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case 'success':
        return 'border-green-500';
      case 'error':
        return 'border-red-500';
      case 'warning':
        return 'border-yellow-500';
      default:
        return 'border-green-500';
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50';
      case 'error':
        return 'bg-red-50';
      case 'warning':
        return 'bg-yellow-50';
      default:
        return 'bg-green-50';
    }
  };

  const copyToClipboard = async () => {
    try {
      const formattedResult = settings.autoFormat 
        ? JSON.stringify(result, null, 2)
        : JSON.stringify(result);
      
      await navigator.clipboard.writeText(formattedResult);
      toast.success('Result copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const formattedResult = settings.autoFormat 
    ? JSON.stringify(result, null, 2)
    : JSON.stringify(result);

  return (
    <div className={`result-container ${getBorderColor()} ${getBackgroundColor()}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {getIcon()}
          <h3 className="text-lg font-semibold text-gray-800">
            {getTitle()}
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
            title="Copy to clipboard"
          >
            <ClipboardDocumentIcon className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? 
              <ArrowsPointingInIcon className="w-4 h-4" /> : 
              <ArrowsPointingOutIcon className="w-4 h-4" />
            }
          </button>
        </div>
      </div>

      {/* Performance Metrics */}
      {metrics && settings.showMetrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-primary-600">
              {metrics.duration}ms
            </div>
            <div className="text-xs text-gray-600">Response Time</div>
          </div>
          
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-primary-600">
              {metrics.status}
            </div>
            <div className="text-xs text-gray-600">HTTP Status</div>
          </div>
          
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-primary-600">
              {(metrics.size / 1024).toFixed(1)}KB
            </div>
            <div className="text-xs text-gray-600">Response Size</div>
          </div>
          
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-primary-600">
              {metrics.timestamp.toLocaleTimeString()}
            </div>
            <div className="text-xs text-gray-600">Timestamp</div>
          </div>
        </div>
      )}

      {/* Error Summary */}
      {result.errors && result.errors.length > 0 && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
          <h4 className="font-medium text-red-800 mb-2">
            {result.errors.length} Error{result.errors.length > 1 ? 's' : ''} Found:
          </h4>
          <ul className="space-y-1">
            {result.errors.map((error, index) => (
              <li key={index} className="text-sm text-red-700">
                • {error.message}
                {error.path && (
                  <span className="text-red-600 ml-1">
                    (Path: {error.path.join('.')})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Result Display */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            Response:
          </label>
          <span className="text-xs text-gray-500">
            {formattedResult.split('\n').length} lines
          </span>
        </div>
        
        <div className="monaco-editor-container">
          <MonacoEditor
            height={isExpanded ? "500px" : "300px"}
            language="json"
            theme="vs"
            value={formattedResult}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              fontFamily: 'Monaco, Consolas, monospace',
              wordWrap: 'on',
              lineNumbers: 'on',
              folding: true,
              automaticLayout: true
            }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          {result.data ? 'Query executed successfully' : 'Query failed'}
          {metrics && ` • ${metrics.duration}ms`}
        </div>
        
        <button
          onClick={onClear}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          Clear Result
        </button>
      </div>
    </div>
  );
}