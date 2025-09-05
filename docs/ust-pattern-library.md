# UST Pattern Library v1.0
## Core 50 Patterns for Service Businesses

### Library Metadata
```yaml
version: 1.0.0
created: 2025-09-05
status: ACTIVE
compatibility: PCF-SG 1.0
patterns_count: 50
```

---

## 1000 Series: Data Patterns

### 1100: Entity Patterns (Core Business Objects)

```yaml
UST-1111:
  name: Person
  category: Actor Entity
  generates:
    sql: "person_id UUID, first_name TEXT, last_name TEXT"
    json: "{personId: string, firstName: string, lastName: string}"
  required_properties: [UST-1211, UST-1231]
  optional_properties: [UST-1232, UST-1241]

UST-1112:
  name: Organization
  category: Actor Entity
  generates:
    sql: "org_id UUID, org_name TEXT NOT NULL"
    json: "{orgId: string, orgName: string}"
  required_properties: [UST-1214]
  relationships: [UST-1131]

UST-1113:
  name: System
  category: Actor Entity
  generates:
    sql: "system_id UUID, system_name TEXT, api_endpoint TEXT"
    json: "{systemId: string, systemName: string, apiEndpoint: string}"

UST-1121:
  name: Product
  category: Object Entity
  generates:
    sql: "product_id UUID, product_name TEXT, sku TEXT"
    json: "{productId: string, productName: string, sku: string}"

UST-1122:
  name: Service
  category: Object Entity
  generates:
    sql: "service_id UUID, service_name TEXT, duration_minutes INT"
    json: "{serviceId: string, serviceName: string, durationMinutes: number}"

UST-1123:
  name: Document
  category: Object Entity
  generates:
    sql: "document_id UUID, document_type TEXT, content JSONB"
    json: "{documentId: string, documentType: string, content: object}"
  states: [UST-1511]

UST-1131:
  name: Location
  category: Location Entity
  generates:
    sql: "location_id UUID, address TEXT, city TEXT, state TEXT, zip TEXT"
    json: "{locationId: string, address: string, city: string, state: string, zip: string}"
  validations: [UST-1434]

UST-1132:
  name: DigitalLocation
  category: Location Entity
  generates:
    sql: "url TEXT, path TEXT, domain TEXT"
    json: "{url: string, path: string, domain: string}"

UST-1133:
  name: GeographicArea
  category: Location Entity  
  generates:
    sql: "area_id UUID, boundary GEOMETRY, name TEXT"
    json: "{areaId: string, boundary: GeoJSON, name: string}"
```

### 1200: Property Types (Field Definitions)

```yaml
UST-1211:
  name: NameString
  category: String Type
  constraints:
    min_length: 2
    max_length: 100
    pattern: "^[a-zA-Z\\s\\-']+$"

UST-1212:
  name: DescriptionString
  category: String Type
  constraints:
    max_length: 5000
    allow_html: false

UST-1213:
  name: CodeString
  category: String Type
  constraints:
    format: "ALPHANUMERIC"
    case: "UPPER"

UST-1214:
  name: IdentifierString
  category: String Type
  constraints:
    format: "UUID_V4"
    unique: true

UST-1221:
  name: QuantityNumber
  category: Numeric Type
  constraints:
    min: 0
    precision: 2

UST-1222:
  name: MoneyAmount
  category: Numeric Type
  constraints:
    min: 0
    precision: 2
    currency_required: true

UST-1231:
  name: DateValue
  category: Temporal Type
  constraints:
    format: "ISO_8601_DATE"

UST-1232:
  name: TimeValue
  category: Temporal Type
  constraints:
    format: "ISO_8601_TIME"

UST-1233:
  name: DateTimeValue
  category: Temporal Type
  constraints:
    format: "ISO_8601_DATETIME"
    timezone_required: true

UST-1234:
  name: DurationValue
  category: Temporal Type
  constraints:
    format: "ISO_8601_DURATION"
    unit: ["minutes", "hours", "days"]
```

### 1400: Validation Patterns

