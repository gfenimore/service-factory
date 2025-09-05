# Service Factory - Technical Architecture & Development Guide

## Executive Summary
Service Factory is a multi-tenant SaaS platform for service businesses (pest control, HVAC, plumbing, etc.). The architecture prioritizes simplicity, rapid deployment, and maintainability over complexity. This is a production system designed to onboard real clients within 7 days.

---

## Core Architecture Principles

### 1. No Build Process Philosophy
- **Pure HTML/CSS/JavaScript** - No webpack, no TypeScript, no compilation
- **CDN-based libraries** - Tabler CSS, Alpine.js, Supabase client
- **File-based routing** - Direct HTML files, no framework routing
- **Immediate deployment** - Push to git, deploy to Vercel instantly
- **Browser-native modules** - ES6 modules when needed, mostly script tags

### 2. Multi-Tenancy Strategy
```javascript
// Every database query includes tenant isolation
const { data } = await supabase
  .from('accounts')
  .select('*')
  .eq('tenant_id', currentTenant);

// Tenant identified by:
// 1. Subdomain (preferred): pest-control-pro.servicefactory.com
// 2. URL parameter (fallback): servicefactory.com?tenant=pest-control-pro
// 3. localStorage (development): localStorage.getItem('currentTenant')
```

### 3. Database Design Pattern
```sql
-- Core fields (same for all tenants)
CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  tenant_id TEXT NOT NULL,  -- Critical: First field, always indexed
  name TEXT NOT NULL,
  type TEXT,
  status TEXT,
  -- Custom fields (tenant-specific)
  custom JSONB DEFAULT '{}',  -- Flexible per-tenant fields
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);

-- Every table follows this pattern:
-- 1. tenant_id for isolation
-- 2. Core fields everyone needs
-- 3. custom JSONB for flexibility
-- 4. Timestamps for audit
```

### 4. State Management Approach
```javascript
// Alpine.js for UI state (reactive, local)
x-data="{ 
  isOpen: false,
  selectedItem: null,
  toggleMenu() { this.isOpen = !this.isOpen }
}"

// localStorage for persistence
localStorage.setItem('sidebarCollapsed', 'true');

// Custom events for cross-component communication
window.dispatchEvent(new CustomEvent('navigate', { 
  detail: { path: 'accounts.master' } 
}));

// Supabase for shared state (real-time optional)
supabase.channel('changes')
  .on('postgres_changes', { 
    event: 'INSERT', 
    schema: 'public', 
    table: 'accounts' 
  }, handleRealtimeUpdate)
  .subscribe();
```

---

## Technical Stack Decisions

### Frontend Technologies
| Technology | Purpose | Why This Choice |
|------------|---------|-----------------|
| **Alpine.js** | Reactivity | Lightweight (15kb), no build step, Vue-like syntax |
| **Tabler CSS** | UI Framework | Production-ready components, clean aesthetic, MIT license |
| **Vanilla JavaScript** | Business Logic | No transpilation needed, debuggable, universally understood |
| **CSS Variables** | Theming | Native browser support, runtime switching, no preprocessor |

### Backend Technologies
| Technology | Purpose | Why This Choice |
|------------|---------|-----------------|
| **Supabase** | Database + Auth | Postgres with built-in APIs, RLS for security, real-time capable |
| **Vercel** | Hosting | Zero-config deployment, automatic HTTPS, edge functions ready |
| **PostgreSQL** | Data Store | JSONB for flexibility, proven reliability, excellent performance |

---

## File Organization Strategy

```
service-factory/
├── /components/        # Reusable HTML fragments
│   ├── sidebar.html   # Loaded via fetch()
│   ├── modals.html    # Shared modal templates
│   └── tables.html    # Data table templates
│
├── /css/              # Styles (loaded in order)
│   ├── theme.css     # CSS variables, design tokens
│   ├── app.css       # Global styles
│   └── [feature].css # Feature-specific styles
│
├── /js/               # JavaScript modules
│   ├── app.js        # Main app initialization
│   ├── navigation.js # Sidebar state management
│   ├── data.js       # Supabase data layer
│   └── utils.js      # Shared utilities
│
├── /views/            # Page templates (SPA-style)
│   └── [view].html   # Loaded dynamically into container
│
├── config.js          # Environment configuration
└── index.html         # Single entry point
```

