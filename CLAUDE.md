# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a browser-based chess game built with vanilla JavaScript, HTML, and CSS. The player controls white pieces, and the AI controls black pieces. The project uses custom SVG chess pieces and implements a chess engine with minimax algorithm and alpha-beta pruning.

## Project Structure

The codebase follows a three-file architecture:

- `index.html` - Contains the layout and board container
- `style.css` - Visual styles for the chessboard, pieces, highlights, and UI
- `chess.js` - Core game logic including:
  - Board state management
  - Move generation and validation
  - Legal move checking (including check/checkmate/stalemate detection)
  - AI engine with minimax + alpha-beta pruning
  - Time-limited search (AI must respond within 2 seconds)

## Chess Pieces

The repository includes 12 SVG files for chess pieces (6 white, 6 black):
- `white_king.svg`, `white_queen.svg`, `white_rook.svg`, `white_bishop.svg`, `white_knight.svg`, `white_pawn.svg`
- `black_king.svg`, `black_queen.svg`, `black_rook.svg`, `black_bishop.svg`, `black_knight.svg`, `black_pawn.svg`

All pieces use a 100×100 viewBox and are fully scalable. White pieces use #f0f0f0 fill with black outlines; black pieces use #303030 fill with white outlines.

## Game Requirements

- **Player interaction**: Click-and-drag or click-to-select/click-to-move
- **Valid move highlighting**: Show legal moves for selected pieces
- **Game state detection**: Check, checkmate, stalemate, illegal moves
- **AI constraints**:
  - Maximum 2 seconds per move
  - Piece values: Pawn=1, Knight=3, Bishop=3, Rook=5, Queen=9, King=infinity
  - Evaluation: Material balance + mobility
  - Search: Minimax with alpha-beta pruning, dynamic depth based on time limit
- **UI feedback**: Display current turn, game state, and valid moves
- **Game reset**: Automatic reset when game ends

## Development

Since this is a vanilla JS project with no build system:

- Open `index.html` directly in a browser to test
- No npm, build commands, or dependencies required
- Use browser DevTools for debugging
- The `chess_pieces_preview.html` file is a utility for previewing all SVG pieces

## Optional Features

The README mentions an optional difficulty slider that adjusts AI search time (0.5s easy, 1s medium, 2s hard).
