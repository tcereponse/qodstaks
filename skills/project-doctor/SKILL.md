# Project Doctor Skill

## Description
Automatically diagnose and fix common project issues before launching.

## Capabilities
- Detect missing scripts in package.json
- Create missing script files (dev.js, build.js, etc.)
- Fix dependency issues
- Detect project type (React, Vue, Node.js, etc.)
- Auto-configure development server
- Fix common errors

## Usage

Tiger IA will automatically use this skill when:
- User tries to launch a project with `lance [project]`
- Project has errors or missing files
- `npm start` fails

## Workflow

1. **Scan Project**
   - Check package.json
   - Detect project type
   - List available scripts

2. **Diagnose Issues**
   - Missing scripts
   - Missing files
   - Broken dependencies
   - Configuration errors

3. **Auto-Fix**
   - Create missing scripts
   - Generate missing files
   - Install dependencies
   - Fix configuration

4. **Launch**
   - Start development server
   - Open browser
   - Monitor for errors

## Examples

### Example 1: Missing start script
```
User: lance tigeria-dashboard
Tiger IA: 
  🔍 Scanning project...
  ⚠️  Missing: npm script "start"
  ⚠️  Missing: scripts/dev.js
  
  🔧 Auto-fixing...
  ✅ Created scripts/dev.js
  ✅ Added "start" script to package.json
  
  🚀 Launching...
  ✅ Server started on http://localhost:3000
```

### Example 2: Missing dependencies
```
User: lance mon-app-react
Tiger IA:
  🔍 Scanning project...
  ⚠️  Missing: node_modules/
  
  🔧 Installing dependencies...
  ✅ npm install completed
  
  🚀 Launching...
  ✅ Server started on http://localhost:3000
```

## Auto-Fix Capabilities

### 1. Missing Scripts
Creates appropriate scripts based on project type:
- React: `react-scripts start`
- Vue: `vue-cli-service serve`
- Vite: `vite`
- Node.js: Custom HTTP server

### 2. Missing Files
Generates missing files:
- `scripts/dev.js` - Development server
- `scripts/build.js` - Build script
- `.env` - Environment variables
- `index.html` - Entry point

### 3. Configuration
Auto-configures:
- Port selection (3000, 8080, etc.)
- MIME types
- CORS settings
- Hot reload

### 4. Dependencies
Handles:
- Missing node_modules
- Outdated packages
- Peer dependencies

## Integration

This skill is integrated into:
- `src/direct-ai-client.js` - Chat responses
- `src/project-launcher.js` - Project launching
- `bin/tigercliw-tui.js` - TUI interface

## Configuration

No configuration needed - works automatically!

## Error Handling

If auto-fix fails:
1. Show detailed error message
2. Suggest manual fix
3. Provide documentation link

## Future Enhancements

- [ ] Detect and fix TypeScript errors
- [ ] Auto-update outdated dependencies
- [ ] Fix ESLint errors
- [ ] Optimize build configuration
- [ ] Detect and fix security vulnerabilities