### Loading Strategy
```javascript
// 1. index.html loads everything
<script src="/config.js"></script>        // Environment vars
<script src="/js/navigation.js"></script>  // Navigation component
<script src="/js/data.js"></script>       // Data layer
<script src="/js/app.js"></script>        // App initialization

// 2. Components loaded on demand
async loadSidebar() {
  const response = await fetch('/components/sidebar.html');
  const html = await response.text();
  document.getElementById('sidebar-container').innerHTML = html;
}

// 3. Views loaded dynamically
async loadView(path) {
  const response = await fetch(`/views/${path}.html`);
  const html = await response.text();
  document.getElementById('view-container').innerHTML = html;
  Alpine.initTree(document.getElementById('view-container'));
}
```

---

## Data Flow Architecture

### 1. Read Path
```
User Action → Alpine.js Event → data.js Function → Supabase Query → Update UI
```

### 2. Write Path
```
Form Submit → Validation → data.js Save → Supabase Insert → Success/Error → Update UI
```

### 3. Real-time Path (Optional)
```
Database Change → Supabase Broadcast → WebSocket → Event Handler → Update UI
```

### Example Implementation
```javascript
// In view (Alpine.js component)
async saveAccount() {
  this.loading = true;
  const result = await dataService.saveAccount(this.formData);
  
  if (result.success) {
    this.accounts.push(result.data);
    this.closeModal();
    this.showSuccess('Account created');
  } else {
    this.showError(result.error);
  }
  this.loading = false;
}

// In data.js (service layer)
async saveAccount(account) {
  try {
    // Add tenant context
    account.tenant_id = getCurrentTenant();
    
    // Validate required fields
    if (!account.name) throw new Error('Name required');
    
    // Save to Supabase
    const { data, error } = await supabase
      .from('accounts')
      .insert([account])
      .select()
      .single();
    
    if (error) throw error;
    return { success: true, data };
    
  } catch (error) {
    console.error('Save failed:', error);
    return { success: false, error: error.message };
  }
}
```

---

## Tenant Configuration System

### Configuration Structure
```javascript
{
  tenant_id: "pest-control-pro",
  business_name: "Pest Control Pro LLC",
  config: {
    theme: {
      primary_color: "#059669",
      logo_url: "/logos/pest-control-pro.svg"
    },
    modules: {
      accounts: {
        enabled: true,
        custom_fields: [
          {
            name: "pest_type",
            label: "Primary Pest Issue",
            type: "select",
            options: ["Ants", "Termites", "Roaches", "Rodents"],
            required: true
          }
        ]
      }
    },
    business_rules: [
      {
        module: "accounts",
        rule: "require_phone_for_customers",
        condition: "type === 'customer'",
        action: "require_field('phone')"
      }
    ]
  }
}
```

### Dynamic Field Rendering
```javascript
// Generate form fields based on tenant config
function renderCustomFields(config) {
  const fields = config.modules.accounts.custom_fields;
  
  return fields.map(field => {
    switch(field.type) {
      case 'select':
        return `
          <select name="${field.name}" ${field.required ? 'required' : ''}>
            ${field.options.map(opt => 
              `<option value="${opt}">${opt}</option>`
            ).join('')}
          </select>
        `;
      case 'text':
        return `<input type="text" name="${field.name}" />`;
      // ... other field types
    }
  }).join('');
}
```

---

## Security Implementation

### 1. Row Level Security (RLS)
```sql
-- Enable RLS on all tables
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their tenant's data
CREATE POLICY "Tenant Isolation" ON accounts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant'));

-- Set tenant context on connection
SET app.current_tenant = 'pest-control-pro';
```

### 2. Client-Side Security
```javascript
// Never trust client-side validation alone
function validateInput(data) {
  // Sanitize HTML
  data.name = DOMPurify.sanitize(data.name);
  
  // Validate data types
  if (typeof data.email !== 'string') return false;
  
  // Check permissions (but verify server-side too)
  if (!userCan('create_account')) return false;
  
  return true;
}
```

