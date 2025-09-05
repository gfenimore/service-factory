# PCF-SG and UST Naming Standards
## The Deterministic Framework Foundation

### Version Control
- **Document Version**: 1.0.0
- **Created**: 2025-01-16
- **Status**: FROZEN - Core Standards Established

---

## Part 1: PCF-SG (PCF for Software Generation)

### The Declaration

```yaml
PROCESS_TAXONOMY:
  name: "PCF-SG (PCF for Software Generation)"
  version: "1.0.0"
  based_on: "APQC PCF Version 7.4.0"
  frozen_date: "2025-09-05"
  
  compatibility_note: |
    PCF-SG maintains the complete structure of APQC PCF 7.4.0 for Levels 1-5
    but extends with Level 6 "Steps" for deterministic software generation.
    Future APQC PCF updates will NOT automatically apply to PCF-SG.
    
  rationale: |
    Software generation requires deterministic process definitions.
    Process numbers must remain stable for:
    - UST pattern mappings
    - Generated code references  
    - Customer configurations
    - AI training data
    - Multi-tenant implementations
```

### PCF-SG Structure

```yaml
HIERARCHY_LEVELS:
  Level_1: Category       # From PCF 7.4.0
  Level_2: Process Group  # From PCF 7.4.0
  Level_3: Process        # From PCF 7.4.0
  Level_4: Activity       # From PCF 7.4.0
  Level_5: Task           # From PCF 7.4.0
  Level_6: Step           # NEW - Software-specific atomic operations

EXAMPLES:
  # Original PCF 7.4.0 stops at Level 5
  6.2.2.1: "Receive customer problems, requests, and inquiries"
  
  # PCF-SG extends with Level 6 Steps
  6.2.2.1.1: "Authenticate customer identity"
  6.2.2.1.2: "Capture request details"
  6.2.2.1.3: "Validate required information"
  6.2.2.1.4: "Classify request type"
  6.2.2.1.5: "Assign priority level"
  6.2.2.1.6: "Route to appropriate queue"
```

### Level 6 Extension Rules

```yaml
STEP_CREATION_RULES:
  1_Atomic: "Each step must be a single, atomic operation"
  2_Deterministic: "Given inputs must produce predictable outputs"
  3_Implementable: "Must map to specific code patterns (UST)"
  4_Testable: "Must have clear success/failure criteria"
  5_Reusable: "Should be applicable across similar processes"

STEP_NAMING_PATTERN:
  format: "[Verb] [specific object]"
  verbs: [Authenticate, Capture, Validate, Calculate, Transform, Store, Retrieve, Send, Check, Generate]
  
STEP_NUMBERING:
  format: "X.X.X.X.X.N"
  where_N: "Sequential integers from 1-99"
  example: "6.2.2.1.1 through 6.2.2.1.99"
```

---

## Part 2: UST Naming Standards

### Core Philosophy

```yaml
UST_NAMING_PRINCIPLES:
  1_Universal: "Names must work across ALL industries"
  2_Abstract: "Names describe WHAT, not domain-specific terms"
  3_Stable: "Names never change once assigned"
  4_Neutral: "No industry bias in core names"
  
CUSTOMIZATION_RULE: |
  Domain-specific terms are LABELS, not NAMES
  Labels are configuration, not classification
  Same UST code can have different labels per tenant
```

### Universal Entity Names (UST-1100s)

```yaml
ACTOR_ENTITIES:
  UST-1111:
    name: Person
    NOT: [Contact, Employee, Technician, Customer, User, Member]
    definition: "Individual human actor in any role"
    
  UST-1112:
    name: Organization
    NOT: [Customer, Client, Company, Vendor, Supplier, Partner]
    definition: "Any organizational entity"
    
  UST-1113:
    name: System
    NOT: [Application, Service, Platform, Software, API]
    definition: "Any software system or service"

OBJECT_ENTITIES:
  UST-1121:
    name: Product
    NOT: [Item, SKU, Good, Merchandise, Article]
    definition: "Any tangible offering"
    
  UST-1122:
    name: Service
    NOT: [Offering, Treatment, Subscription, Plan, Package]
    definition: "Any intangible offering"
    
  UST-1123:
    name: Document
    NOT: [Invoice, WorkOrder, Contract, Report, Form]
    definition: "Any record or documentation"

LOCATION_ENTITIES:
  UST-1131:
    name: Location
    NOT: [Address, Property, Site, Facility, Branch]
    definition: "Any physical location"
    
  UST-1132:
    name: DigitalLocation
    NOT: [URL, Endpoint, Path, Route, URI]
    definition: "Any digital/virtual location"
    
  UST-1133:
    name: GeographicArea
    NOT: [Territory, Region, Zone, District, Market]
    definition: "Any defined geographic boundary"
```

