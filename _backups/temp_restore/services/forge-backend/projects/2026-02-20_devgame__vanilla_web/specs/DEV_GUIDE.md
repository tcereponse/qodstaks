# DEV_GUIDE.md - devgame Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# Required tools
node >= 20.0.0
pnpm >= 8.0.0
docker >= 24.0.0
postgresql >= 15.0.0
redis >= 7.0.0
```

### Initial Setup
```bash
# Clone and install
git clone <repository>
cd devgame

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Database setup
pnpm db:generate  # Generate Prisma client
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed development data

# Start development servers
pnpm dev:all      # Start all services
# OR start individually
pnpm dev:frontend
pnpm dev:api-gateway
pnpm dev:websocket
```

### Environment Variables
```bash
# Required variables
DATABASE_URL="postgresql://user:pass@localhost:5432/devgame"
REDIS_URL="redis://localhost:6379"
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
DISCORD_BOT_TOKEN="..."
TELEGRAM_BOT_TOKEN="..."
R2_ACCESS_KEY="..."
R2_SECRET_KEY="..."
R2_BUCKET_NAME="devgame-assets"
R2_PUBLIC_URL="https://assets.devgame.com"

# Optional with defaults
PORT=3000
WS_PORT=3001
NODE_ENV="development"
LOG_LEVEL="info"
CORS_ORIGIN="http://localhost:3000"
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.json (root)
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### Naming Conventions
```typescript
// File naming
components/VideoPlayer.tsx        // PascalCase for components
modules/payments/stripe.service.ts // kebab-case for services
utils/format-currency.ts          // kebab-case for utilities
types/user.types.ts               // kebab-case for types

// Variable naming
const userService = new UserService()  // camelCase for instances
const MAX_RETRIES = 3                  // UPPER_SNAKE_CASE for constants
interface UserPreferences {}           // PascalCase for interfaces
type ApiResponse<T> = {}               // PascalCase for types
```

### PR Standards
```markdown
## PR Title Format
feat: Add video background switcher
fix: Resolve memory leak in video player
docs: Update API documentation
refactor: Simplify payment processing
test: Add unit tests for auth service

## PR Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] TypeScript compilation passes
- [ ] No linting errors
- [ ] All existing tests pass
- [ ] Mobile responsiveness verified
- [ ] Performance benchmarks within limits
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service
```bash
# 1. Create service structure
mkdir -p services/new-service/src
cd services/new-service

# 2. Initialize package
pnpm init
# Update package.json with proper dependencies

# 3. Create entry point
touch src/index.ts
```

```typescript
// services/new-service/src/index.ts
import { Service } from '@devgame/core';
import { logger } from '@devgame/utils';

export class NewService extends Service {
  constructor() {
    super('new-service');
  }

  async initialize(): Promise<void> {
    logger.info(`${this.name} service initialized`);
    // Service initialization logic
  }

  async process(data: any): Promise<any> {
    // Business logic here
    return { processed: true, data };
  }
}

// Export for dependency injection
export default NewService;
```

### Adding a New Frontend Feature
```bash
# 1. Create feature structure
mkdir -p frontend/src/features/new-feature
cd frontend/src/features/new-feature

# 2. Create component
touch NewFeature.tsx
touch NewFeature.module.css
touch index.ts

# 3. Create hooks and utilities
mkdir hooks utils
touch hooks/useNewFeature.ts
touch utils/feature-helpers.ts
```

```typescript
// frontend/src/features/new-feature/NewFeature.tsx
import React from 'react';
import styles from './NewFeature.module.css';
import { useNewFeature } from './hooks/useNewFeature';

interface NewFeatureProps {
  userId: string;
  onComplete?: () => void;
}

export const NewFeature: React.FC<NewFeatureProps> = ({
  userId,
  onComplete
}) => {
  const { data, isLoading, error } = useNewFeature(userId);

  if (isLoading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.error}>{error.message}</div>;

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>New Feature</h2>
      {/* Feature implementation */}
    </div>
  );
};
```

### Module Communication Pattern
```typescript
// Example: Payment processing flow
// services/payments/src/processors/stripe.processor.ts
import { EventBus } from '@devgame/events';
import { NotificationService } from '@devgame/notifications';

