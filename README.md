# GraphQL API Tester

A production-ready, modern GraphQL API testing tool built with Next.js, React, and TypeScript.

## 🚀 Features

- **Advanced Query Testing** - Execute GraphQL queries with variables and operation names
- **Real-time Subscriptions** - Test GraphQL subscriptions with WebSocket support
- **Batch Operations** - Execute multiple GraphQL operations simultaneously
- **File Uploads** - Test GraphQL file upload mutations
- **Schema Introspection** - Explore GraphQL schemas with built-in introspection
- **Environment Management** - Switch between different API environments
- **Authentication Support** - Bearer tokens, Basic Auth, API keys
- **Request History** - Track and replay previous requests
- **Performance Metrics** - Monitor request timing and response sizes
- **Export/Import** - Save and share request collections

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand with persistence
- **Code Editor**: Monaco Editor
- **WebSocket**: Native WebSocket API with graphql-ws protocol
- **Icons**: Heroicons
- **Notifications**: React Hot Toast

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd graphql-api-tester
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── tabs/             # Tab content components
│   ├── GraphQLTester.tsx # Main tester component
│   └── ...
├── lib/                  # Utilities and services
│   ├── graphqlService.ts # GraphQL API service
│   ├── subscriptionService.ts # WebSocket service
│   └── ...
├── store/               # State management
│   └── graphqlStore.ts  # Zustand store
├── types/               # TypeScript definitions
│   └── index.ts
└── hooks/               # Custom React hooks
```

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

2. **Environment Variables** (if needed)
   ```bash
   # Add in Vercel dashboard or .env.local
   NEXT_PUBLIC_APP_NAME=GraphQL API Tester
   NEXT_PUBLIC_VERSION=1.0.0
   ```

### Netlify

1. **Build command**: `npm run build`
2. **Publish directory**: `.next`
3. **Install Netlify plugin**:
   ```bash
   npm install @netlify/plugin-nextjs
   ```

### Docker Deployment

1. **Create Dockerfile**:
   ```dockerfile
   FROM node:18-alpine AS deps
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production

   FROM node:18-alpine AS builder
   WORKDIR /app
   COPY . .
   COPY --from=deps /app/node_modules ./node_modules
   RUN npm run build

   FROM node:18-alpine AS runner
   WORKDIR /app
   ENV NODE_ENV production
   RUN addgroup -g 1001 -S nodejs
   RUN adduser -S nextjs -u 1001
   COPY --from=builder /app/public ./public
   COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
   COPY --from=builder /app/node_modules ./node_modules
   COPY --from=builder /app/package.json ./package.json
   USER nextjs
   EXPOSE 3000
   ENV PORT 3000
   CMD ["npm", "start"]
   ```

2. **Build and run**:
   ```bash
   docker build -t graphql-tester .
   docker run -p 3000:3000 graphql-tester
   ```

## 🔒 Security Features

- **Content Security Policy** - Prevents XSS attacks
- **CORS Protection** - Configurable cross-origin policies
- **Input Validation** - Client-side validation for all inputs
- **Secure Headers** - X-Frame-Options, X-Content-Type-Options
- **No Sensitive Data Storage** - Auth tokens stored only in memory/session
- **Rate Limiting Ready** - Prepared for server-side rate limiting

## ⚙️ Configuration

### Environment Variables

Create `.env.local` for local development:

```bash
# Optional: App metadata
NEXT_PUBLIC_APP_NAME=GraphQL API Tester
NEXT_PUBLIC_VERSION=1.0.0

# Optional: Default endpoints
NEXT_PUBLIC_DEFAULT_ENDPOINT=https://api.example.com/graphql
NEXT_PUBLIC_DEFAULT_TOKEN=your_default_token
```

### Custom Environments

Modify `src/store/graphqlStore.ts` to add your default environments:

```typescript
const defaultEnvironments: Environment[] = [
  {
    name: 'local',
    endpoint: 'http://localhost:8001/graphql',
    headers: {},
    description: 'Local development server'
  },
  // Add your environments here
];
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🔧 Development

### Adding New Features

1. **Create components** in `src/components/`
2. **Add types** in `src/types/index.ts`
3. **Update store** in `src/store/graphqlStore.ts`
4. **Add services** in `src/lib/`

### Code Quality

- **ESLint** - Code linting
- **TypeScript** - Type safety
- **Prettier** - Code formatting (add .prettierrc)

### Performance Optimization

- **Code Splitting** - Automatic with Next.js
- **Image Optimization** - Use Next.js Image component
- **Bundle Analysis** - `npm run analyze` (add bundle analyzer)

## 🌟 Advanced Usage

### Custom Authentication

Extend the AuthConfig type and authentication panel:

```typescript
// Add to types/index.ts
export interface AuthConfig {
  type: 'bearer' | 'basic' | 'api-key' | 'oauth' | 'none';
  // Add OAuth fields
  clientId?: string;
  clientSecret?: string;
  tokenUrl?: string;
}
```

### Schema Validation

Integrate with GraphQL validation libraries:

```bash
npm install graphql-tag graphql-tools
```

### Advanced Subscriptions

Support for different subscription protocols:

- **graphql-ws** (already supported)
- **graphql-transport-ws**
- **Server-Sent Events**

## 📱 Mobile Support

The app is fully responsive and works on:
- Desktop browsers
- Tablet devices  
- Mobile phones
- Progressive Web App (PWA) ready

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Add your domain to server CORS whitelist
   - Use a CORS proxy for development

2. **WebSocket Connection Failed**
   - Check if server supports WebSocket subscriptions
   - Verify the WebSocket endpoint URL

3. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

### Environment-Specific Issues

- **Local Development**: Ensure your GraphQL server is running
- **Production**: Check environment variables and build settings
- **Docker**: Verify port mapping and network configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Related

- [GraphQL Specification](https://graphql.org/learn/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)