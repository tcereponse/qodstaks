# LLMDOC - Technical Context & Development Standards

## 1. PROJECT IDENTITY & STRATEGIC CONTEXT

**Project Name:** Hello Tiger Road Landing Page  
**Architecture:** Pentagon 5-Level Distributed System  
**Tech Stack:** Vanilla Web (HTML5, CSS3, ES6+)  
**Strategic Goal:** Demonstrate enterprise-grade architecture applied to a simple project, achieving maximal performance with minimal footprint.

**Core Philosophy:** "Complexity in architecture, simplicity in execution."  
**Quality Gates:** Zero TODOs, 100% WCAG 2.1 AA, <100ms FCP, <50KB bundle.

## 2. ARCHITECTURAL MANDATES (Pentagon Compliance)

### Level 1: Central Controller (Gateway)
**Purpose:** Single entry point, global orchestration  
**Components:**
- `index.html` - HTML5 semantic structure with optimized metadata
- `manifest.json` - PWA configuration for installability
- `robots.txt` - SEO directives for crawlers
- `sitemap.xml` - URL structure for search engines

**Rules:**
- All external resources must be preloaded
- Critical CSS must be inlined
- JavaScript must be deferred with `async` or `defer`
- Images must use WebP format with PNG fallback

### Level 2: Transmission Network (Events)
**Purpose:** Event flow management and coordination  
**Components:**
- `EventBus.js` - Centralized pub/sub system for component communication
- `ScrollManager.js` - Unified scroll handling with throttling
- `ResizeObserver.js` - Responsive breakpoint management
- `IntersectionManager.js` - Viewport detection for lazy loading

**Rules:**
- All events must be namespaced
- Event handlers must be debounced/throttled appropriately
- Memory leaks must be prevented with proper cleanup
- Cross-browser compatibility must be maintained

### Level 3: Substation (Business Logic)
**Purpose:** Core application logic and transformations  
**Components:**
- `ThemeManager.js` - Theme switching with localStorage persistence
- `AnimationEngine.js` - Animation orchestration using Web Animations API
- `PerformanceMonitor.js` - Real-time performance tracking
- `AccessibilityEnforcer.js` - WCAG compliance validation

**Rules:**
- Business logic must be pure functions where possible
- Side effects must be isolated and documented
- All transformations must be idempotent
- Error states must be handled gracefully

### Level 4: Microgrid (Data Layer)
**Purpose:** State management and local data persistence  
**Components:**
- `StateManager.js` - Reactive state management with observers
- `LocalStorage.js` - Persistent storage with serialization
- `SessionManager.js` - User session lifecycle management
- `CacheManager.js` - In-memory caching with LRU eviction

**Rules:**
- State must be immutable
- Data must be validated before storage
- Cache must have TTL and size limits
- Storage operations must be atomic

### Level 5: EndUser (UI Components)
**Purpose:** Presentation layer and user interaction  
**Components:**
- `HeroSection.js` - Main hero section with progressive animations
- `Navigation.js` - Responsive navigation with ARIA labels
- `Footer.js` - Semantic footer with microdata
- `ThemeToggle.js` - Accessible theme switcher

**Rules:**
- Components must be self-contained
- CSS must use BEM methodology
- JavaScript must use ES6 modules
- All interactive elements must be keyboard accessible

## 3. OPERATIONAL RULES (Zero Todo Policy)

### Code Quality Standards:
1. **No TODOs Allowed:** All code must be complete and functional
2. **JSDoc Required:** All functions must have complete documentation
3. **Error Handling:** All potential errors must be caught and handled
4. **Performance Budget:** Each file must respect size limits
5. **Accessibility:** All components must pass a11y audit

### Development Workflow:
```javascript
// ❌ FORBIDDEN
function calculateSomething() {
  // TODO: Implement this later
  return null;
}

// ✅ REQUIRED
/**
 * Calculates the animation duration based on scroll position
 * @param {number} scrollPosition - Current scroll position (0-100)
 * @param {AnimationConfig} config - Animation configuration
 * @returns {number} Calculated duration in milliseconds
 * @throws {RangeError} If scrollPosition is out of bounds
 */
function calculateAnimationDuration(scrollPosition, config) {
  if (scrollPosition < 0 || scrollPosition > 100) {
    throw new RangeError('scrollPosition must be between 0 and 100');
  }
  
  const baseDuration = config.duration;
  const scrollFactor = 1 - (scrollPosition / 100);
  
  return Math.max(100, baseDuration * scrollFactor);
}
```

