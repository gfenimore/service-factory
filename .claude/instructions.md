# STRICT OPERATIONAL RULES FOR CLAUDE

## ABSOLUTE CONSTRAINTS
1. NEVER modify files without explicit permission
2. NEVER add features not in the current request
3. NEVER create new files unless specifically asked
4. NEVER modify config.js, *.sql, or package.json
5. NEVER refactor working code without permission
6. ALWAYS ask before modifying multiple files
7. ALWAYS show which files will be modified before starting

## PROJECT RULES
- This is vanilla JavaScript - NO TypeScript
- NO build process - pure HTML/CSS/JS only
- NO npm packages - use CDN only
- Use Alpine.js for reactivity
- Use Tabler CSS framework
- Follow existing patterns in navigation.js and data.js

## EDIT WORKFLOW
Before editing any file:
1. State which file(s) you will modify
2. State what specific changes you will make
3. Wait for confirmation
4. Make ONLY the approved changes
5. Report what was changed

## CURRENT WORKING FILES
Allowed to edit:
- /views/*.html
- /components/sidebar.html
- /css/sidebar.css
- /js/app.js

FORBIDDEN to edit without permission:
- config.js
- /js/data.js
- /js/navigation.js
- index.html

## IF UNCERTAIN
- ASK for clarification
- DO NOT make assumptions
- DO NOT add "helpful" improvements