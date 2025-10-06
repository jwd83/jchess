// Game state
let board = [];
let currentPlayer = 'white';
let selectedSquare = null;
let gameOver = false;
let moveHistory = [];

// Piece values for AI evaluation
const PIECE_VALUES = {
    'pawn': 1,
    'knight': 3,
    'bishop': 3,
    'rook': 5,
    'queen': 9,
    'king': 1000
};

// Initialize the board with starting position
function initBoard() {
    board = [
        [{type: 'rook', color: 'black'}, {type: 'knight', color: 'black'}, {type: 'bishop', color: 'black'}, {type: 'queen', color: 'black'}, {type: 'king', color: 'black'}, {type: 'bishop', color: 'black'}, {type: 'knight', color: 'black'}, {type: 'rook', color: 'black'}],
        [{type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}, {type: 'pawn', color: 'black'}],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [{type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}, {type: 'pawn', color: 'white'}],
        [{type: 'rook', color: 'white'}, {type: 'knight', color: 'white'}, {type: 'bishop', color: 'white'}, {type: 'queen', color: 'white'}, {type: 'king', color: 'white'}, {type: 'bishop', color: 'white'}, {type: 'knight', color: 'white'}, {type: 'rook', color: 'white'}]
    ];
    currentPlayer = 'white';
    selectedSquare = null;
    gameOver = false;
    moveHistory = [];
}

// Render the board
function renderBoard() {
    const chessboard = document.getElementById('chessboard');
    chessboard.innerHTML = '';

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
            square.dataset.row = row;
            square.dataset.col = col;

            const piece = board[row][col];
            if (piece) {
                const img = document.createElement('img');
                img.src = `${piece.color}_${piece.type}.svg`;
                img.className = 'piece';
                img.alt = `${piece.color} ${piece.type}`;
                square.appendChild(img);
            }

            square.addEventListener('click', () => handleSquareClick(row, col));
            chessboard.appendChild(square);
        }
    }

    updateDisplay();
}

// Handle square clicks
function handleSquareClick(row, col) {
    if (gameOver || currentPlayer === 'black') return;

    const square = board[row][col];

    // If no square is selected
    if (!selectedSquare) {
        if (square && square.color === currentPlayer) {
            selectedSquare = {row, col};
            highlightSquare(row, col);
            showValidMoves(row, col);
        }
    } else {
        // If clicking the same square, deselect
        if (selectedSquare.row === row && selectedSquare.col === col) {
            clearHighlights();
            selectedSquare = null;
        } else {
            // Try to move
            const moves = getValidMoves(selectedSquare.row, selectedSquare.col);
            const validMove = moves.find(m => m.row === row && m.col === col);

            if (validMove) {
                makeMove(selectedSquare.row, selectedSquare.col, row, col);
                clearHighlights();
                selectedSquare = null;

                if (!gameOver) {
                    // AI's turn
                    setTimeout(() => {
                        if (currentPlayer === 'black') {
                            makeAIMove();
                        }
                    }, 300);
                }
            } else if (square && square.color === currentPlayer) {
                // Select different piece
                clearHighlights();
                selectedSquare = {row, col};
                highlightSquare(row, col);
                showValidMoves(row, col);
            } else {
                clearHighlights();
                selectedSquare = null;
            }
        }
    }
}

// Highlight selected square
function highlightSquare(row, col) {
    const squares = document.querySelectorAll('.square');
    const index = row * 8 + col;
    squares[index].classList.add('selected');
}

// Show valid moves
function showValidMoves(row, col) {
    const moves = getValidMoves(row, col);
    moves.forEach(move => {
        const squares = document.querySelectorAll('.square');
        const index = move.row * 8 + move.col;
        squares[index].classList.add('valid-move');
        if (board[move.row][move.col]) {
            squares[index].classList.add('has-piece');
        }
    });
}

// Clear highlights
function clearHighlights() {
    document.querySelectorAll('.square').forEach(square => {
        square.classList.remove('selected', 'valid-move', 'has-piece');
    });
}

