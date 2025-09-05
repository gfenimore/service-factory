# PCF-SG Level 6 Step Extensions
## Service Business Processes with UST Pattern Mappings

### Document Metadata
```yaml
version: 1.0.0
created: 2025-09-05
status: ACTIVE
compatibility: 
  - PCF 7.4.0
  - UST Pattern Library 1.0
  - PCF-SG 1.0
```

---

## Overview

This document extends PCF 7.4.0 processes with Level 6 "Steps" that map directly to UST patterns for deterministic software generation. Each step is atomic, testable, and generates specific code.

---

## 5.0 Deliver Services - Level 6 Extensions

### 5.3.1.6 Identify, select, and assign resources

Original PCF 7.4.0 stops at:
- 5.3.1.6.1 Establish people objectives
- 5.3.1.6.2 Establish engagement rules

**PCF-SG Level 6 Extensions:**

```yaml
5.3.1.6.1: "Establish people objectives"
  5.3.1.6.1.1:
    step: "Query available resources"
    ust_patterns: [UST-1111, UST-2150]
    generates: "SELECT * FROM persons WHERE role = 'technician' AND available = true"
    
  5.3.1.6.1.2:
    step: "Check resource qualifications"
    ust_patterns: [UST-1432, UST-1412]
    generates: "if (resource.certifications.includes(requiredCert)) ..."
    
  5.3.1.6.1.3:
    step: "Calculate resource utilization"
    ust_patterns: [UST-4110, UST-1221]
    generates: "const utilization = hoursScheduled / hoursAvailable"
    
  5.3.1.6.1.4:
    step: "Match skills to requirements"
    ust_patterns: [UST-1431, UST-2240]
    generates: "const matches = resources.filter(r => r.skills.includes(required))"
    
  5.3.1.6.1.5:
    step: "Rank resources by fit"
    ust_patterns: [UST-4110, UST-2150]
    generates: "resources.sort((a, b) => calculateFitScore(b) - calculateFitScore(a))"
```

### 5.3.2 Execute service delivery

Original PCF 7.4.0 has:
- 5.3.2.1 Analyze environment and customer needs
- 5.3.2.2 Define solution
- 5.3.2.3 Validate solution

**PCF-SG Level 6 Extensions:**

```yaml
5.3.2.1: "Analyze environment and customer needs"
  5.3.2.1.1:
    step: "Retrieve customer history"
    ust_patterns: [UST-1112, UST-2120, UST-1123]
    generates: |
      const history = await api.get(`/customers/${customerId}/history`)
      
  5.3.2.1.2:
    step: "Load location details"
    ust_patterns: [UST-1131, UST-2120]
    generates: |
      const location = await api.get(`/locations/${locationId}`)
      
  5.3.2.1.3:
    step: "Identify service requirements"
    ust_patterns: [UST-1122, UST-1413]
    generates: |
      const requirements = extractRequirements(customer, location, serviceType)
      
  5.3.2.1.4:
    step: "Check environmental constraints"
    ust_patterns: [UST-1434, UST-1431]
    generates: |
      validateEnvironment(location.conditions, service.requirements)
      
  5.3.2.1.5:
    step: "Assess resource needs"
    ust_patterns: [UST-1221, UST-4110]
    generates: |
      const resources = calculateResourceNeeds(service, location, duration)

5.3.2.2: "Define solution"
  5.3.2.2.1:
    step: "Select service template"
    ust_patterns: [UST-1122, UST-2120]
    generates: |
      const template = await getServiceTemplate(serviceType, customerType)
      
  5.3.2.2.2:
    step: "Customize for customer"
    ust_patterns: [UST-2130, UST-1432]
    generates: |
      const customized = applyCustomerRules(template, customer.preferences)
      
  5.3.2.2.3:
    step: "Calculate pricing"
    ust_patterns: [UST-4110, UST-1222]
    generates: |
      const price = calculatePrice(baseRate, modifiers, discounts)
      
  5.3.2.2.4:
    step: "Determine schedule"
    ust_patterns: [UST-1233, UST-2250]
    generates: |
      const schedule = findAvailableSlot(duration, constraints, preferences)
      
  5.3.2.2.5:
    step: "Assign resources"
    ust_patterns: [UST-1111, UST-2130]
    generates: |
      await assignTechnician(serviceId, technicianId, schedule)
```

---

## 6.0 Manage Customer Service - Level 6 Extensions

### 6.2.2.1 Receive customer problems, requests, and inquiries

Original PCF 7.4.0 stops here. 

**PCF-SG Level 6 Extensions:**

