# PULSE - Project Tactical Log
**Project:** Chat SaaS (AI-First Human Fallback)  
**Lead:** Senior Lead Developer  
**Date:** 2024-01-15  
**Status:** Architectural Planning → Initial Implementation  

---

## 1. CURRENT ARCHITECTURAL STATUS

### DECIDED & LOCKED
- **Core Stack:** Convex (DB/Backend), React (Frontend), Custom Auth
- **Architecture Pattern:** Pentagon 5-Level (Gateway → Transmission → Substation → Processing → Storage)
- **Real-time Layer:** Convex + WebSockets for Transmission level
- **File Storage:** Cloudflare R2 for audio recordings
- **AI Integration:** External API (OpenAI/Anthropic) for initial MVP, with intent to build fine-tuned models
- **Deployment:** Vercel for frontend, Convex cloud for backend

### PENDING DECISIONS
- **Specific AI Provider & Model:** Need cost/performance analysis for sub-100ms requirement
- **Human Escalation Notification System:** Push (Firebase/OneSignal) vs. Email vs. WebSocket
- **Memory Vector Database:** Pinecone vs. pgvector vs. custom Convex solution
- **Audio Transcription Service:** Whisper API vs. AssemblyAI vs. building our own
- **Monitoring Stack:** Datadog vs. Sentry vs. custom Convex analytics

---

## 2. KEY TECHNICAL DECISIONS FROM BLUEPRINT

### 1. **Convex as Unified Backend**
**Choice:** Using Convex for database, real-time updates, and server functions  
**Justification:** 
- Eliminates backend/frontend synchronization complexity
- Built-in real-time subscriptions match our <50ms update requirement
- TypeScript end-to-end reduces cognitive load
- Scales automatically to 10K+ concurrent conversations
- **Trade-off:** Vendor lock-in, but development speed critical for MVP

### 2. **Custom Authentication Layer**
**Choice:** Building auth on top of Convex rather than using Auth0/Clerk  
**Justification:**
- Need fine-grained control over session management (admin vs. end-user)
- Widget must support anonymous users + authenticated business users
- Custom JWT validation allows for flexible permission schemes
- **Trade-off:** More initial work, but avoids recurring costs and limitations

### 3. **Client-Side Audio Processing**
**Choice:** Record audio in widget → upload to R2 → transcribe server-side  
**Justification:**
- Avoids streaming audio to server (reduces bandwidth costs)
- R2 provides zero-egress costs for transcription service access
- Client-side recording gives user immediate feedback
- **Trade-off:** Larger initial payload, but better user experience

### 4. **AI-First with Human Fallback Pipeline**
**Choice:** All messages go through AI first, human only on low confidence  
**Justification:**
- Achieves sub-100ms response time (AI faster than human typing)
- Every human response becomes training data (flywheel effect)
- Reduces human operator workload by ~70% (based on industry data)
- **Trade-off:** More complex routing logic, but core competitive advantage

### 5. **Pentagon Architecture for Enterprise Scaling**
**Choice:** 5 distinct layers instead of monolithic or microservices  
**Justification:**
- Clear separation of concerns as we scale team
- Each layer can be scaled independently (Transmission needs most resources)
- Enables future multi-region deployment
- **Trade-off:** Initial overhead, but prevents rewrite at 100 customers

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### HIGH RISK
1. **Sub-100ms AI Response Time**
   - Unknown: Can we achieve this with external API calls + our processing?
   - Need to test: OpenAI turbo models vs. Anthropic Claude Instant
   - Mitigation: Consider edge functions for AI calls, pre-warming connections

2. **Convex Performance at Scale**
   - Unknown: How does Convex behave with 10K concurrent WebSocket connections?
   - Need to test: Maximum queries per second, document size limits
   - Mitigation: Early load testing with k6, have fallback to raw WebSockets

3. **Audio Sync in Real-time**
   - Unknown: Keeping audio playback synchronized with text transcript updates
   - Challenge: Network latency, different playback speeds
   - Mitigation: Implement audio chunking with sequence numbers

### MEDIUM RISK
4. **Memory Training Loop Implementation**
   - Unknown: Best approach for converting human responses to AI training data
   - Challenge: Avoiding bias amplification, ensuring data privacy
   - Need: Vector embedding strategy, similarity search performance

5. **Widget Context Capture**
   - Unknown: How much page context can we capture without performance impact?
   - Challenge: Different SPAs (React, Vue, Angular, vanilla)
   - Need: Lightweight DOM observer that doesn't break customer sites

6. **Cross-Platform Mobile Support**
   - Unknown: Audio recording compatibility across iOS/Android browsers
   - Challenge: Safari restrictions, permission handling
   - Need: Progressive enhancement approach

---

## 4. NEXT ACTIONS

### **Step 1: Spike & Validate (Week 1)**
- [ ] Set up Convex test project with 100 simulated concurrent conversations
- [ ] Benchmark AI API response times (OpenAI vs. Anthropic vs. Cohere)
- [ ] Create prototype audio recording → R2 → transcription flow
- [ ] **Deliverable:** Technical feasibility report with recommended providers

### **Step 2: Core Pipeline (Week 2-3)**
- [ ] Implement Level 1 (Gateway): AuthManager + SecurityFilter
- [ ] Build Level 2 (Transmission): EventBus with Convex subscriptions
- [ ] Create basic Level 3 (Substation): MessageRouter for AI/Human decisions
- [ ] **Deliverable:** End-to-end message flow (user → AI → response) without UI

### **Step 3: Widget Foundation (Week 4)**
- [ ] Create TypeScript SDK with initialization and configuration
- [ ] Build bubble UI with customizable colors/avatar
- [ ] Implement basic context capture (URL, page title, timestamp)
- [ ] **Deliverable:** Installable widget that can be added to any HTML page

---

## IMMEDIATE BLOCKERS
1. **Team Formation:** Need frontend specialist for widget, AI engineer for pipeline
2. **Budget Approval:** AI API costs estimated at $2K/month for development
3. **Legal Review:** Data processing agreements for audio transcription

**Next Pulse Update:** After Step 1 completion (feasibility report)