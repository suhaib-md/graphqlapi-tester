# Production Deployment Guide

## 🚀 Quick Deployment Steps

### Option 1: Vercel (Recommended)

1. **Prepare your repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

3. **Set environment variables in Vercel dashboard**:
   - `NEXT_PUBLIC_APP_NAME`: GraphQL API Tester
   - `NEXT_PUBLIC_VERSION`: 1.0.0

### Option 2: Netlify

1. **Build settings**:
   - Build command: `npm run build`
   - Publish directory: `.next`

2. **Install Netlify adapter**:
   ```bash
   npm install @netlify/plugin-nextjs
   ```

3. **Create netlify.toml**:
   ```toml
   [[plugins]]
     package = "@netlify/plugin-nextjs"
   
   [build]
     command = "npm run build"
     publish = ".next"
   ```

### Option 3: Docker + Any Cloud Provider

1. **Create Dockerfile**:
   ```dockerfile
   # Multi-stage build for production
   FROM node:18-alpine AS deps
   RUN apk add --no-cache libc6-compat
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
   ENV NEXT_TELEMETRY_DISABLED 1

   RUN addgroup --system --gid 1001 nodejs
   RUN adduser --system --uid 1001 nextjs

   COPY --from=builder /app/public ./public
   COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
   COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

   USER nextjs

   EXPOSE 3000
   ENV PORT 3000

   CMD ["node", "server.js"]
   ```

2. **Build and deploy**:
   ```bash
   docker build -t graphql-tester .
   docker run -p 3000:3000 graphql-tester
   ```

## 🔧 Production Optimizations

### 1. Enable Standalone Output
Update `next.config.js`:
```javascript
const nextConfig = {
  // ... existing config
  output: 'standalone', // For Docker deployments
}
```

### 2. Environment Variables
Create production `.env.production`:
```bash
NEXT_PUBLIC_APP_NAME=GraphQL API Tester
NEXT_PUBLIC_VERSION=1.0.0
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
```

### 3. Security Headers
Your `next.config.js` already includes security headers. For additional security:

```javascript
// Add to headers array in next.config.js
{
  key: 'Strict-Transport-Security',
  value: 'max-age=31536000; includeSubDomains'
},
{
  key: 'X-XSS-Protection',
  value: '1; mode=block'
}
```

### 4. Performance Monitoring
Add bundle analyzer:
```bash
npm install @next/bundle-analyzer
```

Update `package.json`:
```json
{
  "scripts": {
    "analyze": "ANALYZE=true npm run build"
  }
}
```

## 🌐 CDN and Caching

### Vercel (automatic)
- Static files automatically cached on Vercel Edge Network
- Automatic GZIP compression
- Image optimization

### Custom CDN Setup
For other providers, configure:
- Static asset caching: `Cache-Control: public, max-age=31536000, immutable`
- HTML caching: `Cache-Control: public, max-age=0, must-revalidate`

## 📊 Monitoring & Analytics

### 1. Error Monitoring
Install Sentry:
```bash
npm install @sentry/nextjs
```

Create `sentry.client.config.js`:
```javascript
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.1,
})
```

### 2. Web Vitals
Add to `src/app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

## 🔒 Production Security Checklist

- [ ] Environment variables secured
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] CORS properly configured for your domains
- [ ] No console.log statements in production
- [ ] Dependencies audited (`npm audit`)
- [ ] Rate limiting considered (server-side)
- [ ] Authentication tokens never logged
- [ ] Error messages don't expose sensitive info

## 🚀 CI/CD Pipeline

### GitHub Actions Example
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Build application
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 🎯 Performance Targets

Aim for these Lighthouse scores:
- **Performance**: >90
- **Accessibility**: >95
- **Best Practices**: >90
- **SEO**: >90

## 📈 Scaling Considerations

1. **Frontend Scaling**:
   - Use CDN for global distribution
   - Implement service worker for offline support
   - Consider server-side rendering for better SEO

2. **Backend Integration**:
   - Implement proper CORS policies
   - Add rate limiting on GraphQL endpoints
   - Use connection pooling for databases

3. **Monitoring**:
   - Set up uptime monitoring
   - Monitor Core Web Vitals
   - Track error rates and performance metrics

## 🆘 Troubleshooting

### Common Issues

1. **Build Failures**:
   ```bash
   # Clear cache and reinstall
   rm -rf .next node_modules package-lock.json
   npm install
   npm run build
   ```

2. **Memory Issues**:
   ```bash
   # Increase Node.js memory limit
   NODE_OPTIONS='--max-old-space-size=4096' npm run build
   ```

3. **Environment Variables Not Working**:
   - Ensure variables start with `NEXT_PUBLIC_` for client-side
   - Restart development server after changes
   - Check deployment platform variable configuration