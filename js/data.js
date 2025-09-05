// data.js - Supabase Data Functions

// Get current tenant (hardcoded for now, will be dynamic later)
const CURRENT_TENANT = 'demo';

// Data service object
const dataService = {
  // Accounts
  async getAccounts(filters = {}) {
    try {
      let query = supabase
        .from('accounts')
        .select('*')
        .eq('tenant_id', CURRENT_TENANT);
      
      // Apply filters
      if (filters.type) query = query.eq('type', filters.type);
      if (filters.status) query = query.eq('status', filters.status);
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching accounts:', error);
      return [];
    }
  },
  
  async saveAccount(account) {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .insert([{ ...account, tenant_id: CURRENT_TENANT }])
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error saving account:', error);
      return { success: false, error: error.message };
    }
  },
  
  async updateAccount(id, updates) {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .update(updates)
        .eq('id', id)
        .eq('tenant_id', CURRENT_TENANT)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating account:', error);
      return { success: false, error: error.message };
    }
  },
  
  async deleteAccount(id) {
    try {
      const { error } = await supabase
        .from('accounts')
        .delete()
        .eq('id', id)
        .eq('tenant_id', CURRENT_TENANT);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { success: false, error: error.message };
    }
  }
};