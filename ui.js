const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset-btn');
const undoBtn = document.getElementById('undo-btn');

const moveSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');

let selectedSquare = null;
let legalMoves = [];

function init() {
    renderBoard();
    
    resetBtn.onclick = () => {
        game.reset();
        selectedSquare = null;
        legalMoves = [];
        renderBoard();
        updateStatus();
    };

    undoBtn.onclick = () => {
        game.undo();
        selectedSquare = null;
        legalMoves = [];
        renderBoard();
        updateStatus();
    };
}

function renderBoard() {
    boardEl.innerHTML = '';
    const board = game.board();

    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = board[i][j];
            const squareName = String.fromCharCode(97 + j) + (8 - i);
            const squareEl = document.createElement('div');
            
            squareEl.className = `square ${(i + j) % 2 === 0 ? 'white' : 'black'}`;
            
            if (selectedSquare === squareName) {
                squareEl.classList.add('selected');
            }
            
            if (legalMoves.some(m => m.to === squareName)) {
                squareEl.classList.add('highlight');
            }

            if (square) {
                squareEl.innerText = PIECES.render(square.color, square.type);
            }

            squareEl.onclick = () => handleSquareClick(squareName);
            boardEl.appendChild(squareEl);
        }
    }
}

function handleSquareClick(squareName) {
    if (selectedSquare) {
        const move = game.move({
            from: selectedSquare,
            to: squareName,
            promotion: 'q'
        });

        if (move) {
            moveSound.play();
            selectedSquare = null;
            legalMoves = [];
            renderBoard();
            updateStatus();
        } else {
            const piece = game.get(squareName);
            if (piece && piece.color === game.turn()) {
                selectedSquare = squareName;
                legalMoves = game.moves({ square: squareName, verbose: true });
                renderBoard();
            } else {
                selectedSquare = null;
                legalMoves = [];
                renderBoard();
            }
        }
    } else {
        const piece = game.get(squareName);
        if (piece && piece.color === game.turn()) {
            selectedSquare = squareName;
            legalMoves = game.moves({ square: squareName, verbose: true });
            renderBoard();
        }
    }
}

function updateStatus() {
    let status = '';
    const turn = game.turn();
    const moveColor = turn === 'w' ? 'White' : 'Black';
    const opponentColor = turn === 'w' ? 'Black' : 'White';

    if (game.in_checkmate()) {
        status = `CHECKMATE! ${opponentColor} wins. ${moveColor} is in checkmate.`;
        setTimeout(() => alert(status), 200);
    } else if (game.in_draw()) {
        status = 'Game over, drawn position';
    } else {
        status = moveColor + ' to move';
        if (game.in_check()) {
            status += ', ' + moveColor + ' is in check';
        }
    }
    statusEl.innerText = status;
    updateHistory();
}

function updateHistory() {
    const history = game.history();
    const historyEl = document.getElementById('history');
    let html = '';
    
    for (let i = 0; i < history.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        html += `<div>${moveNum}. ${history[i]} ${history[i+1] || ''}</div>`;
    }
    
    historyEl.innerHTML = html;
    historyEl.scrollTop = historyEl.scrollHeight;
}

init();
updateStatus();
