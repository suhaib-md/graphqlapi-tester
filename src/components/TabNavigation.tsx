'use client';

import { useGraphQLStore } from '@/store/graphqlStore';
import { 
  CodeBracketIcon, 
  RadioIcon, 
  QueueListIcon, 
  ArrowUpTrayIcon 
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';
import type { TabType } from '@/types';

export default function TabNavigation() {
  const { activeTab, setActiveTab } = useGraphQLStore();

  const tabs = [
    {
      id: 'query' as TabType,
      label: 'Query/Mutation',
      icon: CodeBracketIcon,
      description: 'Execute GraphQL queries and mutations'
    },
    {
      id: 'subscription' as TabType,
      label: 'Subscriptions',
      icon: RadioIcon,
      description: 'Test real-time GraphQL subscriptions'
    },
    {
      id: 'batch' as TabType,
      label: 'Batch Operations',
      icon: QueueListIcon,
      description: 'Execute multiple operations at once'
    },
    {
      id: 'upload' as TabType,
      label: 'File Upload',
      icon: ArrowUpTrayIcon,
      description: 'Test GraphQL file upload mutations'
    }
  ];

  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                'group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200',
                isActive
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
              title={tab.description}
            >
              <Icon
                className={clsx(
                  'mr-2 h-5 w-5 transition-colors duration-200',
                  isActive
                    ? 'text-primary-500'
                    : 'text-gray-400 group-hover:text-gray-500'
                )}
              />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}