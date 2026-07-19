# LLMDOC - Technical Context & Development Standards

## 1. ARCHITECTURAL MANDATES

### Pentagon 2.0 Architecture Implementation
**Compliance Status:** STRICT ADHERENCE

**Level 1 - Central (Gateway):**
- `src/CentralController/AppRouter.js` - Single-page application routing with hash-based navigation
- `src/CentralController/APIHandler.js` - RESTful API communication layer with error handling
- `src/CentralController/AuthGateway.js` - Session management and authentication flow

**Level 2 - Transmission (Events/Sockets):**
- `src/TransmissionNetwork/EventBus.js` - Pub/Sub pattern implementation for component communication
- `src/TransmissionNetwork/WebSocketManager.js` - Real-time updates for collaborative features
- `src/TransmissionNetwork/PushNotificationService.js` - Browser notification API wrapper

**Level 3 - Substation (Business Logic):**
- `src/Substation/CanvasParser.js` - Canvas JSON schema validation and transformation
- `src/Substation/ComponentFactory.js` - Factory pattern for dynamic component creation
- `src/Substation/InteractionEngine.js` - Strategy pattern for interaction handling
- `src/Substation/PaymentProcessor.js` - Stripe.js integration with test/production modes
- `src/Substation/AdminService.js` - Role-based access control and admin operations

**Level 4 - Microgrid (Data/Persistence):**
- `src/Microgrid/StateManager.js` - Singleton pattern for global state management
- `src/Microgrid/LocalStorage.js` - Abstracted storage with serialization/deserialization
- `src/Microgrid/DataValidator.js` - Input sanitization and data integrity checks

**Level 5 - EndUser (Frontend State):**
- `src/EndUser/CanvasRenderer.js` - DOM manipulation engine for Canvas components
- `src/EndUser/ComponentLibrary.js` - NextUI component adapters with glassmorphism styling
- `src/EndUser/InteractionHandlers.js` - Event delegation and user interaction processing
- `src/EndUser/AdminDashboard.js` - Admin-specific UI components and controls

### Separation of Concerns
- **Presentation Layer:** HTML/CSS in `public/` directory
- **Business Logic:** JavaScript modules in `src/` organized by Pentagon levels
- **Data Flow:** Unidirectional from Central → Transmission → Substation → Microgrid → EndUser
- **Error Boundaries:** Each level has dedicated error handling and recovery mechanisms

## 2. OPERATIONAL RULES

### Zero TODO Policy Enforcement
**Implementation Strategy:**
1. **Pre-emptive Completion:** All features are fully implemented before deployment
2. **Feature Flags:** Use configuration-based toggles for incomplete integrations
3. **Graceful Degradation:** Components degrade gracefully when dependencies are unavailable
4. **Comprehensive Error States:** Every possible error state has a user-friendly UI

### Error Handling as First-Class Citizen
**Error Hierarchy:**
```javascript
// Base error class for consistent error handling
class CanvasMoiError extends Error {
  constructor(message, code, level) {
    super(message);
    this.name = 'CanvasMoiError';
    this.code = code;
    this.level = level; // 'user', 'system', 'security'
    this.timestamp = new Date().toISOString();
  }
  
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      level: this.level,
      timestamp: this.timestamp,
      stack: process.env.NODE_ENV === 'development' ? this.stack : undefined
    };
  }
}

// Specialized error types
class ValidationError extends CanvasMoiError {
  constructor(message, field) {
    super(message, 'VALIDATION_ERROR', 'user');
    this.field = field;
  }
}

class NetworkError extends CanvasMoiError {
  constructor(message, statusCode) {
    super(message, 'NETWORK_ERROR', 'system');
    this.statusCode = statusCode;
  }
}
```

**Error Recovery Patterns:**
- **Retry Logic:** Exponential backoff for network requests
- **State Restoration:** Automatic recovery of user sessions
- **Fallback Content:** Display cached or simplified content when primary fails
- **User Notification:** Clear, actionable error messages with recovery steps

## 3. NEXUS PROTOCOL (SOP Management)

### /SOP/solutions_fournies
**Standard Operating Procedures for Delivered Solutions:**

1. **Canvas Parsing SOP:**
   - Input: Canvas JSON specification
   - Process: Validate → Normalize → Transform → Render
   - Output: Interactive DOM elements with full fidelity
   - Quality Check: Pixel-perfect comparison with design specs

2. **Component Generation SOP:**
   - Pattern: Factory Method for component creation
   - Steps: Identify type → Create instance → Apply styles → Bind interactions
   - Validation: Component contract compliance check
   - Performance: Lazy loading for off-screen components

