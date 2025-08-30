# 🚀 Complete Setup Instructions

## Quick Setup (5 minutes)

### Step 1: Create Project Structure
```bash
# Run the setup script
chmod +x setup-project.sh
./setup-project.sh

# Navigate to project
cd graphql-api-tester
```

### Step 2: Install Dependencies
```bash
npm install

# Or if you prefer yarn
yarn install
```

### Step 3: Copy Component Files

You need to copy the component files from the artifacts. Create these files:

**Core App Files:**
- `src/app/layout.tsx` - Root layout
- `src/app/page.tsx` - Main page
- `src/app/globals.css` - Global styles

**Components:**
- `src/components/GraphQLTester.tsx` - Main component
- `src/components/Header.tsx` - Header component
- `src/components/EnvironmentSelector.tsx` - Environment selector
- `src/components/AuthenticationPanel.tsx` - Auth panel
- `src/components/TabNavigation.tsx` - Tab navigation
- `src/components/ResultPanel.tsx` - Results display
- `src/components/Sidebar.tsx` - Sidebar with presets/history
- `src/components/ui/LoadingSpinner.tsx` - Loading spinner

**Additional Tabs (create these):**
- `src/components/tabs/QueryTab.tsx` - Query/mutation tab
- `src/components/tabs/SubscriptionTab.tsx` - Subscription tab
- `src/components/tabs/BatchTab.tsx` - Batch operations tab  
- `src/components/tabs/UploadTab.tsx` - File upload tab
- `src/components/CustomHeaders.tsx` - Custom headers component

**Core Logic:**
- `src/types/index.ts` - TypeScript types
- `src/store/graphqlStore.ts` - Zustand state management
- `src/lib/graphqlService.ts` - GraphQL service
- `src/lib/subscriptionService.ts` - WebSocket service
- `src/lib/presetQueries.ts` - Preset queries

### Step 4: Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` - your GraphQL API Tester is ready! 🎉

---

## Missing Components (Copy from artifacts)

I'll provide the remaining essential components:

### CustomHeaders Component
```typescript
// src/components/CustomHeaders.tsx
'use client';

import { useGraphQLStore } from '@/store/graphqlStore';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function CustomHeaders() {
  const {
    customHeaders,
    addCustomHeader,
    updateCustomHeader,
    removeCustomHeader,
    toggleCustomHeader
  } = useGraphQLStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">Custom Headers</h3>
        <button
          onClick={addCustomHeader}
          className="btn-secondary btn-small flex items-center gap-1"
        >
          <PlusIcon className="w-3 h-3" />
          Add Header
        </button>
      </div>

      <div className="space-y-2">
        {customHeaders.map((header) => (
          <div key={header.id} className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={header.enabled}
              onChange={() => toggleCustomHeader(header.id)}
              className="rounded border-gray-300"
            />
            <input
              type="text"
              placeholder="Header name"
              value={header.key}
              onChange={(e) => updateCustomHeader(header.id, e.target.value, header.value)}
              className="input-field flex-1"
            />
            <input
              type="text"
              placeholder="Header value"
              value={header.value}
              onChange={(e) => updateCustomHeader(header.id, header.key, e.target.value)}
              className="input-field flex-1"
            />
            <button
              onClick={() => removeCustomHeader(header.id)}
              className="btn-danger btn-small p-2"
            >
              <TrashIcon className="w-3 h-3" />
            </button>
          </div>
        ))}

        {customHeaders.length === 0 && (
          <div className="text-sm text-gray-500 italic text-center py-4">
            No custom headers added
          </div>
        )}
      </div>
    </div>
  );
}
```

### Remaining Tab Components (Simplified versions)

```typescript
// src/components/tabs/SubscriptionTab.tsx
'use client';

import { useState } from 'react';
import { useGraphQLStore } from '@/store/graphqlStore';
import MonacoEditor from '@monaco-editor/react';
import { PlayIcon, StopIcon } from '@heroicons/react/24/outline';

interface SubscriptionTabProps {
  onResult: (response: any, metrics: any, type: 'success' | 'error' | 'warning') => void;
  onLoadingChange?: (loading: boolean) => void;
}

export default function SubscriptionTab({ onResult }: SubscriptionTabProps) {
  const { subscriptionQuery, setSubscriptionQuery } = useGraphQLStore();
  const [isSubscribed, setIsSubscribed] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Subscription Query:
        </label>
        <div className="monaco-editor-container">
          <MonacoEditor
            height="200px"
            language="graphql"
            value={subscriptionQuery}
            onChange={(value) => setSubscriptionQuery(value || '')}
          />
        </div>
      </div>
      
      <div className="flex gap-2">
        <button className="btn-primary flex items-center gap-2">
          <PlayIcon className="w-4 h-4" />
          Start Subscription
        </button>
        <button className="btn-danger flex items-center gap-2">
          <StopIcon className="w-4 h-4" />
          Stop
        </button>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg">
        <p className="text-sm text-blue-700">
          WebSocket subscriptions require server-side support. 
          Ensure your GraphQL endpoint supports the graphql-ws protocol.
        </p>
      </div>
    </div>
  );
}
```

