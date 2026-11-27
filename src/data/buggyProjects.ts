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
  companyTags: string[];
  roundTag: string;
  pyqSource: string;
  difficulty: "Medium" | "Hard";
  summary: string;
  taskInstructions: string[];
  quickPrompts: string[];
  readmeMd: string;
  files: Record<string, string>;
  testRunnerFile: string;
  bugs: BugDef[];
}

export const BUGGY_PROJECTS: BuggyProject[] = [
  {
    id: "debug-payroll-tax-engine",
    title: "Debug: Enterprise Payroll & Tax Slab Engine",
    companyTarget: "Wipro Turbo / Accenture / Cognizant GenC Next (Debugging PYQ)",
    companyTags: ["wipro", "accenture", "cognizant"],
    roundTag: "IT Services Code Debugging & Quality Check",
    pyqSource: "Wipro Turbo & Accenture App Dev PYQ (Boundary Conditions, Null Guards & Precision)",
    difficulty: "Medium",
    summary:
      "An enterprise payroll service fails 4 regression tests: exact salary slab boundaries are misclassified, missing bonus objects throw runtime TypeErrors, base employee records get mutated in place, and net pay leaks floating-point precision artifacts.",
    taskInstructions: [
      "Review the 4 failing defects in the **Defect Checklist** and inspect `payroll.js` and `taxRules.js`.",
      "Click **Run Tests** inside the workspace to inspect the live failure output in the console.",
      "Fix boundary comparisons, null-safe bonus access, immutable record cloning, and 2-decimal currency rounding.",
      "Re-run `tests.js` after each fix until all 4 tests report **PASS (100%)**.",
      "Use the **Debug Mentor** if you want Socratic hints on a failing stack trace without spoiling the fix.",
    ],
    quickPrompts: [
      "Why does Test #1 fail on exact slab boundary?",
      "How to fix the null bonus crash safely?",
      "Why is the input employee object mutating?",
    ],
    readmeMd: `# Enterprise Payroll & Tax Slab Engine (IT Services Debugging PYQ)

## Incident Summary
The HR payroll batch processor started failing QA verification across boundary salaries, employees without bonus metadata, and multi-run salary previews.

## Files
- \`taxRules.js\` — Tax slab rate lookup based on gross income.
- \`payroll.js\` — Net pay calculation with bonus & overtime allowances.
- \`tests.js\` — Automated regression suite (4 test cases).`,
    bugs: [
      {
        id: "bug-1",
        title: "Off-by-One Tax Slab Boundary",
        symptom: "Gross salary of exactly 50,000 gets 0% tax instead of the 10% slab.",
        hint: "Check the comparison operator (> vs >=) in taxRules.js getTaxRate().",
        targetFile: "taxRules.js",
      },
      {
        id: "bug-2",
        title: "Unchecked Null Bonus Metadata",
        symptom: "TypeError: Cannot read properties of null/undefined when employee.bonus is absent.",
        hint: "Guard employee.bonus with optional chaining (employee.bonus?.amount || 0).",
        targetFile: "payroll.js",
      },
      {
        id: "bug-3",
        title: "In-Place Mutation of Employee Record",
        symptom: "Calling calculatePayroll(emp) mutates emp.baseSalary on the caller's source object.",
        hint: "Clone or compute derived gross locally without reassigning emp.baseSalary.",
        targetFile: "payroll.js",
      },
      {
        id: "bug-4",
        title: "Floating-Point Currency Precision Drift",
        symptom: "Net pay returns values like 41234.560000000005 instead of 41234.56.",
        hint: "Round final netPay using Math.round((val + Number.EPSILON) * 100) / 100.",
        targetFile: "payroll.js",
      },
    ],
    files: {
      "taxRules.js": `/**
 * Tax Slab Rules (Contains boundary bug)
 */
function getTaxRate(grossPay) {
  // BUG 1: Uses '>' instead of '>=' on slab boundaries
  if (grossPay > 100000) return 0.20;
  if (grossPay > 50000) return 0.10;
  return 0;
}

module.exports = { getTaxRate };
`,
      "payroll.js": `const { getTaxRate } = require('./taxRules');

/**
 * Payroll Processor (Contains null-safety, mutation, and rounding bugs)
 */
function calculatePayroll(employee, overtimePay = 0) {
  // BUG 3: Mutates caller's employee object directly
  employee.baseSalary = employee.baseSalary + overtimePay;

  // BUG 2: Crashes if employee.bonus is null or undefined
  const bonusAmount = employee.bonus.amount || 0;

  const grossPay = employee.baseSalary + bonusAmount;
  const taxRate = getTaxRate(grossPay);
  const tax = grossPay * taxRate;

  // BUG 4: Unrounded floating-point subtraction
  const netPay = grossPay - tax;

  return {
    id: employee.id,
    grossPay,
    taxRate,
    netPay,
  };
}

module.exports = { calculatePayroll };
`,
      "tests.js": `const { calculatePayroll } = require('./payroll');
const { getTaxRate } = require('./taxRules');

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

  // Test 1: Exact slab boundary
  try {
    const rate = getTaxRate(50000);
    assert("Exact 50,000 income matches 10% tax slab", rate === 0.10, "Got rate: " + rate);
  } catch (e) {
    assert("Exact 50,000 income matches 10% tax slab", false, e.message);
  }

  // Test 2: Missing bonus object
  try {
    const emp = { id: "E-101", baseSalary: 30000, bonus: null };
    const slip = calculatePayroll(emp, 0);
    assert("Handles null bonus safely without TypeError", slip.grossPay === 30000 && slip.netPay === 30000);
  } catch (e) {
    assert("Handles null bonus safely without TypeError", false, e.message);
  }

  // Test 3: Source employee immutability
  try {
    const sourceEmp = { id: "E-102", baseSalary: 40000, bonus: { amount: 2000 } };
    calculatePayroll(sourceEmp, 5000);
    assert("Does not mutate original employee baseSalary", sourceEmp.baseSalary === 40000, "baseSalary became: " + sourceEmp.baseSalary);
  } catch (e) {
    assert("Does not mutate original employee baseSalary", false, e.message);
  }

  // Test 4: Currency rounding precision
  try {
    const emp4 = { id: "E-103", baseSalary: 50000.33, bonus: { amount: 0 } };
    const slip4 = calculatePayroll(emp4, 0);
    // 50000.33 * 0.90 = 45000.297 -> 45000.3
    assert("Rounds netPay cleanly to 2 decimal places", slip4.netPay === 45000.3, "Got netPay: " + slip4.netPay);
  } catch (e) {
    assert("Rounds netPay cleanly to 2 decimal places", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/4 tests passed (\${Math.round((passed / 4) * 100)}%)\`);
  return { passed, total: 4, score: Math.round((passed / 4) * 100) };
}

return runTestSuite();
`,
    },
    testRunnerFile: "tests.js",
  },

  {
    id: "debug-sla-ticket-engine",
    title: "Debug: Support Ticket SLA & State Transition Engine",
    companyTarget: "Zoho QA / Freshworks QA / Oracle (Bug Hunting PYQ)",
    companyTags: ["zoho", "freshworks", "oracle"],
    roundTag: "QA & Application Bug Triage Round",
    pyqSource: "Zoho QA & Freshworks SaaS Engineering PYQ (State Machine, Normalization & Deduplication)",
    difficulty: "Medium",
    summary:
      "A SaaS support desk workflow engine exhibits 4 production defects: closed tickets can jump back to IN_PROGRESS directly, lowercase priority strings produce NaN SLA deadlines, tags duplicate across retries, and listTickets() leaks mutable internal references.",
    taskInstructions: [
      "Inspect `ticketEngine.js` and review all 4 reported QA defects in the left **Defect Checklist**.",
      "Click **Run Tests** to reproduce the failing assertions.",
      "Enforce valid ticket state transitions (`OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED`, with `CLOSED` only allowed to transition to `REOPENED`).",
      "Normalize priority casing, deduplicate tags, and return shallow copies in `getTicket()`.",
      "Re-run tests until 4/4 tests pass.",
    ],
    quickPrompts: [
      "Why is CLOSED -> IN_PROGRESS passing when it shouldn't?",
      "Why does priority 'high' cause NaN SLA hours?",
      "How to prevent duplicate tags on retry?",
    ],
    readmeMd: `# Support Ticket SLA & State Transition Engine (Zoho / Freshworks QA PYQ)

## Incident Summary
QA engineers flagged four workflow regressions in the customer-support ticket router before release.

## Files
- \`ticketEngine.js\` — Ticket lifecycle, SLA calculation, and tag management.
- \`tests.js\` — Automated QA verification suite (4 tests).`,
    bugs: [
      {
        id: "bug-1",
        title: "Missing State Transition Guard",
        symptom: "A CLOSED ticket is permitted to move directly to IN_PROGRESS without being REOPENED first.",
        hint: "Validate against ALLOWED_TRANSITIONS map before updating ticket.status.",
        targetFile: "ticketEngine.js",
      },
      {
        id: "bug-2",
        title: "Case-Sensitive Priority SLA Lookup",
        symptom: "Passing priority 'high' instead of 'HIGH' yields undefined SLA hours and NaN deadline.",
        hint: "Normalize priority using String(priority || 'MEDIUM').toUpperCase().",
        targetFile: "ticketEngine.js",
      },
      {
        id: "bug-3",
        title: "Duplicate Tag Insertion",
        symptom: "Repeated calls to addTag(id, 'billing') append duplicate entries into ticket.tags.",
        hint: "Normalize tag and check !ticket.tags.includes(tag) before pushing.",
        targetFile: "ticketEngine.js",
      },
      {
        id: "bug-4",
        title: "Mutable State Exposure in getTicket()",
        symptom: "External callers mutating the returned ticket object corrupt internal store state.",
        hint: "Return a defensive copy: { ...ticket, tags: [...ticket.tags] }.",
        targetFile: "ticketEngine.js",
      },
    ],
    files: {
      "ticketEngine.js": `/**
 * Support Ticket SLA & State Engine (Contains 4 QA bugs)
 */
const SLA_HOURS = {
  URGENT: 2,
  HIGH: 4,
  MEDIUM: 12,
  LOW: 24,
};

const ALLOWED_TRANSITIONS = {
  OPEN: ["IN_PROGRESS", "RESOLVED"],
  IN_PROGRESS: ["RESOLVED", "OPEN"],
  RESOLVED: ["CLOSED", "REOPENED"],
  CLOSED: ["REOPENED"],
  REOPENED: ["IN_PROGRESS", "RESOLVED"],
};

class TicketEngine {
  constructor() {
    this.tickets = new Map();
    this._seq = 1;
  }

  createTicket(subject, priority = "MEDIUM", createdAtMs = Date.now()) {
    const id = "TKT-" + this._seq++;
    // BUG 2: Does not normalize priority casing before lookup
    const slaHours = SLA_HOURS[priority];
    const deadlineMs = createdAtMs + slaHours * 3600 * 1000;

    const ticket = {
      id,
      subject,
      priority,
      status: "OPEN",
      tags: [],
      deadlineMs,
    };
    this.tickets.set(id, ticket);
    return this.getTicket(id);
  }

  transition(ticketId, nextStatus) {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) return false;

    // BUG 1: Ignores ALLOWED_TRANSITIONS state machine rules
    ticket.status = nextStatus;
    return true;
  }

  addTag(ticketId, tag) {
    const ticket = this.tickets.get(ticketId);
    if (!ticket || !tag) return false;

    // BUG 3: Allows duplicate tags
    ticket.tags.push(tag.trim());
    return true;
  }

  getTicket(ticketId) {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) return null;
    // BUG 4: Returns raw internal reference
    return ticket;
  }
}

module.exports = { TicketEngine, ALLOWED_TRANSITIONS };
`,
      "tests.js": `const { TicketEngine } = require('./ticketEngine');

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

  // Test 1: Invalid transition blocked
  try {
    const engine = new TicketEngine();
    const t = engine.createTicket("Login crash", "HIGH");
    engine.transition(t.id, "RESOLVED");
    engine.transition(t.id, "CLOSED");
    const illegal = engine.transition(t.id, "IN_PROGRESS");
    assert("Blocks illegal CLOSED -> IN_PROGRESS transition", illegal === false && engine.getTicket(t.id).status === "CLOSED");
  } catch (e) {
    assert("Blocks illegal CLOSED -> IN_PROGRESS transition", false, e.message);
  }

  // Test 2: Case-insensitive priority SLA
  try {
    const engine = new TicketEngine();
    const now = 1700000000000;
    const t = engine.createTicket("Payment timeout", "high", now);
    assert("Lowercase priority resolves valid SLA deadline", t.deadlineMs === now + 4 * 3600 * 1000, "Got: " + t.deadlineMs);
  } catch (e) {
    assert("Lowercase priority resolves valid SLA deadline", false, e.message);
  }

  // Test 3: Tag deduplication
  try {
    const engine = new TicketEngine();
    const t = engine.createTicket("Slow dashboard");
    engine.addTag(t.id, "billing");
    engine.addTag(t.id, "billing");
    assert("Deduplicates repeated tags", engine.getTicket(t.id).tags.length === 1);
  } catch (e) {
    assert("Deduplicates repeated tags", false, e.message);
  }

  // Test 4: Defensive copy from getTicket
  try {
    const engine = new TicketEngine();
    const t = engine.createTicket("API 500");
    const copy = engine.getTicket(t.id);
    copy.status = "HACKED";
    copy.tags.push("corrupt");
    const fresh = engine.getTicket(t.id);
    assert("getTicket returns defensive copy isolating internal state", fresh.status === "OPEN" && fresh.tags.length === 0);
  } catch (e) {
    assert("getTicket returns defensive copy isolating internal state", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/4 tests passed (\${Math.round((passed / 4) * 100)}%)\`);
  return { passed, total: 4, score: Math.round((passed / 4) * 100) };
}

return runTestSuite();
`,
    },
    testRunnerFile: "tests.js",
  },

  {
    id: "debug-ecommerce-cart",
    title: "Debug: E-Commerce Shopping Cart & Discount Engine",
    companyTarget: "Amazon / Shopify (Work-Style Debugging Simulation)",
    companyTags: ["amazon", "shopify"],
    roundTag: "Work-Style & Debugging Simulation",
    pyqSource: "Amazon SDE Debugging Simulation PYQ (Tiered Discounts, Null Safety & Immutability)",
    difficulty: "Medium",
    summary:
      "A client-side checkout system is failing 4 critical edge-case tests: discount tiers apply incorrect percentages at boundary values, coupon validations crash on null inputs, item additions mutate shared catalog references, and tax totals drift with floating-point precision.",
    taskInstructions: [
      "Inspect `cart.js` and map each of the 4 failing tests to its root cause in the **Defect Checklist**.",
      "Click **Run Tests** to observe the exact failing lines and error messages.",
      "Fix tier thresholds, null-safe coupon access, shallow/deep product cloning, and 2-decimal rounding.",
      "Re-run tests until all 4 checks pass with 100% score.",
    ],
    quickPrompts: [
      "Why is Test #1 failing on $100 tier?",
      "How to fix the null coupon TypeError?",
      "Explain object reference mutation in addItem()",
    ],
    readmeMd: `# E-Commerce Shopping Cart & Discount Engine (Amazon Debugging Simulation)

## Incident Summary
Checkout calculations fail under boundary cart totals ($100 / $200), carts without an applied coupon, shared catalog items, and decimal tax rounding.

## Files
- \`cart.js\` — Core \`ShoppingCart\` pricing engine.
- \`tests.js\` — Automated checkout test suite (4 tests).`,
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
        symptom: "TypeError: Cannot read properties of null (reading 'code') when no coupon is applied.",
        hint: "Add safe optional chaining (this.coupon?.code) before inspecting coupon properties.",
        targetFile: "cart.js",
      },
      {
        id: "bug-3",
        title: "Object Reference Mutation on Quantity Update",
        symptom: "Adding an item to cart mutates the caller's catalog object with a quantity property.",
        hint: "Clone the product object ({ ...product, quantity }) rather than mutating product directly.",
        targetFile: "cart.js",
      },
      {
        id: "bug-4",
        title: "Incorrect Tax Precision Rounding",
        symptom: "Floating-point precision issues cause totals like 21.5892 instead of 21.59.",
        hint: "Use Math.round((val + Number.EPSILON) * 100) / 100.",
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

    // BUG: Crashes if this.coupon is null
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
    const isIsolated = !Object.prototype.hasOwnProperty.call(catalogItem, 'quantity') || catalogItem.quantity !== 3;
    assert("Adding item does not mutate source catalog object", isIsolated);
  } catch (e) {
    assert("Adding item does not mutate source catalog object", false, e.message);
  }

  // Test 4: Floating point currency precision
  try {
    const cart4 = new ShoppingCart();
    cart4.addItem({ id: "p4", name: "Socks", price: 19.99 });
    const total = cart4.getTotal(0.08);
    assert("Total rounds cleanly to 2 decimal places", total === 21.59, "Got: " + total);
  } catch (e) {
    assert("Total rounds cleanly to 2 decimal places", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/4 tests passed (\${Math.round((passed / 4) * 100)}%)\`);
  return { passed, total: 4, score: Math.round((passed / 4) * 100) };
}

return runTestSuite();
`,
    },
    testRunnerFile: "tests.js",
  },

  {
    id: "debug-async-job-queue",
    title: "Debug: Async Background Job Worker Queue",
    companyTarget: "Google SRE / Amazon CSA / IBM Support (Incident Debugging)",
    companyTags: ["google", "amazon", "ibm"],
    roundTag: "Production Incident & Concurrency Debugging",
    pyqSource: "SRE & Cloud Support Debugging PYQ (Worker Lock Leak, Retry Loops & Memory Cap)",
    difficulty: "Hard",
    summary:
      "A concurrency worker queue suffers from production deadlocks: active worker counts fail to decrement when tasks throw, transient failures never retry despite maxRetries, and completed job logs grow past maxHistory without eviction.",
    taskInstructions: [
      "Inspect `queue.js` and locate the async concurrency, retry re-enqueue, and history-retention bugs.",
      "Ensure `activeWorkers` always decrements inside a `finally` block so failed tasks never deadlock the queue.",
      "Re-enqueue failed jobs when `job.retries < job.maxRetries` instead of immediately failing them.",
      "Enforce `this.maxHistory` on `this.completed` to prevent unbounded memory growth.",
      "Run `tests.js` until all 3 async verification tests pass.",
    ],
    quickPrompts: [
      "Why does activeWorkers stay stuck at 1 on error?",
      "How should retry re-enqueue work inside catch?",
      "How do I cap completed history to maxHistory?",
    ],
    readmeMd: `# Async Background Job Worker Queue (Google SRE / Cloud Support PYQ)

## Incident Summary
Worker pods stalled under transient downstream errors because worker slots leaked on exceptions, retries were skipped, and completed telemetry arrays grew unbounded.

## Files
- \`queue.js\` — Asynchronous bounded-concurrency \`JobQueue\`.
- \`tests.js\` — Async test suite (3 tests).`,
    bugs: [
      {
        id: "bug-1",
        title: "Concurrency Lock Leak on Failure",
        symptom: "When a job throws an error, activeWorkers does not decrement, permanently stalling the queue.",
        hint: "Move this.activeWorkers-- inside a finally block.",
        targetFile: "queue.js",
      },
      {
        id: "bug-2",
        title: "Lost Retries on Error",
        symptom: "Jobs configured with maxRetries > 0 are marked failed immediately on first error.",
        hint: "Check if (job.retries < job.maxRetries), increment job.retries, and push back to this.pending.",
        targetFile: "queue.js",
      },
      {
        id: "bug-3",
        title: "Memory Leak in Finished Registry",
        symptom: "Completed history grows beyond maxHistory without retention limit.",
        hint: "Shift oldest items from this.completed while this.completed.length > this.maxHistory.",
        targetFile: "queue.js",
      },
    ],
    files: {
      "queue.js": `/**
 * Async Job Worker Queue (Contains Concurrency, Retry & Memory Bugs)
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
      // BUG 3: Unbounded growth ignoring this.maxHistory
      this.completed.push(job);
      // BUG 1: activeWorkers only decrements on success! Leaks on catch!
      this.activeWorkers--;
    } catch (err) {
      // BUG 2: Immediately fails without checking maxRetries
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

  // Test 3: Bounded completed history retention
  try {
    const q3 = new JobQueue(2, 3);
    for (let i = 0; i < 6; i++) {
      q3.enqueue(async () => i);
    }
    await new Promise(r => setTimeout(r, 80));
    assert("Completed registry stays capped at maxHistory", q3.completed.length === 3, "Length was: " + q3.completed.length);
  } catch (e) {
    assert("Completed registry stays capped at maxHistory", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/3 tests passed (\${Math.round((passed / 3) * 100)}%)\`);
  return { passed, total: 3, score: Math.round((passed / 3) * 100) };
}

return runTests();
`,
    },
    testRunnerFile: "tests.js",
  },

  {
    id: "debug-telemetry-ring-buffer",
    title: "Debug: Circular Telemetry & Packet Ring Buffer",
    companyTarget: "Qualcomm / Cisco / Renault Nissan (Systems & Firmware PYQ)",
    companyTags: ["qualcomm", "cisco", "renault"],
    roundTag: "Embedded / Systems & Firmware Debugging",
    pyqSource: "Cisco & Qualcomm Systems Debugging PYQ (Ring Buffer Pointers, Bitmasking & Overwrite Safety)",
    difficulty: "Hard",
    summary:
      "A fixed-capacity circular packet buffer used in network/CAN telemetry drops frames silently or returns stale reads: overwriting full buffers fails to advance the head pointer, reading an empty buffer returns stale memory, packet checksum bitmasking uses OR instead of AND, and peek() mutates the read cursor.",
    taskInstructions: [
      "Inspect `ringBuffer.js` and review the 4 systems/embedded defects in the **Defect Checklist**.",
      "Fix circular overwrite behavior so writing into a full buffer advances `head` and keeps `size === capacity`.",
      "Return `null` when `dequeue()` is called on an empty buffer instead of stale array slots.",
      "Fix the 8-bit packet checksum mask (`& 0xFF` instead of `| 0xFF`) and ensure `peekLatest()` does not advance `head`.",
      "Re-run `tests.js` until all 4 verification checks pass.",
    ],
    quickPrompts: [
      "Why does full buffer overwrite corrupt the oldest unread item?",
      "Explain the 0xFF bitmask bug in computeChecksum()",
      "Why does dequeue() return stale data when empty?",
    ],
    readmeMd: `# Circular Telemetry & Packet Ring Buffer (Cisco / Qualcomm / Auto R&D PYQ)

## Incident Summary
During high-throughput CAN/network bursts, the fixed-size telemetry ring buffer returned corrupted frame sequences and invalid 8-bit checksums.

## Files
- \`ringBuffer.js\` — Fixed-capacity circular buffer and frame checksum helper.
- \`tests.js\` — Systems verification suite (4 tests).`,
    bugs: [
      {
        id: "bug-1",
        title: "Full-Buffer Overwrite Pointer Desync",
        symptom: "Writing past capacity overwrites the oldest slot without advancing head or clamping size.",
        hint: "When size === capacity, advance this.head = (this.head + 1) % this.capacity instead of incrementing size.",
        targetFile: "ringBuffer.js",
      },
      {
        id: "bug-2",
        title: "Stale Read on Empty Buffer",
        symptom: "dequeue() on an empty buffer returns previously stored values instead of null.",
        hint: "Guard if (this.size === 0) return null; at the start of dequeue().",
        targetFile: "ringBuffer.js",
      },
      {
        id: "bug-3",
        title: "Bitwise Checksum Masking Error",
        symptom: "computeChecksum() always returns 255 because it uses bitwise OR (| 0xFF) instead of AND (& 0xFF).",
        hint: "Mask the accumulated byte sum with (sum & 0xFF).",
        targetFile: "ringBuffer.js",
      },
      {
        id: "bug-4",
        title: "Destructive Read in peekOldest()",
        symptom: "Calling peekOldest() decrements size and advances head like dequeue().",
        hint: "Return this.buffer[this.head] without modifying head or size.",
        targetFile: "ringBuffer.js",
      },
    ],
    files: {
      "ringBuffer.js": `/**
 * Fixed-Capacity Circular Telemetry Ring Buffer (Contains 4 Systems Bugs)
 */
class TelemetryRingBuffer {
  constructor(capacity = 4) {
    this.capacity = capacity;
    this.buffer = new Array(capacity).fill(null);
    this.head = 0;
    this.tail = 0;
    this.size = 0;
  }

  enqueue(frame) {
    this.buffer[this.tail] = frame;
    this.tail = (this.tail + 1) % this.capacity;

    // BUG 1: Increments size past capacity and forgets to advance head on overwrite
    this.size++;
  }

  dequeue() {
    // BUG 2: Missing empty check; reads stale slot and underflows size
    const item = this.buffer[this.head];
    this.head = (this.head + 1) % this.capacity;
    this.size--;
    return item;
  }

  peekOldest() {
    if (this.size === 0) return null;
    // BUG 4: Mutates head/size destructively
    return this.dequeue();
  }

  computeChecksum(bytes) {
    const sum = bytes.reduce((acc, b) => acc + b, 0);
    // BUG 3: Bitwise OR forces all bits to 1 (255) instead of 8-bit masking
    return sum | 0xff;
  }
}

module.exports = { TelemetryRingBuffer };
`,
      "tests.js": `const { TelemetryRingBuffer } = require('./ringBuffer');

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

  // Test 1: Overwrite advances head when full
  try {
    const rb = new TelemetryRingBuffer(3);
    rb.enqueue("F1");
    rb.enqueue("F2");
    rb.enqueue("F3");
    rb.enqueue("F4"); // Overwrites F1; oldest should now be F2
    const firstOut = rb.dequeue();
    assert("Full buffer overwrite preserves FIFO of newest items", rb.size === 2 && firstOut === "F2", "Got: " + firstOut);
  } catch (e) {
    assert("Full buffer overwrite preserves FIFO of newest items", false, e.message);
  }

  // Test 2: Empty buffer returns null
  try {
    const rb = new TelemetryRingBuffer(2);
    rb.enqueue("X");
    rb.dequeue();
    const emptyRead = rb.dequeue();
    assert("Dequeue on empty buffer returns null safely", emptyRead === null && rb.size === 0, "Got: " + emptyRead);
  } catch (e) {
    assert("Dequeue on empty buffer returns null safely", false, e.message);
  }

  // Test 3: 8-bit checksum masking
  try {
    const rb = new TelemetryRingBuffer(2);
    const cs = rb.computeChecksum([200, 100]); // 300 & 0xFF = 44
    assert("Computes 8-bit checksum via & 0xFF mask", cs === 44, "Got: " + cs);
  } catch (e) {
    assert("Computes 8-bit checksum via & 0xFF mask", false, e.message);
  }

  // Test 4: Non-destructive peekOldest
  try {
    const rb = new TelemetryRingBuffer(3);
    rb.enqueue("A");
    rb.enqueue("B");
    const peeked = rb.peekOldest();
    assert("peekOldest does not remove item or alter size", peeked === "A" && rb.size === 2 && rb.dequeue() === "A");
  } catch (e) {
    assert("peekOldest does not remove item or alter size", false, e.message);
  }

  console.log(results.join('\\n'));
  console.log(\`SUMMARY: \${passed}/4 tests passed (\${Math.round((passed / 4) * 100)}%)\`);
  return { passed, total: 4, score: Math.round((passed / 4) * 100) };
}

return runTestSuite();
`,
    },
    testRunnerFile: "tests.js",
  },
];

