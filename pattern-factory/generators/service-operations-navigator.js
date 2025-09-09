/**
 * SOPF Navigator - Automatic Navigation Generation
 * 
 * Generates complete application navigation structure from SOPF hierarchy
 * Level 1 → Primary Nav, Level 2 → Secondary Nav, Level 3 → Screens
 */

const fs = require('fs');
const path = require('path');

class SOPFNavigator {
    constructor() {
        this.sopfStructure = null;
        this.iconMappings = null;
        this.loadSOPFStructure();
        this.loadIconMappings();
    }
    
    /**
     * Load SOPF structure definition
     */
    loadSOPFStructure() {
        // In a full implementation, this would load from a SOPF structure file
        // For now, we'll use the same structure as the decomposer
        this.sopfStructure = {
            // Level 1 - Modules (Primary Navigation)
            "1": { 
                id: "1", 
                name: "Monitor Business", 
                level: 1, 
                description: "Business oversight and performance monitoring",
                icon: "dashboard",
                order: 1
            },
            "2": { 
                id: "2", 
                name: "Manage Customers", 
                level: 1, 
                description: "Customer relationship and account management",
                icon: "users",
                order: 2
            },
            "3": { 
                id: "3", 
                name: "Deliver Service", 
                level: 1, 
                description: "Core service delivery operations",
                icon: "truck",
                order: 3
            },
            "4": { 
                id: "4", 
                name: "Handle Finances", 
                level: 1, 
                description: "Financial transactions and accounting",
                icon: "dollar-sign",
                order: 4
            },
            "5": { 
                id: "5", 
                name: "Administer Business", 
                level: 1, 
                description: "Business administration and support",
                icon: "settings",
                order: 5
            },
            
            // Level 2 - Sub-Modules (Secondary Navigation)
            "1.1": { id: "1.1", name: "Dashboard", level: 2, parent: "1", description: "Key performance indicators", icon: "bar-chart", order: 1 },
            "1.2": { id: "1.2", name: "Reports", level: 2, parent: "1", description: "Business analytics", icon: "file-text", order: 2 },
            "1.3": { id: "1.3", name: "Alerts", level: 2, parent: "1", description: "System notifications", icon: "bell", order: 3 },
            
            "2.1": { id: "2.1", name: "Customer Information", level: 2, parent: "2", description: "Customer data and profiles", icon: "user", order: 1 },
            "2.2": { id: "2.2", name: "Customer Communications", level: 2, parent: "2", description: "Service and support", icon: "message-circle", order: 2 },
            "2.3": { id: "2.3", name: "Customer Analytics", level: 2, parent: "2", description: "Customer insights", icon: "trending-up", order: 3 },
            
            "3.1": { id: "3.1", name: "Manage Demand", level: 2, parent: "3", description: "Service requests and work orders", icon: "clipboard", order: 1 },
            "3.2": { id: "3.2", name: "Schedule Service", level: 2, parent: "3", description: "Appointment and route planning", icon: "calendar", order: 2 },
            "3.3": { id: "3.3", name: "Dispatch Service", level: 2, parent: "3", description: "Resource assignment", icon: "send", order: 3 },
            "3.4": { id: "3.4", name: "Execute Service", level: 2, parent: "3", description: "Service delivery", icon: "check-circle", order: 4 },
            
            "4.1": { id: "4.1", name: "Invoicing", level: 2, parent: "4", description: "Customer billing", icon: "file", order: 1 },
            "4.2": { id: "4.2", name: "Payments", level: 2, parent: "4", description: "Payment processing", icon: "credit-card", order: 2 },
            "4.3": { id: "4.3", name: "Accounting", level: 2, parent: "4", description: "Financial records", icon: "book", order: 3 },
            
            "5.1": { id: "5.1", name: "Employee Management", level: 2, parent: "5", description: "Staff and HR", icon: "users", order: 1 },
            "5.2": { id: "5.2", name: "Equipment Management", level: 2, parent: "5", description: "Assets and inventory", icon: "tool", order: 2 },
            "5.3": { id: "5.3", name: "System Settings", level: 2, parent: "5", description: "Configuration", icon: "sliders", order: 3 },
            
            // Level 3 - Features (Screens)
            "2.1.1": { id: "2.1.1", name: "Browse Customers", level: 3, parent: "2.1", description: "Customer list", icon: "list", order: 1, route: "/customers" },
            "2.1.2": { id: "2.1.2", name: "Create Customer", level: 3, parent: "2.1", description: "New customer", icon: "plus", order: 2, route: "/customers/new" },
            "2.1.3": { id: "2.1.3", name: "Customer Details", level: 3, parent: "2.1", description: "View customer", icon: "eye", order: 3, route: "/customers/:id" },
            
            "3.1.1": { id: "3.1.1", name: "Create Work Order", level: 3, parent: "3.1", description: "New service request", icon: "plus-circle", order: 1, route: "/work-orders/new" },
            "3.1.2": { id: "3.1.2", name: "Browse Work Orders", level: 3, parent: "3.1", description: "Work order list", icon: "list", order: 2, route: "/work-orders" },
            "3.1.3": { id: "3.1.3", name: "Work Order Details", level: 3, parent: "3.1", description: "View work order", icon: "eye", order: 3, route: "/work-orders/:id" },
            
            "3.2.1": { id: "3.2.1", name: "Book Appointments", level: 3, parent: "3.2", description: "Schedule service", icon: "calendar-plus", order: 1, route: "/appointments/new" },
            "3.2.2": { id: "3.2.2", name: "View Schedule", level: 3, parent: "3.2", description: "Calendar view", icon: "calendar", order: 2, route: "/schedule" },
            "3.2.3": { id: "3.2.3", name: "Route Planning", level: 3, parent: "3.2", description: "Optimize routes", icon: "map", order: 3, route: "/routes" },
            
            "4.1.1": { id: "4.1.1", name: "Create Invoice", level: 3, parent: "4.1", description: "New invoice", icon: "file-plus", order: 1, route: "/invoices/new" },
            "4.1.2": { id: "4.1.2", name: "Browse Invoices", level: 3, parent: "4.1", description: "Invoice list", icon: "files", order: 2, route: "/invoices" },
            "4.1.3": { id: "4.1.3", name: "Invoice Details", level: 3, parent: "4.1", description: "View invoice", icon: "file-text", order: 3, route: "/invoices/:id" }
        };
    }
    
