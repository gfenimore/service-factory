// navigation.js - Sidebar Navigation Component
function navigationComponent() {
  return {
    // State
    isCollapsed: false,
    currentPath: 'accounts',
    expandedMenus: {
      accounts: true,
      operations: true,
      admin: true
    },
    
    // Navigation structure
    menuItems: [
      {
        id: 'accounts',
        label: 'Accounts',
        icon: 'ti-users',
        path: 'accounts',
        children: [
          { id: 'master', label: 'Master View', path: 'accounts.master' },
          { id: 'analysis', label: 'Analysis View', path: 'accounts.analysis' }
        ]
      },
      {
        id: 'operations',
        label: 'Operations',
        icon: 'ti-settings',
        path: 'operations',
        children: [
          { id: 'scheduling', label: 'Scheduling', path: 'operations.scheduling' },
          { id: 'routing', label: 'Routing', path: 'operations.routing' },
          { id: 'technicians', label: 'Technicians', path: 'operations.technicians' }
        ]
      },
      {
        id: 'admin',
        label: 'Administration',
        icon: 'ti-shield',
        path: 'admin',
        children: [
          { id: 'settings', label: 'Settings', path: 'admin.settings' }
        ]
      }
    ],
    
    // Methods
    toggleSidebar() {
      this.isCollapsed = !this.isCollapsed;
      localStorage.setItem('sidebarCollapsed', this.isCollapsed);
    },
    
    toggleMenu(menuId) {
      if (!this.isCollapsed) {
        this.expandedMenus[menuId] = !this.expandedMenus[menuId];
      }
    },
    
    navigate(path) {
      this.currentPath = path;
      
      // Auto-expand parent if navigating to child
      if (path.includes('.')) {
        const parentId = path.split('.')[0];
        this.expandedMenus[parentId] = true;
      }
      
      // Emit custom event for view loading
      window.dispatchEvent(new CustomEvent('navigate', { detail: { path } }));
    },
    
    isActive(path) {
      return this.currentPath === path || this.currentPath.startsWith(path + '.');
    },
    
    // Initialize
    init() {
      // Restore collapsed state
      const saved = localStorage.getItem('sidebarCollapsed');
      if (saved !== null) {
        this.isCollapsed = saved === 'true';
      }
    }
  };
}