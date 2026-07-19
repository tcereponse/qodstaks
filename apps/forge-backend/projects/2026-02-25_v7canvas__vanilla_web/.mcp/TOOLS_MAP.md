# MCP Tools Map

## Project Architecture Tasks

### Level 1: Central (Gateway)
- **filesystem.read_file**: Read index.html, main.js, style.css
- **filesystem.write_file**: Write application entry points
- **style-validator.validate_css**: Validate global styles and design tokens

### Level 2: Transmission (Events/Sockets)
- **filesystem.list_directory**: Explore src/events/ structure
- **filesystem.read_file**: Read InteractionManager.js, NavigationService.js
- **canvas-parser.parse_interactions**: Parse Canvas interaction specifications

### Level 3: Substation (Business Logic)
- **canvas-parser.parse_canvas_json**: Parse Canvas JSON specifications
- **style-validator.map_styles**: Map Canvas styles to NextUI/Framer-Motion formats
- **canvas-parser.bind_interactions**: Generate interaction binding code

### Level 4: Microgrid (Data/Persistence)
- **sqlite.execute**: Create and query CanvasStore tables
- **sqlite.query**: Manage InteractionState and ThemeConfig data
- **filesystem.write_file**: Write data layer modules

### Level 5: EndUser (Frontend State)
- **filesystem.read_file**: Read component implementations
- **filesystem.write_file**: Write CanvasRenderer, CanvasButton components
- **style-validator.validate_component**: Validate component styles and props

## Development Workflows

### Component Development
1. **canvas-parser.parse_canvas_json** - Get component spec
2. **style-validator.map_styles** - Convert Canvas styles
3. **filesystem.write_file** - Create component file
4. **style-validator.validate_component** - Validate implementation

### Interaction Implementation
1. **canvas-parser.parse_interactions** - Parse interaction spec
2. **canvas-parser.bind_interactions** - Generate event handlers
3. **filesystem.write_file** - Update InteractionManager

### Performance Optimization
1. **sqlite.query** - Check bundle size metrics
2. **style-validator.optimize_css** - Optimize styles
3. **filesystem.read_file** - Analyze bundle composition

## Quality Assurance
- **style-validator.validate_accessibility** - WCAG 2.1 AA compliance
- **canvas-parser.validate_fidelity** - Pixel-perfect validation
- **sqlite.execute** - Log performance metrics

## Server Configurations

### canvas-parser Server
- **parse_canvas_json**: Parse Canvas JSON to component tree
- **parse_interactions**: Extract interaction specifications
- **bind_interactions**: Generate JavaScript event bindings
- **validate_fidelity**: Compare implementation to spec

### style-validator Server
- **validate_css**: Validate CSS against standards
- **map_styles**: Convert Canvas styles to framework formats
- **validate_component**: Validate component styling
- **validate_accessibility**: Check accessibility compliance
- **optimize_css**: Optimize CSS for performance

### filesystem Server
- Standard file operations for all architecture levels

### sqlite Server
- Data persistence for CanvasStore, InteractionState, ThemeConfig