    /**
     * Load icon mappings for different UI frameworks
     */
    loadIconMappings() {
        this.iconMappings = {
            // Tabler Icons (default)
            tabler: {
                "dashboard": "dashboard",
                "users": "users", 
                "truck": "truck",
                "dollar-sign": "currency-dollar",
                "settings": "settings",
                "bar-chart": "chart-bar",
                "file-text": "file-text",
                "bell": "bell",
                "user": "user",
                "message-circle": "message-circle",
                "trending-up": "trending-up",
                "clipboard": "clipboard",
                "calendar": "calendar",
                "send": "send",
                "check-circle": "check",
                "file": "file",
                "credit-card": "credit-card",
                "book": "book-open",
                "tool": "tool",
                "sliders": "adjustments",
                "list": "list",
                "plus": "plus",
                "eye": "eye",
                "plus-circle": "circle-plus",
                "calendar-plus": "calendar-plus",
                "map": "map",
                "file-plus": "file-plus",
                "files": "files"
            },
            
            // Font Awesome mapping
            fontawesome: {
                "dashboard": "fa-tachometer-alt",
                "users": "fa-users",
                "truck": "fa-truck",
                "dollar-sign": "fa-dollar-sign",
                "settings": "fa-cogs"
                // ... would expand for full mapping
            }
        };
    }
    
    /**
     * Generate complete navigation structure
     * @param {string} iconSet - Icon set to use ('tabler', 'fontawesome')
     * @returns {Object} - Complete navigation structure
     */
    generateNavigation(iconSet = 'tabler') {
        const navigation = {
            primary: [],      // Level 1 modules
            secondary: {},    // Level 2 sub-modules grouped by parent
            screens: {},      // Level 3 features grouped by parent
            routes: {},       // All routes for routing configuration
            breadcrumbs: {}   // Breadcrumb paths for each screen
        };
        
        // Build primary navigation (Level 1)
        this.buildPrimaryNavigation(navigation, iconSet);
        
        // Build secondary navigation (Level 2)
        this.buildSecondaryNavigation(navigation, iconSet);
        
        // Build screen registry (Level 3)
        this.buildScreenRegistry(navigation, iconSet);
        
        // Build routes mapping
        this.buildRoutesMapping(navigation);
        
        // Build breadcrumbs
        this.buildBreadcrumbs(navigation);
        
        return navigation;
    }
    
