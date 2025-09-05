// app.js
async function loadAccounts(tenantId) {
    const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('tenant_id', tenantId);
    
    if (error) {
        console.error('Error loading accounts:', error);
        return [];
    }
    return data;
}

async function saveAccount(account) {
    const { data, error } = await supabase
        .from('accounts')
        .insert([account]);
    
    if (error) {
        console.error('Error saving account:', error);
        return false;
    }
    return true;
}

async function updateAccount(id, updates) {
    const { data, error } = await supabase
        .from('accounts')
        .update(updates)
        .eq('id', id);
    
    if (error) {
        console.error('Error updating account:', error);
        return false;
    }
    return true;
}