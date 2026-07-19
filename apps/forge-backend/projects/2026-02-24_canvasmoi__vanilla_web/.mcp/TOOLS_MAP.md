# MCP Tools Map

## Pentagon Architecture 2.0 Integration

### Level 1: Central (Gateway)
- **filesystem:read** - Read router configurations and entry points
- **filesystem:write** - Update API handlers and auth gateways
- **web-search:search** - Research routing patterns and authentication strategies

### Level 2: Transmission (Events/Sockets)
- **filesystem:read/write** - Access event bus and WebSocket implementations
- **postgres:query** - Store/retrieve real-time connection data
- **web-search:search** - Research WebSocket best practices and push notification services

### Level 3: Substation (Business Logic)
- **canvas-parser:parse** - Parse Canvas JSON specifications
- **component-factory:generate** - Generate NextUI components with Framer Motion
- **filesystem:read/write** - Access business logic modules
- **postgres:query** - Store/retrieve business rules and validation logic
- **web-search:search** - Research Stripe integration patterns and admin UI best practices

### Level 4: Microgrid (Data/Persistence)
- **filesystem:read/write** - Access state management and data validation modules
- **postgres:query** - Execute data operations and validations
- **web-search:search** - Research state management patterns and data persistence strategies

### Cross-Level Operations
- **filesystem:list** - Navigate Pentagon architecture directory structure
- **filesystem:stat** - Check file metadata and dependencies
- **postgres:describe** - Understand database schema for all levels
- **web-search:search** - Research Pentagon architecture patterns and scalability solutions

## Project-Specific Tool Mappings

### Canvas-to-Code Translation
- **canvas-parser:parse** → Parse Canvas JSON
- **component-factory:generate** → Generate corresponding UI components
- **filesystem:write** → Save generated code to appropriate Pentagon levels

### Interaction Implementation
- **filesystem:read** → Read interaction definitions from Canvas
- **postgres:query** → Store/retrieve interaction state
- **component-factory:generate** → Create interactive components

### Premium UI Integration
- **web-search:search** → Research NextUI and Framer Motion patterns
- **filesystem:read** → Access existing UI component libraries
- **component-factory:generate** → Apply glassmorphism and dark theme

### Feature Implementation
- **web-search:search** → Research Stripe, push notifications, admin UI
- **postgres:query** → Handle payment and notification data
- **filesystem:write** → Implement feature modules across Pentagon levels

### Performance & Scalability
- **filesystem:stat** → Monitor file sizes and dependencies
- **postgres:explain** → Analyze query performance
- **web-search:search** → Research Pentagon scaling strategies