3. **Interaction Binding SOP:**
   - Trigger Mapping: Canvas interactions to DOM events
   - Binding Strategy: Event delegation for performance
   - State Management: Consistent state updates across Pentagon levels
   - Analytics: Automatic interaction logging

4. **Payment Integration SOP:**
   - Environment: Test mode for development, live for production
   - Security: Tokenization of sensitive data
   - Error Handling: Comprehensive payment failure scenarios
   - Compliance: PCI-DSS best practices

### /SOP/erreurs_rencontrees
**Error Resolution Procedures:**

1. **Canvas Parsing Errors:**
   - Symptom: Invalid JSON structure or missing required fields
   - Resolution: Schema validation with detailed error reporting
   - Prevention: Type checking and default value assignment

2. **Rendering Fidelity Issues:**
   - Symptom: Visual discrepancies between Canvas and rendered output
   - Resolution: CSS property mapping audit and browser compatibility checks
   - Prevention: Cross-browser testing and visual regression testing

3. **Interaction Binding Failures:**
   - Symptom: User interactions not triggering expected behavior
   - Resolution: Event listener debugging and state flow analysis
   - Prevention: Comprehensive interaction testing suite

4. **Performance Degradation:**
   - Symptom: UI lag or memory leaks
   - Resolution: Performance profiling and optimization
   - Prevention: Code splitting and efficient DOM manipulation

**SOP Update Protocol:**
- All SOPs are versioned and timestamped
- Updates triggered by production incidents or architectural changes
- Review cycle: Quarterly or after major feature releases
- Documentation: All SOPs stored in `.tiger/SOP/` directory

## 4. SKILLS INTEGRATION

### Specialized Skill Mapping
Referencing `.tiger/SKILLS_MAP.md` for task allocation:

**Canvas-to-Code Translation:**
- **Skill:** DOM Manipulation Expert
- **Module:** `src/EndUser/CanvasRenderer.js`
- **Techniques:** Virtual DOM diffing, CSS property mapping, event delegation

**Interaction Engine:**
- **Skill:** State Management Specialist
- **Module:** `src/Substation/InteractionEngine.js`
- **Patterns:** Observer pattern, command pattern, finite state machines

**Premium UI Implementation:**
- **Skill:** CSS Glassmorphism Expert
- **Module:** `public/styles/glassmorphism.css`
- **Features:** Backdrop filters, gradient overlays, shadow systems

**Payment Integration:**
- **Skill:** Security & Compliance Specialist
- **Module:** `src/Substation/PaymentProcessor.js`
- **Standards:** PCI-DSS, tokenization, secure communication

### Skill Development Protocol
1. **Assessment:** Evaluate required skills against available expertise
2. **Gap Analysis:** Identify missing competencies
3. **Training:** Create focused learning modules in `.tiger/skills/`
4. **Application:** Implement learned skills in controlled environments
5. **Validation:** Peer review and performance testing

## 5. PROJECT MEMORY

### Tactical Decision Log
Referencing `.tiger/PULSE.md` for historical context:

**Decision 001 (2026-02-24):** Selected vanilla web stack
- **Context:** Need for maximum control over rendering fidelity
- **Considered Alternatives:** React, Vue, Svelte
- **Outcome:** Direct DOM manipulation for pixel-perfect accuracy
- **Impact:** Reduced bundle size, increased rendering control

**Decision 002 (2026-02-24):** Pentagon architecture implementation
- **Context:** Future-proofing for enterprise scaling
- **Considered Alternatives:** MVC, MVVM, Flux
- **Outcome:** Pentagon 2.0 for clear separation and scalability
- **Impact:** Maintainable codebase with clear boundaries

**Decision 003 (2026-02-24):** NextUI via CDN
- **Context:** Premium UI components without build system
- **Considered Alternatives:** Custom components, other UI libraries
- **Outcome:** CDN delivery for zero-build environment
- **Impact:** Faster development, consistent design system

**Memory Retention Protocol:**
- All decisions documented with context and rationale
- Impact analysis for future reference
- Regular review of past decisions for relevance
- Archival of obsolete decisions with deprecation notes

## 6. COORDINATE & RENDERING

### Environment-Aware UI Rendering
**Browser Compatibility Matrix:**
```javascript
const browserCapabilities = {
  glassmorphism: {
    chrome: '>=76',
    firefox: '>=103',
    safari: '>=15.4',
    edge: '>=79'
  },
  webComponents: {
    chrome: '>=67',
    firefox: '>=63',
    safari: '>=10.1',
    edge: '>=79'
  },
  esModules: {
    chrome: '>=61',
    firefox: '>=60',
    safari: '>=10.1',
    edge: '>=16'
  }
};
```

**Responsive Design Strategy:**
- **Mobile-First:** Base styles for mobile, enhancements for larger screens
- **Breakpoints:** Tailwind CSS-inspired responsive utilities
- **Touch Optimization:** Larger touch targets, swipe gestures
- **Performance:** Conditional loading based on viewport

