# Scoreboard Module — Architecture Specification

> Version: 1.3.0 | Status: RFC  
> **Target Scale:** < 1,000 concurrent requests/second

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Event-Driven Integration (Loose Coupling)](#3-event-driven-integration-loose-coupling)
4. [Component Breakdown](#4-component-breakdown)
5. [Data Flow (Synchronous Write)](#5-data-flow-synchronous-write)
6. [Database Schema](#6-database-schema)
7. [Scaling Considerations](#7-scaling-considerations)
8. [Security Threat Model](#8-security-threat-model)

---

## 1. Problem Statement

We need a real-time leaderboard that:
- Displays the **top 10 users** by score at all times.
- Reflects score changes **instantly** across all connected clients.
- Accepts score increments **only from authorized actions**.
- Is highly **adaptable** to changing business APIs (users doing almost *any* action can trigger a score update).
- Operates efficiently and safely for traffic under **1,000 concurrent requests/second**.

---

## 2. High-Level Architecture

Since our traffic is comfortably under 1,000 concurrent requests/second, we adopt **Approach 1: Synchronous Write**. This approach guarantees strong data consistency with minimal operational complexity. Every score update writes directly to PostgreSQL as the primary source of truth, updates the Redis cache, and immediately pushes a WebSocket update.

To handle continuous business API changes ("users doing anything can update the score" without requiring massive refactors), we introduce an **Event-Driven layer**. Core API modules do not call the Scoreboard module directly, they simply emit internal system events.

```text
                     ┌─────────────────────────────────────────────────────────┐
                     │                    CLIENT (Browser)                     │
                     │                                                         │
                     │  ┌──────────────┐        ┌───────────────────────────┐  │
                     │  │  Scoreboard  │◄──WS───│   WebSocket Client        │  │
                     │  │  View        │  push  │   (Score Payload)         │  │
                     │  └──────────────┘        └───────────────────────────┘  │
                     │                                                         │
                     │  ┌──────────────┐                                       │
                     │  │  Action      │─────── POST /api/any-business-action ─►
                     │  └──────────────┘                                       │
                     └───────────────────────────┬─────────────────────────────┘
                                                 │
                                    ┌────────────▼──────────────┐
                                    │     API Gateway /          │
                                    │     Load Balancer          │
                                    └────────────┬──────────────┘
                                                 │
                     ┌───────────────────────────▼───────────────────────────┐
                     │                   APPLICATION SERVER                  │
                     │                                                       │
                     │  ┌─────────────────────────────────────────────────┐  │
                     │  │               Business API Modules              │  │
                     │  │  (e.g., Deliveries, Comments, Profile update)   │  │
                     │  │   - Perform Business Logic                      │  │
                     │  │   - Emit Event: `user.action.completed`         │  │
                     │  └────────────────────────┬────────────────────────┘  │
                     │                           │ payload: { userId, action }
                     │                           ▼                           │
                     │  ┌─────────────────────────────────────────────────┐  │
                     │  │                 Event Emitter                   │  │
                     │  │          (NestJS EventEmitter2 / PubSub)        │  │
                     │  └────────────────────────┬────────────────────────┘  │
                     │                           │                           │
                     │  ┌────────────────────────▼────────────────────────┐  │
                     │  │               Scoreboard Module                 │  │
                     │  │  1. Handle Event `user.action.completed`        │  │
                     │  │  2. Map action to score delta                   │  │
                     │  │  3. Sync DB Write: UPDATE users SET score...    │  │
                     │  │  4. Update Redis ZSET Cache                     │  │
                     │  │  5. Publish WS Broadcast                        │  │
                     │  └────────┬──────────────────────┬─────────────────┘  │
                     │           │                      │                    │
                     │  ┌────────▼──────────┐  ┌────────▼─────────────┐      │
                     │  │   WS Gateway      │  │ PostgreSQL           │      │
                     │  │  (Socket.IO)      │  │ (Source of Truth)    │      │
                     │  └────────┬──────────┘  └──────────────────────┘      │
                     └───────────┼───────────────────────────────────────────┘
                                 │ broadcast (top 10 leaderboard payload)
                                 ▼
                     ┌───────────────────────┐
                     │  All WS Clients in    │
                     │  "leaderboard" room   │
                     └───────────────────────┘
```

---

## 3. Event-Driven Integration (Loose Coupling)

### The "Changing API" Challenge
The requirement states: **"Users doing almost anything can update the scoreboard."** Furthermore, the core APIs will change constantly during active development. If every API endpoint manually imports and calls `ScoreService.increment()`, the codebase becomes tightly coupled, chaotic, and hard to maintain.

### The Solution: Event Emitter within NestJS
By using standard Event-Driven Architecture (e.g., `@nestjs/event-emitter`):
1. **Business modules** only care about their own logic. Upon successful completion of an action, they fire a standard generic event:
   ```typescript
   this.eventEmitter.emit('user.action.completed', {
     userId: user.id,
     actionType: 'DELIVERY_COMPLETED',
     referenceId: delivery.id // Used for idempotency
   });
   ```
2. **Scoreboard module** listens to these events entirely independently. It acts as an isolated observer:
   ```typescript
   @OnEvent('user.action.completed')
   async handleUserAction(payload: UserActionPayload) {
      // 1. Check if this action yields points
      const delta = this.scoreConfigService.getScoreForAction(payload.actionType);
      
      if (delta > 0) {
         // 2. Perform DB update safely
         await this.scoreService.incrementScore(payload.userId, delta, payload.referenceId);
      }
   }
   ```

**Why this handles < 1,000 req/sec perfectly:**
- **Zero Coupling**: Changes to API features or entirely new APIs require ZERO changes to the scoreboard module. You just make sure the new API emits `user.action.completed`.
- **Fast Execution**: The event queue within Node.js processes in-memory events seamlessly.
- **Strong Safety**: Since traffic is bounded below 1,000 req/sec, PostgreSQL can comfortably handle synchronous `UPDATE` statements instantly upon event consumption without needing complex message brokers or intermediate caching queues.

---

## 4. Component Breakdown

### 4.1 Synchronous Score Service
Handles the actual Database write directly when the event fires. No cron jobs or workers are necessary.

**Atomic SQL Update:**
```sql
UPDATE users 
SET score = score + :delta 
WHERE id = :userId 
RETURNING id, score;
```
After the DB transaction commits successfully, it updates the **Redis Read Cache** so subsequent fetch requests are instantaneous:
```redis
ZADD leaderboard :newScore :userId
```

### 4.2 Auth & Validation (Anti-Cheat)
Even while using an event-driven system, anti-cheat mechanisms are strictly enforced:
- Validation is handled securely in the initial HTTP request by the Business API (Auth Guards, Role Guards, Request Body Validators).
- Because the Client API *cannot* explicitly send a "change my score" request, users cannot hack the API to manually inject arbitrary points. They *must* legitimately complete a tracked business action.
- An **idempotency key** (`reference_id` like a `delivery_id` or `comment_id`) is consumed by the score service. This strictly prevents duplicate scoring if the same event is accidentally processed twice or a user tries to exploit a request replay attack.

### 4.3 WebSocket Gateway
- **Push strategy:** The backend pushes the fully updated top 10 leaderboard data directly over WebSocket to all clients in the `leaderboard` room.
- **Why?** Since it is a synchronous write and traffic is < 1000 rps, the application always has the latest source-of-truth immediately available in standard memory. Pushing the payload to connected users saves them from firing a distinct HTTP fetching request back to the server.

---

## 5. Data Flow (Synchronous Write)

```mermaid
flowchart TD
    A([User HTTP Action]) --> B[API Gateway & Auth Guards]
    B --> C[Business Logic Module]
    C --> D[Commit Business Logic to DB]
    D --> E[EventEmitter.emit('user.action.completed')]
    E --> F([Return 200 OK to Client])
    
    E -.-> G[Scoreboard Event Listener]
    G --> H[Map Action to Configured Score Delta]
    H --> I[DB: UPDATE users SET score = score + delta]
    I --> J[Redis: ZADD leaderboard new_score]
    J --> K([WS Gateway: Broadcast Top 10 Data Payload])
```
*(Notice that the score update logically happens asynchronously to the HTTP response to maintain fast client speed, but it executes a direct, synchronous DB write natively without needing a Write-Behind delay).*

---

## 6. Database Schema

```sql
-- 1. Extend the existing users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS score BIGINT NOT NULL DEFAULT 0;

-- 2. Critical: covering index for rapid leaderboard reads & updates
CREATE INDEX idx_users_score_desc ON users (score DESC);

-- 3. Audit trail & Idempotency Check
CREATE TABLE score_audit_log (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID        NOT NULL REFERENCES users(id),
    delta           INT         NOT NULL,
    score_after     BIGINT      NOT NULL,
    action_type     VARCHAR     NOT NULL, -- E.g., 'DELIVERY_COMPLETED'
    reference_id    VARCHAR     NULL,     -- E.g., 'order-123' (Used for idempotency logic)
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Ensure exactly one point allocation per unique business action reference per user
    CONSTRAINT unique_user_action_reference UNIQUE (user_id, action_type, reference_id)
);
```

---

## 7. Scaling Considerations (< 1000 rps limit)

For a system dealing with up to ~1,000 requests per second concurrently, the constraints and recommendations are:
- **PostgreSQL Connection Pooling:** Use `PgBouncer` or NestJS-side pooling. 1,000 updates/sec on indexed rows is straightforward for standard modern PostgreSQL servers.
- **Row-Level Locking:** PostgreSQL updates lock the specific user's row temporarily. Two simultaneous points-earning actions by the *same* user will queue sequentially at the DB level, naturally preventing race conditions.
- **Redis Cache:** Employed purely to serve `GET /api/scores/leaderboard` extremely fast upon initial client pageload, rather than running a heavy DB query every time. The Postgres DB is the ultimate source of truth, removing any fear of lost increments if the Redis cluster fails.

---

## 8. Security Threat Model

| Threat | Mitigation |
|---|---|
| User abusing an API endpoint to inflate score | Protected tightly by Auth JWT and standard Business validation rules (e.g. rate limiters). A user is simply doing standard business actions. |
| Forged direct score requests (Cheating) | Prevented entirely. The system only listens to internal `EventEmitter` events fired by tracked system code. The client cannot fire internal NestJS events directly. |
| Duplicate points for one specific action (e.g., spam clicking) | We include a unique `reference_id` (e.g. `order_id`) mapped via a `UNIQUE` DB constraint inside the `score_audit_log` to guarantee idempotency. |
