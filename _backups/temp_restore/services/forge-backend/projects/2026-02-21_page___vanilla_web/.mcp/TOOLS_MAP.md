# MCP Tools Map

## Project: Tiger IA Landing Page

### Development Tasks

#### File Management
- **filesystem.read** - Read HTML/CSS/JS files for analysis
- **filesystem.write** - Create/update project files
- **filesystem.list** - Browse project structure
- **filesystem.remove** - Delete unused files

#### Database Operations (for future extensions)
- **postgres.query** - Query user analytics or content data
- **postgres.execute** - Update database records

#### Research & Competitive Analysis
- **web-search.search** - Research competitor landing pages
- **web-search.search** - Find design inspiration and trends

### Specific Use Cases

1. **Initial Setup**
   - filesystem.write - Create index.html, style.css, script.js
   - filesystem.write - Create project structure

2. **Content Development**
   - filesystem.read - Review existing content
   - web-search.search - Research tiger-themed design elements
   - filesystem.write - Update HTML content

3. **Styling & Design**
   - filesystem.read - Analyze current CSS
   - web-search.search - Find modern CSS techniques
   - filesystem.write - Update styles

4. **Interactive Features**
   - filesystem.read - Review JavaScript logic
   - filesystem.write - Add animations and interactivity

5. **Performance Optimization**
   - filesystem.read - Check file sizes and structure
   - filesystem.write - Optimize code for <100ms load time

6. **Responsive Design Testing**
   - filesystem.read - Review media queries
   - filesystem.write - Update responsive breakpoints

### Pentagone Architecture Mapping

- **Niveau 5 (EndUser/UI)**: filesystem operations on index.html
- **Niveau 4 (Microgrid/Styling)**: filesystem operations on style.css
- **Niveau 3 (Substation/Logic)**: filesystem operations on script.js
- **Niveau 2 (Transmission/Events)**: JavaScript testing via filesystem
- **Niveau 1 (Central/System)**: Deployment configuration files