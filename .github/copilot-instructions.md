# Copilot Instructions for service-factory

## Project Architecture & Structure
- **Major Components:**
  - `app.js`, `js/`, `components/`, `views/`, and `css/` form a modular web app. Each view in `views/` is paired with logic in `js/` and styles in `css/`.
  - No backend code in this repo; all logic is client-side JavaScript.
- **Configuration:**
  - Use `config.js` for runtime configuration. Never hardcode paths—always use config or environment variables.
  - Path management is critical: all pipeline/tool paths must be referenced via configuration, not hardcoded strings.

## Developer Workflows
- **Build:** `npm run build`
- **Development:** `npm run dev`
- **Type Check:** `npm run type-check`
- **Lint:** `npm run lint`
- **No test scripts or test files detected.**

## Project-Specific Conventions
- **Path Management:**
  - Never hardcode `.pipeline` or factory tool paths. Use configuration-based access (see `CLAUDE.md`).
  - Use logical names for tools, not physical paths.
  - All pipeline paths are managed in a single config file (see `pipeline-config.js` if present).
- **Component Patterns:**
  - Views in `views/` are HTML only; logic is in `js/` and styles in `css/`.
  - Sidebar is a reusable component (`components/sidebar.html`, styled by `css/sidebar.css`).
- **Business-Driven Development:**
  - All features must be traceable to business requirements (see CLAUDE.md principles).
  - Use numbered references for communication and PRs.
  - Wireframes/lo-fi visuals precede implementation.

## Integration Points & External Dependencies
- **No backend or API integration detected.**
- **No external service calls in codebase.**
- **All dependencies managed via npm (see `package.json`).**

## Examples
- To add a new view: create an HTML file in `views/`, add logic in `js/`, and style in `css/`.
- To reference a pipeline tool: use config access, e.g., `config.getPath('tool-name')`.

## Key Files & Directories
- `CLAUDE.md`: Project rules, path management, business principles.
- `config.js`: Runtime configuration.
- `components/`, `views/`, `js/`, `css/`: Main app structure.

---
**Always confirm requirements and follow business-first principles. Never hardcode paths. Reference CLAUDE.md for critical rules.**