```yaml
6.2.2.1: "Receive customer problems, requests, and inquiries"
  6.2.2.1.1:
    step: "Authenticate customer identity"
    ust_patterns: [UST-1112, UST-1411]
    generates: |
      const customer = await authenticateCustomer(phone, email, accountNumber)
    
  6.2.2.1.2:
    step: "Capture request type"
    ust_patterns: [UST-1412, UST-3114]
    generates: |
      const requestType = validateEnum(input.type, ['complaint', 'service', 'inquiry'])
    
  6.2.2.1.3:
    step: "Record request details"
    ust_patterns: [UST-1212, UST-3111, UST-2110]
    generates: |
      const request = {
        customerId,
        type: requestType,
        description: sanitizeInput(input.description),
        timestamp: new Date()
      }
      await api.post('/requests', request)
    
  6.2.2.1.4:
    step: "Validate required information"
    ust_patterns: [UST-1413, UST-1431]
    generates: |
      validateRequired(request, ['customerId', 'type', 'description'])
      
  6.2.2.1.5:
    step: "Check for duplicates"
    ust_patterns: [UST-2150, UST-1411]
    generates: |
      const existing = await searchRequests({
        customerId,
        type: requestType,
        createdAfter: daysBefore(7)
      })
      if (existing.length > 0) warn('Possible duplicate')
    
  6.2.2.1.6:
    step: "Classify urgency"
    ust_patterns: [UST-1412, UST-4110]
    generates: |
      const urgency = classifyUrgency(requestType, keywords, customerTier)
    
  6.2.2.1.7:
    step: "Route to queue"
    ust_patterns: [UST-2240, UST-1433]
    generates: |
      const queue = determineQueue(requestType, urgency, skillRequired)
      await routeToQueue(request.id, queue)
```

### 6.2.3.3 Resolve customer complaints

Original PCF 7.4.0 stops here.

**PCF-SG Level 6 Extensions:**

```yaml
6.2.3.3: "Resolve customer complaints"
  6.2.3.3.1:
    step: "Load complaint details"
    ust_patterns: [UST-1123, UST-2120]
    generates: |
      const complaint = await api.get(`/complaints/${complaintId}`)
      
  6.2.3.3.2:
    step: "Verify customer information"
    ust_patterns: [UST-1112, UST-1422]
    generates: |
      const customer = await verifyCustomer(complaint.customerId)
      
  6.2.3.3.3:
    step: "Check resolution authority"
    ust_patterns: [UST-1432, UST-4110]
    generates: |
      const canResolve = checkAuthority(userId, complaint.severity, complaint.amount)
      
  6.2.3.3.4:
    step: "Apply resolution rules"
    ust_patterns: [UST-4110, UST-1433]
    generates: |
      const resolution = applyResolutionRules(complaint.type, customer.tier)
      
  6.2.3.3.5:
    step: "Calculate compensation"
    ust_patterns: [UST-4120, UST-1222]
    generates: |
      if (resolution.includesCompensation) {
        compensation = calculateCompensation(complaint.impact, customer.value)
      }
      
  6.2.3.3.6:
    step: "Update complaint status"
    ust_patterns: [UST-2130, UST-1433]
    generates: |
      await updateStatus(complaintId, 'resolved', { resolution, compensation })
      
  6.2.3.3.7:
    step: "Notify customer"
    ust_patterns: [UST-2230, UST-3210]
    generates: |
      await sendNotification(customer.preferredChannel, resolutionMessage)
      
  6.2.3.3.8:
    step: "Log resolution"
    ust_patterns: [UST-2110, UST-1233]
    generates: |
      await createAuditLog('complaint_resolved', { complaintId, resolution, userId })
```

---

## 3.0 Market and Sell Products and Services - Level 6 Extensions

### 3.4.2.1 Search Customer Base (Custom for Service Businesses)

This doesn't exist in standard PCF but is critical for service businesses.

**PCF-SG Level 6 Extensions:**