// Get all possible moves for a piece (without checking if they leave king in check)
function getPossibleMoves(row, col) {
    const piece = board[row][col];
    if (!piece) return [];

    const moves = [];

    switch (piece.type) {
        case 'pawn':
            const direction = piece.color === 'white' ? -1 : 1;
            const startRow = piece.color === 'white' ? 6 : 1;

            // Move forward one square
            if (!board[row + direction]?.[col]) {
                moves.push({row: row + direction, col});
            }

            // Move forward two squares from starting position
            if (row === startRow && !board[row + direction]?.[col] && !board[row + 2 * direction]?.[col]) {
                moves.push({row: row + 2 * direction, col});
            }

            // Capture diagonally
            [-1, 1].forEach(dc => {
                const newRow = row + direction;
                const newCol = col + dc;
                if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (target && target.color !== piece.color) {
                        moves.push({row: newRow, col: newCol});
                    }
                }
            });
            break;

        case 'knight':
            const knightMoves = [
                [-2, -1], [-2, 1], [-1, -2], [-1, 2],
                [1, -2], [1, 2], [2, -1], [2, 1]
            ];
            knightMoves.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        moves.push({row: newRow, col: newCol});
                    }
                }
            });
            break;

        case 'bishop':
            const bishopDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
            bishopDirections.forEach(([dr, dc]) => {
                let newRow = row + dr;
                let newCol = col + dc;
                while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (!target) {
                        moves.push({row: newRow, col: newCol});
                    } else {
                        if (target.color !== piece.color) {
                            moves.push({row: newRow, col: newCol});
                        }
                        break;
                    }
                    newRow += dr;
                    newCol += dc;
                }
            });
            break;

        case 'rook':
            const rookDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            rookDirections.forEach(([dr, dc]) => {
                let newRow = row + dr;
                let newCol = col + dc;
                while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (!target) {
                        moves.push({row: newRow, col: newCol});
                    } else {
                        if (target.color !== piece.color) {
                            moves.push({row: newRow, col: newCol});
                        }
                        break;
                    }
                    newRow += dr;
                    newCol += dc;
                }
            });
            break;

        case 'queen':
            const queenDirections = [
                [-1, -1], [-1, 0], [-1, 1],
                [0, -1], [0, 1],
                [1, -1], [1, 0], [1, 1]
            ];
            queenDirections.forEach(([dr, dc]) => {
                let newRow = row + dr;
                let newCol = col + dc;
                while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (!target) {
                        moves.push({row: newRow, col: newCol});
                    } else {
                        if (target.color !== piece.color) {
                            moves.push({row: newRow, col: newCol});
                        }
                        break;
                    }
                    newRow += dr;
                    newCol += dc;
                }
            });
            break;

        case 'king':
            const kingMoves = [
                [-1, -1], [-1, 0], [-1, 1],
                [0, -1], [0, 1],
                [1, -1], [1, 0], [1, 1]
            ];
            kingMoves.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const target = board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        moves.push({row: newRow, col: newCol});
                    }
                }
            });
            break;
    }

    return moves;
}

// Get valid moves (legal moves that don't leave king in check)
function getValidMoves(row, col) {
    const piece = board[row][col];
    if (!piece) return [];

    const possibleMoves = getPossibleMoves(row, col);
    const validMoves = [];

    for (const move of possibleMoves) {
        // Simulate the move
        const originalPiece = board[move.row][move.col];
        board[move.row][move.col] = piece;
        board[row][col] = null;

        // Check if king is in check after this move
        if (!isInCheck(piece.color)) {
            validMoves.push(move);
        }

        // Undo the move
        board[row][col] = piece;
        board[move.row][move.col] = originalPiece;
    }

    return validMoves;
}

// Check if a player's king is in check
function isInCheck(color) {
    // Find the king
    let kingPos = null;
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.type === 'king' && piece.color === color) {
                kingPos = {row, col};
                break;
            }
        }
        if (kingPos) break;
    }

    if (!kingPos) return false;

    // Check if any opponent piece can attack the king
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.color !== color) {
                const moves = getPossibleMoves(row, col);
                if (moves.some(m => m.row === kingPos.row && m.col === kingPos.col)) {
                    return true;
                }
            }
        }
    }

    return false;
}

// Check if player has any valid moves
function hasValidMoves(color) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.color === color) {
                if (getValidMoves(row, col).length > 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Make a move
function makeMove(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];

    // Pawn promotion
    if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
        piece.type = 'queen';
    }

    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = null;

    moveHistory.push({fromRow, fromCol, toRow, toCol, piece});

    // Check game state
    currentPlayer = currentPlayer === 'white' ? 'black' : 'white';

    if (isInCheck(currentPlayer)) {
        if (!hasValidMoves(currentPlayer)) {
            // Checkmate
            gameOver = true;
            const winner = currentPlayer === 'white' ? 'Black' : 'White';
            document.getElementById('statusDisplay').textContent = `Checkmate! ${winner} wins!`;
        } else {
            document.getElementById('statusDisplay').textContent = 'Check!';
        }
    } else if (!hasValidMoves(currentPlayer)) {
        // Stalemate
        gameOver = true;
        document.getElementById('statusDisplay').textContent = 'Stalemate! Draw.';
    } else {
        document.getElementById('statusDisplay').textContent = '';
    }

    renderBoard();
}

