/**
 * Customer Management Business Logic
 * Generated from UST Patterns for PCF 6.2.2.1
 * 
 * Patterns Used:
 * - UST-1112 (Organization)
 * - UST-1111 (Person)
 * - UST-1131 (Location)
 * - UST-2110 (Create)
 * - UST-1413 (RequiredConstraint)
 * - UST-1422 (ReferentialIntegrity)
 */

// Initialize Supabase client
let supabase;

// UST-3110: InputForm Pattern - Alpine.js component
function customerForm() {
    return {
        // Form data based on UST patterns
        form: {
            // UST-1112: Organization fields
            orgName: '',
            phone: '',
            email: '',
            
            // UST-1131: Location fields
            address: '',
            city: '',
            state: '',
            zip: '',
            
            // UST-1111: Person fields (Primary Contact)
            firstName: '',
            lastName: '',
            contactPhone: '',
            contactEmail: '',
            
            // Industry-specific fields (stored in JSONB)
            pestType: '',
            serviceFrequency: '',
            propertyType: '',
            chemicalSensitivities: '',
            petInfo: ''
        },
        
        // UI state
        errors: {},
        message: { text: '', type: '' },
        isSubmitting: false,
        config: window.ServiceFactoryConfig || {},
        
        // Initialize component
        async init() {
            console.log('Initializing customer form component...');
            
            // Initialize Supabase if config is available
            if (this.config.supabase) {
                supabase = supabase.createClient(
                    this.config.supabase.url,
                    this.config.supabase.anonKey
                );
                console.log('Supabase client initialized');
            } else {
                console.warn('Supabase configuration not found');
            }
        },
        
        // UST-1413: Required field validation
        validateRequired() {
            const errors = {};
            
            // UST-1112: Organization required fields
            if (!this.form.orgName || this.form.orgName.trim().length < 2) {
                errors.orgName = 'Organization name must be at least 2 characters';
            }
            if (this.form.orgName && this.form.orgName.length > 100) {
                errors.orgName = 'Organization name cannot exceed 100 characters';
            }
            
            if (!this.form.phone || !this.isValidPhone(this.form.phone)) {
                errors.phone = 'Valid phone number is required';
            }
            
            // UST-1131: Location required fields
            if (!this.form.address || this.form.address.trim().length < 2) {
                errors.address = 'Street address is required';
            }
            if (!this.form.city || this.form.city.trim().length < 2) {
                errors.city = 'City is required';
            }
            if (!this.form.state) {
                errors.state = 'State is required';
            }
            if (!this.form.zip || !this.isValidZip(this.form.zip)) {
                errors.zip = 'Valid ZIP code is required (12345 or 12345-6789)';
            }
            
            // UST-1111: Person required fields
            if (!this.form.firstName || this.form.firstName.trim().length < 2) {
                errors.firstName = 'First name must be at least 2 characters';
            }
            if (this.form.firstName && this.form.firstName.length > 100) {
                errors.firstName = 'First name cannot exceed 100 characters';
            }
            
            if (!this.form.lastName || this.form.lastName.trim().length < 2) {
                errors.lastName = 'Last name must be at least 2 characters';
            }
            if (this.form.lastName && this.form.lastName.length > 100) {
                errors.lastName = 'Last name cannot exceed 100 characters';
            }
            
            // Email validation if provided
            if (this.form.email && !this.isValidEmail(this.form.email)) {
                errors.email = 'Please enter a valid email address';
            }
            if (this.form.contactEmail && !this.isValidEmail(this.form.contactEmail)) {
                errors.contactEmail = 'Please enter a valid email address';
            }
            
            return errors;
        },
        
        // Validation helper methods
        isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        },
        
        isValidPhone(phone) {
            // Simple US phone validation - can be enhanced
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            const cleaned = phone.replace(/[\s\-\(\)]/g, '');
            return phoneRegex.test(cleaned) && cleaned.length >= 10;
        },
        
        isValidZip(zip) {
            const zipRegex = /^\d{5}(-\d{4})?$/;
            return zipRegex.test(zip);
        },
        
        // UST-1434: Domain-specific validation
        validateServiceArea() {
            // Simple service area validation
            // In real implementation, this would check against geographic boundaries
            return this.form.state && this.config.serviceStates && 
                   this.config.serviceStates.includes(this.form.state);
        },
        
        // Clear form validation errors
        clearErrors() {
            this.errors = {};
            this.message = { text: '', type: '' };
        },
        
        // Show message to user
        showMessage(text, type = 'info') {
            this.message = { text, type };
            setTimeout(() => {
                this.message = { text: '', type: '' };
            }, 5000);
        },
        
        // UST-2110: Create operation
        async submitForm() {
            this.clearErrors();
            this.isSubmitting = true;
            
            try {
                // Step 1: Validate required fields (UST-1413)
                const validationErrors = this.validateRequired();
                if (Object.keys(validationErrors).length > 0) {
                    this.errors = validationErrors;
                    this.showMessage('Please fix the validation errors below', 'error');
                    return;
                }
                
                // Step 2: Check service area (UST-1434)
                if (!this.validateServiceArea() && this.config.enforceServiceArea) {
                    this.errors.state = 'Sorry, we do not service this area yet';
                    this.showMessage('Service area validation failed', 'error');
                    return;
                }
                
                // Step 3: Create customer record
                const customer = await this.createCustomer();
                
                if (customer) {
                    this.showMessage('Customer created successfully!', 'success');
                    this.resetForm();
                } else {
                    this.showMessage('Failed to create customer. Please try again.', 'error');
                }
                
            } catch (error) {
                console.error('Error creating customer:', error);
                this.showMessage('An error occurred. Please try again.', 'error');
            } finally {
                this.isSubmitting = false;
            }
        },
        
        // UST-2110: Create customer with proper relationships
        async createCustomer() {
            if (!supabase) {
                console.warn('Supabase not initialized - using console.log instead');
                console.log('Would create customer:', this.prepareCustomerData());
                return { id: 'demo-id', message: 'Demo mode - check console' };
            }
            
            try {
                // Get current tenant ID (for multi-tenancy)
                const tenantId = this.config.defaultTenantId || '00000000-0000-0000-0000-000000000001';
                
                // Step 1: Create location (UST-1131)
                const locationData = {
                    tenant_id: tenantId,
                    address: this.form.address.trim(),
                    city: this.form.city.trim(),
                    state: this.form.state,
                    zip: this.form.zip,
                    location_notes: null
                };
                
                const { data: location, error: locationError } = await supabase
                    .from('locations')
                    .insert(locationData)
                    .select()
                    .single();
                
                if (locationError) {
                    console.error('Location creation error:', locationError);
                    throw locationError;
                }
                
                // Step 2: Create organization (UST-1112)
                const customFields = {
                    pest_type: this.form.pestType || null,
                    service_frequency: this.form.serviceFrequency || null,
                    property_type: this.form.propertyType || null,
                    chemical_sensitivities: this.form.chemicalSensitivities || null,
                    pet_info: this.form.petInfo || null
                };
                
                const organizationData = {
                    tenant_id: tenantId,
                    org_name: this.form.orgName.trim(),
                    organization_type: 'customer',
                    primary_location_id: location.location_id,
                    phone: this.form.phone,
                    email: this.form.email || null,
                    custom_fields: customFields,
                    status: 'active'
                };
                
                const { data: organization, error: orgError } = await supabase
                    .from('organizations')
                    .insert(organizationData)
                    .select()
                    .single();
                
                if (orgError) {
                    console.error('Organization creation error:', orgError);
                    throw orgError;
                }
                
                // Step 3: Create primary contact person (UST-1111)
                const personData = {
                    tenant_id: tenantId,
                    org_id: organization.org_id,
                    first_name: this.form.firstName.trim(),
                    last_name: this.form.lastName.trim(),
                    phone: this.form.contactPhone || this.form.phone,
                    email: this.form.contactEmail || this.form.email,
                    is_primary_contact: true,
                    contact_preferences: {}
                };
                
                const { data: person, error: personError } = await supabase
                    .from('persons')
                    .insert(personData)
                    .select()
                    .single();
                
                if (personError) {
                    console.error('Person creation error:', personError);
                    throw personError;
                }
                
                // Return success
                return {
                    organization: organization,
                    location: location,
                    primaryContact: person
                };
                
            } catch (error) {
                console.error('Customer creation failed:', error);
                throw error;
            }
        },
        
        // Prepare data for logging/debugging
        prepareCustomerData() {
            return {
                organization: {
                    name: this.form.orgName,
                    phone: this.form.phone,
                    email: this.form.email,
                    customFields: {
                        pestType: this.form.pestType,
                        serviceFrequency: this.form.serviceFrequency,
                        propertyType: this.form.propertyType,
                        chemicalSensitivities: this.form.chemicalSensitivities,
                        petInfo: this.form.petInfo
                    }
                },
                location: {
                    address: this.form.address,
                    city: this.form.city,
                    state: this.form.state,
                    zip: this.form.zip
                },
                primaryContact: {
                    firstName: this.form.firstName,
                    lastName: this.form.lastName,
                    phone: this.form.contactPhone,
                    email: this.form.contactEmail
                }
            };
        },
        
        // Reset form to initial state
        resetForm() {
            this.form = {
                orgName: '',
                phone: '',
                email: '',
                address: '',
                city: '',
                state: '',
                zip: '',
                firstName: '',
                lastName: '',
                contactPhone: '',
                contactEmail: '',
                pestType: '',
                serviceFrequency: '',
                propertyType: '',
                chemicalSensitivities: '',
                petInfo: ''
            };
            this.clearErrors();
        }
    };
}

