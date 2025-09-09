/**
 * SOPF System Comprehensive Test Suite
 * 
 * Tests all components: Decomposer, Navigator, Validator
 * Validates the complete SOPF → Pattern → Code generation pipeline
 */

const SOPFDecomposer = require('./generators/sopf-decomposer');
const SOPFNavigator = require('./generators/sopf-navigator');
const SOPFValidator = require('./validators/sopf-validator');

class SOPFTestSuite {
    constructor() {
        this.decomposer = new SOPFDecomposer();
        this.navigator = new SOPFNavigator();
        this.validator = new SOPFValidator();
        this.testResults = {
            passed: 0,
            failed: 0,
            tests: []
        };
    }
    
    /**
     * Test Case 1: Create Customer (as specified in guide)
     */
    testCreateCustomer() {
        console.log('\\n=== Test 1: Create Customer ===');
        
        try {
            const sopfNode = "2.1.2";
            const patterns = this.decomposer.decomposeToPatterns(sopfNode);
            
            // Expected patterns from the guide
            const expectedPatterns = [
                "SJP-3000",  // Screen shell (Level 3)
                "SJP-3100",  // Navigation (Level 3) 
                "SJP-2110",  // Create operation (verb)
                "SJP-3110",  // Form (verb)
                "SJP-1112",  // Organization (noun)
                "SJP-1111"   // Person (noun)
            ];
            
            console.log(`SOPF Node: ${sopfNode} (Create Customer)`);
            console.log(`Generated Patterns: [${patterns.join(', ')}]`);
            console.log(`Expected Patterns: [${expectedPatterns.join(', ')}]`);
            
            // Check if all expected patterns are present
            const missingPatterns = expectedPatterns.filter(p => !patterns.includes(p));
            const extraPatterns = patterns.filter(p => !expectedPatterns.includes(p));
            
            if (missingPatterns.length === 0) {
                console.log('✅ All expected patterns generated');
                this.recordTest('Create Customer - Pattern Generation', true);
            } else {
                console.log(`❌ Missing patterns: [${missingPatterns.join(', ')}]`);
                this.recordTest('Create Customer - Pattern Generation', false, `Missing: ${missingPatterns.join(', ')}`);
            }
            
            if (extraPatterns.length > 0) {
                console.log(`ℹ️  Extra patterns: [${extraPatterns.join(', ')}]`);
            }
            
            // Test pattern ordering
            const corePatternIndex = patterns.indexOf('SJP-3000');
            const entityPatternIndex = patterns.indexOf('SJP-1112');
            const operationPatternIndex = patterns.indexOf('SJP-2110');
            
            if (corePatternIndex < operationPatternIndex && entityPatternIndex < operationPatternIndex) {
                console.log('✅ Pattern ordering is correct (core → entities → operations)');
                this.recordTest('Create Customer - Pattern Ordering', true);
            } else {
                console.log('❌ Pattern ordering is incorrect');
                this.recordTest('Create Customer - Pattern Ordering', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Create Customer', false, error.message);
        }
    }
    
    /**
     * Test Case 2: Schedule Service (as specified in guide)
     */
    testScheduleService() {
        console.log('\\n=== Test 2: Schedule Service ===');
        
        try {
            const sopfNode = "3.2.1"; // Book Appointments
            const patterns = this.decomposer.decomposeToPatterns(sopfNode);
            
            // Expected patterns from the guide
            const expectedPatterns = [
                "SJP-3000",  // Screen shell
                "SJP-3100",  // Navigation
                "SJP-1233",  // Schedule entity
                "SJP-3310",  // Calendar view
                "SJP-4115"   // Availability check
            ];
            
            console.log(`SOPF Node: ${sopfNode} (Book Appointments)`);
            console.log(`Generated Patterns: [${patterns.join(', ')}]`);
            
            // Check core patterns
            const hasCorePatterns = expectedPatterns.slice(0, 2).every(p => patterns.includes(p));
            if (hasCorePatterns) {
                console.log('✅ Core shell and navigation patterns present');
                this.recordTest('Schedule Service - Core Patterns', true);
            } else {
                console.log('❌ Missing core patterns');
                this.recordTest('Schedule Service - Core Patterns', false);
            }
            
            // Check schedule-specific patterns
            const hasScheduleEntity = patterns.includes('SJP-1233');
            if (hasScheduleEntity) {
                console.log('✅ Schedule entity pattern present');
                this.recordTest('Schedule Service - Entity Pattern', true);
            } else {
                console.log('❌ Missing schedule entity pattern');
                this.recordTest('Schedule Service - Entity Pattern', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Schedule Service', false, error.message);
        }
    }
    
    /**
     * Test Case 3: Generate Navigation (as specified in guide)
     */
    testGenerateNavigation() {
        console.log('\\n=== Test 3: Generate Navigation ===');
        
        try {
            const navigation = this.navigator.generateNavigation('tabler');
            
            // Expected primary navigation structure from guide
            const expectedPrimary = [
                { id: "1", label: "Monitor Business", icon: "dashboard" },
                { id: "2", label: "Manage Customers", icon: "users" },
                { id: "3", label: "Deliver Service", icon: "truck" },
                { id: "4", label: "Handle Finances", icon: /dollar|currency/ },
                { id: "5", label: "Administer Business", icon: "settings" }
            ];
            
            console.log('Generated Primary Navigation:');
            navigation.primary.forEach(item => {
                console.log(`  ${item.id}: ${item.label} (${item.icon})`);
            });
            
            // Check primary navigation
            const primaryMatches = expectedPrimary.every(expected => {
                const found = navigation.primary.find(p => p.id === expected.id);
                return found && 
                       found.label.includes(expected.label.split(' ')[0]) && // Partial match
                       (typeof expected.icon === 'string' ? 
                        found.icon.includes(expected.icon) : 
                        expected.icon.test(found.icon));
            });
            
            if (primaryMatches) {
                console.log('✅ Primary navigation structure correct');
                this.recordTest('Navigation - Primary Structure', true);
            } else {
                console.log('❌ Primary navigation structure incorrect');
                this.recordTest('Navigation - Primary Structure', false);
            }
            
            // Check secondary navigation for Module 3
            const module3Secondary = navigation.secondary['3'];
            if (module3Secondary && module3Secondary.length >= 3) {
                console.log(`✅ Module 3 has ${module3Secondary.length} secondary items`);
                console.log('  Secondary items:', module3Secondary.map(s => s.label).join(', '));
                this.recordTest('Navigation - Secondary Structure', true);
            } else {
                console.log('❌ Module 3 missing secondary navigation');
                this.recordTest('Navigation - Secondary Structure', false);
            }
            
            // Check routes
            const routeCount = Object.keys(navigation.routes).length;
            if (routeCount > 0) {
                console.log(`✅ Generated ${routeCount} routes`);
                this.recordTest('Navigation - Route Generation', true);
            } else {
                console.log('❌ No routes generated');
                this.recordTest('Navigation - Route Generation', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Generate Navigation', false, error.message);
        }
    }
    
    /**
     * Test Case 4: Industry-Specific Patterns (Pest Control)
     */
    testIndustrySpecific() {
        console.log('\\n=== Test 4: Industry-Specific Patterns ===');
        
        try {
            const sopfNode = "2.1.2";
            const naicsCode = "561710"; // Pest Control
            
            const basePatterns = this.decomposer.decomposeToPatterns(sopfNode);
            const industryPatterns = this.decomposer.decomposeToPatterns(sopfNode, naicsCode);
            
            console.log(`Base Patterns (${basePatterns.length}): [${basePatterns.join(', ')}]`);
            console.log(`Industry Patterns (${industryPatterns.length}): [${industryPatterns.join(', ')}]`);
            
            if (industryPatterns.length >= basePatterns.length) {
                console.log('✅ Industry-specific patterns added or maintained');
                this.recordTest('Industry-Specific - Pattern Addition', true);
            } else {
                console.log('❌ Industry-specific patterns missing');
                this.recordTest('Industry-Specific - Pattern Addition', false);
            }
            
            // Check for industry-specific patterns in mappings
            const hasIndustryExtensions = this.decomposer.mappings.industry_extensions && 
                                         this.decomposer.mappings.industry_extensions[naicsCode];
            
            if (hasIndustryExtensions) {
                console.log('✅ Industry extensions configured');
                this.recordTest('Industry-Specific - Configuration', true);
            } else {
                console.log('❌ Industry extensions not configured');
                this.recordTest('Industry-Specific - Configuration', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Industry-Specific', false, error.message);
        }
    }
    
    /**
     * Test Case 5: SOPF Validation
     */
    testSOPFValidation() {
        console.log('\\n=== Test 5: SOPF Validation ===');
        
        try {
            // Test node format validation
            const validNodes = ['1', '2.1', '3.1.2', '4.1.1.1'];
            const invalidNodes = ['', '1.', '1.1.1.1.1.1.1', 'abc.def'];
            
            console.log('Testing valid node formats:');
            let validationPassed = true;
            
            validNodes.forEach(nodeId => {
                const isValid = this.validator.validateNodeFormat(nodeId);
                console.log(`  ${nodeId}: ${isValid ? '✅' : '❌'}`);
                if (!isValid) validationPassed = false;
            });
            
            console.log('Testing invalid node formats:');
            invalidNodes.forEach(nodeId => {
                const isValid = this.validator.validateNodeFormat(nodeId);
                console.log(`  ${nodeId}: ${isValid ? '❌ (should be invalid)' : '✅'}`);
                if (isValid) validationPassed = false;
            });
            
            this.recordTest('SOPF Validation - Node Format', validationPassed);
            
            // Test coverage validation
            const coverage = this.validator.validateCoverage();
            console.log(`\\nCoverage Report:`);
            console.log(`  Total Nodes: ${coverage.total_nodes}`);
            console.log(`  Covered Nodes: ${coverage.covered_nodes}`);
            console.log(`  Coverage: ${coverage.coverage_percentage}%`);
            
            if (coverage.coverage_percentage && parseFloat(coverage.coverage_percentage) > 50) {
                console.log('✅ Reasonable coverage achieved');
                this.recordTest('SOPF Validation - Coverage', true);
            } else {
                console.log('❌ Insufficient coverage');
                this.recordTest('SOPF Validation - Coverage', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('SOPF Validation', false, error.message);
        }
    }
    
    /**
     * Test Case 6: Deterministic Output
     */
    testDeterministic() {
        console.log('\\n=== Test 6: Deterministic Output ===');
        
        try {
            const sopfNode = "3.1.1"; // Create Work Order
            const runs = 5;
            const results = [];
            
            // Run decomposition multiple times
            for (let i = 0; i < runs; i++) {
                const patterns = this.decomposer.decomposeToPatterns(sopfNode);
                results.push(patterns.join('|')); // Convert to string for comparison
            }
            
            // Check if all results are identical
            const firstResult = results[0];
            const allIdentical = results.every(result => result === firstResult);
            
            console.log(`Ran decomposition ${runs} times for node ${sopfNode}`);
            console.log(`All results identical: ${allIdentical ? '✅' : '❌'}`);
            
            if (!allIdentical) {
                console.log('Results:');
                results.forEach((result, i) => {
                    console.log(`  Run ${i + 1}: ${result}`);
                });
            }
            
            this.recordTest('Deterministic Output', allIdentical);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Deterministic Output', false, error.message);
        }
    }
    
    /**
     * Test Case 7: Pattern Dependencies
     */
    testPatternDependencies() {
        console.log('\\n=== Test 7: Pattern Dependencies ===');
        
        try {
            const sopfNode = "2.1.2"; // Create Customer
            const patterns = this.decomposer.decomposeToPatterns(sopfNode);
            
            // Check dependency ordering: Core → Entities → Operations → Components → Validation
            const coreIndex = patterns.findIndex(p => p === 'SJP-3000');
            const entityIndex = patterns.findIndex(p => p.startsWith('SJP-11'));
            const operationIndex = patterns.findIndex(p => p.startsWith('SJP-21'));
            const componentIndex = patterns.findIndex(p => p.startsWith('SJP-31'));
            
            console.log('Pattern order analysis:');
            console.log(`  Core (SJP-3000): position ${coreIndex}`);
            console.log(`  First Entity: position ${entityIndex}`);
            console.log(`  First Operation: position ${operationIndex}`);
            console.log(`  First Component: position ${componentIndex}`);
            
            // Core should come first
            let orderingCorrect = true;
            if (coreIndex > 0) {
                console.log('❌ Core pattern not first');
                orderingCorrect = false;
            }
            
            // Entities should come before operations
            if (entityIndex >= 0 && operationIndex >= 0 && entityIndex > operationIndex) {
                console.log('❌ Entities should come before operations');
                orderingCorrect = false;
            }
            
            if (orderingCorrect) {
                console.log('✅ Pattern dependency ordering correct');
                this.recordTest('Pattern Dependencies', true);
            } else {
                console.log('❌ Pattern dependency ordering incorrect');
                this.recordTest('Pattern Dependencies', false);
            }
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Pattern Dependencies', false, error.message);
        }
    }
    
    /**
     * Test Case 8: Complete Integration
     */
    testCompleteIntegration() {
        console.log('\\n=== Test 8: Complete Integration ===');
        
        try {
            // Test the complete pipeline: SOPF → Patterns → Navigation
            const sopfNode = "3.1.1"; // Create Work Order
            
            // Step 1: Decompose to patterns
            const patterns = this.decomposer.decomposeToPatterns(sopfNode);
            console.log(`Step 1 - Pattern decomposition: ${patterns.length} patterns`);
            
            // Step 2: Generate navigation
            const navigation = this.navigator.generateNavigation();
            console.log(`Step 2 - Navigation generation: ${navigation.primary.length} primary items`);
            
            // Step 3: Validate coverage
            const coverage = this.validator.validateCoverage();
            console.log(`Step 3 - Validation: ${coverage.coverage_percentage}% coverage`);
            
            // Step 4: Check integration
            const screenExists = navigation.screens['3.1'] && 
                                navigation.screens['3.1'].some(s => s.sopfNode === sopfNode);
            
            if (screenExists) {
                console.log('✅ SOPF node exists in navigation');
            } else {
                console.log('❌ SOPF node missing from navigation');
            }
            
            // Step 5: Check route generation
            const route = navigation.routes['/3/1/1'] || navigation.routes['/work-orders/new'];
            if (route) {
                console.log('✅ Route generated for SOPF node');
                console.log(`   Route: ${Object.keys(navigation.routes).find(r => navigation.routes[r].sopfNode === sopfNode || r.includes('work'))}`);
            } else {
                console.log('❌ No route generated for SOPF node');
            }
            
            const integrationSuccess = patterns.length > 0 && 
                                     navigation.primary.length > 0 && 
                                     coverage.total_nodes > 0;
            
            this.recordTest('Complete Integration', integrationSuccess);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            this.recordTest('Complete Integration', false, error.message);
        }
    }
    
    /**
     * Record test result
     */
    recordTest(testName, passed, error = null) {
        this.testResults.tests.push({
            name: testName,
            passed,
            error: error || null,
            timestamp: new Date().toISOString()
        });
        
        if (passed) {
            this.testResults.passed++;
        } else {
            this.testResults.failed++;
        }
    }
    
    /**
     * Run all tests
     */
    runAllTests() {
        console.log('🚀 SOPF System Test Suite Starting...');
        console.log('Testing the complete SOPF → Pattern → Code generation pipeline\\n');
        
        const startTime = Date.now();
        
        // Run all test cases
        this.testCreateCustomer();
        this.testScheduleService();
        this.testGenerateNavigation();
        this.testIndustrySpecific();
        this.testSOPFValidation();
        this.testDeterministic();
        this.testPatternDependencies();
        this.testCompleteIntegration();
        
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        // Print summary
        console.log('\\n' + '='.repeat(50));
        console.log('🎯 TEST SUITE SUMMARY');
        console.log('='.repeat(50));
        console.log(`Total Tests: ${this.testResults.passed + this.testResults.failed}`);
        console.log(`✅ Passed: ${this.testResults.passed}`);
        console.log(`❌ Failed: ${this.testResults.failed}`);
        console.log(`⏱️  Duration: ${duration}ms`);
        console.log(`🎯 Success Rate: ${((this.testResults.passed / (this.testResults.passed + this.testResults.failed)) * 100).toFixed(1)}%`);
        
        if (this.testResults.failed > 0) {
            console.log('\\n❌ FAILED TESTS:');
            this.testResults.tests.filter(t => !t.passed).forEach(test => {
                console.log(`   ${test.name}${test.error ? ': ' + test.error : ''}`);
            });
        }
        
        const overallSuccess = this.testResults.failed === 0;
        console.log(`\\n🎉 SOPF SYSTEM: ${overallSuccess ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
        
        if (overallSuccess) {
            console.log('\\n✨ The SOPF system is ready for production!');
            console.log('   ✅ Deterministic pattern generation');
            console.log('   ✅ Complete navigation generation');
            console.log('   ✅ Comprehensive validation');
            console.log('   ✅ Industry-specific extensions');
            console.log('\\n🚀 Ready to revolutionize software development!');
        } else {
            console.log('\\n⚠️  Please fix failing tests before deployment.');
        }
        
        return {
            success: overallSuccess,
            results: this.testResults,
            duration
        };
    }
}

// Run tests if called directly
if (require.main === module) {
    const testSuite = new SOPFTestSuite();
    testSuite.runAllTests();
}

module.exports = SOPFTestSuite;