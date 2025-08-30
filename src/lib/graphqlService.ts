import type { 
  GraphQLRequest, 
  GraphQLResponse, 
  RequestMetrics, 
  BatchOperation, 
  BatchResult,
  IntrospectionResult 
} from '@/types';

export class GraphQLService {
  private defaultHeaders = {
    'Content-Type': 'application/json',
  };

  async executeQuery(
    endpoint: string,
    request: GraphQLRequest,
    headers: Record<string, string> = {},
    timeout: number = 30000
  ): Promise<{ response: GraphQLResponse; metrics: RequestMetrics }> {
    const startTime = performance.now();
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { ...this.defaultHeaders, ...headers },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const endTime = performance.now();
      
      const result = await response.json();
      const responseText = JSON.stringify(result);

      const metrics: RequestMetrics = {
        duration: Math.round(endTime - startTime),
        status: response.status,
        size: new Blob([responseText]).size,
        timestamp: new Date(),
      };

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return { response: result, metrics };
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timed out');
        }
        if (error.message.includes('fetch') || error.name === 'TypeError') {
          throw new Error('Network error - check your endpoint and CORS settings');
        }
      }
      
      throw error;
    }
  }

  async executeBatch(
    endpoint: string,
    operations: BatchOperation[],
    headers: Record<string, string> = {},
    timeout: number = 30000
  ): Promise<BatchResult[]> {
    const results: BatchResult[] = [];

    for (const operation of operations) {
      try {
        const { response, metrics } = await this.executeQuery(
          endpoint,
          {
            query: operation.query,
            variables: operation.variables,
            operationName: operation.operationName,
          },
          headers,
          timeout
        );

        results.push({
          id: operation.id,
          result: response,
          metrics,
        });
      } catch (error) {
        results.push({
          id: operation.id,
          result: { errors: [{ message: error instanceof Error ? error.message : 'Unknown error' }] },
          metrics: {
            duration: 0,
            status: 0,
            size: 0,
            timestamp: new Date(),
          },
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return results;
  }

  async uploadFile(
    endpoint: string,
    mutation: string,
    file: File,
    headers: Record<string, string> = {},
    timeout: number = 60000
  ): Promise<{ response: GraphQLResponse; metrics: RequestMetrics }> {
    const startTime = performance.now();
    
    const formData = new FormData();
    
    // GraphQL multipart request specification
    const operations = {
      query: mutation,
      variables: { file: null },
    };
    
    const map = { "0": ["variables.file"] };
    
    formData.append('operations', JSON.stringify(operations));
    formData.append('map', JSON.stringify(map));
    formData.append('0', file);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      // Remove Content-Type header for multipart/form-data
      const { 'Content-Type': _, ...restHeaders } = headers;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: restHeaders,
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const endTime = performance.now();
      
      const result = await response.json();
      const responseText = JSON.stringify(result);

      const metrics: RequestMetrics = {
        duration: Math.round(endTime - startTime),
        status: response.status,
        size: new Blob([responseText]).size,
        timestamp: new Date(),
      };

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return { response: result, metrics };
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Upload timed out');
      }
      
      throw error;
    }
  }

  async testConnection(
    endpoint: string,
    headers: Record<string, string> = {}
  ): Promise<boolean> {
    try {
      const { response } = await this.executeQuery(
        endpoint,
        { query: '{ __typename }' },
        headers,
        5000
      );
      
      return !response.errors;
    } catch {
      return false;
    }
  }

  async fetchSchema(
    endpoint: string,
    headers: Record<string, string> = {}
  ): Promise<IntrospectionResult> {
    const introspectionQuery = `
      query IntrospectionQuery {
        __schema {
          queryType { name }
          mutationType { name }
          subscriptionType { name }
          types {
            ...FullType
          }
        }
      }
      
      fragment FullType on __Type {
        kind
        name
        description
        fields(includeDeprecated: true) {
          name
          description
          args {
            ...InputValue
          }
          type {
            ...TypeRef
          }
          isDeprecated
          deprecationReason
        }
        inputFields {
          ...InputValue
        }
        interfaces {
          ...TypeRef
        }
        enumValues(includeDeprecated: true) {
          name
          description
          isDeprecated
          deprecationReason
        }
        possibleTypes {
          ...TypeRef
        }
      }
      
      fragment InputValue on __InputValue {
        name
        description
        type { ...TypeRef }
        defaultValue
      }
      
      fragment TypeRef on __Type {
        kind
        name
        ofType {
          kind
          name
          ofType {
            kind
            name
            ofType {
              kind
              name
              ofType {
                kind
                name
                ofType {
                  kind
                  name
                  ofType {
                    kind
                    name
                    ofType {
                      kind
                      name
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const { response } = await this.executeQuery(
      endpoint,
      { query: introspectionQuery },
      headers
    );

    if (response.errors) {
      throw new Error('Failed to fetch schema: ' + response.errors[0].message);
    }

    return response as IntrospectionResult;
  }

  formatQuery(query: string): string {
    try {
      // Simple GraphQL query formatting
      let formatted = query
        .replace(/\s*{\s*/g, ' {\n  ')
        .replace(/\s*}\s*/g, '\n}\n')
        .replace(/,/g, ',\n  ')
        .replace(/\n\s*\n/g, '\n')
        .trim();

      // Fix indentation
      const lines = formatted.split('\n');
      let indentLevel = 0;
      const indentedLines = lines.map(line => {
        const trimmed = line.trim();
        if (trimmed.includes('}')) indentLevel = Math.max(0, indentLevel - 1);
        const result = '  '.repeat(indentLevel) + trimmed;
        if (trimmed.includes('{')) indentLevel++;
        return result;
      });

      return indentedLines.join('\n');
    } catch {
      return query; // Return original if formatting fails
    }
  }

  validateQuery(query: string, variables?: string): string[] {
    const errors: string[] = [];

    if (!query.trim()) {
      errors.push('Query is required');
      return errors;
    }

    // Basic syntax validation
    const openBraces = (query.match(/{/g) || []).length;
    const closeBraces = (query.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push('Unmatched braces in query');
    }

    const openParens = (query.match(/\(/g) || []).length;
    const closeParens = (query.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push('Unmatched parentheses in query');
    }

    // Variables validation
    if (variables) {
      try {
        JSON.parse(variables);
      } catch (e) {
        errors.push(`Invalid JSON in variables: ${e instanceof Error ? e.message : 'Unknown error'}`);
      }
    }

    return errors;
  }
}

export const graphqlService = new GraphQLService();