/**
 * SOPF Decomposer - The Core Engine
 * 
 * Converts SOPF nodes into exact pattern lists
 * This is where "2.1.2" becomes ["SJP-3000", "SJP-2110", "SJP-1112", ...]
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

class SOPFDecomposer {
    constructor() {
        this.mappings = null;
        this.sopfStructure = null;
        this.loadMappings();
        this.loadSOPFStructure();
    }
    
    /**
     * Load SOPF mappings from YAML file
     */
    loadMappings() {
        try {
            const mappingsPath = path.join(__dirname, '../frameworks/sopf/sopf-mappings.yaml');
            const mappingsFile = fs.readFileSync(mappingsPath, 'utf8');
            this.mappings = yaml.load(mappingsFile);
        } catch (error) {
            throw new Error(`Failed to load SOPF mappings: ${error.message}`);
        }
    }
    
    /**
     * Load SOPF structure definition
     */
    loadSOPFStructure() {
        // This would be loaded from a SOPF structure file
        // For now, we'll define the core structure inline
        this.sopfStructure = {
            "1": { id: "1", name: "Monitor Business", level: 1, description: "Business oversight and performance monitoring" },
            "2": { id: "2", name: "Manage Customers", level: 1, description: "Customer relationship and account management" },
            "3": { id: "3", name: "Deliver Service", level: 1, description: "Core service delivery operations" },
            "4": { id: "4", name: "Handle Finances", level: 1, description: "Financial transactions and accounting" },
            "5": { id: "5", name: "Administer Business", level: 1, description: "Business administration and support" },
            
            "2.1": { id: "2.1", name: "Manage Customer Information", level: 2, description: "Customer data and relationships" },
            "2.2": { id: "2.2", name: "Handle Customer Communications", level: 2, description: "Customer service and support" },
            
            "3.1": { id: "3.1", name: "Manage Demand", level: 2, description: "Service requests and work orders" },
            "3.2": { id: "3.2", name: "Schedule Service", level: 2, description: "Appointment and route planning" },
            "3.3": { id: "3.3", name: "Dispatch Service", level: 2, description: "Resource assignment and deployment" },
            "3.4": { id: "3.4", name: "Execute Service", level: 2, description: "Service delivery and completion" },
            
            "2.1.2": { id: "2.1.2", name: "Create Customer", level: 3, description: "New customer onboarding" },
            "3.1.1": { id: "3.1.1", name: "Create Work Order", level: 3, description: "Generate service request" },
            "3.2.1": { id: "3.2.1", name: "Book Appointments", level: 3, description: "Schedule service appointments" },
            "4.1.1": { id: "4.1.1", name: "Create Invoice", level: 3, description: "Generate customer invoices" },
            
            "2.1.2.1": { id: "2.1.2.1", name: "Enter Customer Details", level: 4, description: "Input customer information" },
            "3.1.1.1": { id: "3.1.1.1", name: "Define Service Requirements", level: 4, description: "Specify work to be done" },
            
            "2.1.2.1.1": { id: "2.1.2.1.1", name: "Validate Customer Data", level: 5, description: "Check customer information accuracy" },
            "3.1.1.1.1": { id: "3.1.1.1.1", name: "Check Service Availability", level: 5, description: "Verify service can be provided" },
            
            "2.1.2.1.1.1": { id: "2.1.2.1.1.1", name: "Execute Duplicate Check", level: 6, description: "Prevent duplicate customers" },
            "3.1.1.1.1.1": { id: "3.1.1.1.1.1", name: "Query Service Capacity", level: 6, description: "Check resource availability" }
        };
    }
    
    /**
     * Main decomposition function - THE CORE ENGINE
     * @param {string} sopfNodeId - SOPF node ID (e.g., "2.1.2")
     * @param {string} naicsCode - Industry code (optional)
     * @returns {string[]} - Array of pattern IDs
     */
    decomposeToPatterns(sopfNodeId, naicsCode = null) {
        // Step 1: Validate and parse the node
        const node = this.getSOPFNode(sopfNodeId);
        if (!node) {
            throw new Error(`SOPF node ${sopfNodeId} not found`);
        }
        
        // Step 2: Initialize pattern collection
        const patterns = new Set();
        
        // Step 3: Add level-based patterns (MANDATORY)
        this.addLevelPatterns(patterns, node.level);
        
        // Step 4: Extract and add verb patterns
        const verb = this.extractVerb(node.name);
        if (verb) {
            this.addVerbPatterns(patterns, verb);
        }
        
        // Step 5: Extract and add noun patterns
        const nouns = this.extractNouns(node.name);
        nouns.forEach(noun => {
            this.addNounPatterns(patterns, noun);
        });
        
        // Step 6: Add SOPF-specific patterns
        this.addSOPFSpecificPatterns(patterns, sopfNodeId);
        
        // Step 7: Add industry-specific patterns if NAICS provided
        if (naicsCode) {
            this.addIndustryPatterns(patterns, verb, nouns, naicsCode);
        }
        
        // Step 8: Convert to array and order by dependencies
        const patternArray = Array.from(patterns);
        return this.orderPatternsByDependencies(patternArray);
    }
    
    /**
     * Get SOPF node information
     */
    getSOPFNode(nodeId) {
        return this.sopfStructure[nodeId] || null;
    }
    
    /**
     * Add mandatory level patterns
     */
    addLevelPatterns(patterns, level) {
        const levelPatterns = this.mappings.level_patterns[level];
        if (levelPatterns) {
            levelPatterns.forEach(pattern => patterns.add(pattern));
        }
    }
    
    /**
     * Extract verb from node name (first word typically)
     */
    extractVerb(nodeName) {
        const words = nodeName.split(' ');
        const firstWord = words[0];
        
        // Check if first word is a known verb
        if (this.mappings.verb_patterns[firstWord]) {
            return firstWord;
        }
        
        // Handle special cases
        const verbMappings = {
            'Book': 'Schedule',
            'Enter': 'Create',
            'Define': 'Create',
            'Handle': 'Process',
            'Manage': 'Browse',
            'Generate': 'Create',
            'Query': 'View'
        };
        
        return verbMappings[firstWord] || null;
    }
    
    /**
     * Extract nouns from node name (usually the object being acted upon)
     */
    extractNouns(nodeName) {
        const nouns = [];
        
        // Direct noun mappings
        const nounMappings = {
            'Customer': 'Customer',
            'Work Order': 'Work Order',
            'Invoice': 'Invoice',
            'Appointment': 'Appointment',
            'Service': 'Service',
            'Payment': 'Payment',
            'Employee': 'Employee',
            'Equipment': 'Equipment',
            'Route': 'Route',
            'Report': 'Report',
            'Account': 'Account',
            'Estimate': 'Estimate'
        };
        
        // Check for compound nouns first
        Object.keys(nounMappings).forEach(nounKey => {
            if (nodeName.includes(nounKey)) {
                nouns.push(nounMappings[nounKey]);
            }
        });
        
        // If no compound nouns found, check individual words
        if (nouns.length === 0) {
            const words = nodeName.split(' ');
            words.forEach(word => {
                if (nounMappings[word]) {
                    nouns.push(nounMappings[word]);
                }
            });
        }
        
        return nouns;
    }
    
    /**
     * Add verb-based patterns
     */
    addVerbPatterns(patterns, verb) {
        const verbPatterns = this.mappings.verb_patterns[verb];
        if (verbPatterns) {
            verbPatterns.forEach(pattern => patterns.add(pattern));
        }
    }
    
    /**
     * Add noun-based patterns
     */
    addNounPatterns(patterns, noun) {
        const nounPatterns = this.mappings.noun_patterns[noun];
        if (nounPatterns) {
            nounPatterns.forEach(pattern => patterns.add(pattern));
        }
        
        // Handle compound noun variations
        const compoundKey = noun.replace(' ', '_');
        const compoundPatterns = this.mappings.noun_patterns[compoundKey];
        if (compoundPatterns) {
            compoundPatterns.forEach(pattern => patterns.add(pattern));
        }
    }
    
    /**
     * Add SOPF-specific patterns for special cases
     */
    addSOPFSpecificPatterns(patterns, sopfNodeId) {
        const parts = sopfNodeId.split('.');
        const moduleId = parts[0];
        
        const modulePatterns = this.mappings.sopf_specific_patterns[moduleId];
        if (modulePatterns && modulePatterns.additional_patterns) {
            modulePatterns.additional_patterns.forEach(pattern => patterns.add(pattern));
        }
    }
    
    /**
     * Add industry-specific patterns
     */
    addIndustryPatterns(patterns, verb, nouns, naicsCode) {
        const industryExtension = this.mappings.industry_extensions[naicsCode];
        if (!industryExtension) return;
        
        // Add verb-specific industry patterns
        if (verb && industryExtension.additional_verb_patterns && industryExtension.additional_verb_patterns[verb]) {
            industryExtension.additional_verb_patterns[verb].forEach(pattern => patterns.add(pattern));
        }
        
        // Add noun-specific industry patterns
        nouns.forEach(noun => {
            if (industryExtension.additional_noun_patterns && industryExtension.additional_noun_patterns[noun]) {
                industryExtension.additional_noun_patterns[noun].forEach(pattern => patterns.add(pattern));
            }
        });
    }
    
    /**
     * Order patterns by dependencies
     * Core → Entities → Operations → Components → Validation
     */
    orderPatternsByDependencies(patterns) {
        const ordered = [];
        const dependencies = this.mappings.pattern_dependencies;
        
        // 1. Core infrastructure first
        dependencies.core_first.forEach(corePattern => {
            if (patterns.includes(corePattern)) {
                ordered.push(corePattern);
            }
        });
        
        // 2. Entities (SJP-11**)
        patterns.filter(p => p.startsWith('SJP-11')).forEach(p => {
            if (!ordered.includes(p)) ordered.push(p);
        });
        
        // 3. Operations (SJP-21**)
        patterns.filter(p => p.startsWith('SJP-21')).forEach(p => {
            if (!ordered.includes(p)) ordered.push(p);
        });
        
        // 4. Components (SJP-31**)
        patterns.filter(p => p.startsWith('SJP-31')).forEach(p => {
            if (!ordered.includes(p)) ordered.push(p);
        });
        
        // 5. Validation and Rules (SJP-41**)
        patterns.filter(p => p.startsWith('SJP-41')).forEach(p => {
            if (!ordered.includes(p)) ordered.push(p);
        });
        
        // 6. Any remaining patterns
        patterns.forEach(p => {
            if (!ordered.includes(p)) ordered.push(p);
        });
        
        return ordered;
    }
    
    /**
     * Get all patterns for a complete SOPF branch
     * @param {string} sopfNodeId - Starting node
     * @param {boolean} includeChildren - Include child nodes
     * @returns {Object} - Complete pattern breakdown
     */
    decomposeCompleteBranch(sopfNodeId, includeChildren = true) {
        const result = {
            rootNode: sopfNodeId,
            patterns: this.decomposeToPatterns(sopfNodeId),
            children: {}
        };
        
        if (includeChildren) {
            const childNodes = this.getChildNodes(sopfNodeId);
            childNodes.forEach(childId => {
                result.children[childId] = this.decomposeToPatterns(childId);
            });
        }
        
        return result;
    }
    
    /**
     * Get child nodes for a given SOPF node
     */
    getChildNodes(sopfNodeId) {
        const children = [];
        const nodeLevel = sopfNodeId.split('.').length;
        const nextLevel = nodeLevel + 1;
        
        Object.keys(this.sopfStructure).forEach(nodeId => {
            if (nodeId.startsWith(sopfNodeId + '.') && nodeId.split('.').length === nextLevel) {
                children.push(nodeId);
            }
        });
        
        return children;
    }
    
    /**
     * Validate decomposition result
     */
    validateDecomposition(sopfNodeId, patterns) {
        const node = this.getSOPFNode(sopfNodeId);
        const errors = [];
        
        // Check minimum patterns per level
        const minPatterns = this.mappings.validation_rules.min_patterns_per_level;
        if (patterns.length < minPatterns) {
            errors.push(`Node ${sopfNodeId} has ${patterns.length} patterns, minimum is ${minPatterns}`);
        }
        
        // Check for required level patterns
        const levelPatterns = this.mappings.level_patterns[node.level];
        if (levelPatterns) {
            levelPatterns.forEach(requiredPattern => {
                if (!patterns.includes(requiredPattern)) {
                    errors.push(`Node ${sopfNodeId} missing required level pattern: ${requiredPattern}`);
                }
            });
        }
        
        return errors;
    }
}