```yaml
3.4.2.1: "Search customer base"
  3.4.2.1.1:
    step: "Parse search query"
    ust_patterns: [UST-1211, UST-2150]
    generates: |
      const terms = parseSearchQuery(query)
      
  3.4.2.1.2:
    step: "Build search filters"
    ust_patterns: [UST-1431, UST-3114]
    generates: |
      const filters = {
        status: activeOnly ? 'active' : undefined,
        type: customerType || undefined,
        area: serviceArea || undefined
      }
      
  3.4.2.1.3:
    step: "Execute database query"
    ust_patterns: [UST-2150, UST-1112]
    generates: |
      const results = await db.query(
        'SELECT * FROM organizations WHERE name ILIKE $1',
        [`%${terms}%`]
      )
      
  3.4.2.1.4:
    step: "Apply scoring algorithm"
    ust_patterns: [UST-4110, UST-1221]
    generates: |
      results.forEach(r => {
        r.score = calculateRelevance(r, terms, filters)
      })
      
  3.4.2.1.5:
    step: "Sort by relevance"
    ust_patterns: [UST-2240, UST-1221]
    generates: |
      results.sort((a, b) => b.score - a.score)
      
  3.4.2.1.6:
    step: "Apply pagination"
    ust_patterns: [UST-1221, UST-2120]
    generates: |
      const paginated = results.slice(offset, offset + limit)
      
  3.4.2.1.7:
    step: "Format response"
    ust_patterns: [UST-3212, UST-1112]
    generates: |
      return {
        results: paginated.map(formatCustomerCard),
        total: results.length,
        page: Math.floor(offset / limit) + 1
      }
```

---

## Assembly Instructions

### How Level 6 Steps Generate Code

```yaml
GENERATION_PROCESS:
  1_identify_process: "User selects PCF process (e.g., 6.2.2.1)"
  2_expand_to_steps: "System shows Level 6 steps"
  3_collect_patterns: "Aggregate all UST patterns from steps"
  4_generate_code: "Each UST pattern generates its code template"
  5_assemble: "Combine all code in sequence"
  
EXAMPLE:
  input: "Implement customer complaint resolution"
  pcf: "6.2.3.3"
  
  patterns_collected:
    - UST-1123 (Document)
    - UST-1112 (Organization)
    - UST-2120 (Read)
    - UST-2130 (Update)
    - UST-4110 (PricingRule)
    - UST-1433 (StateTransition)
    
  generates:
    - Database schema for complaints
    - API endpoints for CRUD
    - Validation functions
    - Business logic for resolution
    - State management
    - Audit logging
```

### Deterministic Guarantee

```yaml
DETERMINISTIC_PROOF:
  given:
    - PCF Process: "6.2.2.1"
    - Industry: "NAICS-561710" (Pest Control)
    
  step_sequence:
    1: Authenticate → UST-1112 → generateAuth()
    2: Capture → UST-3111 → generateForm()
    3: Validate → UST-1413 → generateValidation()
    4: Route → UST-2240 → generateRouting()
    
  result: "Same code every time"
  
  variations: "Handled by configuration only"
    pest_control:
      labels: {UST-1112: "Customer"}
      fields: ["pestType", "frequency"]
    hvac:
      labels: {UST-1112: "Client"}
      fields: ["systemType", "warranty"]
```

---

## Integration with VS Code / Claude Code

### Usage Pattern

```javascript
// In VS Code with Claude Code

// 1. Developer identifies needed process
const process = "6.2.2.1"; // Receive customer requests

// 2. Claude Code reads Level 6 steps
const steps = getPCFSteps(process);

// 3. For each step, get UST patterns
const patterns = steps.flatMap(step => step.ust_patterns);

// 4. Generate code from patterns
const code = patterns.map(pattern => 
  generateFromUST(pattern, context)
);

// 5. Assemble into working feature
const feature = assembleFeature(code, process);
```

### Benefits

1. **Predictable Generation** - Same PCF + UST = Same code
2. **Complete Coverage** - Every business process has steps
3. **Reusable Patterns** - UST patterns work across all processes
4. **Industry Agnostic** - Labels and fields are just config
5. **AI-Friendly** - Clear mappings for code generation

---

## Next Steps for Implementation

### Phase 1: Core Processes (Week 1)
- [ ] Customer Creation (6.2.2.1)
- [ ] Service Scheduling (5.3.2)
- [ ] Work Order Management (5.3.1)
- [ ] Invoice Generation (9.3.3)

### Phase 2: Extended Processes (Week 2)
- [ ] Route Optimization (5.2.2)
- [ ] Inventory Management (4.2.3)
- [ ] Employee Scheduling (7.3.1)
- [ ] Reporting (9.5.2)

### Phase 3: Integration (Week 3)
- [ ] Connect all processes
- [ ] Add cross-process workflows
- [ ] Implement real-time updates
- [ ] Deploy to production

---

## Validation Checklist

For each Level 6 step, verify:
- [ ] Is atomic (single operation)?
- [ ] Maps to UST pattern(s)?
- [ ] Has clear input/output?
- [ ] Generates specific code?
- [ ] Is reusable across industries?

---

*PCF-SG Level 6 Extensions v1.0 - Ready for deterministic generation*
*Use with: UST Pattern Library v1.0, PCF-SG Standards v1.0*