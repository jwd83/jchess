// JChess2 - Complete Chess Game Implementation
// Features: Full chess rules, AI with minimax + alpha-beta pruning, responsive UI

class ChessGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'white';
        this.gameState = 'playing'; // 'playing', 'check', 'checkmate', 'stalemate', 'draw'
        this.selectedSquare = null;
        this.validMoves = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameHistory = [];
        this.aiThinkingTime = 1000; // Default 1 second
        this.isAIThinking = false;
        
        // Initialize the game
        this.initializeBoard();
        this.initializeUI();
        this.startNewGame();
    }
    
    initializeBoard() {
        // Create 8x8 board
        for (let row = 0; row < 8; row++) {
            this.board[row] = [];
            for (let col = 0; col < 8; col++) {
                this.board[row][col] = null;
            }
        }
        
        // Set up initial position
        const initialSetup = [
            ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'],
            ['pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn'],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ['pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn', 'pawn'],
            ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook']
        ];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (initialSetup[row][col]) {
                    const color = row < 2 ? 'black' : 'white';
                    this.board[row][col] = {
                        type: initialSetup[row][col],
                        color: color,
                        hasMoved: false
                    };
                }
            }
        }
    }
    
    initializeUI() {
        const chessboard = document.getElementById('chessboard');
        chessboard.innerHTML = '';
        
        // Create squares
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                // Add click event listener
                square.addEventListener('click', (e) => this.handleSquareClick(row, col, e));
                
                chessboard.appendChild(square);
            }
        }
        
        // Add event listeners for game controls
        document.getElementById('new-game-btn').addEventListener('click', () => this.startNewGame());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.aiThinkingTime = parseFloat(e.target.value) * 1000;
        });
        
        this.updateUI();
    }
    
    startNewGame() {
        this.initializeBoard();
        this.currentPlayer = 'white';
        this.gameState = 'playing';
        this.selectedSquare = null;
        this.validMoves = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameHistory = [];
        this.isAIThinking = false;
        this.updateUI();
        this.updateGameStatus('Game started. White to move.');
    }
    
    updateUI() {
        const squares = document.querySelectorAll('.square');
        
        squares.forEach((square) => {
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            const piece = this.board[row][col];
            
            // Clear square
            square.innerHTML = '';
            square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
            
            // Add piece if exists
            if (piece) {
                const img = document.createElement('img');
                img.src = `${piece.color}_${piece.type}.svg`;
                img.className = 'piece';
                img.alt = `${piece.color} ${piece.type}`;
                img.draggable = false;
                square.appendChild(img);
            }
        });
        
        // Update turn indicator
        document.getElementById('current-turn').textContent = 
            `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} to move`;
        
        // Update captured pieces
        this.updateCapturedPieces();
        
        // Highlight selected square and valid moves
        this.highlightSquares();
    }
    
    updateCapturedPieces() {
        const whiteCaptured = document.getElementById('white-captured');
        const blackCaptured = document.getElementById('black-captured');
        
        whiteCaptured.innerHTML = '';
        blackCaptured.innerHTML = '';
        
        this.capturedPieces.white.forEach(piece => {
            const img = document.createElement('img');
            img.src = `white_${piece}.svg`;
            img.className = 'captured-piece';
            img.alt = `white ${piece}`;
            whiteCaptured.appendChild(img);
        });
        
        this.capturedPieces.black.forEach(piece => {
            const img = document.createElement('img');
            img.src = `black_${piece}.svg`;
            img.className = 'captured-piece';
            img.alt = `black ${piece}`;
            blackCaptured.appendChild(img);
        });
    }
    
    highlightSquares() {
        const squares = document.querySelectorAll('.square');
        
        squares.forEach(square => {
            square.classList.remove('selected', 'valid-move', 'valid-capture');
        });
        
        if (this.selectedSquare) {
            const selectedEl = document.querySelector(`[data-row="${this.selectedSquare.row}"][data-col="${this.selectedSquare.col}"]`);
            selectedEl.classList.add('selected');
            
            this.validMoves.forEach(move => {
                const targetEl = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
                if (move.isCapture) {
                    targetEl.classList.add('valid-capture');
                } else {
                    targetEl.classList.add('valid-move');
                }
            });
        }
    }
    
    handleSquareClick(row, col, event) {
        if (this.gameState !== 'playing' || this.isAIThinking) return;
        if (this.currentPlayer !== 'white') return; // Only allow human player moves
        
        const piece = this.board[row][col];
        
        // If no square is selected
        if (!this.selectedSquare) {
            if (piece && piece.color === 'white') {
                this.selectedSquare = { row, col };
                this.validMoves = this.getValidMoves(row, col);
                this.highlightSquares();
            }
            return;
        }
        
        // If clicking the same square, deselect
        if (this.selectedSquare.row === row && this.selectedSquare.col === col) {
            this.selectedSquare = null;
            this.validMoves = [];
            this.highlightSquares();
            return;
        }
        
        // Check if this is a valid move
        const validMove = this.validMoves.find(move => move.row === row && move.col === col);
        if (validMove) {
            this.makeMove(this.selectedSquare, { row, col });
        } else if (piece && piece.color === 'white') {
            // Select a different piece
            this.selectedSquare = { row, col };
            this.validMoves = this.getValidMoves(row, col);
            this.highlightSquares();
        } else {
            // Invalid move, deselect
            this.selectedSquare = null;
            this.validMoves = [];
            this.highlightSquares();
        }
    }
    
    makeMove(from, to) {
        const piece = this.board[from.row][from.col];
        const targetPiece = this.board[to.row][to.col];
        
        // Record move in history
        const move = {
            from: { ...from },
            to: { ...to },
            piece: { ...piece },
            capturedPiece: targetPiece ? { ...targetPiece } : null,
            gameState: this.gameState
        };
        
        // Handle captures
        if (targetPiece) {
            this.capturedPieces[targetPiece.color].push(targetPiece.type);
        }
        
        // Make the move
        this.board[to.row][to.col] = piece;
        this.board[from.row][from.col] = null;
        piece.hasMoved = true;
        
        // Handle pawn promotion
        if (piece.type === 'pawn' && (to.row === 0 || to.row === 7)) {
            piece.type = 'queen'; // Auto-promote to queen
        }
        
        // Handle castling
        if (piece.type === 'king' && Math.abs(to.col - from.col) === 2) {
            // King-side castling
            if (to.col === 6) {
                const rook = this.board[from.row][7];
                this.board[from.row][5] = rook;
                this.board[from.row][7] = null;
                rook.hasMoved = true;
            }
            // Queen-side castling
            else if (to.col === 2) {
                const rook = this.board[from.row][0];
                this.board[from.row][3] = rook;
                this.board[from.row][0] = null;
                rook.hasMoved = true;
            }
        }
        
        this.gameHistory.push(move);
        
        // Clear selection
        this.selectedSquare = null;
        this.validMoves = [];
        
        // Switch players
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        // Check game state
        this.checkGameState();
        
        // Update UI
        this.updateUI();
        
        // If it's AI's turn and game is still playing
        if (this.currentPlayer === 'black' && this.gameState === 'playing') {
            setTimeout(() => this.makeAIMove(), 500);
        }
    }
    
    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        let moves = [];
        
        switch (piece.type) {
            case 'pawn':
                moves = this.getPawnMoves(row, col, piece.color);
                break;
            case 'rook':
                moves = this.getRookMoves(row, col, piece.color);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col, piece.color);
                break;
            case 'bishop':
                moves = this.getBishopMoves(row, col, piece.color);
                break;
            case 'queen':
                moves = [...this.getRookMoves(row, col, piece.color), ...this.getBishopMoves(row, col, piece.color)];
                break;
            case 'king':
                moves = this.getKingMoves(row, col, piece.color);
                break;
        }
        
        // Filter out moves that would put own king in check
        return moves.filter(move => !this.wouldBeInCheck(piece.color, { row, col }, move));
    }
    
    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;
        
        // Move forward one square
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col, isCapture: false });
            
            // Move forward two squares from starting position
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col, isCapture: false });
            }
        }
        
        // Capture diagonally
        [-1, 1].forEach(colOffset => {
            const newRow = row + direction;
            const newCol = col + colOffset;
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (targetPiece && targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol, isCapture: true });
                }
            }
        });
        
        return moves;
    }
    
    getRookMoves(row, col, color) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        
        directions.forEach(([dRow, dCol]) => {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dRow;
                const newCol = col + i * dCol;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol, isCapture: false });
                } else {
                    if (targetPiece.color !== color) {
                        moves.push({ row: newRow, col: newCol, isCapture: true });
                    }
                    break;
                }
            }
        });
        
        return moves;
    }
    
    getKnightMoves(row, col, color) {
        const moves = [];
        const knightMoves = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        
        knightMoves.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol, isCapture: false });
                } else if (targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol, isCapture: true });
                }
            }
        });
        
        return moves;
    }
    
    getBishopMoves(row, col, color) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        directions.forEach(([dRow, dCol]) => {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dRow;
                const newCol = col + i * dCol;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol, isCapture: false });
                } else {
                    if (targetPiece.color !== color) {
                        moves.push({ row: newRow, col: newCol, isCapture: true });
                    }
                    break;
                }
            }
        });
        
        return moves;
    }
    
    getKingMoves(row, col, color) {
        const moves = [];
        const directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
        
        directions.forEach(([dRow, dCol]) => {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol, isCapture: false });
                } else if (targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol, isCapture: true });
                }
            }
        });
        
        // Castling
        const king = this.board[row][col];
        if (!king.hasMoved && !this.isInCheck(color)) {
            // King-side castling
            const kingSideRook = this.board[row][7];
            if (kingSideRook && !kingSideRook.hasMoved && 
                !this.board[row][5] && !this.board[row][6] &&
                !this.wouldBeInCheck(color, {row, col}, {row, col: 5}) &&
                !this.wouldBeInCheck(color, {row, col}, {row, col: 6})) {
                moves.push({ row, col: 6, isCapture: false, isCastling: true });
            }
            
            // Queen-side castling
            const queenSideRook = this.board[row][0];
            if (queenSideRook && !queenSideRook.hasMoved && 
                !this.board[row][1] && !this.board[row][2] && !this.board[row][3] &&
                !this.wouldBeInCheck(color, {row, col}, {row, col: 2}) &&
                !this.wouldBeInCheck(color, {row, col}, {row, col: 3})) {
                moves.push({ row, col: 2, isCapture: false, isCastling: true });
            }
        }
        
        return moves;
    }
    
    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }
    
    isInCheck(color) {
        const king = this.findKing(color);
        if (!king) return false;
        
        // Check if any opponent piece can attack the king
        const opponentColor = color === 'white' ? 'black' : 'white';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = this.getValidMovesIgnoringCheck(row, col);
                    if (moves.some(move => move.row === king.row && move.col === king.col)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    getValidMovesIgnoringCheck(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        switch (piece.type) {
            case 'pawn':
                return this.getPawnMoves(row, col, piece.color);
            case 'rook':
                return this.getRookMoves(row, col, piece.color);
            case 'knight':
                return this.getKnightMoves(row, col, piece.color);
            case 'bishop':
                return this.getBishopMoves(row, col, piece.color);
            case 'queen':
                return [...this.getRookMoves(row, col, piece.color), ...this.getBishopMoves(row, col, piece.color)];
            case 'king':
                // For check detection, don't include castling moves
                const moves = [];
                const directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
                
                directions.forEach(([dRow, dCol]) => {
                    const newRow = row + dRow;
                    const newCol = col + dCol;
                    
                    if (this.isValidPosition(newRow, newCol)) {
                        const targetPiece = this.board[newRow][newCol];
                        if (!targetPiece || targetPiece.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol, isCapture: !!targetPiece });
                        }
                    }
                });
                
                return moves;
            default:
                return [];
        }
    }
    
    wouldBeInCheck(color, from, to) {
        // Make a temporary move
        const originalPiece = this.board[to.row][to.col];
        const movingPiece = this.board[from.row][from.col];
        
        this.board[to.row][to.col] = movingPiece;
        this.board[from.row][from.col] = null;
        
        const inCheck = this.isInCheck(color);
        
        // Restore the board
        this.board[from.row][from.col] = movingPiece;
        this.board[to.row][to.col] = originalPiece;
        
        return inCheck;
    }
    
    checkGameState() {
        const inCheck = this.isInCheck(this.currentPlayer);
        const hasValidMoves = this.hasValidMoves(this.currentPlayer);
        
        if (inCheck) {
            if (!hasValidMoves) {
                this.gameState = 'checkmate';
                const winner = this.currentPlayer === 'white' ? 'Black' : 'White';
                this.updateGameStatus(`Checkmate! ${winner} wins!`);
                this.showGameOverModal(`Checkmate!`, `${winner} wins the game!`);
            } else {
                this.gameState = 'check';
                this.updateGameStatus(`${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} is in check!`);
                this.highlightKingInCheck();
            }
        } else if (!hasValidMoves) {
            this.gameState = 'stalemate';
            this.updateGameStatus('Stalemate! The game is a draw.');
            this.showGameOverModal('Stalemate!', 'The game ends in a draw.');
        } else {
            this.gameState = 'playing';
            this.updateGameStatus(`${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} to move.`);
        }
    }
    
    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    if (validMoves.length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    highlightKingInCheck() {
        const king = this.findKing(this.currentPlayer);
        if (king) {
            const kingSquare = document.querySelector(`[data-row="${king.row}"][data-col="${king.col}"]`);
            kingSquare.classList.add('in-check');
            setTimeout(() => {
                kingSquare.classList.remove('in-check');
            }, 2000);
        }
    }
    
    updateGameStatus(message) {
        document.getElementById('status-message').textContent = message;
    }
    
    showGameOverModal(title, message) {
        const modal = document.createElement('div');
        modal.className = 'game-over-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h2>${title}</h2>
                <p>${message}</p>
                <div class="modal-buttons">
                    <button class="btn" onclick="this.closest('.game-over-modal').remove(); game.startNewGame();">New Game</button>
                    <button class="btn btn-secondary" onclick="this.closest('.game-over-modal').remove();">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    // AI Implementation
    async makeAIMove() {
        if (this.gameState !== 'playing' || this.currentPlayer !== 'black') return;
        
        this.isAIThinking = true;
        this.showThinkingIndicator(true);
        
        const startTime = Date.now();
        const bestMove = this.findBestMove(this.aiThinkingTime);
        
        // Ensure minimum thinking time for better UX
        const elapsed = Date.now() - startTime;
        const minThinkingTime = 500;
        const delay = Math.max(0, minThinkingTime - elapsed);
        
        setTimeout(() => {
            if (bestMove) {
                this.makeMove(bestMove.from, bestMove.to);
            }
            this.isAIThinking = false;
            this.showThinkingIndicator(false);
        }, delay);
    }
    
    showThinkingIndicator(show) {
        const indicator = document.getElementById('thinking-indicator');
        if (show) {
            indicator.classList.remove('hidden');
        } else {
            indicator.classList.add('hidden');
        }
    }
    
    findBestMove(timeLimit) {
        const startTime = Date.now();
        let bestMove = null;
        let bestScore = -Infinity;
        
        const possibleMoves = this.getAllPossibleMoves('black');
        
        // If no moves available, return null
        if (possibleMoves.length === 0) return null;
        
        // Shuffle moves for variety
        for (let i = possibleMoves.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [possibleMoves[i], possibleMoves[j]] = [possibleMoves[j], possibleMoves[i]];
        }
        
        // Try each move with increasing depth until time runs out
        let depth = 1;
        while (Date.now() - startTime < timeLimit * 0.8 && depth <= 6) {
            let currentBestMove = null;
            let currentBestScore = -Infinity;
            
            for (const move of possibleMoves) {
                if (Date.now() - startTime >= timeLimit * 0.9) break;
                
                const score = this.minimax(move, depth - 1, -Infinity, Infinity, false, startTime, timeLimit);
                
                if (score > currentBestScore) {
                    currentBestScore = score;
                    currentBestMove = move;
                }
            }
            
            if (currentBestMove) {
                bestMove = currentBestMove;
                bestScore = currentBestScore;
            }
            
            depth++;
        }
        
        return bestMove;
    }
    
    minimax(move, depth, alpha, beta, isMaximizing, startTime, timeLimit) {
        // Time check
        if (Date.now() - startTime >= timeLimit * 0.9) {
            return this.evaluatePosition();
        }
        
        // Make the move
        const originalPiece = this.board[move.to.row][move.to.col];
        const movingPiece = this.board[move.from.row][move.from.col];
        this.board[move.to.row][move.to.col] = movingPiece;
        this.board[move.from.row][move.from.col] = null;
        
        let evaluation;
        
        if (depth === 0) {
            evaluation = this.evaluatePosition();
        } else {
            const currentPlayer = isMaximizing ? 'black' : 'white';
            const possibleMoves = this.getAllPossibleMoves(currentPlayer);
            
            if (possibleMoves.length === 0) {
                // Check for checkmate or stalemate
                const inCheck = this.isInCheck(currentPlayer);
                if (inCheck) {
                    evaluation = isMaximizing ? -10000 + (6 - depth) : 10000 - (6 - depth);
                } else {
                    evaluation = 0; // Stalemate
                }
            } else if (isMaximizing) {
                evaluation = -Infinity;
                for (const nextMove of possibleMoves) {
                    if (Date.now() - startTime >= timeLimit * 0.9) break;
                    const score = this.minimax(nextMove, depth - 1, alpha, beta, false, startTime, timeLimit);
                    evaluation = Math.max(evaluation, score);
                    alpha = Math.max(alpha, evaluation);
                    if (beta <= alpha) break; // Alpha-beta pruning
                }
            } else {
                evaluation = Infinity;
                for (const nextMove of possibleMoves) {
                    if (Date.now() - startTime >= timeLimit * 0.9) break;
                    const score = this.minimax(nextMove, depth - 1, alpha, beta, true, startTime, timeLimit);
                    evaluation = Math.min(evaluation, score);
                    beta = Math.min(beta, evaluation);
                    if (beta <= alpha) break; // Alpha-beta pruning
                }
            }
        }
        
        // Restore the board
        this.board[move.from.row][move.from.col] = movingPiece;
        this.board[move.to.row][move.to.col] = originalPiece;
        
        return evaluation;
    }
    
    getAllPossibleMoves(color) {
        const moves = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    validMoves.forEach(move => {
                        moves.push({
                            from: { row, col },
                            to: { row: move.row, col: move.col },
                            isCapture: move.isCapture
                        });
                    });
                }
            }
        }
        
        return moves;
    }
    
    evaluatePosition() {
        let score = 0;
        
        // Material value
        const pieceValues = {
            pawn: 100,
            knight: 320,
            bishop: 330,
            rook: 500,
            queen: 900,
            king: 20000
        };
        
        // Position bonuses
        const pawnTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [5,  5, 10, 25, 25, 10,  5,  5],
            [0,  0,  0, 20, 20,  0,  0,  0],
            [5, -5,-10,  0,  0,-10, -5,  5],
            [5, 10, 10,-20,-20, 10, 10,  5],
            [0,  0,  0,  0,  0,  0,  0,  0]
        ];
        
        const knightTable = [
            [-50,-40,-30,-30,-30,-30,-40,-50],
            [-40,-20,  0,  0,  0,  0,-20,-40],
            [-30,  0, 10, 15, 15, 10,  0,-30],
            [-30,  5, 15, 20, 20, 15,  5,-30],
            [-30,  0, 15, 20, 20, 15,  0,-30],
            [-30,  5, 10, 15, 15, 10,  5,-30],
            [-40,-20,  0,  5,  5,  0,-20,-40],
            [-50,-40,-30,-30,-30,-30,-40,-50]
        ];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    let pieceScore = pieceValues[piece.type];
                    
                    // Add positional bonuses
                    if (piece.type === 'pawn') {
                        const tableRow = piece.color === 'white' ? 7 - row : row;
                        pieceScore += pawnTable[tableRow][col];
                    } else if (piece.type === 'knight') {
                        pieceScore += knightTable[row][col];
                    }
                    
                    // Add mobility bonus (simplified)
                    const moves = this.getValidMovesIgnoringCheck(row, col);
                    pieceScore += moves.length * 2;
                    
                    if (piece.color === 'black') {
                        score += pieceScore;
                    } else {
                        score -= pieceScore;
                    }
                }
            }
        }
        
        // Check and checkmate bonuses
        if (this.isInCheck('white')) {
            score += 50;
        }
        if (this.isInCheck('black')) {
            score -= 50;
        }
        
        return score;
    }
}

// Initialize the game when the page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new ChessGame();
});