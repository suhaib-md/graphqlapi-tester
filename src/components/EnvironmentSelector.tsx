'use client';

import { useState } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import { 
  GlobeAltIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export default function EnvironmentSelector() {
  const {
    environments,
    currentEnvironment,
    customEndpoint,
    connectionStatus,
    setCurrentEnvironment,
    setCustomEndpoint,
    getCurrentEndpoint
  } = useGraphQLStore();

  const [localEndpoint, setLocalEndpoint] = useState(customEndpoint);

  const handleEnvironmentChange = (env: string) => {
    setCurrentEnvironment(env);
    if (env !== 'custom') {
      const environment = environments.find(e => e.name === env);
      if (environment) {
        setLocalEndpoint(environment.endpoint);
      }
    }
  };

  const handleCustomEndpointChange = (endpoint: string) => {
    setLocalEndpoint(endpoint);
    if (currentEnvironment === 'custom') {
      setCustomEndpoint(endpoint);
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'connecting':
        return <ClockIcon className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'error':
        return <ExclamationCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <GlobeAltIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      default:
        return 'Not Connected';
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 space-y-4">
      <div className="flex items-center gap-2">
        <GlobeAltIcon className="w-5 h-5 text-gray-600" />
        <h3 className="font-semibold text-gray-800">Environment & Connection</h3>
      </div>

      {/* Environment Selector */}
      <div className="space-y-2">
        <label htmlFor="environment" className="block text-sm font-medium text-gray-700">
          Environment:
        </label>
        <select
          id="environment"
          value={currentEnvironment}
          onChange={(e) => handleEnvironmentChange(e.target.value)}
          className="input-field"
        >
          {environments.map((env) => (
            <option key={env.name} value={env.name}>
              {env.name.charAt(0).toUpperCase() + env.name.slice(1)}
              {env.description && ` - ${env.description}`}
            </option>
          ))}
          <option value="custom">Custom</option>
        </select>
      </div>

      {/* Endpoint Input */}
      <div className="space-y-2">
        <label htmlFor="endpoint" className="block text-sm font-medium text-gray-700">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span>GraphQL Endpoint:</span>
            <span className="text-xs text-gray-500">({getStatusText()})</span>
          </div>
        </label>
        <input
          id="endpoint"
          type="text"
          value={currentEnvironment === 'custom' ? customEndpoint : localEndpoint}
          onChange={(e) => {
            if (currentEnvironment === 'custom') {
              setCustomEndpoint(e.target.value);
            }
            setLocalEndpoint(e.target.value);
          }}
          placeholder="https://api.example.com/graphql"
          className="input-field"
          disabled={currentEnvironment !== 'custom'}
        />
      </div>

      {/* Connection Status */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Status:</span>
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className={`font-medium ${
            connectionStatus === 'connected' ? 'text-green-600' :
            connectionStatus === 'connecting' ? 'text-yellow-600' :
            connectionStatus === 'error' ? 'text-red-600' :
            'text-gray-600'
          }`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {/* Current Endpoint Display */}
      <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded font-mono">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Current:</span>
          <span className="truncate">{getCurrentEndpoint() || 'No endpoint set'}</span>
        </div>
      </div>
    </div>
  );
}