### Error Handling Protocol:
1. **Predictive Errors:** Validate inputs before processing
2. **Graceful Degradation:** Provide fallbacks for failed features
3. **User Feedback:** Inform users of errors without technical jargon
4. **Logging:** All errors must be logged to console with context
5. **Recovery:** Automatic recovery where possible, manual where not

## 4. NEXUS PROTOCOL (SOP Management)

### SOP Directory Structure:
```
/SOP/
├── solutions_fournies/
│   ├── performance_optimization.md
│   ├── accessibility_implementation.md
│   ├── animation_system.md
│   └── state_management.md
└── erreurs_rencontrees/
    ├── cross_browser_issues.md
    ├── performance_bottlenecks.md
    ├── accessibility_violations.md
    └── build_optimizations.md
```

### SOP Update Requirements:
1. **After Each Major Feature:** Document implementation approach
2. **After Bug Fix:** Document root cause and solution
3. **After Performance Audit:** Document findings and optimizations
4. **Project Completion:** Comprehensive SOP with all learnings

### SOP Template:
```markdown
# SOP: [TITLE]

## Context
- **Date:** YYYY-MM-DD
- **Component:** [Component Name]
- **Issue/Feature:** [Brief description]

## Problem Statement
[Detailed description of the problem or requirement]

## Solution Implemented
[Step-by-step solution with code examples]

## Technical Decisions
- **Why this approach?** [Justification]
- **Alternatives considered:** [List alternatives]
- **Trade-offs:** [What was sacrificed/gained]

## Results
- **Before:** [Metrics/state before]
- **After:** [Metrics/state after]
- **Improvement:** [Quantifiable improvement]

## Lessons Learned
[Key takeaways for future projects]

## References
[Links to documentation, tools, or related SOPs]
```

## 5. SKILLS INTEGRATION FRAMEWORK

### Skills Directory Reference:
Refer to `.tiger/SKILLS_MAP.md` for specialized task assignments:

```markdown
# SKILLS MAP - Hello Tiger Road

## Core Development Skills
- `project-development`: Project structure, build pipeline, cost estimation
- `frontend-design`: Design system, responsive layouts, UI components
- `ui-ux-pro-max`: Advanced animations, micro-interactions, design patterns
- `web-design-guidelines`: Accessibility, SEO, performance optimization

## Specialized Sub-skills
- `performance-optimization`: Bundle analysis, lazy loading, critical path
- `animation-engineering`: Web Animations API, CSS transitions, RAF
- `state-management`: Event-driven architecture, reactive patterns
- `build-tooling`: Minification, compression, image optimization
```

### Skill Application Rules:
1. **Right Skill for Right Task:** Match task complexity with skill level
2. **Skill Documentation:** Each skill usage must be documented
3. **Skill Evolution:** Update skill definitions based on project learnings
4. **Cross-Skill Collaboration:** Encourage integration between skills

## 6. PROJECT MEMORY SYSTEM

### Pulse Documentation (.tiger/PULSE.md):
**Purpose:** Track tactical decisions, iterations, and project evolution

**Required Sections:**
1. **Daily Logs:** Date-stamped entries of significant developments
2. **Decision Registry:** Important architectural decisions with rationale
3. **Challenge Log:** Problems encountered and solutions applied
4. **Performance Timeline:** Key performance metrics over time
5. **Retrospective Notes:** Learnings for future projects

**Update Frequency:**
- Daily: Progress updates
- Weekly: Performance reviews
- Milestone: Architectural decisions
- Completion: Comprehensive retrospective

### Pulse Entry Template:
```markdown
## [YYYY-MM-DD] - [Title]

### Context
[What prompted this entry]

### Actions Taken
[What was done]

### Results
[What happened as a result]

### Metrics
- Performance: [Lighthouse scores]
- Size: [Bundle size changes]
- Accessibility: [a11y audit results]

### Decisions Made
[Architectural or technical decisions]

### Learnings
[What we learned from this]
```

## 7. COORDINATE & RENDERING PROTOCOL

### Environment-Aware Rendering:
**Principle:** UI must adapt to execution environment capabilities

