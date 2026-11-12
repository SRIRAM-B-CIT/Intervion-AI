export interface ProjectTemplate {
  id: string;
  title: string;
  companyTarget: string;
  difficulty: "Medium" | "Hard";
  estimatedMinutes: number;
  summary: string;
  requirementsMd: string;
  readmeMd: string;
  starterFiles: Record<string, string>;
  testRunnerFile: string;
  evaluationCriteria: string[];
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "rate-limiter-token-bucket",
    title: "In-Memory Rate Limiter (Token Bucket Algorithm)",
    companyTarget: "Stripe / Cloudflare",
    difficulty: "Medium",
    estimatedMinutes: 45,
    summary:
      "Design and implement a high-throughput in-memory rate limiter using the Token Bucket algorithm with per-client tracking and configurable refill rates.",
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
   - Zero or negative requested tokens (should reject or clamp).
   - High burst requests larger than capacity (must be rejected immediately).`,
    readmeMd: `# Project: In-Memory Token Bucket Rate Limiter
## Overview
API Gateways rely on Token Bucket rate limiters to handle bursty traffic while guaranteeing a fixed long-term average consumption rate.

## File Structure
- \`rateLimiter.js\`: Core implementation of the \`TokenBucketRateLimiter\` class.
- \`index.js\`: Entry point and demonstration script.
- \`tests.js\`: Unit verification tests.

## Running Tests
Click **Run Test Suite** in the IDE or execute \`node tests.js\`.`,
    starterFiles: {
      "rateLimiter.js": `/**
 * In-Memory Token Bucket Rate Limiter
 */
class TokenBucketRateLimiter {
  constructor(config = {}) {
    this.capacity = config.capacity || 10;
    this.refillRatePerSec = config.refillRatePerSec || 2;
    this.buckets = new Map();
  }

  _getOrCreateBucket(clientId) {
    const now = Date.now();
    if (!this.buckets.has(clientId)) {
      this.buckets.set(clientId, {
        tokens: this.capacity,
        lastRefill: now,
        lastSeen: now,
      });
    }
    const bucket = this.buckets.get(clientId);
    bucket.lastSeen = now;

    // Refill logic based on elapsed seconds
    const elapsedSec = (now - bucket.lastRefill) / 1000;
    const tokensToAdd = elapsedSec * this.refillRatePerSec;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;

    return bucket;
  }

  allowRequest(clientId, tokensRequested = 1) {
    if (tokensRequested <= 0) return { allowed: false, remainingTokens: 0 };
    if (tokensRequested > this.capacity) return { allowed: false, remainingTokens: 0, retryAfterSec: Infinity };

    const bucket = this._getOrCreateBucket(clientId);

    if (bucket.tokens >= tokensRequested) {
      bucket.tokens -= tokensRequested;
      return {
        allowed: true,
        remainingTokens: Math.floor(bucket.tokens),
      };
    }

    const deficit = tokensRequested - bucket.tokens;
    const retryAfterSec = Math.ceil(deficit / this.refillRatePerSec);

    return {
      allowed: false,
      remainingTokens: Math.floor(bucket.tokens),
      retryAfterSec,
    };
  }

  pruneInactiveClients(ttlSeconds = 60) {
    const now = Date.now();
    let pruned = 0;
    for (const [clientId, data] of this.buckets.entries()) {
      if ((now - data.lastSeen) / 1000 > ttlSeconds) {
        this.buckets.delete(clientId);
        pruned += 1;
      }
    }
    return pruned;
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

  function assert(name, condition) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name);
    }
  }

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

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

runTests();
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
    companyTarget: "Google / Amazon",
    difficulty: "Hard",
    estimatedMinutes: 50,
    summary:
      "Build a lightweight event-driven Pub/Sub message broker supporting exact topic matching, wildcard patterns (e.g. 'orders.*' and 'orders.**'), subscriber priorities, and async error isolation.",
    requirementsMd: `# Functional Requirements
1. **EventBroker Class**:
   - \`subscribe(topicPattern: string, handler: Function, options?: { priority?: number, once?: boolean }): string (subscriptionId)\`
   - \`unsubscribe(subscriptionId: string): boolean\`
   - \`publish(topic: string, payload: any): Promise<{ deliveredCount: number }>\`
2. **Wildcard Routing Rules**:
   - Exact matching: \`"user.created"\` matches \`"user.created"\`.
   - Single-level wildcard \`*\`: \`"sensor.*.temperature"\` matches \`"sensor.living-room.temperature"\` but NOT \`"sensor.a.b.temperature"\`.
   - Multi-level wildcard \`**\`: \`"logs.**"\` matches \`"logs.us.east.error"\`.
3. **Execution Safety**:
   - If one subscriber handler throws an error, other handlers MUST still execute safely.
   - Handlers execute sorted by priority (higher priority runs first).
4. **One-Time Handlers**:
   - When \`once: true\` is passed, the handler auto-unsubscribes after its first delivery.`,
    readmeMd: `# Project: Event-Driven Pub/Sub Broker
## Overview
Microservices and distributed event meshes rely on topic-based publish/subscribe engines to decouple event emitters from subscribers.

## File Structure
- \`broker.js\`: Core \`EventBroker\` implementation with wildcard regex compiler.
- \`index.js\`: Usage demo.
- \`tests.js\`: Automated test suite.`,
    starterFiles: {
      "broker.js": `/**
 * Topic-Based Pub/Sub Broker with Wildcards
 */
class EventBroker {
  constructor() {
    this.subscribers = new Map(); // id -> subscriber
  }

  _topicToRegex(pattern) {
    if (pattern === '**') return /^.*$/;
    const escaped = pattern
      .replace(/\\./g, '\\\\.')
      .replace(/\\*\\*/g, '___MULTI___')
      .replace(/\\*/g, '[^.]+')
      .replace(/___MULTI___/g, '.*');
    return new RegExp(\`^\${escaped}$\`);
  }

  subscribe(pattern, handler, options = {}) {
    const id = 'sub_' + Math.random().toString(36).substr(2, 9);
    const subscriber = {
      id,
      pattern,
      regex: this._topicToRegex(pattern),
      handler,
      priority: options.priority || 0,
      once: Boolean(options.once),
    };
    this.subscribers.set(id, subscriber);
    return id;
  }

  unsubscribe(id) {
    return this.subscribers.delete(id);
  }

  async publish(topic, payload) {
    const matching = [];
    for (const [id, sub] of this.subscribers.entries()) {
      if (sub.regex.test(topic)) {
        matching.push(sub);
      }
    }

    matching.sort((a, b) => b.priority - a.priority);

    let deliveredCount = 0;
    for (const sub of matching) {
      try {
        await Promise.resolve(sub.handler(payload, topic));
        deliveredCount++;
      } catch (err) {
        console.error(\`Handler error on topic \${topic}:\`, err.message);
      }
      if (sub.once) {
        this.unsubscribe(sub.id);
      }
    }

    return { deliveredCount };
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

  function assert(name, condition) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name);
    }
  }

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

  // Test 5: Error isolation
  let postCrashExecuted = false;
  broker.subscribe("event.pipeline", () => { throw new Error("Boom"); }, { priority: 20 });
  broker.subscribe("event.pipeline", () => { postCrashExecuted = true; }, { priority: 10 });
  await broker.publish("event.pipeline", {});
  assert("Subscriber error does not halt pipeline execution", postCrashExecuted);

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/5 tests passed (\${Math.round((passed / 5) * 100)}%)\`);
  return { passed, total: 5, score: Math.round((passed / 5) * 100) };
}

runTests();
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
];
