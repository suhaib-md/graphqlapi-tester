'use client';

import { useState } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import EnvironmentSelector from './EnvironmentSelector';
import AuthenticationPanel from './AuthenticationPanel';
import CustomHeaders from './CustomHeaders';
import TabNavigation from './TabNavigation';
import QueryTab from './tabs/QueryTab';
import SubscriptionTab from './tabs/SubscriptionTab';
import BatchTab from './tabs/BatchTab';
import UploadTab from './tabs/UploadTab';
import ResultPanel from './ResultPanel';
import Sidebar from './Sidebar';
import type { GraphQLResponse, RequestMetrics } from '@/types';

interface GraphQLTesterProps {
  onLoadingChange?: (loading: boolean) => void;
}

export default function GraphQLTester({ onLoadingChange }: GraphQLTesterProps) {
  const { activeTab } = useGraphQLStore();
  const [result, setResult] = useState<{
    response: GraphQLResponse | null;
    metrics: RequestMetrics | null;
    type: 'success' | 'error' | 'warning';
  }>({ response: null, metrics: null, type: 'success' });

  const handleResult = (
    response: GraphQLResponse,
    metrics: RequestMetrics,
    type: 'success' | 'error' | 'warning' = 'success'
  ) => {
    setResult({ response, metrics, type });
  };

  const handleClearResult = () => {
    setResult({ response: null, metrics: null, type: 'success' });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Main Content */}
      <div className="xl:col-span-2">
        <div className="glass-morphism p-6 space-y-6">
          {/* Environment & Connection */}
          <EnvironmentSelector />
          
          {/* Authentication */}
          <AuthenticationPanel />
          
          {/* Custom Headers */}
          <CustomHeaders />
          
          {/* Tab Navigation */}
          <TabNavigation />
          
          {/* Tab Content */}
          <div className="tab-content-area">
            {activeTab === 'query' && (
              <QueryTab 
                onResult={handleResult}
                onClearResult={handleClearResult}
                onLoadingChange={onLoadingChange}
              />
            )}
            
            {activeTab === 'subscription' && (
              <SubscriptionTab 
                onResult={handleResult}
                onLoadingChange={onLoadingChange}
              />
            )}
            
            {activeTab === 'batch' && (
              <BatchTab 
                onResult={handleResult}
                onLoadingChange={onLoadingChange}
              />
            )}
            
            {activeTab === 'upload' && (
              <UploadTab 
                onResult={handleResult}
                onLoadingChange={onLoadingChange}
              />
            )}
          </div>
          
          {/* Results */}
          <ResultPanel 
            result={result.response}
            metrics={result.metrics}
            type={result.type}
            onClear={handleClearResult}
          />
        </div>
      </div>

      {/* Sidebar */}
      <div className="xl:col-span-1">
        <Sidebar onResult={handleResult} />
      </div>
    </div>
  );
}