    /**
     * Build primary navigation from Level 1 nodes
     */
    buildPrimaryNavigation(navigation, iconSet) {
        const level1Nodes = this.getNodesByLevel(1);
        
        level1Nodes.forEach(node => {
            navigation.primary.push({
                id: node.id,
                label: node.name,
                description: node.description,
                icon: this.getIcon(node.icon, iconSet),
                route: `/${node.id}`,
                order: node.order || 999,
                sopfNode: node.id
            });
        });
        
        // Sort by order
        navigation.primary.sort((a, b) => a.order - b.order);
    }
    
    /**
     * Build secondary navigation from Level 2 nodes
     */
    buildSecondaryNavigation(navigation, iconSet) {
        const level2Nodes = this.getNodesByLevel(2);
        
        level2Nodes.forEach(node => {
            const parentId = node.parent;
            
            if (!navigation.secondary[parentId]) {
                navigation.secondary[parentId] = [];
            }
            
            navigation.secondary[parentId].push({
                id: node.id,
                label: node.name,
                description: node.description,
                icon: this.getIcon(node.icon, iconSet),
                route: `/${parentId}/${node.id.split('.')[1]}`,
                order: node.order || 999,
                sopfNode: node.id
            });
        });
        
        // Sort each group by order
        Object.keys(navigation.secondary).forEach(parentId => {
            navigation.secondary[parentId].sort((a, b) => a.order - b.order);
        });
    }
    
    /**
     * Build screen registry from Level 3 nodes
     */
    buildScreenRegistry(navigation, iconSet) {
        const level3Nodes = this.getNodesByLevel(3);
        
        level3Nodes.forEach(node => {
            const parentId = node.parent;
            
            if (!navigation.screens[parentId]) {
                navigation.screens[parentId] = [];
            }
            
            navigation.screens[parentId].push({
                id: node.id,
                label: node.name,
                description: node.description,
                icon: this.getIcon(node.icon, iconSet),
                route: node.route || this.generateRoute(node),
                order: node.order || 999,
                sopfNode: node.id,
                screenType: this.determineScreenType(node.name)
            });
        });
        
        // Sort each group by order
        Object.keys(navigation.screens).forEach(parentId => {
            navigation.screens[parentId].sort((a, b) => a.order - b.order);
        });
    }
    
    /**
     * Build routes mapping for router configuration
     */
    buildRoutesMapping(navigation) {
        // Add primary routes
        navigation.primary.forEach(item => {
            navigation.routes[item.route] = {
                component: 'ModuleView',
                sopfNode: item.sopfNode,
                title: item.label,
                requiresAuth: true
            };
        });
        
        // Add screen routes
        Object.values(navigation.screens).flat().forEach(screen => {
            navigation.routes[screen.route] = {
                component: this.getComponentName(screen.screenType),
                sopfNode: screen.sopfNode,
                title: screen.label,
                requiresAuth: true,
                screenType: screen.screenType
            };
        });
    }
    
    /**
     * Build breadcrumb paths
     */
    buildBreadcrumbs(navigation) {
        Object.values(navigation.screens).flat().forEach(screen => {
            const breadcrumb = this.buildBreadcrumbPath(screen.sopfNode);
            navigation.breadcrumbs[screen.route] = breadcrumb;
        });
    }
    
    /**
     * Get nodes by level
     */
    getNodesByLevel(level) {
        return Object.values(this.sopfStructure).filter(node => node.level === level);
    }
    
    /**
     * Get icon for specified icon set
     */
    getIcon(iconName, iconSet) {
        const mapping = this.iconMappings[iconSet];
        return mapping ? mapping[iconName] || iconName : iconName;
    }
    
    /**
     * Generate route from node information
     */
    generateRoute(node) {
        const parts = node.id.split('.');
        let route = '';
        
        if (parts.length >= 2) {
            const module = parts[0];
            const subModule = parts[1];
            route = `/${module}/${subModule}`;
            
            if (parts.length >= 3) {
                const feature = parts[2];
                route += `/${feature}`;
            }
        }
        
        return route || `/${node.id}`;
    }
    
    /**
     * Determine screen type from name
     */
    determineScreenType(name) {
        const lowerName = name.toLowerCase();
        
        if (lowerName.includes('create') || lowerName.includes('new')) {
            return 'create';
        } else if (lowerName.includes('browse') || lowerName.includes('list')) {
            return 'list';
        } else if (lowerName.includes('details') || lowerName.includes('view')) {
            return 'detail';
        } else if (lowerName.includes('edit') || lowerName.includes('update')) {
            return 'edit';
        } else if (lowerName.includes('schedule') || lowerName.includes('calendar')) {
            return 'calendar';
        } else if (lowerName.includes('dashboard')) {
            return 'dashboard';
        } else if (lowerName.includes('report')) {
            return 'report';
        }
        
        return 'generic';
    }
    
