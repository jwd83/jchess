# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

jchess2 is a browser-based chess game built with vanilla JavaScript, HTML, and CSS. It features a human vs AI gameplay experience where the player (white) faces off against a JavaScript-powered chess engine (black) that uses minimax with alpha-beta pruning.

## Development Commands

### Running the Game
```bash
# Open the game in browser (Windows)
start index.html

# Or use Python's built-in server for local development
python -m http.server 8000
# Then navigate to http://localhost:8000
```

### Previewing Chess Pieces
```bash
# Open the SVG pieces preview page
start chess_pieces_preview.html
```

### Version Control
```bash
# Check repository status
git status

# Stage and commit changes
git add .
git commit -m "Description of changes"

# Push to remote
git push origin master
```

## Code Architecture

### Project Structure
The codebase follows a simple, clean architecture optimized for browser-based chess gameplay:

- **`index.html`** - Main game container and HTML structure
- **`style.css`** - Visual styling for the chessboard, pieces, and UI (to be created)
- **`chess.js`** - Core game logic including:
  - Board state management
  - Move generation and validation
  - AI engine with minimax + alpha-beta pruning
  - Game state detection (check, checkmate, stalemate)

### Asset Organization
- **SVG Chess Pieces**: 12 scalable vector graphics (6 white + 6 black pieces)
  - Consistent 100×100 viewBox for perfect scaling
  - White pieces: #f0f0f0 fill with black outlines
  - Black pieces: #303030 fill with white outlines
  - Files: `{color}_{piece}.svg` (e.g., `white_king.svg`, `black_pawn.svg`)

### Key Implementation Details

#### Chess Engine Specifications
- **AI Difficulty**: Time-based search depth (max 2 seconds per move)
- **Evaluation Function**: 
  - Piece values: Pawn=1, Knight/Bishop=3, Rook=5, Queen=9, King=∞
  - Position evaluation includes material balance and mobility
- **Search Algorithm**: Minimax with alpha-beta pruning and time cutoff

#### User Interface Requirements
- Click-and-drag or click-to-select piece movement
- Visual highlighting of valid moves
- Turn indicator display
- Game state notifications (check, checkmate, stalemate)
- Auto-reset functionality when games end

## Development Guidelines

### Asset Usage
- Always reference SVG pieces by their exact filenames
- Pieces scale perfectly at any size due to vector format
- Use CSS for responsive board sizing and piece positioning

### Code Organization Principles
- Keep vanilla JavaScript - no external frameworks
- Separate concerns: HTML structure, CSS styling, JS logic
- Implement clean interfaces between game logic and UI
- Ensure AI move generation is non-blocking with proper time limits

### Performance Considerations
- AI must respect the 2-second maximum move time
- Implement proper alpha-beta pruning for efficient search
- Consider move ordering optimizations for better pruning
- Use requestAnimationFrame for smooth UI animations

### Game Logic Implementation
- Follow standard chess rules and notation
- Implement all special moves (castling, en passant, promotion)
- Validate all moves before execution
- Maintain proper game state throughout play

## File Naming Conventions
- HTML files: lowercase with descriptive names
- CSS files: match corresponding HTML file names  
- JavaScript files: descriptive, functional names
- SVG assets: `{color}_{piece}.svg` format (existing standard)

## Development Workflow
1. Make changes to HTML/CSS/JS files
2. Test in browser by opening `index.html`
3. Use `chess_pieces_preview.html` to verify SVG asset integration
4. Commit changes with descriptive messages
5. The game runs entirely client-side - no build process required