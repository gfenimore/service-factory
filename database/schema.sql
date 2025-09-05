-- Service Factory Database Schema
-- Generated from UST Patterns for PCF 6.2.2.1: "Receive customer problems, requests, and inquiries"
-- Target Industry: NAICS-561710 (Pest Control Services)

-- Enable UUID extension for PostgreSQL/Supabase
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Multi-tenant support table
CREATE TABLE tenants (
    tenant_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_name TEXT NOT NULL,
    industry_naics TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- UST-1131: Location Entity
-- Physical locations for service delivery
CREATE TABLE locations (
    location_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    zip TEXT NOT NULL,
    country TEXT DEFAULT 'US',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    location_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- UST-1413: Required constraints
    CONSTRAINT locations_address_check CHECK (length(address) >= 2),
    CONSTRAINT locations_city_check CHECK (length(city) >= 2),
    CONSTRAINT locations_state_check CHECK (length(state) = 2),
    CONSTRAINT locations_zip_check CHECK (zip ~ '^[0-9]{5}(-[0-9]{4})?$')
);

-- UST-1112: Organization Entity (Customers)
-- Main customer organizations for pest control services
CREATE TABLE organizations (
    org_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
    org_name TEXT NOT NULL,
    organization_type TEXT DEFAULT 'customer',
    primary_location_id UUID REFERENCES locations(location_id),
    tax_id TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    
    -- Industry-specific data stored as JSON for flexibility
    custom_fields JSONB DEFAULT '{}',
    
    -- UST-1511: State management
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- UST-1413: Required constraints
    CONSTRAINT organizations_name_check CHECK (length(org_name) >= 2 AND length(org_name) <= 100),
    
    -- UST-1411: Unique constraint within tenant
    CONSTRAINT organizations_name_tenant_unique UNIQUE (tenant_id, org_name)
);

-- UST-1111: Person Entity (Contact persons)
-- Individual contacts associated with customer organizations
CREATE TABLE persons (
    person_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
    org_id UUID REFERENCES organizations(org_id),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    title TEXT,
    phone TEXT,
    mobile_phone TEXT,
    email TEXT,
    is_primary_contact BOOLEAN DEFAULT FALSE,
    
    -- Industry-specific contact preferences
    contact_preferences JSONB DEFAULT '{}',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- UST-1413: Required constraints
    CONSTRAINT persons_first_name_check CHECK (length(first_name) >= 2 AND length(first_name) <= 100),
    CONSTRAINT persons_last_name_check CHECK (length(last_name) >= 2 AND length(last_name) <= 100),
    
    -- UST-1423: Unique constraint - only one primary contact per organization
    CONSTRAINT persons_primary_contact_unique UNIQUE (org_id, is_primary_contact) DEFERRABLE INITIALLY DEFERRED
);

-- Remove the unique constraint if not primary contact
CREATE UNIQUE INDEX persons_primary_contact_idx 
ON persons (org_id) 
WHERE is_primary_contact = TRUE;

-- UST-1422: Referential integrity indexes for performance
CREATE INDEX idx_organizations_tenant_id ON organizations(tenant_id);
CREATE INDEX idx_organizations_primary_location ON organizations(primary_location_id);
CREATE INDEX idx_persons_tenant_id ON persons(tenant_id);
CREATE INDEX idx_persons_org_id ON persons(org_id);
CREATE INDEX idx_locations_tenant_id ON locations(tenant_id);

-- Industry-specific indexes for pest control
CREATE INDEX idx_organizations_custom_pest_type ON organizations USING GIN ((custom_fields->>'pest_type'));
CREATE INDEX idx_organizations_custom_service_frequency ON organizations USING GIN ((custom_fields->>'service_frequency'));
CREATE INDEX idx_organizations_status ON organizations(status);

-- Seed data for single tenant
INSERT INTO tenants (tenant_id, tenant_name, industry_naics) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Default Tenant', 'NAICS-561710')
ON CONFLICT DO NOTHING;

-- Row Level Security (RLS) for multi-tenancy
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

-- RLS Policies - will be configured based on authentication
CREATE POLICY tenant_isolation_organizations ON organizations
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_persons ON persons
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_locations ON locations
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- Functions for validation (UST-1434: Domain specific rules)
CREATE OR REPLACE FUNCTION validate_service_area(location_address TEXT, tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Simple validation - can be extended with actual geographic boundaries
    -- For now, just ensure address is not empty
    RETURN location_address IS NOT NULL AND length(trim(location_address)) > 0;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_organizations_updated_at 
    BEFORE UPDATE ON organizations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_persons_updated_at 
    BEFORE UPDATE ON persons 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_locations_updated_at 
    BEFORE UPDATE ON locations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views for easier querying following UST patterns
CREATE VIEW customer_details AS
SELECT 
    o.org_id,
    o.org_name,
    o.phone,
    o.email,
    o.custom_fields,
    o.status,
    o.created_at,
    l.address,
    l.city,
    l.state,
    l.zip,
    p.first_name || ' ' || p.last_name AS primary_contact_name,
    p.phone AS contact_phone,
    p.email AS contact_email
FROM organizations o
LEFT JOIN locations l ON o.primary_location_id = l.location_id
LEFT JOIN persons p ON o.org_id = p.org_id AND p.is_primary_contact = TRUE;

-- Comment documenting UST pattern mappings
COMMENT ON TABLE organizations IS 'UST-1112: Organization entity for customer management';
COMMENT ON TABLE persons IS 'UST-1111: Person entity for contact management';  
COMMENT ON TABLE locations IS 'UST-1131: Location entity for service addresses';
COMMENT ON COLUMN organizations.custom_fields IS 'Industry-specific fields stored as JSONB for flexibility';
COMMENT ON CONSTRAINT organizations_name_tenant_unique ON organizations IS 'UST-1411: Unique constraint within tenant scope';