### Property Type Names (UST-1200s)

```yaml
STRING_TYPES:
  UST-1211:
    name: NameString
    definition: "Any name or title"
    constraints: "2-100 characters"
    
  UST-1212:
    name: DescriptionString
    definition: "Any descriptive text"
    constraints: "0-5000 characters"
    
  UST-1213:
    name: CodeString
    definition: "Any classification code"
    constraints: "Controlled vocabulary"
    
  UST-1214:
    name: IdentifierString
    definition: "Any unique identifier"
    constraints: "System-specific format"

NUMERIC_TYPES:
  UST-1221:
    name: QuantityNumber
    definition: "Any countable amount"
    
  UST-1222:
    name: MoneyAmount
    definition: "Any monetary value"
    
  UST-1223:
    name: PercentageNumber
    definition: "Any percentage value"
    
  UST-1224:
    name: RateNumber
    definition: "Any rate or ratio"

TEMPORAL_TYPES:
  UST-1231:
    name: DateValue
    definition: "Any calendar date"
    
  UST-1232:
    name: TimeValue
    definition: "Any time of day"
    
  UST-1233:
    name: DateTimeValue
    definition: "Any date and time"
    
  UST-1234:
    name: DurationValue
    definition: "Any time duration"
```

### Operation Names (UST-2000s)

```yaml
CRUD_OPERATIONS:
  UST-2110:
    name: Create
    NOT: [Add, Insert, New, Generate, Make]
    
  UST-2120:
    name: Read
    NOT: [Get, Fetch, Retrieve, Load, View]
    
  UST-2130:
    name: Update
    NOT: [Edit, Modify, Change, Alter, Revise]
    
  UST-2140:
    name: Delete
    NOT: [Remove, Destroy, Purge, Erase, Clear]
    
  UST-2150:
    name: Search
    NOT: [Find, Query, Lookup, Locate, Discover]

BUSINESS_OPERATIONS:
  UST-2210:
    name: Approve
    NOT: [Authorize, Accept, Confirm, Endorse]
    
  UST-2220:
    name: Reject
    NOT: [Deny, Decline, Refuse, Disapprove]
    
  UST-2230:
    name: Submit
    NOT: [Send, Post, File, Deliver, Transmit]
    
  UST-2240:
    name: Process
    NOT: [Handle, Execute, Perform, Run]
```

---

## Part 3: Context Determines Meaning

### How Context Works

```yaml
CONTEXT_MAPPING:
  Rule: "PCF Process Context + UST Pattern = Specific Meaning"
  
  Example_1:
    pcf_context: "6.2 Plan and manage customer service contacts"
    ust_pattern: "UST-1112 (Organization)"
    meaning: "Customer Organization"
    display_label: "Customer"
    
  Example_2:
    pcf_context: "7.2 Recruit, source, and select employees"
    ust_pattern: "UST-1111 (Person)"
    meaning: "Job Candidate"
    display_label: "Applicant"
    
  Example_3:
    pcf_context: "5.3 Deliver service to customer"
    ust_pattern: "UST-1131 (Location)"
    meaning: "Service Delivery Location"
    display_label: "Job Site"
```

### Label Configuration System

```yaml
TENANT_CONFIGURATION:
  tenant_id: "pest-control-pro"
  industry: "NAICS-561710"
  
  label_overrides:
    UST-1112: "Customer"      # Instead of "Organization"
    UST-1111: "Contact"        # Instead of "Person"
    UST-1131: "Property"       # Instead of "Location"
    UST-1122: "Treatment Plan" # Instead of "Service"
    UST-2110: "Add New"        # Instead of "Create"
    
  field_labels:
    UST-1211: "Customer Name"  # Context-specific label
    UST-1231: "Service Date"    # Context-specific label
```

---

## Part 4: Assembly Rules

### How UST + PCF-SG = Implementation