### 3. API Security
```javascript
// Always include tenant context
const supabaseClient = supabase.createClient(url, key, {
  global: {
    headers: {
      'X-Tenant-ID': getCurrentTenant()
    }
  }
});
```

---

## Performance Optimization

### 1. Lazy Loading
```javascript
// Load views only when needed
const viewCache = new Map();

async function loadView(path) {
  if (viewCache.has(path)) {
    return viewCache.get(path);
  }
  
  const html = await fetch(`/views/${path}.html`).then(r => r.text());
  viewCache.set(path, html);
  return html;
}
```

### 2. Debouncing
```javascript
// Prevent excessive API calls
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Usage
const searchAccounts = debounce(async (term) => {
  const results = await dataService.searchAccounts(term);
  updateResults(results);
}, 300);
```

### 3. Virtual Scrolling (for large datasets)
```javascript
// Only render visible rows
function VirtualTable(data, rowHeight = 40) {
  const visibleRows = Math.ceil(window.innerHeight / rowHeight);
  const buffer = 5;
  
  return {
    data: data,
    scrollTop: 0,
    get visibleData() {
      const start = Math.floor(this.scrollTop / rowHeight);
      const end = start + visibleRows + buffer;
      return this.data.slice(start, end);
    }
  };
}
```

---

## Deployment Strategy

### Development
```bash
# Local development
npx http-server -p 3000

# Or with live reload
npx live-server --port=3000
```

### Production
```bash
# Deploy to Vercel
git add .
git commit -m "Update feature X"
git push origin main
# Automatic deployment via Vercel GitHub integration
```

### Environment Management
```javascript
// config.js (gitignored)
const config = {
  supabase_url: process.env.NODE_ENV === 'production' 
    ? 'https://prod.supabase.co'
    : 'https://dev.supabase.co',
  supabase_key: process.env.NODE_ENV === 'production'
    ? 'prod_key_here'
    : 'dev_key_here'
};

// config.example.js (committed)
const config = {
  supabase_url: 'YOUR_SUPABASE_URL',
  supabase_key: 'YOUR_SUPABASE_KEY'
};
```

---

## Error Handling Strategy

### Global Error Handler
```javascript
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  
  // Log to external service (optional)
  if (typeof logError === 'function') {
    logError({
      message: event.error.message,
      stack: event.error.stack,
      url: window.location.href,
      tenant: getCurrentTenant()
    });
  }
  
  // Show user-friendly message
  showNotification('Something went wrong. Please try again.', 'error');
});
```

### Async Error Handling
```javascript
// Consistent pattern for all async operations
async function safeAsync(fn, fallback = null) {
  try {
    return await fn();
  } catch (error) {
    console.error('Async error:', error);
    showNotification(error.message, 'error');
    return fallback;
  }
}

// Usage
const accounts = await safeAsync(
  () => dataService.getAccounts(),
  []  // Fallback to empty array
);
```

---

## Testing Approach

### Manual Testing Checklist
```markdown
- [ ] Sidebar collapses/expands correctly
- [ ] Navigation highlights active page
- [ ] Data loads from Supabase
- [ ] Forms validate before submission
- [ ] Error messages display correctly
- [ ] Multi-tenant isolation works
- [ ] Custom fields render properly
- [ ] Page refresh maintains state
```

### Simple Automated Tests
```javascript
// tests.js - Run in browser console
const tests = {
  async testDataService() {
    const accounts = await dataService.getAccounts();
    console.assert(Array.isArray(accounts), 'Should return array');
  },
  
  async testNavigation() {
    const nav = navigationComponent();
    nav.navigate('accounts');
    console.assert(nav.currentPath === 'accounts', 'Should update path');
  },
  
  runAll() {
    Object.keys(this)
      .filter(key => key.startsWith('test'))
      .forEach(test => this[test]());
  }
};

tests.runAll();
```

---

## Common Patterns & Solutions

### 1. Modal Management
```javascript
// Reusable modal pattern
function modalComponent() {
  return {
    isOpen: false,
    data: null,
    
    open(data = null) {
      this.data = data;
      this.isOpen = true;
      document.body.style.overflow = 'hidden';
    },
    
    close() {
      this.isOpen = false;
      this.data = null;
      document.body.style.overflow = '';
    },
    
    async save() {
      if (!this.validate()) return;
      
      const result = await dataService.save(this.data);
      if (result.success) {
        this.close();
        this.$dispatch('saved', result.data);
      }
    }
  };
}
```