export function resolveBuggyProject(opts: {
  templateId?: string;
  companyName?: string;
  roundName?: string;
  evaluationAreas?: string[];
}): BuggyProject {
  if (opts.templateId) {
    const byId = BUGGY_PROJECTS.find((p) => p.id === opts.templateId);
    if (byId) return byId;
  }

  const company = (opts.companyName || "").toLowerCase();
  const text = `${opts.roundName || ""} ${(opts.evaluationAreas || []).join(" ")}`.toLowerCase();

  if (company.includes("wipro") || company.includes("accenture") || company.includes("cognizant")) {
    return BUGGY_PROJECTS.find((p) => p.id === "debug-payroll-tax-engine") || BUGGY_PROJECTS[0];
  }
  if (company.includes("zoho") || company.includes("freshworks") || company.includes("oracle")) {
    return BUGGY_PROJECTS.find((p) => p.id === "debug-sla-ticket-engine") || BUGGY_PROJECTS[0];
  }
  if (company.includes("qualcomm") || company.includes("cisco") || company.includes("renault") || text.includes("firmware") || text.includes("embedded")) {
    return BUGGY_PROJECTS.find((p) => p.id === "debug-telemetry-ring-buffer") || BUGGY_PROJECTS[0];
  }
  if (company.includes("google") || company.includes("ibm") || text.includes("concurrency") || text.includes("queue")) {
    return BUGGY_PROJECTS.find((p) => p.id === "debug-async-job-queue") || BUGGY_PROJECTS[0];
  }
  if (company.includes("amazon")) {
    return text.includes("troubleshoot") || text.includes("concurrency")
      ? BUGGY_PROJECTS.find((p) => p.id === "debug-async-job-queue") || BUGGY_PROJECTS[0]
      : BUGGY_PROJECTS.find((p) => p.id === "debug-ecommerce-cart") || BUGGY_PROJECTS[0];
  }

  return BUGGY_PROJECTS[0];
}
