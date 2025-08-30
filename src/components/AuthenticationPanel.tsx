'use client';

import { useGraphQLStore } from '@/store/graphqlStore';
import { KeyIcon } from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

export default function AuthenticationPanel() {
  const { authConfig, setAuthConfig } = useGraphQLStore();

  const authMethods = [
    { value: 'bearer', label: 'Bearer Token', icon: '🔑' },
    { value: 'basic', label: 'Basic Auth', icon: '👤' },
    { value: 'api-key', label: 'API Key', icon: '🗝️' },
    { value: 'none', label: 'None', icon: '🚫' },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <KeyIcon className="w-5 h-5 text-gray-600" />
        <h3 className="font-semibold text-gray-800">Authentication</h3>
      </div>

      {/* Auth Method Selector */}
      <div className="flex flex-wrap gap-2">
        {authMethods.map((method) => (
          <button
            key={method.value}
            onClick={() => setAuthConfig({ type: method.value })}
            className={clsx(
              'px-3 py-2 text-sm font-medium rounded-lg border-2 transition-all duration-200',
              authConfig.type === method.value
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            )}
          >
            <span className="mr-1">{method.icon}</span>
            {method.label}
          </button>
        ))}
      </div>

      {/* Auth Configuration */}
      <div className="space-y-3">
        {authConfig.type === 'bearer' && (
          <div>
            <label htmlFor="bearer-token" className="block text-sm font-medium text-gray-700 mb-1">
              Bearer Token:
            </label>
            <input
              id="bearer-token"
              type="password"
              value={authConfig.token || ''}
              onChange={(e) => setAuthConfig({ token: e.target.value })}
              placeholder="Enter your bearer token"
              className="input-field"
            />
          </div>
        )}

        {authConfig.type === 'basic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="basic-username" className="block text-sm font-medium text-gray-700 mb-1">
                Username:
              </label>
              <input
                id="basic-username"
                type="text"
                value={authConfig.username || ''}
                onChange={(e) => setAuthConfig({ username: e.target.value })}
                placeholder="Username"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="basic-password" className="block text-sm font-medium text-gray-700 mb-1">
                Password:
              </label>
              <input
                id="basic-password"
                type="password"
                value={authConfig.password || ''}
                onChange={(e) => setAuthConfig({ password: e.target.value })}
                placeholder="Password"
                className="input-field"
              />
            </div>
          </div>
        )}

        {authConfig.type === 'api-key' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="api-key-name" className="block text-sm font-medium text-gray-700 mb-1">
                Header Name:
              </label>
              <input
                id="api-key-name"
                type="text"
                value={authConfig.apiKeyName || ''}
                onChange={(e) => setAuthConfig({ apiKeyName: e.target.value })}
                placeholder="X-API-Key"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="api-key-value" className="block text-sm font-medium text-gray-700 mb-1">
                API Key:
              </label>
              <input
                id="api-key-value"
                type="password"
                value={authConfig.apiKeyValue || ''}
                onChange={(e) => setAuthConfig({ apiKeyValue: e.target.value })}
                placeholder="Your API key"
                className="input-field"
              />
            </div>
          </div>
        )}

        {authConfig.type === 'none' && (
          <div className="text-sm text-gray-500 italic">
            No authentication will be used for requests.
          </div>
        )}
      </div>
    </div>
  );
}