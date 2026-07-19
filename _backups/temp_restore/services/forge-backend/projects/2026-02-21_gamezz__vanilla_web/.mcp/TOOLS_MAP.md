# MCP Tools Map - gamezz Project

## Project Architecture Overview

### Pentagon Architecture Layers:

**N1: Central (Gateway)**
- `index.html` - Main entry point
- Navigation & UI controllers

**N2: Transmission (Events)**
- Event bus, state management, API client

**N3: Substation (Logic)**
- Game management, search engine, image generation

**N4: Microgrid (Data)**
- Local storage, caching, data synchronization

**N5: EndUser (State)**
- User preferences, UI state, session management

## MCP Tools Mapping

### Filesystem Tools (Primary Development)

**File Operations:**
- `read_file` - Read HTML/CSS/JS files
- `write_file` - Create/update project files
- `list_directory` - Browse project structure
- `get_file_metadata` - Check file properties

**Project Structure Management:**
- Create/maintain Pentagon architecture layers
- Manage modular component structure
- Handle asset files (images, icons, fonts)

### SQLite Tools (Data Management)

**Database Operations:**
- `sqlite_query` - Execute SQL queries
- `sqlite_schema` - View/update database schema

**Game Data Management:**
- **Games Table**: CRUD operations for game entries
- **Collections Table**: User collection management
- **Metadata Tables**: Genres, platforms, ratings
- **Search Indexing**: Optimize search performance

**Data Models Implementation:**
```sql
-- Games table
CREATE TABLE games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  description TEXT,
  release_date DATE,
  developer TEXT,
  publisher TEXT,
  genre TEXT,
  platform TEXT,
  rating REAL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User collections
CREATE TABLE collections (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  name TEXT NOT NULL,
  description TEXT,
  game_ids TEXT, -- JSON array of game IDs
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Web Search Tools (Content Enrichment)

**Game Information Gathering:**
- `web_search` - Search for game metadata
- Find release dates, descriptions, ratings
- Source cover images and artwork
- Gather developer/publisher information

**Content Enrichment Workflow:**
1. Search for missing game information
2. Extract relevant metadata
3. Validate and format data
4. Update database records

## Development Workflows

### 1. Core Feature Development
```
Filesystem → Create/update HTML/CSS/JS files
SQLite → Implement data models and queries
```

### 2. Game Data Population
```
Web Search → Find game information
SQLite → Store structured data
Filesystem → Generate/update data files
```

### 3. Search Implementation
```
SQLite → Create search indexes
Filesystem → Implement search UI/UX
```

### 4. Image Management
```
Web Search → Find game images
Filesystem → Manage image assets
SQLite → Store image metadata
```

## Tool Integration Examples

### Adding a New Game:
1. Use `web_search` to find game details
2. Use `sqlite_query` to insert into database
3. Use `write_file` to update any related UI components

### Implementing Search Feature:
1. Use `sqlite_schema` to optimize search indexes
2. Use `read_file`/`write_file` for search UI
3. Use `sqlite_query` for search functionality

### Building Collections Feature:
1. Use `sqlite_query` for collection CRUD
2. Use `write_file` for collection UI components
3. Use `read_file` to integrate with existing code

## Environment Variables

Required for web-search server:
- `BING_SEARCH_API_KEY` - API key for Bing Search

## Notes

- All file paths should be absolute for MCP servers
- Database file will be created at `data/games.db`
- Project follows vanilla web stack (no frameworks)
- Pentagon architecture ensures modular separation
- Tools support both development and content population