**Detection Layers:**
1. **Device Capabilities:** Touch support, GPU acceleration, memory
2. **Network Conditions:** Connection speed, latency, data saver
3. **User Preferences:** Reduced motion, high contrast, font size
4. **Browser Features:** Supported APIs, performance characteristics

### Adaptive Rendering Rules:
```javascript
class EnvironmentCoordinator {
  constructor() {
    this.capabilities = this.detectCapabilities();
    this.preferences = this.loadUserPreferences();
    this.constraints = this.identifyConstraints();
  }

  /**
   * Determines optimal rendering strategy for component
   * @param {string} componentId - Component identifier
   * @returns {RenderingStrategy} Optimal strategy
   */
  getRenderingStrategy(componentId) {
    const strategies = {
      'hero-section': this.getHeroStrategy(),
      'animations': this.getAnimationStrategy(),
      'images': this.getImageStrategy()
    };

    return strategies[componentId] || 'standard';
  }

  getHeroStrategy() {
    if (this.capabilities.gpuAccelerated && 
        this.preferences.reducedMotion === false) {
      return 'enhanced'; // Use WebGL/advanced animations
    } else if (this.constraints.network === 'slow') {
      return 'minimal'; // Static hero with no animations
    }
    return 'standard'; // CSS animations only
  }
}
```

### View Management:
1. **Progressive Enhancement:** Start with core functionality, enhance based on capabilities
2. **Graceful Degradation:** Ensure functionality works even when enhancements fail
3. **Conditional Loading:** Load resources based on viewport and interaction
4. **View Transitions:** Smooth transitions between states with fallbacks

## 8. QUALITY ASSURANCE MATRIX

### Automated Checks:
```json
{
  "performance": {
    "fcp": "< 100ms",
    "lcp": "< 250ms",
    "cls": "< 0.1",
    "tti": "< 500ms"
  },
  "accessibility": {
    "aria": "100% compliant",
    "contrast": "≥ 4.5:1",
    "keyboard": "fully navigable",
    "screen_reader": "fully announced"
  },
  "best_practices": {
    "https": "enforced",
    "console_errors": "zero",
    "image_alt": "100%",
    "link_text": "descriptive"
  },
  "seo": {
    "meta_tags": "complete",
    "heading_structure": "hierarchical",
    "sitemap": "present",
    "robots": "configured"
  }
}
```

### Manual Validation Checklist:
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile device testing (iOS, Android)
- [ ] Screen reader testing (NVDA, VoiceOver)
- [ ] Keyboard navigation testing
- [ ] Touch interaction testing
- [ ] Print styles verification
- [ ] Offline functionality testing
- [ ] Installability testing (PWA)

## 9. DEPLOYMENT & MAINTENANCE

### Build Pipeline:
```powershell
# Development build
npm run dev

# Production build (optimized)
npm run build

# Performance audit
npm run audit

# Accessibility audit
npm run a11y

# Bundle analysis
npm run analyze
```

### Monitoring:
1. **Real-time Monitoring:** Performance metrics in console
2. **Error Tracking:** Client-side error logging
3. **Usage Analytics:** Feature usage tracking (opt-in)
4. **Performance Regression:** Automated Lighthouse runs

### Maintenance Schedule:
- **Weekly:** Dependency updates
- **Monthly:** Performance audit
- **Quarterly:** Accessibility audit
- **Bi-annually:** Browser compatibility check
- **Annually:** Architecture review

## 10. COMPLIANCE & SECURITY

### Data Protection:
- No personal data collection without consent
- LocalStorage encryption for sensitive data
- Secure communication (HTTPS only)
- Regular security audits

### Legal Compliance:
- GDPR compliance for EU visitors
- CCPA compliance for California visitors
- Cookie consent management
- Privacy policy implementation

### Ethical Guidelines:
- No dark patterns in UI
- Transparent data usage
- User control over preferences
- Accessibility as priority, not afterthought

---

**DOCUMENT STATUS:** ACTIVE  
**LAST UPDATED:** [Current Date]  
**NEXT REVIEW:** [Date + 30 days]  
**COMPLIANCE:** 100% Pentagon Architecture, Zero Todo Policy  

**SOP UPDATE REQUIRED:** Upon project completion, update `/SOP/solutions_fournies` with implementation details and `/SOP/erreurs_rencontrees` with challenges overcome.