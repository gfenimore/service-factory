// app.js - Main Application Component

function appComponent() {
  return {
    // State
    currentView: null,
    viewCache: {},
    isLoading: false,
    pageTitle: 'Dashboard',
    
    // Initialization
    async init() {
      console.log('Initializing Service Factory...');
      
      // Test Supabase connection
      await this.testSupabaseConnection();
      
      // Load sidebar
      await this.loadSidebar();
      
      // Set up navigation listener
      window.addEventListener('navigate', (e) => {
        this.loadView(e.detail.path);
      });
      
      // Load initial view
      this.loadView('accounts');
    },
    
    // Test Supabase connection
    async testSupabaseConnection() {
      try {
        console.log('Testing Supabase connection...');
        if (typeof supabase === 'undefined') {
          console.error('Supabase client not loaded');
          return;
        }
        
        const { data, error } = await supabase.from('accounts').select('count');
        if (error) {
          console.log('Supabase test result:', 'Connected but no accounts table yet', error.message);
        } else {
          console.log('Supabase test result:', 'Connected successfully', data);
        }
      } catch (error) {
        console.error('Supabase connection test failed:', error);
      }
    },
    
    // Load sidebar component
    async loadSidebar() {
      try {
        const response = await fetch('/components/sidebar.html');
        const html = await response.text();
        document.getElementById('sidebar-container').innerHTML = html;
      } catch (error) {
        console.error('Failed to load sidebar:', error);
      }
    },
    
    // Load view based on path
    async loadView(path) {
      console.log('Loading view:', path);
      this.isLoading = true;
      
      // Update page title
      this.updatePageTitle(path);
      
      // Map paths to view files
      const viewMap = {
        'dashboard': '/views/dashboard.html',
        'dashboard.reports': '/views/reports.html',
        'accounts': '/views/accounts.html',
        'accounts.master': '/views/accounts.html',
        'accounts.analysis': '/views/analysis.html',
        'operations': '/views/operations.html',
        'operations.scheduling': '/views/scheduling.html',
        'operations.routing': '/views/routing.html',
        'operations.technicians': '/views/technicians.html',
        'admin': '/views/admin.html',
        'admin.settings': '/views/settings.html'
      };
      
      const viewFile = viewMap[path] || '/views/dashboard.html';
      
      try {
        // Check cache first
        if (this.viewCache[viewFile]) {
          this.renderView(this.viewCache[viewFile]);
        } else {
          // Fetch and cache
          const response = await fetch(viewFile);
          if (response.ok) {
            const html = await response.text();
            this.viewCache[viewFile] = html;
            this.renderView(html);
          } else {
            this.renderError('View not found');
          }
        }
      } catch (error) {
        console.error('Failed to load view:', error);
        this.renderError('Failed to load view');
      } finally {
        this.isLoading = false;
      }
    },
    
    // Render view HTML
    renderView(html) {
      const container = document.getElementById('view-container');
      if (container) {
        container.innerHTML = html;
        // Re-initialize Alpine components in the new content
        if (window.Alpine) {
          window.Alpine.initTree(container);
        }
      }
    },
    
    // Render error message
    renderError(message) {
      const container = document.getElementById('view-container');
      if (container) {
        container.innerHTML = `
          <div class="error-container" style="padding: var(--spacing-xl); text-align: center;">
            <i class="ti ti-alert-triangle" style="font-size: 48px; color: var(--text-secondary);"></i>
            <h2 style="margin-top: var(--spacing-lg);">${message}</h2>
          </div>
        `;
      }
    },
    
    // Update page title
    updatePageTitle(path) {
      const titles = {
        'dashboard': 'Dashboard',
        'dashboard.reports': 'Reports',
        'accounts': 'Accounts',
        'accounts.master': 'Master View - Accounts',
        'accounts.analysis': 'Analysis - Accounts',
        'operations': 'Operations',
        'operations.scheduling': 'Scheduling',
        'operations.routing': 'Routing',
        'operations.technicians': 'Technicians',
        'admin': 'Administration',
        'admin.settings': 'Settings'
      };
      
      this.pageTitle = titles[path] || 'Service Factory';
      
      // Update document title
      document.title = `${this.pageTitle} - Service Factory`;
      
      // Update top bar if it exists
      const titleElement = document.querySelector('.page-title');
      if (titleElement) {
        titleElement.textContent = this.pageTitle;
      }
    }
  };
}