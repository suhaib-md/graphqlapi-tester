export interface GraphQLRequest {
  query: string;
  variables?: Record<string, any>;
  operationName?: string;
}

export interface GraphQLResponse {
  data?: any;
  errors?: GraphQLError[];
  extensions?: Record<string, any>;
}

export type PresetQuery = {
  category: 'query' | 'mutation' | 'subscription' | 'introspection';
  name: string;
  description: string;
  query: string;
  variables?: Record<string, any>;
};

export interface GraphQLError {
  message: string;
  locations?: Array<{
    line: number;
    column: number;
  }>;
  path?: Array<string | number>;
  extensions?: Record<string, any>;
}

export interface RequestMetrics {
  duration: number;
  status: number;
  size: number;
  timestamp: Date;
}

export interface RequestHistory {
  id: string;
  query: string;
  variables: Record<string, any>;
  response: GraphQLResponse;
  metrics: RequestMetrics;
  timestamp: Date;
  endpoint: string;
}

export interface Environment {
  name: string;
  endpoint: string;
  headers: Record<string, string>;
  description?: string;
}

export interface AuthConfig {
  type: 'bearer' | 'basic' | 'api-key' | 'none';
  token?: string;
  username?: string;
  password?: string;
  apiKeyName?: string;
  apiKeyValue?: string;
}

export interface CustomHeader {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface SchemaType {
  kind: string;
  name: string;
  description?: string;
  fields?: SchemaField[];
  inputFields?: SchemaInputField[];
  enumValues?: SchemaEnumValue[];
}

export interface SchemaField {
  name: string;
  type: SchemaTypeRef;
  description?: string;
  args: SchemaInputField[];
  isDeprecated: boolean;
  deprecationReason?: string;
}

export interface SchemaInputField {
  name: string;
  type: SchemaTypeRef;
  description?: string;
  defaultValue?: any;
}

export interface SchemaEnumValue {
  name: string;
  description?: string;
  isDeprecated: boolean;
  deprecationReason?: string;
}

export interface SchemaTypeRef {
  kind: string;
  name?: string;
  ofType?: SchemaTypeRef;
}

export interface IntrospectionResult {
  data: {
    __schema: {
      queryType: { name: string };
      mutationType?: { name: string };
      subscriptionType?: { name: string };
      types: SchemaType[];
    };
  };
}

export interface BatchOperation {
  id: string;
  query: string;
  variables: Record<string, any>;
  operationName?: string;
}

export interface BatchResult {
  id: string;
  result: GraphQLResponse;
  metrics: RequestMetrics;
  error?: string;
}

export interface SubscriptionMessage {
  id: string;
  type: 'connection_init' | 'connection_ack' | 'start' | 'data' | 'error' | 'complete' | 'stop' | 'connection_error';
  payload?: any;
}

export interface AppSettings {
  autoFormat: boolean;
  showMetrics: boolean;
  saveHistory: boolean;
  timeout: number;
  theme: 'light' | 'dark' | 'system';
}

export type TabType = 'query' | 'subscription' | 'batch' | 'upload';

export type ResultType = 'success' | 'error' | 'warning' | 'info';

export interface ToastOptions {
  type: ResultType;
  title: string;
  message: string;
  duration?: number;
}