```typescript
// src/components/tabs/BatchTab.tsx
'use client';

import { useState } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { PlayIcon, PlusIcon } from '@heroicons/react/24/outline';

interface BatchTabProps {
  onResult: (response: any, metrics: any, type: 'success' | 'error' | 'warning') => void;
  onLoadingChange?: (loading: boolean) => void;
}

export default function BatchTab({ onResult }: BatchTabProps) {
  const [batchOperations, setBatchOperations] = useState(`[
  {
    "query": "{ projects(first: 2) { totalCount } }",
    "variables": {}
  }
]`);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Batch Operations (JSON Array):
        </label>
        <div className="monaco-editor-container">
          <MonacoEditor
            height="300px"
            language="json"
            value={batchOperations}
            onChange={(value) => setBatchOperations(value || '')}
          />
        </div>
      </div>
      
      <div className="flex gap-2">
        <button className="btn-primary flex items-center gap-2">
          <PlayIcon className="w-4 h-4" />
          Execute Batch
        </button>
        <button className="btn-secondary flex items-center gap-2">
          <PlusIcon className="w-4 h-4" />
          Add Operation
        </button>
      </div>
    </div>
  );
}
```

```typescript
// src/components/tabs/UploadTab.tsx
'use client';

import { useState } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { ArrowUpTrayIcon, DocumentIcon } from '@heroicons/react/24/outline';

interface UploadTabProps {
  onResult: (response: any, metrics: any, type: 'success' | 'error' | 'warning') => void;
  onLoadingChange?: (loading: boolean) => void;
}

export default function UploadTab({ onResult }: UploadTabProps) {
  const [uploadMutation, setUploadMutation] = useState(`mutation UploadFile($file: Upload!) {
  uploadFile(file: $file) {
    success
    url
    filename
    size
  }
}`);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          File Upload Mutation:
        </label>
        <div className="monaco-editor-container">
          <MonacoEditor
            height="200px"
            language="graphql"
            value={uploadMutation}
            onChange={(value) => setUploadMutation(value || '')}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Files:
        </label>
        <input
          type="file"
          multiple
          onChange={(e) => setSelectedFiles(e.target.files)}
          className="input-field"
        />
        {selectedFiles && (
          <div className="mt-2 space-y-1">
            {Array.from(selectedFiles).map((file, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <DocumentIcon className="w-4 h-4" />
                <span>{file.name}</span>
                <span className="text-gray-400">({(file.size / 1024).toFixed(1)} KB)</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="btn-primary flex items-center gap-2">
        <ArrowUpTrayIcon className="w-4 h-4" />
        Upload Files
      </button>

      <div className="bg-yellow-50 p-4 rounded-lg">
        <p className="text-sm text-yellow-700">
          File uploads use the GraphQL multipart request specification. 
          Ensure your server supports file uploads with the Upload scalar type.
        </p>
      </div>
    </div>
  );
}
```

---

## Production Deployment Options

### Option 1: Vercel (Easiest - Recommended)

```bash
# 1. Create git repository
git init
git add .
git commit -m "Initial commit"

# 2. Push to GitHub (create repo first)
git remote add origin https://github.com/yourusername/graphql-api-tester.git
git push -u origin main

# 3. Deploy to Vercel
npm i -g vercel
vercel --prod

# 4. Set environment variables in Vercel dashboard
# NEXT_PUBLIC_APP_NAME=GraphQL API Tester
# NEXT_PUBLIC_VERSION=1.0.0
```

**Domain:** Your app will be live at `https://your-app.vercel.app`

### Option 2: Netlify

```bash
# 1. Build the project
npm run build

# 2. Deploy build folder to Netlify
# Upload the .next folder to Netlify or use their CLI
npm install -g netlify-cli
netlify deploy --prod --dir=.next
```

### Option 3: Docker + Cloud Provider

```bash
# 1. Build Docker image
docker build -t graphql-tester .

# 2. Run locally to test
docker run -p 3000:3000 graphql-tester

# 3. Deploy to your preferred cloud provider
# - AWS ECS/Fargate
# - Google Cloud Run  
# - DigitalOcean App Platform
# - Railway
# - Render
```

