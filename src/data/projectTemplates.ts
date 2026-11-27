export interface ProjectTemplate {
  id: string;
  title: string;
  companyTarget: string;
  companyTags: string[];
  roundTag: string;
  pyqSource: string;
  difficulty: "Medium" | "Hard";
  estimatedMinutes: number;
  summary: string;
  taskInstructions: string[];
  quickPrompts: string[];
  requirementsMd: string;
  readmeMd: string;
  starterFiles: Record<string, string>;
  testRunnerFile: string;
  evaluationCriteria: string[];
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "zoho-ticket-reservation",
    title: "Railway Ticket Reservation & Waitlist Engine",
    companyTarget: "Zoho / Freshworks (LLD Machine Coding PYQ)",
    companyTags: ["zoho", "freshworks"],
    roundTag: "Zoho Round 3 — Application / LLD Build",
    pyqSource: "Zoho MTS Round 3 Classic Machine Coding PYQ (Seat Allocation & Waitlist Promotion)",
    difficulty: "Medium",
    estimatedMinutes: 45,
    summary:
      "Design and implement a stateful seat reservation engine with Confirmed seats, RAC/Waitlist queuing, automatic waitlist promotion upon cancellation, and manifest reporting.",
    taskInstructions: [
      "Open `reservation.js` and implement the `TicketReservationSystem` class methods marked with `TODO`.",
      "Maintain confirmed bookings up to `confirmedCapacity` and overflow passengers in a FIFO waitlist up to `waitlistCapacity`.",
      "When a confirmed ticket is cancelled, automatically promote the earliest waitlisted passenger into the freed seat.",
      "Click **Run Tests** frequently to verify all 5 automated acceptance tests pass before submitting.",
      "Use the **Engineering Co-Pilot** if you want to discuss state modeling, edge cases, or queue invariants.",
    ],
    quickPrompts: [
      "Explain the booking & waitlist state transitions",
      "How should cancellation promote from waitlist?",
      "Review my reservation.js code",
    ],
    requirementsMd: `# Functional Requirements
1. **TicketReservationSystem Class**:
   - Constructor accepting \`{ confirmedCapacity?: number, waitlistCapacity?: number }\` (defaults: \`confirmedCapacity = 3, waitlistCapacity = 2\`).
2. **bookTicket(passengerName, preference?)**:
   - Rejects empty/whitespace names (\`{ success: false, reason: "INVALID_PASSENGER" }\`).
   - Assigns \`status: "CONFIRMED"\` with a seat number (\`1..confirmedCapacity\`) if confirmed slots are available.
   - Otherwise assigns \`status: "WAITLISTED"\` with \`waitlistPosition\` if waitlist space is available.
   - Otherwise returns \`{ success: false, reason: "FULL" }\`.
   - On success returns \`{ success: true, ticketId, status, seatNumber }\`.
3. **cancelTicket(ticketId)**:
   - Returns \`{ cancelled: false, promotedTicketId: null }\` if \`ticketId\` does not exist.
   - If a \`CONFIRMED\` ticket is cancelled and the waitlist is non-empty, promotes the **first** waitlisted passenger (FIFO) to \`CONFIRMED\` reusing the freed seat number, and returns \`{ cancelled: true, promotedTicketId }\`.
   - If a \`WAITLISTED\` ticket is cancelled, removes it cleanly without touching confirmed seats.
4. **getAvailability() & getTicket(ticketId)**:
   - \`getAvailability()\` returns \`{ confirmedAvailable, waitlistAvailable, confirmedCount, waitlistCount }\`.
   - \`getTicket(ticketId)\` returns the ticket object or \`null\`.`,
    readmeMd: `# Railway Ticket Reservation & Waitlist Engine (Zoho LLD PYQ)

## Round Context
Zoho's Round 3 (Advanced Coding / Application Development) famously tests stateful Object-Oriented Low-Level Design—such as Railway Ticket Booking, Taxi Dispatch, or Parking Lot allocation—without external databases.

## Workspace Files
- \`reservation.js\` — **Edit this file** to implement \`TicketReservationSystem\`.
- \`index.js\` — Sample simulation script demonstrating booking and cancellation flows.
- \`tests.js\` — Automated verification suite (5 acceptance tests).

## Verification
Click **Run Tests** in the IDE toolbar to execute \`tests.js\` in the virtual Node/CommonJS sandbox.`,
    starterFiles: {
      "reservation.js": `/**
 * Zoho Round 3 PYQ: Railway Ticket Reservation & Waitlist System
 */
class TicketReservationSystem {
  constructor(config = {}) {
    this.confirmedCapacity = config.confirmedCapacity ?? 3;
    this.waitlistCapacity = config.waitlistCapacity ?? 2;
    this.confirmed = new Map(); // ticketId -> ticket
    this.waitlist = []; // FIFO array of ticket objects
    this.freeSeats = [];
    for (let s = 1; s <= this.confirmedCapacity; s++) {
      this.freeSeats.push(s);
    }
    this._seq = 1;
  }

  bookTicket(passengerName, preference = "ANY") {
    // TODO:
    // 1. Validate passengerName (non-empty string) -> { success: false, reason: "INVALID_PASSENGER" }
    // 2. If freeSeats has a seat available, assign CONFIRMED ticket with lowest available seatNumber
    // 3. Else if waitlist.length < waitlistCapacity, push WAITLISTED ticket (seatNumber: null)
    // 4. Else return { success: false, reason: "FULL" }
    throw new Error("TODO: Implement bookTicket()");
  }

  cancelTicket(ticketId) {
    // TODO:
    // 1. If ticketId is in confirmed: remove it, reclaim its seatNumber.
    //    If waitlist has entries, shift the earliest waitlisted ticket, promote it to CONFIRMED with that seatNumber,
    //    and return { cancelled: true, promotedTicketId: promoted.ticketId }.
    // 2. If ticketId is in waitlist: remove it and return { cancelled: true, promotedTicketId: null }.
    // 3. Otherwise return { cancelled: false, promotedTicketId: null }.
    throw new Error("TODO: Implement cancelTicket()");
  }

  getTicket(ticketId) {
    // TODO: Return ticket from confirmed or waitlist, or null if not found
    return null;
  }

  getAvailability() {
    // TODO: Return { confirmedAvailable, waitlistAvailable, confirmedCount, waitlistCount }
    return {
      confirmedAvailable: 0,
      waitlistAvailable: 0,
      confirmedCount: 0,
      waitlistCount: 0,
    };
  }
}

module.exports = { TicketReservationSystem };
`,
      "index.js": `const { TicketReservationSystem } = require('./reservation');

const system = new TicketReservationSystem({ confirmedCapacity: 2, waitlistCapacity: 2 });
const t1 = system.bookTicket("Arjun", "LOWER");
const t2 = system.bookTicket("Priya", "UPPER");
const t3 = system.bookTicket("Karthik");

console.log("Booked:", t1, t2, t3);
console.log("Cancel t1:", system.cancelTicket(t1.ticketId));
console.log("Availability:", system.getAvailability());
`,
      "tests.js": `const { TicketReservationSystem } = require('./reservation');

function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, detail) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (detail ? " -> " + detail : ""));
    }
  }

  try {
    const sys = new TicketReservationSystem({ confirmedCapacity: 2, waitlistCapacity: 2 });

    // Test 1: Invalid input rejection
    const bad = sys.bookTicket("   ");
    assert("Rejects blank passenger name", bad && bad.success === false && bad.reason === "INVALID_PASSENGER");

    // Test 2: Confirmed seat allocation
    const b1 = sys.bookTicket("Asha", "LOWER");
    const b2 = sys.bookTicket("Vikram", "UPPER");
    assert(
      "Allocates confirmed seats up to capacity",
      b1.success && b1.status === "CONFIRMED" && b2.success && b2.status === "CONFIRMED" && b1.seatNumber !== b2.seatNumber
    );

    // Test 3: Waitlist overflow & capacity cap
    const w1 = sys.bookTicket("Neha");
    const w2 = sys.bookTicket("Rohan");
    const full = sys.bookTicket("Extra");
    assert(
      "Queues into waitlist and rejects when full",
      w1.status === "WAITLISTED" && w2.status === "WAITLISTED" && full.success === false && full.reason === "FULL"
    );

    // Test 4: Cancellation promotes earliest waitlisted passenger
    const cancelRes = sys.cancelTicket(b1.ticketId);
    const promoted = sys.getTicket(w1.ticketId);
    assert(
      "Cancelling confirmed ticket promotes first waitlisted passenger to freed seat",
      cancelRes.cancelled === true &&
        cancelRes.promotedTicketId === w1.ticketId &&
        promoted &&
        promoted.status === "CONFIRMED" &&
        promoted.seatNumber === b1.seatNumber
    );

    // Test 5: Availability counts stay accurate
    const avail = sys.getAvailability();
    assert(
      "Availability counters reflect current confirmed and waitlist state",
      avail.confirmedCount === 2 && avail.waitlistCount === 1 && avail.confirmedAvailable === 0 && avail.waitlistAvailable === 1
    );
  } catch (err) {
    assert("Reservation suite execution", false, err.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
    evaluationCriteria: [
      "Accurate state transitions across CONFIRMED and WAITLISTED states",
      "FIFO ordering during waitlist promotion and seat reuse",
      "Defensive input validation and unknown ticket handling",
      "Clean, modular OOP structure matching Zoho LLD expectations",
    ],
  },

  {
    id: "enterprise-ttl-cache",
    title: "In-Memory TTL LRU Cache Engine",
    companyTarget: "TCS Prime / Infosys SP / IBM Developer (System Build PYQ)",
    companyTags: ["tcs", "infosys", "ibm"],
    roundTag: "Prime / Specialist System Implementation Round",
    pyqSource: "TCS Prime & Infosys Specialist Programmer Practical LLD PYQ (Cache Eviction + Expiry)",
    difficulty: "Medium",
    estimatedMinutes: 40,
    summary:
      "Build a bounded in-memory LRU cache supporting per-key Time-To-Live (TTL) expiration, automatic least-recently-used eviction, lazy/explicit expiry pruning, and hit/miss telemetry.",
    taskInstructions: [
      "Open `cache.js` and implement `TTLLRUCache` using JavaScript `Map` insertion-order semantics.",
      "Ensure `get(key)` treats expired entries as cache misses, deletes them, and promotes valid entries to most-recently-used.",
      "Ensure `set(key, value, ttlMs)` evicts the least-recently-used entry when inserting a new key at full capacity.",
      "Implement `pruneExpired()` and `getStats()` to track cache hits, misses, and evictions accurately.",
      "Click **Run Tests** to validate all 5 test cases, then consult **Engineering Co-Pilot** if you need complexity advice.",
    ],
    quickPrompts: [
      "How does Map preserve LRU order in O(1)?",
      "Should expired keys be deleted on get()?",
      "Review my cache.js implementation",
    ],
    requirementsMd: `# Functional Requirements
1. **TTLLRUCache Class**:
   - Constructor accepting \`{ capacity?: number, defaultTtlMs?: number }\` (defaults: \`capacity = 3, defaultTtlMs = 5000\`).
2. **set(key, value, ttlMs?)**:
   - Stores \`value\` with expiration \`Date.now() + (ttlMs ?? defaultTtlMs)\`.
   - Updating an existing key refreshes its value, TTL, and marks it most-recently-used (no eviction).
   - Inserting a new key when \`size >= capacity\` evicts the **least-recently-used** key and increments \`evictions\`.
3. **get(key)**:
   - Returns \`null\` (and increments \`misses\`) if key is missing or expired (expired keys must be removed).
   - Otherwise marks key as most-recently-used, increments \`hits\`, and returns \`value\`.
4. **pruneExpired()**:
   - Removes all expired keys and returns the count of removed entries.
5. **getStats()**:
   - Returns \`{ size, capacity, hits, misses, evictions }\`.`,
    readmeMd: `# In-Memory TTL LRU Cache Engine (TCS Prime / Infosys SP / IBM PYQ)

## Round Context
High-tier IT services tracks (**TCS Prime**, **Infosys Specialist Programmer**, **IBM Software Developer**) evaluate modular OOP design, O(1) data-structure selection, and time-based edge cases.

## Workspace Files
- \`cache.js\` — **Edit this file** to complete \`TTLLRUCache\`.
- \`index.js\` — Demo script showing caching and eviction.
- \`tests.js\` — Automated async verification suite (5 tests).`,
    starterFiles: {
      "cache.js": `/**
 * TCS Prime / Infosys SP / IBM PYQ: Bounded LRU Cache with TTL Expiration
 */
class TTLLRUCache {
  constructor(config = {}) {
    this.capacity = config.capacity ?? 3;
    this.defaultTtlMs = config.defaultTtlMs ?? 5000;
    this.store = new Map();
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    // TODO:
    // - If key already exists, delete it first so re-inserting moves it to most-recently-used
    // - Else if store.size >= this.capacity, evict the oldest key (store.keys().next().value) & increment evictions
    // - Insert { value, expiresAt: Date.now() + ttlMs }
    throw new Error("TODO: Implement set()");
  }

  get(key) {
    // TODO:
    // - If missing -> misses++, return null
    // - If expired (Date.now() > entry.expiresAt) -> delete key, misses++, return null
    // - Otherwise refresh LRU position (delete + set), hits++, return entry.value
    throw new Error("TODO: Implement get()");
  }

  pruneExpired() {
    // TODO: Delete all entries whose expiresAt < Date.now() and return count removed
    return 0;
  }

  getStats() {
    return {
      size: this.store.size,
      capacity: this.capacity,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
    };
  }
}

module.exports = { TTLLRUCache };
`,
      "index.js": `const { TTLLRUCache } = require('./cache');

const cache = new TTLLRUCache({ capacity: 2, defaultTtlMs: 1000 });
cache.set("session:1", { user: "Riya" });
cache.set("session:2", { user: "Aman" });
console.log("Get session:1:", cache.get("session:1"));
cache.set("session:3", { user: "Zara" }); // should evict session:2
console.log("Stats:", cache.getStats());
`,
      "tests.js": `const { TTLLRUCache } = require('./cache');

async function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, detail) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (detail ? " -> " + detail : ""));
    }
  }

  try {
    // Test 1: Basic set and get
    const c1 = new TTLLRUCache({ capacity: 2, defaultTtlMs: 1000 });
    c1.set("a", 10);
    assert("Stores and retrieves cached value", c1.get("a") === 10 && c1.get("missing") === null);

    // Test 2: LRU eviction honors recent get() access
    c1.set("b", 20);
    c1.get("a"); // 'a' becomes MRU; 'b' is now LRU
    c1.set("c", 30); // should evict 'b'
    assert("Evicts least-recently-used key on capacity overflow", c1.get("b") === null && c1.get("a") === 10 && c1.get("c") === 30);

    // Test 3: Updating existing key does not evict
    const beforeEvictions = c1.getStats().evictions;
    c1.set("a", 99);
    assert("Updating existing key refreshes value without eviction", c1.get("a") === 99 && c1.getStats().evictions === beforeEvictions);

    // Test 4: TTL expiration on get()
    const c2 = new TTLLRUCache({ capacity: 3, defaultTtlMs: 30 });
    c2.set("temp", "secret", 25);
    await new Promise((r) => setTimeout(r, 45));
    assert("Expired entry returns null and is removed", c2.get("temp") === null && c2.getStats().size === 0);

    // Test 5: Bulk pruneExpired and stats
    const c3 = new TTLLRUCache({ capacity: 4, defaultTtlMs: 25 });
    c3.set("x", 1, 20);
    c3.set("y", 2, 500);
    await new Promise((r) => setTimeout(r, 35));
    const pruned = c3.pruneExpired();
    assert("pruneExpired removes only expired entries", pruned === 1 && c3.get("y") === 2 && c3.getStats().hits === 1);
  } catch (err) {
    assert("Cache suite execution", false, err.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
    evaluationCriteria: [
      "O(1) LRU ordering using Map insertion/re-insertion",
      "Accurate lazy TTL expiration on read and explicit pruneExpired()",
      "Eviction & hit/miss telemetry accuracy",
      "Clean boundary handling on capacity updates",
    ],
  },

  {
    id: "rate-limiter-token-bucket",
    title: "In-Memory Rate Limiter (Token Bucket Algorithm)",
    companyTarget: "PayPal / Stripe / Cloudflare (Backend API PYQ)",
    companyTags: ["paypal", "stripe", "cloudflare"],
    roundTag: "Backend Service Implementation Round",
    pyqSource: "PayPal & Fintech Backend Engineering PYQ (API Throttling & Burst Control)",
    difficulty: "Medium",
    estimatedMinutes: 45,
    summary:
      "Design and implement a high-throughput in-memory rate limiter using the Token Bucket algorithm with per-client isolation, lazy refill math, and stale bucket eviction.",
    taskInstructions: [
      "Open `rateLimiter.js` and complete `_getOrCreateBucket`, `allowRequest`, and `pruneInactiveClients`.",
      "Refill tokens lazily based on elapsed time since `lastRefill`, clamping at `this.capacity`.",
      "Isolate buckets per `clientId` and return `{ allowed, remainingTokens, retryAfterSec? }`.",
      "Reject zero/negative requests and requests exceeding `this.capacity` cleanly.",
      "Run `tests.js` via **Run Tests** until all 5 verification checks pass.",
    ],
    quickPrompts: [
      "Explain the Token Bucket refill formula",
      "How should retryAfterSec be calculated?",
      "Review my rateLimiter.js code",
    ],
    requirementsMd: `# Functional Requirements
1. **TokenBucketRateLimiter Class**:
   - Constructor accepting \`{ capacity: number, refillRatePerSec: number }\`.
   - Method \`allowRequest(clientId: string, tokensRequested?: number): { allowed: boolean, remainingTokens: number, retryAfterSec?: number }\`.
2. **Refill Mechanics**:
   - Refills tokens lazily based on elapsed wall-clock time since the client's last access.
   - Tokens must never exceed the maximum bucket \`capacity\`.
3. **Multi-Client Isolation**:
   - Each client ID (e.g. IP address or API key) maintains its own independent bucket.
4. **Cleanup / Eviction**:
   - Method \`pruneInactiveClients(ttlSeconds: number): number\` to remove stale buckets and prevent memory leaks.
5. **Edge Cases**:
   - Zero or negative requested tokens (reject immediately).
   - High burst requests larger than capacity (reject immediately with \`allowed: false\`).`,
    readmeMd: `# In-Memory Token Bucket Rate Limiter (PayPal / Fintech PYQ)

## Overview
API Gateways rely on Token Bucket rate limiters to handle bursty payment/API traffic while guaranteeing a fixed long-term average consumption rate.

## Workspace Files
- \`rateLimiter.js\` — **Edit this file** to implement \`TokenBucketRateLimiter\`.
- \`index.js\` — Entry point demonstration script.
- \`tests.js\` — Automated verification tests (5 assertions).`,
    starterFiles: {
      "rateLimiter.js": `/**
 * In-Memory Token Bucket Rate Limiter (Starter Scaffold)
 */
class TokenBucketRateLimiter {
  constructor(config = {}) {
    this.capacity = config.capacity || 10;
    this.refillRatePerSec = config.refillRatePerSec || 2;
    this.buckets = new Map();
  }

  _getOrCreateBucket(clientId) {
    // TODO:
    // 1. Initialize bucket { tokens: this.capacity, lastRefill: now, lastSeen: now } if new client
    // 2. Compute elapsedSec = (now - bucket.lastRefill) / 1000
    // 3. Refill bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsedSec * this.refillRatePerSec)
    // 4. Update bucket.lastRefill = now and bucket.lastSeen = now
    throw new Error("TODO: Implement _getOrCreateBucket()");
  }

  allowRequest(clientId, tokensRequested = 1) {
    // TODO:
    // 1. Reject tokensRequested <= 0 or tokensRequested > this.capacity
    // 2. Fetch refilled bucket via _getOrCreateBucket(clientId)
    // 3. If bucket.tokens >= tokensRequested: deduct & return { allowed: true, remainingTokens: Math.floor(bucket.tokens) }
    // 4. Else compute retryAfterSec = Math.ceil((tokensRequested - bucket.tokens) / this.refillRatePerSec)
    //    and return { allowed: false, remainingTokens: Math.floor(bucket.tokens), retryAfterSec }
    throw new Error("TODO: Implement allowRequest()");
  }

  pruneInactiveClients(ttlSeconds = 60) {
    // TODO: Remove buckets where (Date.now() - data.lastSeen) / 1000 > ttlSeconds and return pruned count
    return 0;
  }
}

module.exports = { TokenBucketRateLimiter };
`,
      "index.js": `const { TokenBucketRateLimiter } = require('./rateLimiter');

const limiter = new TokenBucketRateLimiter({ capacity: 5, refillRatePerSec: 1 });

console.log("=== Rate Limiter Demo ===");
console.log("Client A request 1:", limiter.allowRequest("client-A", 1));
console.log("Client A request 2:", limiter.allowRequest("client-A", 1));
console.log("Client B request 1:", limiter.allowRequest("client-B", 4));
console.log("Client A burst 5:", limiter.allowRequest("client-A", 5));
`,
      "tests.js": `const { TokenBucketRateLimiter } = require('./rateLimiter');

function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, detail) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (detail ? " -> " + detail : ""));
    }
  }

  try {
    const limiter = new TokenBucketRateLimiter({ capacity: 5, refillRatePerSec: 2 });

    // Test 1: Initial capacity
    const r1 = limiter.allowRequest("user-1", 3);
    assert("Initial capacity allows valid request", r1.allowed === true && r1.remainingTokens === 2);

    // Test 2: Consumption within capacity
    const r2 = limiter.allowRequest("user-1", 2);
    assert("Second request exhausts remaining bucket", r2.allowed === true && r2.remainingTokens === 0);

    // Test 3: Rejection on empty
    const r3 = limiter.allowRequest("user-1", 1);
    assert("Subsequent request is blocked when empty", r3.allowed === false && r3.retryAfterSec > 0);

    // Test 4: Multi-client isolation
    const r4 = limiter.allowRequest("user-2", 4);
    assert("Independent client has fresh bucket", r4.allowed === true && r4.remainingTokens === 1);

    // Test 5: Rejection of oversized burst
    const r5 = limiter.allowRequest("user-3", 100);
    assert("Requests greater than capacity rejected", r5.allowed === false);
  } catch (err) {
    assert("RateLimiter suite execution", false, err.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
    evaluationCriteria: [
      "Mathematical correctness of Token Bucket refill formula",
      "Multi-tenant isolation per client ID",
      "Proper handling of boundary & burst conditions",
      "Memory leak prevention via client pruning",
      "Code modularity and clean API contract",
    ],
  },

  {
    id: "pub-sub-event-broker",
    title: "Event-Driven Pub/Sub Broker with Topic Wildcards",
    companyTarget: "Google / Microsoft / Amazon (System Design & LLD PYQ)",
    companyTags: ["google", "microsoft", "amazon"],
    roundTag: "Technical Loop — LLD & Async Implementation",
    pyqSource: "Product & Big Tech LLD PYQ (Topic Wildcards, Priority Dispatch & Fault Isolation)",
    difficulty: "Hard",
    estimatedMinutes: 50,
    summary:
      "Build a lightweight event-driven Pub/Sub message broker supporting exact topic matching, wildcard patterns ('orders.*' and 'orders.**'), subscriber priorities, one-time listeners, and async error isolation.",
    taskInstructions: [
      "Open `broker.js` and implement `_topicToRegex`, `subscribe`, `unsubscribe`, and `publish`.",
      "Compile `*` as a single dot-delimited segment (`[^.]+`) and `**` as multi-level wildcard (`.*`).",
      "Sort matching subscribers in descending `priority` order before dispatching.",
      "Wrap each subscriber invocation in `try/catch` so one throwing handler never blocks others.",
      "Auto-unsubscribe handlers registered with `{ once: true }` after delivery and verify via **Run Tests**.",
    ],
    quickPrompts: [
      "How do I convert * and ** into RegExp safely?",
      "Explain async error isolation in publish()",
      "Review my broker.js implementation",
    ],
    requirementsMd: `# Functional Requirements
1. **EventBroker Class**:
   - \`subscribe(topicPattern: string, handler: Function, options?: { priority?: number, once?: boolean }): string\`
   - \`unsubscribe(subscriptionId: string): boolean\`
   - \`publish(topic: string, payload: any): Promise<{ deliveredCount: number }>\`
2. **Wildcard Routing Rules**:
   - Exact matching: \`"user.created"\` matches \`"user.created"\`.
   - Single-level wildcard \`*\`: \`"sensor.*.temp"\` matches \`"sensor.livingroom.temp"\` but NOT \`"sensor.a.b.temp"\`.
   - Multi-level wildcard \`**\`: \`"logs.**"\` matches \`"logs.us.east.error"\` and \`"logs.info"\`.
3. **Execution Safety**:
   - If one subscriber handler throws an error, remaining handlers MUST still execute safely.
   - Handlers execute sorted by priority (higher priority runs first).
4. **One-Time Handlers**:
   - When \`once: true\` is passed, the handler auto-unsubscribes after its first delivery.`,
    readmeMd: `# Event-Driven Pub/Sub Broker (Google / Microsoft / Amazon LLD PYQ)

## Overview
Microservices and distributed event meshes rely on topic-based publish/subscribe engines to decouple event emitters from subscribers with wildcard routing and fault isolation.

## Workspace Files
- \`broker.js\` — **Edit this file** to complete \`EventBroker\`.
- \`index.js\` — Usage demo.
- \`tests.js\` — Async automated test suite (5 tests).`,
    starterFiles: {
      "broker.js": `/**
 * Topic-Based Pub/Sub Broker with Wildcards (Starter Scaffold)
 */
class EventBroker {
  constructor() {
    this.subscribers = new Map(); // id -> subscriber
  }

  _topicToRegex(pattern) {
    // TODO:
    // Escape regex dots ('.'), convert '**' to match multi-segment '.*', and '*' to match single segment '[^.]+'
    throw new Error("TODO: Implement _topicToRegex()");
  }

  subscribe(pattern, handler, options = {}) {
    // TODO: Store subscriber { id, pattern, regex, handler, priority, once } and return id
    throw new Error("TODO: Implement subscribe()");
  }

  unsubscribe(id) {
    return this.subscribers.delete(id);
  }

  async publish(topic, payload) {
    // TODO:
    // 1. Find all subscribers whose regex matches topic
    // 2. Sort descending by priority
    // 3. Invoke each await Promise.resolve(sub.handler(payload, topic)) inside try/catch
    // 4. Increment deliveredCount on success; auto-unsubscribe if sub.once is true
    // 5. Return { deliveredCount }
    throw new Error("TODO: Implement publish()");
  }
}

module.exports = { EventBroker };
`,
      "index.js": `const { EventBroker } = require('./broker');

const broker = new EventBroker();

broker.subscribe("orders.*", (data, topic) => {
  console.log(\`[Single-wildcard] \${topic}:\`, data);
});

broker.subscribe("orders.**", (data, topic) => {
  console.log(\`[Multi-wildcard] \${topic}:\`, data);
}, { priority: 10 });

broker.publish("orders.created", { id: 101, total: 49.99 });
broker.publish("orders.eu.refunded", { id: 102, total: 12.00 });
`,
      "tests.js": `const { EventBroker } = require('./broker');

async function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, detail) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (detail ? " -> " + detail : ""));
    }
  }

  try {
    const broker = new EventBroker();

    // Test 1: Exact topic matching
    let exactHit = false;
    broker.subscribe("auth.login", () => { exactHit = true; });
    await broker.publish("auth.login", { user: "alice" });
    assert("Exact topic subscriber is called", exactHit);

    // Test 2: Single-level wildcard
    let singleHits = 0;
    broker.subscribe("sensor.*.temp", () => { singleHits++; });
    await broker.publish("sensor.livingroom.temp", 22);
    await broker.publish("sensor.kitchen.temp", 24);
    await broker.publish("sensor.room.a.temp", 20); // should NOT match
    assert("Single-level wildcard matches one segment only", singleHits === 2);

    // Test 3: Multi-level wildcard
    let multiHits = 0;
    broker.subscribe("logs.**", () => { multiHits++; });
    await broker.publish("logs.us.east.app.crash", {});
    await broker.publish("logs.info", {});
    assert("Multi-level wildcard matches any segment depth", multiHits === 2);

    // Test 4: One-time subscriber
    let onceCount = 0;
    broker.subscribe("payment.charge", () => { onceCount++; }, { once: true });
    await broker.publish("payment.charge", 10);
    await broker.publish("payment.charge", 20);
    assert("One-time subscriber unsubscribes after first message", onceCount === 1);

    // Test 5: Error isolation & priority ordering
    const order = [];
    broker.subscribe("event.pipeline", () => { order.push("high"); throw new Error("Boom"); }, { priority: 20 });
    broker.subscribe("event.pipeline", () => { order.push("low"); }, { priority: 10 });
    await broker.publish("event.pipeline", {});
    assert("Priority order & subscriber error isolation work", order[0] === "high" && order[1] === "low");
  } catch (err) {
    assert("Pub/Sub suite execution", false, err.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
    evaluationCriteria: [
      "Reliability of pattern matching regex compilation",
      "Correct execution of subscriber priority ordering",
      "Complete error isolation across independent handlers",
      "Clean adherence to requirements specification",
    ],
  },

  {
    id: "expense-split-ledger",
    title: "Group Expense Splitter & Debt Simplifier",
    companyTarget: "Zoho / Flipkart / Product LLD PYQ",
    companyTags: ["zoho", "flipkart"],
    roundTag: "Product LLD Machine Coding Practice",
    pyqSource: "Splitwise-Style Expense Ledger & Minimum-Transfer Simplification PYQ",
    difficulty: "Hard",
    estimatedMinutes: 45,
    summary:
      "Build an expense sharing ledger supporting EQUAL and EXACT splits, net balance tracking per member, and minimum-transaction debt settlement.",
    taskInstructions: [
      "Open `splitter.js` and implement `addMember`, `addExpense`, `getUserBalance`, and `simplifyDebts`.",
      "Support `EQUAL` splits across participants (rounded to 2 decimals) and `EXACT` splits validating that shares sum to `amount`.",
      "Implement `simplifyDebts()` using greedy creditor/debtor matching to minimize settlement transfers.",
      "Run `tests.js` via **Run Tests** to validate all 5 test cases.",
    ],
    quickPrompts: [
      "How does greedy debt simplification work?",
      "How to handle EQUAL split rounding?",
      "Review my splitter.js code",
    ],
    requirementsMd: `# Functional Requirements
1. **ExpenseSplitter Class**:
   - \`addMember(userId: string)\`
   - \`addExpense({ paidBy: string, amount: number, participants: string[], splitType: "EQUAL" | "EXACT", shares?: number[] })\`
   - \`getUserBalance(userId: string): number\` (positive = owed money, negative = owes money)
   - \`simplifyDebts(): Array<{ from: string, to: string, amount: number }>\`
2. **Validation**:
   - Reject \`EXACT\` expenses where \`sum(shares) !== amount\` (throw Error).
   - Round all currency values cleanly to 2 decimal places.`,
    readmeMd: `# Group Expense Splitter & Debt Simplifier (Product LLD PYQ)

## Overview
A classic campus & product-company machine coding problem testing graph/greedy settlement optimization and precision currency arithmetic.

## Workspace Files
- \`splitter.js\` — **Edit this file** to implement \`ExpenseSplitter\`.
- \`tests.js\` — Automated verification tests (5 tests).`,
    starterFiles: {
      "splitter.js": `/**
 * Product LLD PYQ: Group Expense Splitter & Debt Simplifier
 */
class ExpenseSplitter {
  constructor() {
    this.balances = new Map(); // userId -> net balance (+ means owed, - means owes)
  }

  _round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  addMember(userId) {
    if (!this.balances.has(userId)) {
      this.balances.set(userId, 0);
    }
  }

  addExpense({ paidBy, amount, participants, splitType = "EQUAL", shares = [] }) {
    // TODO:
    // 1. Ensure paidBy and all participants are registered
    // 2. For EQUAL: split amount across participants
    // 3. For EXACT: validate shares sum equals amount (within 0.01), else throw Error
    // 4. Update balances: paidBy += amount, each participant -= their share
    throw new Error("TODO: Implement addExpense()");
  }

  getUserBalance(userId) {
    return this._round2(this.balances.get(userId) || 0);
  }

  simplifyDebts() {
    // TODO:
    // Match debtors (balance < 0) against creditors (balance > 0) greedily
    // Return array of { from, to, amount }
    return [];
  }
}

module.exports = { ExpenseSplitter };
`,
      "tests.js": `const { ExpenseSplitter } = require('./splitter');

function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, detail) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (detail ? " -> " + detail : ""));
    }
  }

  try {
    const app = new ExpenseSplitter();
    app.addMember("Alice");
    app.addMember("Bob");
    app.addMember("Charlie");

    // Test 1: Equal split
    app.addExpense({ paidBy: "Alice", amount: 300, participants: ["Alice", "Bob", "Charlie"], splitType: "EQUAL" });
    assert("Equal split updates net balances", app.getUserBalance("Alice") === 200 && app.getUserBalance("Bob") === -100);

    // Test 2: Exact split validation
    let threw = false;
    try {
      app.addExpense({ paidBy: "Bob", amount: 100, participants: ["Bob", "Charlie"], splitType: "EXACT", shares: [40, 40] });
    } catch (e) {
      threw = true;
    }
    assert("Rejects invalid EXACT split totals", threw);

    // Test 3: Valid exact split
    app.addExpense({ paidBy: "Bob", amount: 100, participants: ["Alice", "Charlie"], splitType: "EXACT", shares: [60, 40] });
    assert("Applies EXACT split accurately", app.getUserBalance("Alice") === 140 && app.getUserBalance("Bob") === 0 && app.getUserBalance("Charlie") === -140);

    // Test 4: Debt simplification minimizes transfers
    const settlements = app.simplifyDebts();
    assert(
      "Simplifies circular/multi-party debts to minimal transfers",
      settlements.length === 1 && settlements[0].from === "Charlie" && settlements[0].to === "Alice" && settlements[0].amount === 140
    );

    // Test 5: Balanced group returns empty settlements
    const app2 = new ExpenseSplitter();
    app2.addExpense({ paidBy: "A", amount: 50, participants: ["A", "B"], splitType: "EQUAL" });
    app2.addExpense({ paidBy: "B", amount: 50, participants: ["A", "B"], splitType: "EQUAL" });
    assert("Zero-balance group has no pending settlements", app2.simplifyDebts().length === 0);
  } catch (err) {
    assert("Splitter suite execution", false, err.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
    evaluationCriteria: [
      "Accurate balance ledger updates for EQUAL and EXACT splits",
      "Validation of malformed exact split amounts",
      "Greedy minimum-transfer debt simplification",
      "Precision rounding without floating-point drift",
    ],
  },
];

export function resolveProjectTemplate(opts: {
  templateId?: string;
  companyName?: string;
  roundName?: string;
  evaluationAreas?: string[];
}): ProjectTemplate {
  if (opts.templateId) {
    const byId = PROJECT_TEMPLATES.find((t) => t.id === opts.templateId);
    if (byId) return byId;
  }

  const company = (opts.companyName || "").toLowerCase();
  const text = `${opts.roundName || ""} ${(opts.evaluationAreas || []).join(" ")}`.toLowerCase();

  if (company.includes("zoho") || company.includes("freshworks")) {
    return PROJECT_TEMPLATES.find((t) => t.id === "zoho-ticket-reservation") || PROJECT_TEMPLATES[0];
  }
  if (company.includes("tcs") || company.includes("infosys") || company.includes("ibm")) {
    return PROJECT_TEMPLATES.find((t) => t.id === "enterprise-ttl-cache") || PROJECT_TEMPLATES[0];
  }
  if (company.includes("paypal") || text.includes("rate limit") || text.includes("idempotency")) {
    return PROJECT_TEMPLATES.find((t) => t.id === "rate-limiter-token-bucket") || PROJECT_TEMPLATES[0];
  }
  if (company.includes("google") || company.includes("microsoft") || company.includes("amazon")) {
    return PROJECT_TEMPLATES.find((t) => t.id === "pub-sub-event-broker") || PROJECT_TEMPLATES[0];
  }

  return PROJECT_TEMPLATES[0];
}