// Export for use
module.exports = SOPFDecomposer;

// Test the decomposer if run directly
if (require.main === module) {
    try {
        const decomposer = new SOPFDecomposer();
        
        // Test Case 1: Create Customer
        console.log('\\n=== Test Case 1: Create Customer ===');
        const customerPatterns = decomposer.decomposeToPatterns('2.1.2');
        console.log('SOPF Node: 2.1.2 (Create Customer)');
        console.log('Patterns:', customerPatterns);
        
        // Test Case 2: Create Work Order
        console.log('\\n=== Test Case 2: Create Work Order ===');
        const workOrderPatterns = decomposer.decomposeToPatterns('3.1.1');
        console.log('SOPF Node: 3.1.1 (Create Work Order)');
        console.log('Patterns:', workOrderPatterns);
        
        // Test Case 3: Book Appointments
        console.log('\\n=== Test Case 3: Book Appointments ===');
        const appointmentPatterns = decomposer.decomposeToPatterns('3.2.1');
        console.log('SOPF Node: 3.2.1 (Book Appointments)');
        console.log('Patterns:', appointmentPatterns);
        
        // Test Case 4: Industry-specific (Pest Control)
        console.log('\\n=== Test Case 4: Create Customer (Pest Control) ===');
        const pestControlPatterns = decomposer.decomposeToPatterns('2.1.2', '561710');
        console.log('SOPF Node: 2.1.2 + NAICS 561710');
        console.log('Patterns:', pestControlPatterns);
        
    } catch (error) {
        console.error('Error testing decomposer:', error.message);
    }
}