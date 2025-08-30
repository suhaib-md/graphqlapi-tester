'use client';

import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import GraphQLTester from '@/components/GraphQLTester';
import Header from '@/components/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <Header />
        
        <div className="mt-8">
          <GraphQLTester 
            onLoadingChange={setIsLoading}
          />
        </div>

        {isLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <LoadingSpinner size="lg" />
          </div>
        )}
      </div>
    </main>
  );
}