    /**
     * Get component name for screen type
     */
    getComponentName(screenType) {
        const componentMap = {
            'create': 'CreateForm',
            'list': 'ListView',
            'detail': 'DetailView',
            'edit': 'EditForm',
            'calendar': 'CalendarView',
            'dashboard': 'DashboardView',
            'report': 'ReportView',
            'generic': 'GenericView'
        };
        
        return componentMap[screenType] || 'GenericView';
    }
    
    /**
     * Build breadcrumb path for a SOPF node
     */
    buildBreadcrumbPath(sopfNodeId) {
        const breadcrumb = [];
        const parts = sopfNodeId.split('.');
        
        for (let i = 1; i <= parts.length; i++) {
            const nodeId = parts.slice(0, i).join('.');
            const node = this.sopfStructure[nodeId];
            
            if (node) {
                breadcrumb.push({
                    label: node.name,
                    route: node.level === 3 ? (node.route || this.generateRoute(node)) : null,
                    sopfNode: nodeId
                });
            }
        }
        
        return breadcrumb;
    }
    
    /**
     * Generate navigation for specific module
     * @param {string} moduleId - Module ID (e.g., "3" for Deliver Service)
     * @returns {Object} - Navigation for specific module
     */
    generateModuleNavigation(moduleId, iconSet = 'tabler') {
        const fullNav = this.generateNavigation(iconSet);
        
        return {
            module: fullNav.primary.find(m => m.id === moduleId),
            secondary: fullNav.secondary[moduleId] || [],
            screens: Object.keys(fullNav.screens)
                .filter(key => key.startsWith(`${moduleId}.`))
                .reduce((screens, key) => {
                    screens[key] = fullNav.screens[key];
                    return screens;
                }, {}),
            routes: Object.keys(fullNav.routes)
                .filter(route => route.startsWith(`/${moduleId}/`))
                .reduce((routes, route) => {
                    routes[route] = fullNav.routes[route];
                    return routes;
                }, {})
        };
    }
    
    /**
     * Export navigation as JSON for frontend consumption
     */
    exportNavigationJSON(filePath, iconSet = 'tabler') {
        const navigation = this.generateNavigation(iconSet);
        const json = JSON.stringify(navigation, null, 2);
        fs.writeFileSync(filePath, json);
        return navigation;
    }
    
    /**
     * Export navigation as JavaScript module
     */
    exportNavigationJS(filePath, iconSet = 'tabler') {
        const navigation = this.generateNavigation(iconSet);
        const js = `// Auto-generated SOPF Navigation
// Do not edit manually - regenerate with sopf-navigator.js

export const navigation = ${JSON.stringify(navigation, null, 2)};

export default navigation;
`;
        fs.writeFileSync(filePath, js);
        return navigation;
    }
}

// Export for use
module.exports = SOPFNavigator;

// Test the navigator if run directly
if (require.main === module) {
    try {
        const navigator = new SOPFNavigator();
        
        console.log('=== SOPF Navigator Test ===\\n');
        
        // Generate full navigation
        const fullNav = navigator.generateNavigation('tabler');
        
        console.log('Primary Navigation:');
        fullNav.primary.forEach(item => {
            console.log(`  ${item.id}: ${item.label} (${item.icon})`);
        });
        
        console.log('\\nSecondary Navigation for Module 3 (Deliver Service):');
        if (fullNav.secondary['3']) {
            fullNav.secondary['3'].forEach(item => {
                console.log(`  ${item.id}: ${item.label}`);
            });
        }
        
        console.log('\\nScreens for Sub-Module 3.1 (Manage Demand):');
        if (fullNav.screens['3.1']) {
            fullNav.screens['3.1'].forEach(screen => {
                console.log(`  ${screen.id}: ${screen.label} → ${screen.route} (${screen.screenType})`);
            });
        }
        
        console.log('\\nSample Routes:');
        Object.entries(fullNav.routes).slice(0, 5).forEach(([route, config]) => {
            console.log(`  ${route} → ${config.component} (${config.sopfNode})`);
        });
        
        // Test module-specific navigation
        console.log('\\n=== Module 3 Navigation ===');
        const module3Nav = navigator.generateModuleNavigation('3');
        console.log(`Module: ${module3Nav.module.label}`);
        console.log(`Secondary items: ${module3Nav.secondary.length}`);
        console.log(`Screen groups: ${Object.keys(module3Nav.screens).length}`);
        
    } catch (error) {
        console.error('Error testing navigator:', error.message);
    }
}