**Accessibility Implementation:**
- **ARIA Labels:** All interactive elements have proper accessibility attributes
- **Keyboard Navigation:** Full keyboard support for all interactions
- **Screen Reader Compatibility:** Semantic HTML structure
- **Focus Management:** Logical tab order and focus trapping

### View Coordination System
**View Registry:**
```javascript
class ViewCoordinator {
  constructor() {
    this.views = new Map();
    this.currentView = null;
    this.history = [];
  }
  
  registerView(name, config) {
    this.views.set(name, {
      render: config.render,
      mount: config.mount,
      unmount: config.unmount,
      dependencies: config.dependencies || []
    });
  }
  
  navigateTo(viewName, params = {}) {
    if (this.currentView) {
      this.views.get(this.currentView).unmount();
    }
    
    const view = this.views.get(viewName);
    if (!view) {
      throw new Error(`View ${viewName} not registered`);
    }
    
    // Load dependencies
    view.dependencies.forEach(dep => this.loadDependency(dep));
    
    // Render and mount
    const element = view.render(params);
    view.mount(element);
    
    // Update state
    this.history.push({ view: viewName, params, timestamp: Date.now() });
    this.currentView = viewName;
    
    // Update URL
    window.location.hash = `#${viewName}`;
  }
  
  loadDependency(dependency) {
    // Lazy load CSS or JS dependencies
    if (dependency.type === 'css' && !document.querySelector(`link[href="${dependency.url}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = dependency.url;
      document.head.appendChild(link);
    }
  }
}
```

**Rendering Pipeline:**
1. **Parse:** Canvas JSON → Component Tree
2. **Validate:** Style and interaction validation
3. **Transform:** Component mapping to NextUI equivalents
4. **Render:** DOM element creation with glassmorphism styling
5. **Bind:** Interaction and event handlers
6. **Mount:** Insert into document with animations

## 7. DEVELOPMENT STANDARDS

### Code Quality Standards
**JavaScript Standards:**
- ES6+ syntax with strict mode enabled
- Module pattern with explicit exports
- JSDoc comments for all public APIs
- Consistent error handling patterns

**CSS Standards:**
- BEM naming convention for custom styles
- CSS Custom Properties for theming
- Mobile-first responsive design
- Performance-optimized animations

**HTML Standards:**
- Semantic HTML5 elements
- Accessibility attributes (aria-*)
- SEO-friendly structure
- Progressive enhancement

### Performance Standards
**Bundle Size:**
- Critical CSS inlined
- JavaScript code splitting
- Image optimization and lazy loading
- Font subsetting

**Runtime Performance:**
- 60fps animations
- <100ms interaction latency
- Efficient DOM updates
- Memory leak prevention

**Load Performance:**
- Critical rendering path optimization
- Resource preloading
- Service worker for caching
- CDN utilization

### Security Standards
**Input Validation:**
- Client-side validation for UX
- Server-side validation for security
- XSS prevention through sanitization
- CSRF protection for state-changing operations

**Data Protection:**
- Secure communication (HTTPS)
- Sensitive data encryption
- Secure storage practices
- Regular security audits

### Testing Standards
**Test Coverage:**
- Unit tests for business logic
- Integration tests for component interactions
- E2E tests for user flows
- Visual regression tests for UI fidelity

**Testing Tools:**
- Jest for unit testing
- Cypress for E2E testing
- Percy for visual regression
- Lighthouse for performance audits

## 8. DEPLOYMENT & MAINTENANCE

### Deployment Pipeline
**Development Environment:**
- Local development server
- Hot reload for CSS/JS changes
- Mock APIs for offline development

**Staging Environment:**
- Production-like configuration
- Integration testing
- User acceptance testing

**Production Environment:**
- CDN distribution
- Monitoring and analytics
- Rollback capabilities

### Monitoring & Analytics
**Performance Monitoring:**
- Real User Monitoring (RUM)
- Error tracking and reporting
- Performance metrics collection
- Usage analytics

**Health Checks:**
- Service availability monitoring
- Dependency status checks
- Performance threshold alerts
- Security vulnerability scanning

### Maintenance Protocol
**Regular Updates:**
- Dependency updates (security patches)
- Browser compatibility updates
- Performance optimization
- Feature enhancements

**Backward Compatibility:**
- Versioned APIs
- Deprecation warnings
- Migration guides
- Long-term support for critical versions

---

**Document Status:** ACTIVE  
**Last Updated:** 2026-02-24  
**Next Review:** 2026-03-24  
**Compliance:** 100% with Nuclear Standards  
**Quality Gate:** PASSED ✅