import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Environment, 
  AuthConfig, 
  CustomHeader, 
  RequestHistory, 
  AppSettings,
  TabType 
} from '@/types';

interface GraphQLStore {
  // Current state
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;

  // Environment & Connection
  environments: Environment[];
  currentEnvironment: string;
  customEndpoint: string;
  setCurrentEnvironment: (env: string) => void;
  setCustomEndpoint: (endpoint: string) => void;
  addEnvironment: (env: Environment) => void;
  removeEnvironment: (name: string) => void;

  // Authentication
  authConfig: AuthConfig;
  setAuthConfig: (config: Partial<AuthConfig>) => void;

  // Headers
  customHeaders: CustomHeader[];
  addCustomHeader: () => void;
  updateCustomHeader: (id: string, key: string, value: string) => void;
  toggleCustomHeader: (id: string) => void;
  removeCustomHeader: (id: string) => void;

  // Query & Variables
  query: string;
  variables: string;
  operationName: string;
  setQuery: (query: string) => void;
  setVariables: (variables: string) => void;
  setOperationName: (name: string) => void;

  // Subscription
  subscriptionQuery: string;
  setSubscriptionQuery: (query: string) => void;
  subscriptionStatus: 'idle' | 'connecting' | 'connected' | 'error';
  setSubscriptionStatus: (status: 'idle' | 'connecting' | 'connected' | 'error') => void;

  // History
  requestHistory: RequestHistory[];
  addToHistory: (request: RequestHistory) => void;
  clearHistory: () => void;
  loadFromHistory: (request: RequestHistory) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Connection status
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'error';
  setConnectionStatus: (status: 'idle' | 'connecting' | 'connected' | 'error') => void;

  // Schema
  schema: any;
  setSchema: (schema: any) => void;

  // Utils
  reset: () => void;
  getCurrentEndpoint: () => string;
  getAuthHeaders: () => Record<string, string>;
  getCustomHeadersObject: () => Record<string, string>;
}

const defaultEnvironments: Environment[] = [
  {
    name: 'local',
    endpoint: 'http://localhost:8001/graphql',
    headers: {},
    description: 'Local development server'
  },
  {
    name: 'staging',
    endpoint: 'https://staging-api.example.com/graphql',
    headers: {},
    description: 'Staging environment'
  },
  {
    name: 'production',
    endpoint: 'https://api.example.com/graphql',
    headers: {},
    description: 'Production environment'
  }
];

const defaultSettings: AppSettings = {
  autoFormat: true,
  showMetrics: true,
  saveHistory: true,
  timeout: 30000,
  theme: 'light'
};

export const useGraphQLStore = create<GraphQLStore>()(
  persist(
    (set, get) => ({
      // Current state
      activeTab: 'query',
      setActiveTab: (tab) => set({ activeTab: tab }),

      // Environment & Connection
      environments: defaultEnvironments,
      currentEnvironment: 'local',
      customEndpoint: '',
      setCurrentEnvironment: (env) => set({ currentEnvironment: env }),
      setCustomEndpoint: (endpoint) => set({ customEndpoint: endpoint }),
      addEnvironment: (env) => set((state) => ({
        environments: [...state.environments, env]
      })),
      removeEnvironment: (name) => set((state) => ({
        environments: state.environments.filter(env => env.name !== name)
      })),

      // Authentication
      authConfig: {
        type: 'bearer',
        token: 'devtoken123'
      },
      setAuthConfig: (config) => set((state) => ({
        authConfig: { ...state.authConfig, ...config }
      })),

      // Headers
      customHeaders: [],
      addCustomHeader: () => set((state) => ({
        customHeaders: [...state.customHeaders, {
          id: Date.now().toString(),
          key: '',
          value: '',
          enabled: true
        }]
      })),
      updateCustomHeader: (id, key, value) => set((state) => ({
        customHeaders: state.customHeaders.map(header =>
          header.id === id ? { ...header, key, value } : header
        )
      })),
      toggleCustomHeader: (id) => set((state) => ({
        customHeaders: state.customHeaders.map(header =>
          header.id === id ? { ...header, enabled: !header.enabled } : header
        )
      })),
      removeCustomHeader: (id) => set((state) => ({
        customHeaders: state.customHeaders.filter(header => header.id !== id)
      })),

      // Query & Variables
      query: `{
  projects(first: 5) {
    totalCount
    edges {
      node {
        id
        name
        status
        budget
        tags
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}`,
      variables: '{}',
      operationName: '',
      setQuery: (query) => set({ query }),
      setVariables: (variables) => set({ variables }),
      setOperationName: (operationName) => set({ operationName }),

      // Subscription
      subscriptionQuery: `subscription {
  projectUpdates {
    id
    name
    status
    updatedAt
  }
}`,
      setSubscriptionQuery: (subscriptionQuery) => set({ subscriptionQuery }),
      subscriptionStatus: 'idle',
      setSubscriptionStatus: (subscriptionStatus) => set({ subscriptionStatus }),

      // History
      requestHistory: [],
      addToHistory: (request) => set((state) => ({
        requestHistory: [request, ...state.requestHistory.slice(0, 49)]
      })),
      clearHistory: () => set({ requestHistory: [] }),
      loadFromHistory: (request) => set({
        query: request.query,
        variables: JSON.stringify(request.variables, null, 2)
      }),

      // Settings
      settings: defaultSettings,
      updateSettings: (settings) => set((state) => ({
        settings: { ...state.settings, ...settings }
      })),

      // Connection status
      connectionStatus: 'idle',
      setConnectionStatus: (connectionStatus) => set({ connectionStatus }),

      // Schema
      schema: null,
      setSchema: (schema) => set({ schema }),

      // Utils
      reset: () => set({
        query: '',
        variables: '{}',
        operationName: '',
        customHeaders: [],
        requestHistory: [],
        connectionStatus: 'idle',
        subscriptionStatus: 'idle'
      }),

      getCurrentEndpoint: () => {
        const state = get();
        if (state.currentEnvironment === 'custom') {
          return state.customEndpoint;
        }
        const env = state.environments.find(e => e.name === state.currentEnvironment);
        return env?.endpoint || '';
      },

      getAuthHeaders: () => {
        const { authConfig } = get();
        const headers: Record<string, string> = {};

        switch (authConfig.type) {
          case 'bearer':
            if (authConfig.token) {
              headers['Authorization'] = `Bearer ${authConfig.token}`;
            }
            break;
          case 'basic':
            if (authConfig.username && authConfig.password) {
              headers['Authorization'] = `Basic ${btoa(authConfig.username + ':' + authConfig.password)}`;
            }
            break;
          case 'api-key':
            if (authConfig.apiKeyName && authConfig.apiKeyValue) {
              headers[authConfig.apiKeyName] = authConfig.apiKeyValue;
            }
            break;
        }

        return headers;
      },

      getCustomHeadersObject: () => {
        const { customHeaders } = get();
        const headers: Record<string, string> = {};
        
        customHeaders.forEach(header => {
          if (header.enabled && header.key && header.value) {
            headers[header.key] = header.value;
          }
        });

        return headers;
      }
    }),
    {
      name: 'graphql-tester-store',
      partialize: (state) => ({
        environments: state.environments,
        currentEnvironment: state.currentEnvironment,
        authConfig: state.authConfig,
        customHeaders: state.customHeaders,
        requestHistory: state.requestHistory,
        settings: state.settings,
        query: state.query,
        variables: state.variables,
        subscriptionQuery: state.subscriptionQuery
      })
    }
  )
);