export class StripeProcessor {
  constructor(
    private eventBus: EventBus,
    private notifications: NotificationService
  ) {}

  async processPayment(paymentData: PaymentData): Promise<PaymentResult> {
    // 1. Process payment with Stripe
    const stripeResult = await this.stripe.charges.create(paymentData);
    
    // 2. Emit payment event
    await this.eventBus.emit('payment.processed', {
      paymentId: stripeResult.id,
      amount: stripeResult.amount,
      userId: paymentData.userId
    });
    
    // 3. Send notifications
    await this.notifications.sendDiscord({
      channel: 'payments',
      message: `Payment ${stripeResult.id} processed`
    });
    
    return stripeResult;
  }
}
```

## 4. SKILLS USAGE

### Creating a New Skill
```bash
# 1. Create skill directory
mkdir -p skills/new-skill
cd skills/new-skill

# 2. Create skill definition
touch skill.json
touch index.js
touch README.md
```

```json
// skills/new-skill/skill.json
{
  "name": "video-processor",
  "version": "1.0.0",
  "description": "Process and optimize video assets",
  "inputs": {
    "videoUrl": {
      "type": "string",
      "description": "URL of video to process"
    },
    "quality": {
      "type": "string",
      "enum": ["low", "medium", "high"],
      "default": "medium"
    }
  },
  "outputs": {
    "processedUrl": {
      "type": "string",
      "description": "URL of processed video"
    },
    "metadata": {
      "type": "object",
      "description": "Video metadata"
    }
  },
  "dependencies": ["ffmpeg", "storage-service"]
}
```

```javascript
// skills/new-skill/index.js
module.exports = async function videoProcessor(inputs, context) {
  const { videoUrl, quality = 'medium' } = inputs;
  const { logger, storage } = context;
  
  logger.info(`Processing video: ${videoUrl} with quality: ${quality}`);
  
  // Download video
  const videoBuffer = await downloadVideo(videoUrl);
  
  // Process with ffmpeg
  const processedBuffer = await processVideo(videoBuffer, quality);
  
  // Upload to storage
  const processedUrl = await storage.upload(
    `processed/${Date.now()}.mp4`,
    processedBuffer
  );
  
  // Extract metadata
  const metadata = await extractMetadata(processedBuffer);
  
  return {
    processedUrl,
    metadata
  };
};
```

### Using Skills in Services
```typescript
// services/storage/src/video.service.ts
import { SkillRunner } from '@devgame/skills';

export class VideoService {
  private skillRunner: SkillRunner;

  constructor() {
    this.skillRunner = new SkillRunner();
  }

  async processVideoForWeb(videoUrl: string): Promise<ProcessedVideo> {
    // Run video processing skill
    const result = await this.skillRunner.run('video-processor', {
      videoUrl,
      quality: 'medium',
      targetFormat: 'webm'
    });

    // Store processing result
    await this.db.videoProcessings.create({
      data: {
        originalUrl: videoUrl,
        processedUrl: result.processedUrl,
        metadata: result.metadata
      }
    });

    return result;
  }
}
```

## 5. DEPLOYMENT & CI/CD

### Local Development
```bash
# Complete development stack
docker-compose -f docker-compose.dev.yml up -d

# Run tests
pnpm test:all
pnpm test:frontend
pnpm test:backend

# Build for production
pnpm build:all
```

### Production Deployment
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - postgres
      - redis

  websocket:
    build: ./services/websocket
    ports:
      - "3001:3001"
    environment:
      - REDIS_URL=${REDIS_URL}

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=devgame
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
```

### CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
name: Deploy devgame

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Type check
        run: pnpm type-check
      
      - name: Lint
        run: pnpm lint
      
      - name: Test
        run: pnpm test:ci
      
      - name: Build
        run: pnpm build:all

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production
        env:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          HOST: ${{ secrets.HOST }}
          USER: ${{ secrets.USER }}
        run: |
          echo "$SSH_PRIVATE_KEY" > private_key
          chmod 600 private_key
          ssh -o StrictHostKeyChecking=no -i private_key ${USER}@${HOST} "
            cd /opt/devgame &&
            git pull origin main &&
            docker-compose -f docker-compose.prod.yml up -d --build &&
            docker system prune -f
          "
```

### Monitoring & Observability
```typescript
// services/api-gateway/src/middleware/monitoring.ts
import { Request, Response, NextFunction } from 'express';
import { metrics } from '@devgame/monitoring';

export const monitoringMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now();
  
  // Track request
  metrics.increment('http.requests.total', {
    method: req.method,
    path: req.path,
    status_code: res.statusCode.toString()
  });
  
  // Measure response time
  res.on('finish', () => {
    const duration = Date.now() - start;
    metrics.histogram('http.response.time', duration, {
      method: req.method,
      path: req.path,
      status_code: res.statusCode.toString()
    });
    
    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request: ${req.method} ${req.path} took ${duration}ms`);
    }
  });
  
  next();
};
```

## 6. TROUBLESHOOTING

### Common Issues

**Database Connection Issues:**
```bash
# Check database status
pnpm db:status

# Reset development database
pnpm db:reset

# View database logs
docker logs devgame-postgres-1
```

**Memory Leaks in Video Player:**
```javascript
// frontend/src/components/VideoPlayer.tsx
useEffect(() => {
  const video = videoRef.current;
  
  // Cleanup function
  return () => {
    if (video) {
      video.pause();
      video.src = '';
      video.load();
    }
  };
}, []);
```

**WebSocket Connection Drops:**
```typescript
// frontend/src/hooks/useWebSocket.ts
const useWebSocket = (url: string) => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  
  useEffect(() => {
    const ws = new WebSocket(url);
    
    const heartbeat = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);
    
    const reconnect = () => {
      setTimeout(() => {
        console.log('Reconnecting WebSocket...');
        setSocket(new WebSocket(url));
      }, 1000);
    };
    
    ws.onclose = reconnect;
    
    setSocket(ws);
    
    return () => {
      clearInterval(heartbeat);
      ws.close();
    };
  }, [url]);
  
  return socket;
};
```

### Performance Optimization

**Video Loading Strategy:**
```html
<!-- index.html -->
<video 
  preload="metadata" 
  playsinline 
  muted 
  loop
  data-src="/assets/videos/hero-background.mp4"
  class="lazy-video"
>
  <source type="video/mp4">
</video>
```

```javascript
// assets/js/video-loader.js
const lazyLoadVideos = () => {
  const videoElements = document.querySelectorAll('.lazy-video');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const video = entry.target;
        const src = video.getAttribute('data-src');
        
        if (src && !video.src) {
          video.src = src;
          video.load();
        }
        
        observer.unobserve(video);
      }
    });
  }, {
    rootMargin: '50px'
  });
  
  videoElements.forEach(video => observer.observe(video));
};
```

## 7. SECURITY GUIDELINES

### API Security
```typescript
// api-gateway/src/middleware/security.ts
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

export const securityMiddleware = [
  // HTTP headers
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https://*.devgame.com"],
        mediaSrc: ["'self'", "https://*.devgame.com"]
      }
    }
  }),
  
  // Rate limiting
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
  }),
  
  // CORS configuration
  (req: Request, res: Response, next: NextFunction) => {
    res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
  }
];
```

### Payment Security
```typescript
// services/payments/src/security/validator.ts
import Stripe from 'stripe';

export class PaymentValidator {
  private stripe: Stripe;
  
  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  
  async validateWebhook(
    signature: string,
    body: string | Buffer
  ): Promise<Stripe.Event> {
    return this.stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  }
  
  async sanitizePaymentData(data: any): Promise<SanitizedPaymentData> {
    // Remove sensitive information
    const { cardNumber, cvv, ...sanitized