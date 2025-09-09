/**
 * SOPF Validator - Quality Assurance Engine
 * 
 * Validates SOPF node formats, pattern mappings, and coverage completeness
 * Ensures system integrity and catches gaps before deployment
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

class SOPFValidator {
    constructor() {
        this.mappings = null;
        this.sopfStructure = null;
        this.patterns = new Map(); // Will store all available patterns
        this.validationResults = {
            errors: [],
            warnings: [],
            info: [],
            coverage: {
                nodes: 0,
                patterns: 0,
                gaps: []
            }
        };
        
        this.loadMappings();
        this.loadSOPFStructure();
        this.loadPatterns();
    }
    
    /**
     * Load SOPF mappings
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
     * Load SOPF structure (same as used in decomposer/navigator)
     */
    loadSOPFStructure() {
        // In production, this would load from a centralized SOPF structure file
        this.sopfStructure = {
            "1": { id: "1", name: "Monitor Business", level: 1 },
            "2": { id: "2", name: "Manage Customers", level: 1 },
            "3": { id: "3", name: "Deliver Service", level: 1 },
            "4": { id: "4", name: "Handle Finances", level: 1 },
            "5": { id: "5", name: "Administer Business", level: 1 },
            
            "2.1": { id: "2.1", name: "Manage Customer Information", level: 2, parent: "2" },
            "2.2": { id: "2.2", name: "Handle Customer Communications", level: 2, parent: "2" },
            "3.1": { id: "3.1", name: "Manage Demand", level: 2, parent: "3" },
            "3.2": { id: "3.2", name: "Schedule Service", level: 2, parent: "3" },
            "3.3": { id: "3.3", name: "Dispatch Service", level: 2, parent: "3" },
            "3.4": { id: "3.4", name: "Execute Service", level: 2, parent: "3" },
            "4.1": { id: "4.1", name: "Invoicing", level: 2, parent: "4" },
            "4.2": { id: "4.2", name: "Payments", level: 2, parent: "4" },
            "5.1": { id: "5.1", name: "Employee Management", level: 2, parent: "5" },
            
            "2.1.1": { id: "2.1.1", name: "Browse Customers", level: 3, parent: "2.1" },
            "2.1.2": { id: "2.1.2", name: "Create Customer", level: 3, parent: "2.1" },
            "2.1.3": { id: "2.1.3", name: "View Customer", level: 3, parent: "2.1" },
            "3.1.1": { id: "3.1.1", name: "Create Work Order", level: 3, parent: "3.1" },
            "3.1.2": { id: "3.1.2", name: "Browse Work Orders", level: 3, parent: "3.1" },
            "3.2.1": { id: "3.2.1", name: "Book Appointments", level: 3, parent: "3.2" },
            "4.1.1": { id: "4.1.1", name: "Create Invoice", level: 3, parent: "4.1" },
            "4.1.2": { id: "4.1.2", name: "Browse Invoices", level: 3, parent: "4.1" },
            
            "2.1.2.1": { id: "2.1.2.1", name: "Enter Customer Details", level: 4, parent: "2.1.2" },
            "3.1.1.1": { id: "3.1.1.1", name: "Define Service Requirements", level: 4, parent: "3.1.1" },
            
            "2.1.2.1.1": { id: "2.1.2.1.1", name: "Validate Customer Data", level: 5, parent: "2.1.2.1" },
            "3.1.1.1.1": { id: "3.1.1.1.1", name: "Check Service Availability", level: 5, parent: "3.1.1.1" },
            
            "2.1.2.1.1.1": { id: "2.1.2.1.1.1", name: "Execute Duplicate Check", level: 6, parent: "2.1.2.1.1" },
            "3.1.1.1.1.1": { id: "3.1.1.1.1.1", name: "Query Service Capacity", level: 6, parent: "3.1.1.1.1" }
        };
    }
    
    /**
     * Load available patterns (would scan pattern library in production)
     */
    loadPatterns() {
        // For now, we'll use the patterns referenced in mappings
        const allPatterns = new Set();
        
        // Collect from level patterns
        Object.values(this.mappings.level_patterns).forEach(patterns => {
            patterns.forEach(pattern => allPatterns.add(pattern));
        });
        
        // Collect from verb patterns
        Object.values(this.mappings.verb_patterns).forEach(patterns => {
            patterns.forEach(pattern => allPatterns.add(pattern));
        });
        
        // Collect from noun patterns
        Object.values(this.mappings.noun_patterns).forEach(patterns => {
            patterns.forEach(pattern => allPatterns.add(pattern));
        });
        
        // Store as Map with mock pattern info
        allPatterns.forEach(patternId => {
            this.patterns.set(patternId, {
                id: patternId,
                exists: true, // In production, this would check actual file existence
                sopf_contexts: [] // Would be loaded from actual pattern files
            });
        });
    }
    
    /**
     * Validate SOPF node format
     * @param {string} nodeId - SOPF node ID to validate
     * @returns {boolean} - True if format is valid
     */
    validateNodeFormat(nodeId) {
        const level = nodeId.split('.').length;
        const patterns = {
            1: /^\d$/,                      // "3"
            2: /^\d\.\d$/,                  // "3.1"
            3: /^\d\.\d\.\d$/,              // "3.1.1"
            4: /^\d\.\d\.\d\.\d$/,          // "3.1.1.1"
            5: /^\d\.\d\.\d\.\d\.\d$/,      // "3.1.1.1.1"
            6: /^\d\.\d\.\d\.\d\.\d\.\d$/   // "3.1.1.1.1.1"
        };
        
        if (level < 1 || level > 6) {
            this.addError(`Invalid SOPF level: ${level} (must be 1-6)`, nodeId);
            return false;
        }
        
        const pattern = patterns[level];
        if (!pattern.test(nodeId)) {
            this.addError(`Invalid SOPF node format: ${nodeId} (level ${level})`, nodeId);
            return false;
        }
        
        return true;
    }
    
    /**
     * Validate that a pattern has SOPF contexts
     * @param {Object} pattern - Pattern object to validate
     * @returns {string|null} - Error message or null if valid
     */
    validatePattern(pattern) {
        if (!pattern) {
            return `Pattern object is null or undefined`;
        }
        
        if (!pattern.id) {
            return `Pattern missing required 'id' field`;
        }
        
        if (!this.mappings.validation_rules.pattern_format) {
            this.addWarning('No pattern format validation rule defined');
            return null;
        }
        
        const formatRegex = new RegExp(this.mappings.validation_rules.pattern_format);
        if (!formatRegex.test(pattern.id)) {
            return `Pattern ${pattern.id} doesn't match required format: ${this.mappings.validation_rules.pattern_format}`;
        }
        
        // Check if pattern has SOPF contexts (would be loaded from actual pattern file)
        if (!pattern.sopf_contexts || pattern.sopf_contexts.length === 0) {
            this.addWarning(`Pattern ${pattern.id} missing SOPF contexts`);
        }
        
        return null;
    }
    
    /**
     * Validate complete coverage - every SOPF Level 3 node has patterns
     * @returns {Object} - Coverage report
     */
    validateCoverage() {
        const coverage = {
            total_nodes: 0,
            covered_nodes: 0,
            uncovered_nodes: [],
            total_patterns: this.patterns.size,
            orphaned_patterns: [],
            gaps: []
        };
        
        // Get all Level 3 nodes (screens)
        const level3Nodes = Object.values(this.sopfStructure)
            .filter(node => node.level === 3);
        
        coverage.total_nodes = level3Nodes.length;
        
        // Check each Level 3 node for pattern coverage
        level3Nodes.forEach(node => {
            const patterns = this.getPatternsForNode(node.id);
            if (patterns.length === 0) {
                coverage.uncovered_nodes.push(node.id);
                this.addError(`No patterns available for SOPF node: ${node.id} (${node.name})`);
            } else {
                coverage.covered_nodes++;
                
                // Validate minimum pattern requirements
                const minPatterns = this.mappings.validation_rules.min_patterns_per_level;
                if (patterns.length < minPatterns) {
                    this.addWarning(`Node ${node.id} has only ${patterns.length} patterns, minimum is ${minPatterns}`);
                }
            }
        });
        
        // Check for orphaned patterns (patterns not used by any node)
        const usedPatterns = new Set();
        level3Nodes.forEach(node => {
            const patterns = this.getPatternsForNode(node.id);
            patterns.forEach(pattern => usedPatterns.add(pattern));
        });
        
        this.patterns.forEach((pattern, patternId) => {
            if (!usedPatterns.has(patternId)) {
                coverage.orphaned_patterns.push(patternId);
                this.addInfo(`Pattern ${patternId} not used by any SOPF node`);
            }
        });
        
        // Calculate coverage percentage
        coverage.coverage_percentage = (coverage.covered_nodes / coverage.total_nodes * 100).toFixed(1);
        
        return coverage;
    }
    
    /**
     * Get patterns for a specific node (mock implementation)
     */
    getPatternsForNode(nodeId) {
        // This would use the decomposer to get actual patterns
        // For validation purposes, we'll simulate pattern availability
        const node = this.sopfStructure[nodeId];
        if (!node) return [];
        
        const patterns = [];
        
        // Add level patterns
        const levelPatterns = this.mappings.level_patterns[node.level];
        if (levelPatterns) {
            patterns.push(...levelPatterns);
        }
        
        // Add verb patterns (simplified)
        const verb = node.name.split(' ')[0];
        const verbPatterns = this.mappings.verb_patterns[verb];
        if (verbPatterns) {
            patterns.push(...verbPatterns);
        }
        
        return [...new Set(patterns)]; // Remove duplicates
    }
    
    /**
     * Validate mapping file integrity
     * @returns {boolean} - True if mappings are valid
     */
    validateMappings() {
        let isValid = true;
        
        // Check required sections exist
        const requiredSections = [
            'level_patterns',
            'verb_patterns', 
            'noun_patterns',
            'validation_rules'
        ];
        
        requiredSections.forEach(section => {
            if (!this.mappings[section]) {
                this.addError(`Missing required mapping section: ${section}`);
                isValid = false;
            }
        });
        
        // Check required levels exist
        if (this.mappings.validation_rules && this.mappings.validation_rules.required_levels) {
            this.mappings.validation_rules.required_levels.forEach(level => {
                if (!this.mappings.level_patterns[level]) {
                    this.addError(`Missing patterns for required level: ${level}`);
                    isValid = false;
                }
            });
        }
        
        // Check required verbs exist
        if (this.mappings.validation_rules && this.mappings.validation_rules.required_verbs) {
            this.mappings.validation_rules.required_verbs.forEach(verb => {
                if (!this.mappings.verb_patterns[verb]) {
                    this.addError(`Missing patterns for required verb: ${verb}`);
                    isValid = false;
                }
            });
        }
        
        // Check required nouns exist
        if (this.mappings.validation_rules && this.mappings.validation_rules.required_nouns) {
            this.mappings.validation_rules.required_nouns.forEach(noun => {
                if (!this.mappings.noun_patterns[noun]) {
                    this.addError(`Missing patterns for required noun: ${noun}`);
                    isValid = false;
                }
            });
        }
        
        // Validate pattern references exist
        this.validatePatternReferences();
        
        return isValid;
    }
    
    /**
     * Validate all pattern references in mappings actually exist
     */
    validatePatternReferences() {
        const allReferencedPatterns = new Set();
        
        // Collect all referenced patterns
        Object.values(this.mappings.level_patterns).forEach(patterns => {
            patterns.forEach(pattern => allReferencedPatterns.add(pattern));
        });
        
        Object.values(this.mappings.verb_patterns).forEach(patterns => {
            patterns.forEach(pattern => allReferencedPatterns.add(pattern));
        });
        
        Object.values(this.mappings.noun_patterns).forEach(patterns => {
            patterns.forEach(pattern => allReferencedPatterns.add(pattern));
        });
        
        // Check if referenced patterns exist
        allReferencedPatterns.forEach(patternId => {
            if (!this.patterns.has(patternId)) {
                this.addError(`Referenced pattern does not exist: ${patternId}`);
            }
        });
    }
    
    /**
     * Validate SOPF hierarchy consistency
     */
    validateHierarchy() {
        Object.values(this.sopfStructure).forEach(node => {
            // Check parent relationships
            if (node.level > 1 && node.parent) {
                const parent = this.sopfStructure[node.parent];
                if (!parent) {
                    this.addError(`Node ${node.id} references non-existent parent: ${node.parent}`);
                } else if (parent.level !== node.level - 1) {
                    this.addError(`Node ${node.id} parent level mismatch: parent ${parent.id} is level ${parent.level}, expected ${node.level - 1}`);
                }
            }
            
            // Check node ID consistency with level
            const expectedLevel = node.id.split('.').length;
            if (node.level !== expectedLevel) {
                this.addError(`Node ${node.id} level mismatch: declared level ${node.level}, expected ${expectedLevel}`);
            }
        });
    }
    
    /**
     * Run complete validation suite
     * @returns {Object} - Complete validation report
     */
    runFullValidation() {
        this.validationResults = {
            errors: [],
            warnings: [],
            info: [],
            coverage: {}
        };
        
        console.log('Running SOPF validation suite...\n');
        
        // 1. Validate mappings integrity
        console.log('1. Validating mapping file integrity...');
        this.validateMappings();
        
        // 2. Validate SOPF hierarchy
        console.log('2. Validating SOPF hierarchy...');
        this.validateHierarchy();
        
        // 3. Validate node formats
        console.log('3. Validating node formats...');
        Object.keys(this.sopfStructure).forEach(nodeId => {
            this.validateNodeFormat(nodeId);
        });
        
        // 4. Validate pattern coverage
        console.log('4. Validating pattern coverage...');
        this.validationResults.coverage = this.validateCoverage();
        
        // 5. Validate individual patterns
        console.log('5. Validating pattern definitions...');
        this.patterns.forEach((pattern, patternId) => {
            const error = this.validatePattern(pattern);
            if (error) {
                this.addError(error);
            }
        });
        
        // Generate summary
        const summary = this.generateValidationSummary();
        
        return {
            ...this.validationResults,
            summary,
            success: this.validationResults.errors.length === 0
        };
    }
    
    /**
     * Generate validation summary
     */
    generateValidationSummary() {
        const coverage = this.validationResults.coverage;
        
        return {
            total_errors: this.validationResults.errors.length,
            total_warnings: this.validationResults.warnings.length,
            total_info: this.validationResults.info.length,
            coverage_percentage: coverage.coverage_percentage || '0.0',
            total_nodes: coverage.total_nodes || 0,
            covered_nodes: coverage.covered_nodes || 0,
            total_patterns: coverage.total_patterns || 0,
            success: this.validationResults.errors.length === 0
        };
    }
    
    /**
     * Helper methods for adding validation results
     */
    addError(message, context = null) {
        this.validationResults.errors.push({
            type: 'error',
            message,
            context,
            timestamp: new Date().toISOString()
        });
    }
    
    addWarning(message, context = null) {
        this.validationResults.warnings.push({
            type: 'warning',
            message,
            context,
            timestamp: new Date().toISOString()
        });
    }
    
    addInfo(message, context = null) {
        this.validationResults.info.push({
            type: 'info',
            message,
            context,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Export validation report
     */
    exportReport(filePath, format = 'json') {
        const report = this.runFullValidation();
        
        if (format === 'json') {
            fs.writeFileSync(filePath, JSON.stringify(report, null, 2));
        } else if (format === 'markdown') {
            const markdown = this.generateMarkdownReport(report);
            fs.writeFileSync(filePath, markdown);
        }
        
        return report;
    }
    
    /**
     * Generate markdown validation report
     */
    generateMarkdownReport(report) {
        let markdown = `# SOPF Validation Report

Generated: ${new Date().toISOString()}

## Summary

- **Status**: ${report.success ? '✅ PASSED' : '❌ FAILED'}
- **Coverage**: ${report.summary.coverage_percentage}% (${report.summary.covered_nodes}/${report.summary.total_nodes} nodes)
- **Errors**: ${report.summary.total_errors}
- **Warnings**: ${report.summary.total_warnings}
- **Total Patterns**: ${report.summary.total_patterns}

`;

        if (report.errors.length > 0) {
            markdown += `## ❌ Errors\n\n`;
            report.errors.forEach((error, i) => {
                markdown += `${i + 1}. **${error.context || 'General'}**: ${error.message}\n`;
            });
            markdown += '\n';
        }
        
        if (report.warnings.length > 0) {
            markdown += `## ⚠️  Warnings\n\n`;
            report.warnings.forEach((warning, i) => {
                markdown += `${i + 1}. **${warning.context || 'General'}**: ${warning.message}\n`;
            });
            markdown += '\n';
        }
        
        if (report.coverage.uncovered_nodes.length > 0) {
            markdown += `## 🚨 Uncovered Nodes\n\n`;
            report.coverage.uncovered_nodes.forEach(nodeId => {
                const node = this.sopfStructure[nodeId];
                markdown += `- **${nodeId}**: ${node ? node.name : 'Unknown'}\n`;
            });
            markdown += '\n';
        }
        
        return markdown;
    }
}

// Export for use
module.exports = SOPFValidator;

// Test the validator if run directly
if (require.main === module) {
    try {
        const validator = new SOPFValidator();
        
        console.log('=== SOPF Validator Test ===\n');
        
        // Run full validation
        const report = validator.runFullValidation();
        
        // Print summary
        console.log('\\n=== Validation Summary ===');
        console.log(`Status: ${report.success ? '✅ PASSED' : '❌ FAILED'}`);
        console.log(`Coverage: ${report.summary.coverage_percentage}%`);
        console.log(`Errors: ${report.summary.total_errors}`);
        console.log(`Warnings: ${report.summary.total_warnings}`);
        console.log(`Patterns: ${report.summary.total_patterns}`);
        
        // Print errors if any
        if (report.errors.length > 0) {
            console.log('\\n=== Errors ===');
            report.errors.slice(0, 5).forEach(error => {
                console.log(`❌ ${error.context || 'General'}: ${error.message}`);
            });
        }
        
        // Print warnings if any
        if (report.warnings.length > 0) {
            console.log('\\n=== Warnings ===');
            report.warnings.slice(0, 3).forEach(warning => {
                console.log(`⚠️  ${warning.context || 'General'}: ${warning.message}`);
            });
        }
        
        // Test individual node validation
        console.log('\\n=== Individual Node Tests ===');
        const testNodes = ['2.1.2', '3.1.1', '4.1.1', 'invalid.node.format'];
        
        testNodes.forEach(nodeId => {
            const isValid = validator.validateNodeFormat(nodeId);
            console.log(`${nodeId}: ${isValid ? '✅' : '❌'}`);
        });
        
    } catch (error) {
        console.error('Error testing validator:', error.message);
    }
}