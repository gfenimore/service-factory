# SOPF Context & Implementation Guide for Claude Code

## The Big Picture: Why SOPF Exists

### The Problem We Solved
**PCF (Process Classification Framework) FAILED for operational software because:**
- Too abstract: "Manage enterprise risk" doesn't map to a screen
- Too preparatory: "Develop strategy" isn't daily operations
- Missing reality: No "Complete today's routes" or "Create work order"
- Not deterministic: Same process could mean different things

**SOPF (Service Operations Process Framework) SUCCEEDS because:**
- Operational: What users DO every day
- Concrete: "Create Work Order" maps directly to a screen
- Deterministic: Same process = same patterns = same code
- Proprietary: Our intellectual property, not APQC's

### The Revolutionary Formula
```
SOPF Node + Industry (NAICS) = Exact Patterns = Generated Code
```

**Example:**
```yaml
Input: "Create pest control customer"
SOPF: 2.1.2 (Create Customer)
NAICS: 561710 (Pest Control)
Patterns: [SJP-1112, SJP-1111, SJP-2110, SJP-3110]
Output: IDENTICAL code every time
```

---

## Critical Concepts You Must Understand

### 1. The 6-Level Hierarchy
```yaml
Level 1: MODULE       → Primary Navigation    → Major business area
Level 2: SUB-MODULE   → Secondary Navigation  → Functional group
Level 3: FEATURE      → SCREEN               → What user sees
Level 4: ACTIVITY     → User Task            → What user does
Level 5: TASK         → Component            → How system does it
Level 6: STEP         → Code Block           → Implementation detail
```

**KEY INSIGHT: Level 3 = One Screen in the Application**

### 2. The Demand-Driven Model (Section 3)
```yaml
WRONG (What PCF assumes):
  Schedule → Route → Work

RIGHT (What actually happens):
  DEMAND (Work Order) → Schedule (When) → Dispatch (Who) → Execute (Do)
```

This is why Section 3 is ordered:
- 3.1 Manage Demand (Create the need)
- 3.2 Schedule Service (Promise to customer)
- 3.3 Dispatch Service (Assign to technician)
- 3.4 Execute Service (Do the work)

### 3. Pattern Selection Rules
Every SOPF node automatically determines patterns based on:
- **Level** (Screen shell at L3, validation at L5)
- **Verb** (Create→Form, Browse→List, Calculate→Rules)
- **Noun** (Customer→Org+Person entities, Invoice→Invoice entity)

---

## Your Implementation Tasks

### Task 1: Create SOPF-to-Pattern Mapping File
**File:** `/pattern-factory/frameworks/sopf/sopf-mappings.yaml`

```yaml
# Structure to create:
mappings:
  level_patterns:
    3: [SJP-3000, SJP-3100]  # Every screen needs shell + nav
    4: [SJP-2100]            # Every activity needs operation
    5: [SJP-4100]            # Every task needs validation
    
  verb_patterns:
    "Create": [SJP-2110, SJP-3110]
    "Browse": [SJP-2150, SJP-3211]
    "View": [SJP-2120, SJP-3210]
    "Update": [SJP-2130, SJP-3110]
    "Delete": [SJP-2140, SJP-3120]
    "Calculate": [SJP-4110, SJP-4120]
    "Schedule": [SJP-1233, SJP-3310]
    "Assign": [SJP-2135, SJP-3315]
    
  noun_patterns:
    "Customer": [SJP-1112, SJP-1111]
    "Work Order": [SJP-1116]
    "Invoice": [SJP-1121, SJP-1122]
    "Schedule": [SJP-1233]
    "Route": [SJP-1235]
    "Payment": [SJP-1125]
```

### Task 2: Build the Decomposer
**File:** `/pattern-factory/generators/sopf-decomposer.js`

```javascript
// Core function to implement:
function decomposeToPatterns(sopfNodeId) {
  // Example: sopfNodeId = "2.1.2" (Create Customer)
  
  // Step 1: Parse the node
  const node = getSOPFNode(sopfNodeId);
  // Returns: { id: "2.1.2", name: "Create Customer", level: 3 }
  
  // Step 2: Extract verb and noun
  const verb = extractVerb(node.name);  // "Create"
  const noun = extractNoun(node.name);  // "Customer"
  
  // Step 3: Get patterns by level
  const patterns = [];
  patterns.push(...mappings.level_patterns[node.level]);
  
  // Step 4: Get patterns by verb
  patterns.push(...mappings.verb_patterns[verb]);
  
  // Step 5: Get patterns by noun
  patterns.push(...mappings.noun_patterns[noun]);
  
  // Step 6: Remove duplicates and order by dependency
  return orderPatterns(uniquePatterns(patterns));
}
```

### Task 3: Build the Navigator
**File:** `/pattern-factory/generators/sopf-navigator.js`

```javascript
// Generate navigation from SOPF structure
function generateNavigation() {
  const nav = {
    primary: [],     // Level 1 modules
    secondary: {},   // Level 2 sub-modules
    screens: {}      // Level 3 features
  };
  
  // Build primary nav from Level 1
  ["1", "2", "3", "4", "5"].forEach(moduleId => {
    const module = getSOPFNode(moduleId);
    nav.primary.push({
      id: moduleId,
      label: module.name,
      icon: getIcon(module.name),
      route: `/${moduleId}`
    });
  });
  
  // Build secondary nav from Level 2
  // Build screen registry from Level 3
  // Return complete navigation structure
  
  return nav;
}
```