### 2. Table Sorting & Filtering
```javascript
// Sortable table pattern
function tableComponent() {
  return {
    data: [],
    sortBy: 'name',
    sortOrder: 'asc',
    filter: '',
    
    get filteredData() {
      let filtered = this.data;
      
      if (this.filter) {
        filtered = filtered.filter(item => 
          Object.values(item).some(val => 
            String(val).toLowerCase().includes(this.filter.toLowerCase())
          )
        );
      }
      
      return filtered.sort((a, b) => {
        const aVal = a[this.sortBy];
        const bVal = b[this.sortBy];
        const order = this.sortOrder === 'asc' ? 1 : -1;
        return aVal > bVal ? order : -order;
      });
    },
    
    sort(field) {
      if (this.sortBy === field) {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy = field;
        this.sortOrder = 'asc';
      }
    }
  };
}
```

### 3. Form Validation
```javascript
// Validation pattern
function formValidation() {
  return {
    errors: {},
    
    validate(data) {
      this.errors = {};
      
      // Required fields
      if (!data.name) {
        this.errors.name = 'Name is required';
      }
      
      // Email format
      if (data.email && !data.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        this.errors.email = 'Invalid email format';
      }
      
      // Phone format
      if (data.phone && !data.phone.match(/^\d{3}-\d{3}-\d{4}$/)) {
        this.errors.phone = 'Phone must be XXX-XXX-XXXX';
      }
      
      return Object.keys(this.errors).length === 0;
    },
    
    getError(field) {
      return this.errors[field] || '';
    }
  };
}
```

---

## Scaling Considerations

### When to Add Complexity
1. **After 10+ clients**: Consider TypeScript for type safety
2. **After 50+ clients**: Add automated testing
3. **After 100+ clients**: Consider build process for optimization
4. **After 500+ clients**: Evaluate moving to React/Vue

### What to Never Change
1. **Postgres/Supabase**: Scales to millions of records
2. **Tenant isolation pattern**: Proven secure
3. **JSONB for custom fields**: Maximum flexibility
4. **CDN-based libraries**: Simplest maintenance

---

## Troubleshooting Guide

### Common Issues

**"Alpine component not initializing"**
```javascript
// Solution: Manually initialize after dynamic load
Alpine.initTree(document.getElementById('new-content'));
```

**"Supabase connection failing"**
```javascript
// Check: API keys, CORS settings, network tab
console.log('Config:', { url: SUPABASE_URL, key: SUPABASE_KEY.slice(0, 10) + '...' });
```

**"Tenant data mixing"**
```sql
-- Verify: RLS policies are enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

**"Custom fields not saving"**
```javascript
// Ensure: JSONB is properly formatted
account.custom = JSON.stringify(customFields); // Wrong
account.custom = customFields; // Correct - Supabase handles it
```

---

## Development Workflow

### Daily Development
1. Pull latest from main
2. Create feature branch
3. Test locally with dev Supabase
4. Push to GitHub
5. Preview on Vercel preview URL
6. Merge to main for production

### Adding New Features
1. Add database migration (SQL file)
2. Update data.js with new functions
3. Create/update view file
4. Add navigation entry if needed
5. Test with real tenant data
6. Document in README

### Client Onboarding
1. Add tenant_config entry
2. Set up subdomain
3. Load sample data
4. Configure custom fields
5. Test all workflows
6. Hand off credentials

---

## Critical Success Factors

1. **Keep It Simple**: Resist adding complexity until absolutely necessary
2. **Ship Daily**: Deploy small changes frequently
3. **Real Data Early**: Test with actual client data ASAP
4. **Document Patterns**: This guide + code comments
5. **Maintain Consistency**: Follow established patterns

---

## Contact & Support

- **GitHub**: [github.com/yourcompany/service-factory]
- **Documentation**: This file + inline code comments
- **Database Schema**: /docs/schema.sql
- **Deployment**: Vercel dashboard
- **Monitoring**: Supabase dashboard + browser console

---

*Last Updated: [Current Date]*
*Version: 1.0.0*
*Status: Production Ready*