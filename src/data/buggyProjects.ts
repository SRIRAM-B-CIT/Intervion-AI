export interface BugDef {
  id: string;
  title: string;
  symptom: string;
  hint: string;
  targetFile: string;
}

export interface BuggyProject {
  id: string;
  title: string;
  companyTarget: string;
  difficulty: "Medium" | "Hard";
  summary: string;
  files: Record<string, string>;
  testRunnerFile: string;
  bugs: BugDef[];
}

export const BUGGY_PROJECTS: BuggyProject[] = [
  {
    id: "debug-ecommerce-cart",
    title: "Debug: E-Commerce Shopping Cart & Discount Engine",
    companyTarget: "Amazon / Shopify",
    difficulty: "Medium",
    summary:
      "A client-side checkout system is failing 4 critical edge case tests: discount tiers apply incorrect percentages, coupon validations crash on empty inputs, and item removals mutate shared inventory references.",
    bugs: [
      {
        id: "bug-1",
        title: "Off-by-One Tier Threshold",
        symptom: "Orders of exactly $100 receive 0% discount instead of the 10% tier.",
        hint: "Inspect the threshold comparison operator (> vs >=) in calculateTierDiscount.",
        targetFile: "cart.js",
      },
      {
        id: "bug-2",
        title: "Unchecked Null Coupon Object Access",
        symptom: "TypeError: Cannot read properties of undefined (reading 'code') when no coupon is applied.",
        hint: "Add safe optional chaining or null checking before inspecting coupon properties.",
        targetFile: "cart.js",
      },
      {
        id: "bug-3",
        title: "Object Reference Mutation on Quantity Update",
        symptom: "Updating quantity on one cart item corrupts original catalog catalog inventory price.",
        hint: "Deep copy or clone catalog item objects when adding to cart rather than assigning by reference.",
        targetFile: "cart.js",
      },
      {
        id: "bug-4",
        title: "Incorrect Tax Precision Rounding",
        symptom: "Floating-point precision issues cause totals like $49.99000000000001 instead of $49.99.",
        hint: "Use Math.round((val + Number.EPSILON) * 100) / 100 or toFixed(2) parsing.",
        targetFile: "cart.js",
      },
    ],
    files: {
      "cart.js": `/**
 * E-Commerce Cart Engine (Contains intentional production bugs)
 */
class ShoppingCart {
  constructor() {
    this.items = [];
    this.coupon = null;
  }

  addItem(product, quantity = 1) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      // BUG: Mutates original object reference by storing directly without cloning
      product.quantity = quantity;
      this.items.push(product);
    }
  }

  removeItem(productId) {
    this.items = this.items.filter(i => i.id !== productId);
  }

  applyCoupon(coupon) {
    this.coupon = coupon;
  }

  getSubtotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  calculateTierDiscount(subtotal) {
    // BUG: Off-by-one threshold (> instead of >=)
    if (subtotal > 200) return 0.20; // 20% off
    if (subtotal > 100) return 0.10; // 10% off
    return 0;
  }

  getDiscountAmount() {
    const subtotal = this.getSubtotal();
    let discount = subtotal * this.calculateTierDiscount(subtotal);

    // BUG: Crashes if this.coupon is null or empty string
    if (this.coupon.code === "SAVE15") {
      discount += subtotal * 0.15;
    }

    return discount;
  }

  getTotal(taxRate = 0.08) {
    const subtotal = this.getSubtotal();
    const discount = this.getDiscountAmount();
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * taxRate;

    // BUG: Raw floating point calculation without two-decimal rounding
    return taxable + tax;
  }
}

module.exports = { ShoppingCart };
`,
      "tests.js": `const { ShoppingCart } = require('./cart');

function runTestSuite() {
  const results = [];
  let passed = 0;

  function assert(name, condition, errMessage) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (errMessage ? " -> " + errMessage : ""));
    }
  }

  // Test 1: $100 Tier Discount
  try {
    const cart1 = new ShoppingCart();
    cart1.addItem({ id: "p1", name: "Shirt", price: 100 });
    const discount = cart1.calculateTierDiscount(100);
    assert("Exact $100 qualifies for 10% tier discount", discount === 0.10, "Got discount: " + discount);
  } catch (e) {
    assert("Exact $100 qualifies for 10% tier discount", false, e.message);
  }

  // Test 2: Null Coupon handling
  try {
    const cart2 = new ShoppingCart();
    cart2.addItem({ id: "p2", name: "Book", price: 20 });
    const discount = cart2.getDiscountAmount();
    assert("No coupon applied calculates safely without crash", discount === 0);
  } catch (e) {
    assert("No coupon applied calculates safely without crash", false, e.message);
  }

  // Test 3: Catalog mutation isolation
  try {
    const catalogItem = { id: "p3", name: "Headphones", price: 50 };
    const cart3 = new ShoppingCart();
    cart3.addItem(catalogItem, 3);
    const isIsolated = !catalogItem.hasOwnProperty('quantity') || catalogItem.quantity !== 3;
    assert("Adding item does not mutate source catalog object", isIsolated);
  } catch (e) {
    assert("Adding item does not mutate source catalog object", false, e.message);
  }

  // Test 4: Floating point currency precision
  try {
    const cart4 = new ShoppingCart();
    cart4.addItem({ id: "p4", name: "Socks", price: 19.99 });
    const total = cart4.getTotal(0.08); // 19.99 * 1.08 = 21.5892 -> 21.59
    assert("Total rounds cleanly to 2 decimal places", total === 21.59, "Got: " + total);
  } catch (e) {
    assert("Total rounds cleanly to 2 decimal places", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/4 tests passed (\${Math.round((passed / 4) * 100)}%)\`);
  return { passed, total: 4, score: Math.round((passed / 4) * 100) };
}

runTestSuite();
`,
    },
    testRunnerFile: "tests.js",
  },
  {
    id: "debug-async-job-queue",
    title: "Debug: Async Background Job Worker Queue",
    companyTarget: "Netflix / Uber",
    difficulty: "Hard",
    summary:
      "A concurrency worker queue suffers from deadlocks: active job counts fail to decrement when tasks fail, retries get lost in an unhandled promise rejection, and completed job maps cause high memory retention.",
    bugs: [
      {
        id: "bug-1",
        title: "Concurrency Lock Leak on Failure",
        symptom: "When a job throws an error, activeWorkerCount does not decrement, permanently stalling the queue.",
        hint: "Ensure worker count decrements inside a finally block.",
        targetFile: "queue.js",
      },
      {
        id: "bug-2",
        title: "Lost Retries on Error",
        symptom: "Jobs configured with maxRetries > 0 are marked failed immediately on first error.",
        hint: "Check retryCount before marking failed; re-enqueue if attempts remaining.",
        targetFile: "queue.js",
      },
      {
        id: "bug-3",
        title: "Memory Leak in Finished Registry",
        symptom: "Completed history grows unbounded without retention limit.",
        hint: "Cap history array length or implement LRU pruning.",
        targetFile: "queue.js",
      },
    ],
    files: {
      "queue.js": `/**
 * Async Job Worker Queue (Contains Concurrency & Memory Bugs)
 */
class JobQueue {
  constructor(concurrency = 2, maxHistory = 100) {
    this.concurrency = concurrency;
    this.maxHistory = maxHistory;
    this.pending = [];
    this.activeWorkers = 0;
    this.completed = [];
    this.failed = [];
  }

  enqueue(jobFn, options = {}) {
    const job = {
      id: 'job_' + Math.random().toString(36).substr(2, 9),
      fn: jobFn,
      maxRetries: options.maxRetries || 0,
      retries: 0,
      status: 'pending',
    };
    this.pending.push(job);
    this._processNext();
    return job.id;
  }

  async _processNext() {
    if (this.activeWorkers >= this.concurrency || this.pending.length === 0) {
      return;
    }

    const job = this.pending.shift();
    this.activeWorkers++;

    try {
      const result = await job.fn();
      job.status = 'completed';
      job.result = result;
      this.completed.push(job);
      // BUG: activeWorkers only decrements on success! Leaks on catch!
      this.activeWorkers--;
    } catch (err) {
      // BUG: Immediately fails without checking maxRetries
      job.status = 'failed';
      job.error = err.message;
      this.failed.push(job);
    }

    // Trigger next job
    this._processNext();
  }
}

module.exports = { JobQueue };
`,
      "tests.js": `const { JobQueue } = require('./queue');

async function runTests() {
  const results = [];
  let passed = 0;

  function assert(name, condition, errMessage) {
    if (condition) {
      passed++;
      results.push("PASS: " + name);
    } else {
      results.push("FAIL: " + name + (errMessage ? " -> " + errMessage : ""));
    }
  }

  // Test 1: Worker decrement on failure
  try {
    const q1 = new JobQueue(1);
    q1.enqueue(async () => { throw new Error("Intentional failure"); });
    await new Promise(r => setTimeout(r, 50));
    assert("Worker count decrements on task error", q1.activeWorkers === 0, "activeWorkers was: " + q1.activeWorkers);
  } catch (e) {
    assert("Worker count decrements on task error", false, e.message);
  }

  // Test 2: Retry resilience
  try {
    const q2 = new JobQueue(2);
    let attempts = 0;
    q2.enqueue(async () => {
      attempts++;
      if (attempts < 2) throw new Error("Flaky network");
      return "Success on attempt 2";
    }, { maxRetries: 2 });

    await new Promise(r => setTimeout(r, 100));
    assert("Flaky task retries until success or max limit", attempts >= 2 && q2.completed.length === 1);
  } catch (e) {
    assert("Flaky task retries until success or max limit", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/2 tests passed (\${Math.round((passed / 2) * 100)}%)\`);
  return { passed, total: 2, score: Math.round((passed / 2) * 100) };
}

runTests();
`,
    },
    testRunnerFile: "tests.js",
  },
];