### Task 4: Create Pattern Updates
**For each existing pattern, add SOPF context:**

```yaml
# Example: Update SJP-2110 (Create Operation)
pattern_id: SJP-2110
name: Create Operation

# ADD THIS SECTION:
sopf_contexts:
  - "2.1.2"  # Create Customer
  - "3.1.1"  # Create Work Order  
  - "4.1.1"  # Create Invoice
  - "5.1.1"  # Create Employee

sopf_variants:
  "2.1.2":
    checks: ["duplicate_customer", "credit_check"]
  "3.1.1":
    checks: ["schedule_conflict", "capacity_check"]
  "4.1.1":
    checks: ["calculate_tax", "payment_terms"]
```

### Task 5: Build the Validator
**File:** `/pattern-factory/validators/sopf-validator.js`

```javascript
class SOPFValidator {
  // Validate SOPF node format
  validateNodeFormat(nodeId) {
    const patterns = {
      1: /^\d$/,                      // "3"
      2: /^\d\.\d$/,                  // "3.1"
      3: /^\d\.\d\.\d$/,              // "3.1.1"
      4: /^\d\.\d\.\d\.\d$/,          // "3.1.1.1"
      5: /^\d\.\d\.\d\.\d\.\d$/,      // "3.1.1.1.1"
      6: /^\d\.\d\.\d\.\d\.\d\.\d$/   // "3.1.1.1.1.1"
    };
    
    const level = nodeId.split('.').length;
    return patterns[level].test(nodeId);
  }
  
  // Validate pattern has SOPF contexts
  validatePattern(pattern) {
    if (!pattern.sopf_contexts || pattern.sopf_contexts.length === 0) {
      return `Pattern ${pattern.id} missing SOPF contexts`;
    }
    return null;
  }
  
  // Validate complete coverage
  validateCoverage() {
    // Check every SOPF Level 3 node has patterns
    // Check every pattern has SOPF context
    // Report gaps
  }
}
```

---

## Test Cases to Implement

### Test 1: Create Customer
```javascript
// Input
const need = "Create new pest control customer";
const sopfNode = "2.1.2";

// Expected output
const patterns = [
  "SJP-3000",  // Screen shell (Level 3)
  "SJP-3100",  // Navigation (Level 3)
  "SJP-2110",  // Create operation (verb)
  "SJP-3110",  // Form (verb)
  "SJP-1112",  // Organization (noun)
  "SJP-1111"   // Person (noun)
];
```

### Test 2: Schedule Service
```javascript
// Input
const sopfNode = "3.2.1";  // Book Appointments

// Expected output
const patterns = [
  "SJP-3000",  // Screen shell
  "SJP-3100",  // Navigation
  "SJP-1233",  // Schedule entity
  "SJP-3310",  // Calendar view
  "SJP-4115"   // Availability check
];
```

### Test 3: Generate Navigation
```javascript
// Input: SOPF structure

// Expected output
{
  primary: [
    { id: "1", label: "Monitor Business", icon: "dashboard" },
    { id: "2", label: "Manage Customers", icon: "users" },
    { id: "3", label: "Deliver Service", icon: "truck" },
    { id: "4", label: "Handle Finances", icon: "dollar" },
    { id: "5", label: "Administer Business", icon: "settings" }
  ],
  secondary: {
    "3": [
      { id: "3.1", label: "Manage Demand" },
      { id: "3.2", label: "Schedule Service" },
      { id: "3.3", label: "Dispatch Service" },
      { id: "3.4", label: "Execute Service" }
    ]
  }
}
```

---

## Success Criteria

### You've succeeded when:

1. **Any SOPF node** can be decomposed to patterns automatically
2. **Navigation** generates correctly from SOPF structure
3. **Every Level 3 node** produces a working screen
4. **Same input** always produces same output (deterministic)
5. **Validation** catches any gaps or errors

### Key Metrics:
- Coverage: 100% of SOPF Level 3 nodes have patterns
- Determinism: Same node → same patterns 100% of time
- Speed: < 100ms to decompose any node
- Accuracy: Zero manual intervention needed

---

## Common Pitfalls to Avoid

1. **Don't make patterns too specific** - A "Create" pattern should work for ANY create operation
2. **Don't skip levels** - Every level adds patterns, don't jump from L1 to L5
3. **Don't hardcode** - Use the mapping files, not if/else statements
4. **Don't forget context** - Patterns behave differently based on SOPF context
5. **Don't mix concerns** - Navigation is separate from pattern selection

---

## Questions CC Should Ask

1. "What if a verb doesn't exist in the mapping?" → Add it to verb_patterns
2. "What if a noun is compound like 'Work Order'?" → Add specific handling
3. "How do we handle industry extensions?" → They extend base SOPF nodes
4. "What about patterns that only apply sometimes?" → Use sopf_variants
5. "How do we version this?" → Follow SOPF version (currently 1.1.0)

---

## The End Goal

When complete, CC will have built a system where:

```yaml
Input: "I need to create a work order screen for pest control"
  ↓
System: Maps to SOPF 3.1.1 + NAICS 561710
  ↓
System: Decomposes to [SJP-1116, SJP-2110, SJP-3110, ...]
  ↓
System: Generates complete, working screen
  ↓
Output: Identical code every time
```

**This is the revolution:** No more custom development. Just classification and assembly.

---

## Your First Step

Start with `sopf-mappings.yaml` - this is the brain of the system. Once we have the mappings, everything else follows.

Good luck, CC! You're building the future of software development.