// Utility functions for customer management
const CustomerService = {
    
    // UST-2120: Read customer by ID
    async getCustomer(customerId) {
        if (!supabase) return null;
        
        try {
            const { data, error } = await supabase
                .from('customer_details')  // Use the view for easier querying
                .select('*')
                .eq('org_id', customerId)
                .single();
                
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching customer:', error);
            return null;
        }
    },
    
    // UST-2150: Search customers
    async searchCustomers(query, filters = {}) {
        if (!supabase) return [];
        
        try {
            let queryBuilder = supabase
                .from('customer_details')
                .select('*');
                
            if (query) {
                queryBuilder = queryBuilder.or(`org_name.ilike.%${query}%,phone.ilike.%${query}%`);
            }
            
            if (filters.status) {
                queryBuilder = queryBuilder.eq('status', filters.status);
            }
            
            const { data, error } = await queryBuilder
                .order('created_at', { ascending: false })
                .limit(50);
                
            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error searching customers:', error);
            return [];
        }
    },
    
    // UST-2130: Update customer
    async updateCustomer(customerId, updates) {
        if (!supabase) return null;
        
        try {
            const { data, error } = await supabase
                .from('organizations')
                .update(updates)
                .eq('org_id', customerId)
                .select()
                .single();
                
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating customer:', error);
            return null;
        }
    },
    
    // UST-1434: Validate service area
    validateServiceArea(state, config) {
        if (!config.serviceStates) return true;
        return config.serviceStates.includes(state);
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { customerForm, CustomerService };
}

// Global registration for Alpine.js
window.customerForm = customerForm;
window.CustomerService = CustomerService;