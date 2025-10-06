Create a JavaScript chess game with a simple AI opponent that uses my existing SVG chess pieces.

Requirements:

Use only vanilla JavaScript, HTML, and CSS (no external frameworks).

Render the board as an 8×8 grid using the SVG pieces I already have (white_king.svg, black_queen.svg, etc.).

Allow the human player to play as white by clicking and dragging or clicking squares to move pieces.

The AI plays as black and uses a simple chess engine.

The AI should evaluate moves using:

Piece values (Pawn=1, Knight/Bishop=3, Rook=5, Queen=9, King=∞).

Basic position evaluation (material balance + mobility).

Limit the AI’s search depth dynamically based on time — it must never spend more than 2 seconds per move.

Use minimax with alpha-beta pruning, stopping early if the time limit is reached.

Display whose turn it is and highlight valid moves.

Detect and handle check, checkmate, stalemate, and illegal moves.

The game should reset when it ends.

Organize the code cleanly:

index.html → layout and board container

style.css → visual styles for board and highlights

chess.js → logic for board state, move generation, and AI

Optional (if time):

Add a difficulty slider that adjusts the AI’s search time (e.g., 0.5s easy, 1s medium, 2s hard).

The result should be a fully playable browser-based chess game using my SVG pieces, with a reasonably fast and human-like AI.