```yaml
UST-1411:
  name: UniqueConstraint
  category: Structural Validation
  generates:
    sql: "UNIQUE ({{field}})"
    js: "if (duplicateExists(value)) throw new Error('Must be unique')"

UST-1412:
  name: EnumConstraint
  category: Structural Validation
  generates:
    sql: "CHECK ({{field}} IN ({{values}}))"
    js: "if (!allowedValues.includes(value)) throw new Error('Invalid value')"

UST-1413:
  name: RequiredConstraint
  category: Structural Validation
  generates:
    sql: "NOT NULL"
    js: "if (!value) throw new Error('Required field')"

UST-1421:
  name: CardinalityConstraint
  category: Relationship Validation
  parameters: [min, max]
  generates:
    js: "if (items.length < min || items.length > max) throw new Error('Invalid count')"

UST-1422:
  name: ReferentialIntegrity
  category: Relationship Validation
  generates:
    sql: "FOREIGN KEY ({{field}}) REFERENCES {{table}}(id)"
    js: "if (!parentExists(parentId)) throw new Error('Invalid reference')"

UST-1431:
  name: CrossFieldValidation
  category: Business Logic Validation
  generates:
    js: "if (endDate <= startDate) throw new Error('End must be after start')"

UST-1432:
  name: ConditionalRequirement
  category: Business Logic Validation
  generates:
    js: "if (type === 'commercial' && !taxId) throw new Error('Tax ID required')"

UST-1433:
  name: StateTransitionRule
  category: Business Logic Validation
  generates:
    js: "if (!validTransition(currentState, newState)) throw new Error('Invalid transition')"

UST-1434:
  name: DomainSpecificRule
  category: Business Logic Validation
  generates:
    js: "if (!isWithinServiceArea(location)) throw new Error('Outside service area')"
```

### 1500: State Patterns

```yaml
UST-1511:
  name: DocumentLifecycle
  category: State Management
  states: ["draft", "pending", "approved", "rejected", "archived"]
  transitions:
    draft: ["pending", "archived"]
    pending: ["approved", "rejected", "draft"]
    approved: ["archived"]
    rejected: ["draft", "archived"]

UST-1512:
  name: ServiceLifecycle
  category: State Management
  states: ["scheduled", "in_progress", "completed", "cancelled"]
  transitions:
    scheduled: ["in_progress", "cancelled"]
    in_progress: ["completed", "cancelled"]
```

---

## 2000 Series: Operation Patterns

### 2100: CRUD Operations

```yaml
UST-2110:
  name: Create
  category: Basic Operation
  http_method: POST
  generates:
    sql: "INSERT INTO {{table}} ({{fields}}) VALUES ({{values}})"
    api: "POST /api/{{resource}}"
    js: "async function create{{Entity}}(data) { return await api.post(endpoint, data) }"

UST-2120:
  name: Read
  category: Basic Operation
  http_method: GET
  generates:
    sql: "SELECT * FROM {{table}} WHERE id = {{id}}"
    api: "GET /api/{{resource}}/{{id}}"
    js: "async function get{{Entity}}(id) { return await api.get(`${endpoint}/${id}`) }"

UST-2130:
  name: Update
  category: Basic Operation
  http_method: PUT
  generates:
    sql: "UPDATE {{table}} SET {{fields}} WHERE id = {{id}}"
    api: "PUT /api/{{resource}}/{{id}}"
    js: "async function update{{Entity}}(id, data) { return await api.put(`${endpoint}/${id}`, data) }"

UST-2140:
  name: Delete
  category: Basic Operation
  http_method: DELETE
  generates:
    sql: "DELETE FROM {{table}} WHERE id = {{id}}"
    api: "DELETE /api/{{resource}}/{{id}}"
    js: "async function delete{{Entity}}(id) { return await api.delete(`${endpoint}/${id}`) }"

UST-2150:
  name: Search
  category: Query Operation
  http_method: GET
  generates:
    sql: "SELECT * FROM {{table}} WHERE {{conditions}}"
    api: "GET /api/{{resource}}/search?q={{query}}"
    js: "async function search{{Entity}}(query) { return await api.get(`${endpoint}/search`, {params: {q: query}}) }"
```

### 2200: Business Operations

```yaml
UST-2210:
  name: Approve
  category: Workflow Operation
  generates:
    js: "async function approve(id) { return await updateStatus(id, 'approved') }"

UST-2220:
  name: Reject
  category: Workflow Operation
  generates:
    js: "async function reject(id, reason) { return await updateStatus(id, 'rejected', {reason}) }"

UST-2230:
  name: Submit
  category: Workflow Operation
  generates:
    js: "async function submit(id) { return await updateStatus(id, 'pending') }"

UST-2240:
  name: Process
  category: Workflow Operation
  generates:
    js: "async function process(id) { /* business logic */ }"

UST-2250:
  name: Schedule
  category: Planning Operation
  generates:
    js: "async function schedule(id, datetime) { return await update(id, {scheduledAt: datetime}) }"
```

---

## 3000 Series: Interface Patterns

### 3100: Input Patterns

```yaml
UST-3110:
  name: InputForm
  category: Data Entry
  generates:
    html: "<form x-data='formData()'></form>"
    js: "function formData() { return { data: {}, validate() {}, submit() {} } }"

UST-3111:
  name: TextField
  category: Input Element
  generates:
    html: "<input type='text' x-model='{{field}}' />"

UST-3112:
  name: NumberField
  category: Input Element
  generates:
    html: "<input type='number' x-model='{{field}}' />"

UST-3113:
  name: DatePicker
  category: Input Element
  generates:
    html: "<input type='date' x-model='{{field}}' />"

UST-3114:
  name: Dropdown
  category: Input Element
  generates:
    html: "<select x-model='{{field}}'><option x-for='opt in options'>...</option></select>"
```

