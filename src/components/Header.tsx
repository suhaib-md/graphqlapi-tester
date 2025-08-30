import { RocketLaunchIcon } from '@heroicons/react/24/outline';

export default function Header() {
  return (
    <header className="text-center">
      <div className="inline-flex items-center gap-3 mb-4">
        <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
          <RocketLaunchIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold gradient-text text-shadow">
          GraphQL API Tester
        </h1>
      </div>
      
      <p className="text-white/90 text-lg max-w-2xl mx-auto leading-relaxed">
        Advanced GraphQL API testing tool with subscriptions, batch operations, 
        schema exploration, and comprehensive developer features
      </p>
      
      <div className="mt-6 flex items-center justify-center gap-6 text-sm text-white/70">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span>Real-time subscriptions</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
          <span>Batch operations</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
          <span>Schema introspection</span>
        </div>
      </div>
    </header>
  );
}