// Evaluate board position for AI
function evaluateBoard() {
    let score = 0;

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece) {
                const value = PIECE_VALUES[piece.type];
                const mobility = getPossibleMoves(row, col).length * 0.1;

                if (piece.color === 'black') {
                    score += value + mobility;
                } else {
                    score -= value + mobility;
                }
            }
        }
    }

    return score;
}

// Get all valid moves for a color
function getAllValidMoves(color) {
    const allMoves = [];

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.color === color) {
                const moves = getValidMoves(row, col);
                moves.forEach(move => {
                    allMoves.push({
                        fromRow: row,
                        fromCol: col,
                        toRow: move.row,
                        toCol: move.col
                    });
                });
            }
        }
    }

    return allMoves;
}

// Minimax with alpha-beta pruning
function minimax(depth, alpha, beta, maximizingPlayer, startTime, timeLimit) {
    // Check time limit
    if (Date.now() - startTime > timeLimit) {
        return {score: evaluateBoard(), move: null};
    }

    // Check terminal conditions
    if (depth === 0) {
        return {score: evaluateBoard(), move: null};
    }

    const color = maximizingPlayer ? 'black' : 'white';

    if (!hasValidMoves(color)) {
        if (isInCheck(color)) {
            // Checkmate
            return {score: maximizingPlayer ? -10000 : 10000, move: null};
        } else {
            // Stalemate
            return {score: 0, move: null};
        }
    }

    const moves = getAllValidMoves(color);
    let bestMove = null;

    if (maximizingPlayer) {
        let maxScore = -Infinity;

        for (const move of moves) {
            // Make move
            const capturedPiece = board[move.toRow][move.toCol];
            const piece = board[move.fromRow][move.fromCol];
            board[move.toRow][move.toCol] = piece;
            board[move.fromRow][move.fromCol] = null;

            const result = minimax(depth - 1, alpha, beta, false, startTime, timeLimit);

            // Undo move
            board[move.fromRow][move.fromCol] = piece;
            board[move.toRow][move.toCol] = capturedPiece;

            if (result.score > maxScore) {
                maxScore = result.score;
                bestMove = move;
            }

            alpha = Math.max(alpha, result.score);
            if (beta <= alpha) {
                break; // Beta cutoff
            }
        }

        return {score: maxScore, move: bestMove};
    } else {
        let minScore = Infinity;

        for (const move of moves) {
            // Make move
            const capturedPiece = board[move.toRow][move.toCol];
            const piece = board[move.fromRow][move.fromCol];
            board[move.toRow][move.toCol] = piece;
            board[move.fromRow][move.fromCol] = null;

            const result = minimax(depth - 1, alpha, beta, true, startTime, timeLimit);

            // Undo move
            board[move.fromRow][move.fromCol] = piece;
            board[move.toRow][move.toCol] = capturedPiece;

            if (result.score < minScore) {
                minScore = result.score;
                bestMove = move;
            }

            beta = Math.min(beta, result.score);
            if (beta <= alpha) {
                break; // Alpha cutoff
            }
        }

        return {score: minScore, move: bestMove};
    }
}

// Make AI move
function makeAIMove() {
    const startTime = Date.now();
    const timeLimit = 2000; // 2 seconds max

    let bestMove = null;
    let depth = 1;

    // Iterative deepening
    while (Date.now() - startTime < timeLimit * 0.8) {
        const result = minimax(depth, -Infinity, Infinity, true, startTime, timeLimit);

        if (result.move) {
            bestMove = result.move;
        }

        // If we're running out of time or reached a good depth, stop
        if (Date.now() - startTime > timeLimit * 0.7 || depth >= 4) {
            break;
        }

        depth++;
    }

    if (bestMove) {
        makeMove(bestMove.fromRow, bestMove.fromCol, bestMove.toRow, bestMove.toCol);
    }
}

// Update display
function updateDisplay() {
    const turnDisplay = document.getElementById('turnDisplay');
    if (gameOver) {
        turnDisplay.textContent = 'Game Over';
    } else {
        turnDisplay.textContent = `${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)}'s Turn`;
    }

    // Highlight king if in check
    document.querySelectorAll('.square').forEach(square => {
        square.classList.remove('check');
    });

    if (isInCheck(currentPlayer) && !gameOver) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.type === 'king' && piece.color === currentPlayer) {
                    const squares = document.querySelectorAll('.square');
                    const index = row * 8 + col;
                    squares[index].classList.add('check');
                }
            }
        }
    }
}

// Reset game
document.getElementById('resetButton').addEventListener('click', () => {
    initBoard();
    renderBoard();
});

// Initialize game
initBoard();
renderBoard();