### 3200: Display Patterns

```yaml
UST-3210:
  name: DetailView
  category: Data Display
  generates:
    html: "<div class='detail-view'>{{content}}</div>"

UST-3211:
  name: ListView
  category: Data Display
  generates:
    html: "<div x-for='item in items' class='list-item'>...</div>"

UST-3212:
  name: CardView
  category: Data Display
  generates:
    html: "<div class='card'>{{content}}</div>"

UST-3213:
  name: TableView
  category: Data Display
  generates:
    html: "<table><thead>{{headers}}</thead><tbody>{{rows}}</tbody></table>"
```

---

## 4000 Series: Rule Patterns

### 4100: Business Rules

```yaml
UST-4110:
  name: PricingRule
  category: Calculation Rule
  generates:
    js: "function calculatePrice(base, modifiers) { return base * modifiers.reduce((a,b) => a*b, 1) }"

UST-4120:
  name: DiscountRule
  category: Calculation Rule
  generates:
    js: "function applyDiscount(price, discount) { return price * (1 - discount) }"

UST-4130:
  name: TaxRule
  category: Calculation Rule
  generates:
    js: "function calculateTax(subtotal, rate) { return subtotal * rate }"
```

---

## 5000 Series: Integration Patterns

### 5100: API Patterns

```yaml
UST-5110:
  name: RESTEndpoint
  category: API Pattern
  generates:
    js: "app.{{method}}('{{path}}', async (req, res) => { /* handler */ })"

UST-5120:
  name: WebhookHandler
  category: Event Pattern
  generates:
    js: "async function handleWebhook(event) { /* process event */ }"
```

---

## Usage Examples

### Example 1: Creating a Customer (Pest Control)
```yaml
Required_Patterns:
  - UST-1112 (Organization)
  - UST-1111 (Person) 
  - UST-1131 (Location)
  - UST-2110 (Create)
  - UST-3110 (InputForm)
  - UST-1413 (Required)
  - UST-1422 (ReferentialIntegrity)

Generated_Code: |
  // Automatically generated from UST patterns
  async function createCustomer(data) {
    // UST-1413: Required field validation
    validateRequired(data, ['orgName', 'location']);
    
    // UST-1422: Referential integrity
    await validateLocationExists(data.locationId);
    
    // UST-2110: Create operation
    return await api.post('/api/customers', data);
  }
```

### Example 2: Service Scheduling
```yaml
Required_Patterns:
  - UST-1122 (Service)
  - UST-1131 (Location)
  - UST-1233 (DateTimeValue)
  - UST-2250 (Schedule)
  - UST-1512 (ServiceLifecycle)

Generated_Code: |
  // Automatically generated from UST patterns
  async function scheduleService(serviceId, locationId, datetime) {
    // UST-1512: State transition validation
    validateStateTransition('scheduled');
    
    // UST-2250: Schedule operation
    return await updateService(serviceId, {
      locationId,
      scheduledAt: datetime,
      state: 'scheduled'
    });
  }
```

---

## Pattern Composition Rules

```yaml
AUTOMATIC_INCLUSIONS:
  when: UST-1112 (Organization)
  then_include:
    - UST-1131 (Location)
    - UST-2110 (Create)
    - UST-2120 (Read)
    - UST-2130 (Update)
    - UST-1413 (Required: name)

  when: UST-1123 (Document)
  then_include:
    - UST-1511 (DocumentLifecycle)
    - UST-2210 (Approve)
    - UST-2220 (Reject)

  when: UST-3110 (InputForm)
  then_include:
    - UST-1413 (Required validation)
    - UST-2110 (Create operation)
```

---

## Integration with PCF-SG

```yaml
PCF_TO_UST_MAPPING:
  "6.2.2.1": # Receive customer problems, requests, and inquiries
    patterns:
      - UST-1112 (Organization - the customer)
      - UST-1111 (Person - the contact)
      - UST-1123 (Document - the request)
      - UST-2110 (Create - new request)
      - UST-3110 (InputForm - request entry)

  "5.3.2": # Execute service delivery  
    patterns:
      - UST-1122 (Service)
      - UST-1131 (Location)
      - UST-1512 (ServiceLifecycle)
      - UST-2130 (Update - status)
```

---

*UST Pattern Library v1.0 - Ready for code generation*
*Next: Create PCF-SG Level 6 Step Extensions that reference these patterns*