```yaml
ASSEMBLY_FORMULA:
  inputs:
    - pcf_process: "The business process being implemented"
    - ust_patterns: "The patterns needed for that process"
    - tenant_config: "Customer-specific labels and rules"
    
  output: "Deterministic software implementation"
  
  example:
    pcf: "6.2.2.1.2 Capture request details"
    ust:
      - "UST-1111 (Person)"
      - "UST-1212 (DescriptionString)"
      - "UST-2110 (Create)"
      - "UST-3110 (InputForm)"
    
    generates:
      sql: "CREATE TABLE requests (person_id, description, ...)"
      api: "POST /api/requests"
      ui: "<form><input name='person'><textarea name='description'>"
```

### Pattern Composition Rules

```yaml
COMPOSITION_RULES:
  Rule_1:
    name: "Entity requires CRUD"
    if_exists: "UST-1XXX (Any Entity)"
    then_include:
      - "UST-2110 (Create)"
      - "UST-2120 (Read)"
      - "UST-2130 (Update)"
      - "UST-2140 (Delete)"
      
  Rule_2:
    name: "Organization requires Location"
    if_exists: "UST-1112 (Organization)"
    then_include:
      - "UST-1131 (Location)"
      
  Rule_3:
    name: "Document requires State"
    if_exists: "UST-1123 (Document)"
    then_include:
      - "UST-1510 (StateLifecycle)"
```

---

## Part 5: Validation Patterns from Relationships

### Extracting Validation from BUSM

```yaml
VALIDATION_GENERATION:
  source: "BUSM Entity Relationships"
  
  example_1:
    busm: "ACCOUNT ||--o{ CONTACT"
    generates:
      - "UST-1421 (CardinalityConstraint: one-to-many)"
      - "UST-1422 (ReferentialIntegrity: contact needs account)"
      
  example_2:
    busm: "IsPrimaryContact: Boolean"
    generates:
      - "UST-1423 (UniqueConstraint: one primary per parent)"
      
  example_3:
    busm: "Status IN ['Active', 'Inactive']"
    generates:
      - "UST-1412 (EnumConstraint: limited values)"
```

---

## Part 6: The Complete Deterministic Formula

```yaml
DETERMINISTIC_SOFTWARE_FORMULA:
  SPECIFICATION = DOMAIN + PROCESS + PATTERN + CONSTRAINTS
  
  where:
    DOMAIN: "NAICS Industry Classification"
    PROCESS: "PCF-SG Process (with Level 6 Steps)"
    PATTERN: "UST Universal Pattern Codes"
    CONSTRAINTS: "Business Rules and Validations"
    
  example:
    domain: "NAICS-561710 (Pest Control)"
    process: "6.2.2.1.2 (Capture request details)"
    patterns: ["UST-1112", "UST-1111", "UST-1131", "UST-2110"]
    constraints: ["EPA compliance", "Service area limits"]
    
  result: "Exact same software every time"
```

---

## Summary: Our Competitive Advantage

```yaml
WHAT_WE_HAVE:
  1_Stable_Process_Base: "PCF 7.4.0 frozen = no breaking changes"
  2_Software_Granularity: "Level 6 Steps = deterministic operations"
  3_Universal_Patterns: "UST codes = reusable across all industries"
  4_Abstract_Names: "Universal naming = maximum reusability"
  5_Configuration_Labels: "Customer terms = just configuration"
  
THE_SECRET_SAUCE: |
  While others interpret vague PCF processes differently,
  we have deterministic definitions down to the code level.
  
  PCF 7.4.0 + Level 6 + UST = Same software every time
```

---

## Appendix: Quick Reference

### When Naming New UST Patterns

Ask yourself:
1. **Is this name universal?** Would it work for ANY industry?
2. **Is it abstract enough?** No domain-specific terms?
3. **Is it stable?** Will this name still make sense in 10 years?
4. **Is it neutral?** No bias toward specific industries?

If any answer is NO, make it more abstract.

### When Extending PCF to Level 6

Ask yourself:
1. **Is this atomic?** Can it be broken down further?
2. **Is it deterministic?** Same input = same output?
3. **Is it implementable?** Can I write code for this?
4. **Is it testable?** Clear pass/fail criteria?
5. **Is it reusable?** Works across similar processes?

If any answer is NO, refine the step definition.

---

*Document Status: FROZEN - This is our competitive foundation*
*Next Steps: Build UST pattern library (50-100 patterns) using these standards*