### Option 4: Static Export (for hosting anywhere)

```bash
# Add to next.config.js
module.exports = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}

# Build and export
npm run build
# Upload 'out' folder to any static hosting
```

---

## Post-Deployment Checklist

### Security
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] CORS configured for your domains
- [ ] Security headers active
- [ ] No sensitive data in client code

### Performance
- [ ] Lighthouse score >90
- [ ] Images optimized
- [ ] Bundle size checked
- [ ] CDN configured (if applicable)

### Monitoring
- [ ] Error tracking set up (Sentry recommended)
- [ ] Analytics configured (optional)
- [ ] Uptime monitoring active
- [ ] Performance monitoring enabled

### Testing
- [ ] All features working in production
- [ ] Mobile responsiveness verified
- [ ] Cross-browser compatibility checked
- [ ] GraphQL endpoints tested

---

## Customization Guide

### Adding Your Own Presets
Edit `src/lib/presetQueries.ts`:

```typescript
export const presetQueries = {
  // Add your custom queries here
  myCustomQuery: {
    name: 'My Custom Query',
    category: 'query',
    description: 'Description of what this query does',
    query: `query MyQuery($param: String!) {
      myField(param: $param) {
        id
        name
      }
    }`,
    variables: '{"param": "example"}'
  },
  // ... existing presets
}
```

### Customizing Environments
Edit `src/store/graphqlStore.ts`:

```typescript
const defaultEnvironments: Environment[] = [
  {
    name: 'local',
    endpoint: 'http://localhost:4000/graphql', // Your local endpoint
    headers: {},
    description: 'Local development server'
  },
  {
    name: 'staging',
    endpoint: 'https://staging-api.yourcompany.com/graphql',
    headers: {},
    description: 'Staging environment'
  },
  {
    name: 'production',
    endpoint: 'https://api.yourcompany.com/graphql',
    headers: {},
    description: 'Production environment'
  }
];
```

### Branding & Styling
- Update colors in `tailwind.config.js`
- Modify the header in `src/components/Header.tsx`
- Change app name in environment variables
- Add your logo to `public/` folder

---

## Troubleshooting

### Common Issues

**Build Errors:**
```bash
# Clear cache and rebuild
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

**TypeScript Errors:**
```bash
# Check types
npm run type-check

# Fix import paths if needed
```

**Monaco Editor Issues:**
```bash
# Monaco editor might need additional webpack config
# Add to next.config.js if needed:
module.exports = {
  webpack: (config) => {
    config.module.rules.push({
      test: /\.ttf$/,
      use: ['file-loader']
    })
    return config
  }
}
```

**WebSocket Connection Issues:**
- Ensure your GraphQL server supports WebSocket subscriptions
- Check if the endpoint URL is correct (ws:// or wss://)
- Verify CORS settings allow WebSocket connections

### Performance Issues
- Enable static optimization in Next.js
- Use dynamic imports for heavy components
- Implement proper error boundaries
- Monitor bundle size with `npm run analyze`

---

## Advanced Features (Optional)

### Add Authentication Persistence
```typescript
// Save auth tokens securely
const authStore = {
  setToken: (token: string) => {
    sessionStorage.setItem('graphql-token', token);
  },
  getToken: () => {
    return sessionStorage.getItem('graphql-token');
  }
}
```

### Add Request Interceptors
```typescript
// Modify graphqlService.ts to add interceptors
class GraphQLService {
  async executeQuery(endpoint, request, headers = {}) {
    // Add request interceptor
    const modifiedHeaders = {
      ...headers,
      'X-Client-Version': process.env.NEXT_PUBLIC_VERSION
    };
    
    // ... rest of method
  }
}
```

### Add Offline Support
```bash
# Install workbox for service worker
npm install workbox-webpack-plugin

# Add PWA configuration
```

---

## Support & Resources

### Documentation
- [GraphQL Specification](https://graphql.org/learn/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand State Management](https://github.com/pmndrs/zustand)

### Community
- Create GitHub issues for bugs
- Submit feature requests
- Contribute improvements via pull requests

### Professional Support
For enterprise deployments or custom development:
- Security audits
- Performance optimization
- Custom authentication integrations
- Advanced GraphQL features

---

## License & Credits

MIT License - Feel free to use this in your projects!

Built with:
- ⚛️ React & Next.js
- 🎨 Tailwind CSS
- 📝 Monaco Editor
- 🔄 Zustand
- 🚀 TypeScript

Happy GraphQL testing! 🎉