// ===== Game State =====
const gameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    timer: 0,
    timerInterval: null,
    isChecking: false,
    gameStarted: false
};

// ===== Card Symbols =====
const cardSymbols = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸', '🎺', '🎹'];

// ===== DOM Elements =====
const gameBoard = document.getElementById('game-board');
const movesCount = document.getElementById('moves-count');
const timerDisplay = document.getElementById('timer-display');
const bestScore = document.getElementById('best-score');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const victoryModal = document.getElementById('victory-modal');
const finalMoves = document.getElementById('final-moves');
const finalTime = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again-btn');

// ===== Initialize Game =====
function initGame() {
    // Reset game state
    gameState.cards = [];
    gameState.flippedCards = [];
    gameState.matchedPairs = 0;
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.isChecking = false;
    gameState.gameStarted = false;

    // Clear timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }

    // Update UI
    movesCount.textContent = '0';
    timerDisplay.textContent = '0:00';

    // Create card pairs
    const cardPairs = [...cardSymbols, ...cardSymbols];
    gameState.cards = shuffleArray(cardPairs);

    // Render cards
    renderCards();

    // Load best score
    loadBestScore();
}

// ===== Fisher-Yates Shuffle Algorithm =====
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ===== Render Cards =====
function renderCards() {
    gameBoard.innerHTML = '';

    gameState.cards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;

        card.innerHTML = `
            <div class="card-face card-back"></div>
            <div class="card-face card-front">${symbol}</div>
        `;

        card.addEventListener('click', handleCardClick);
        gameBoard.appendChild(card);
    });
}

// ===== Handle Card Click =====
function handleCardClick(e) {
    const card = e.currentTarget;

    // Start game on first click
    if (!gameState.gameStarted) {
        startGame();
    }

    // Prevent clicking during checking or on already flipped/matched cards
    if (gameState.isChecking ||
        card.classList.contains('flipped') ||
        card.classList.contains('matched') ||
        gameState.flippedCards.length >= 2) {
        return;
    }

    // Flip card
    flipCard(card);
}

// ===== Flip Card =====
function flipCard(card) {
    card.classList.add('flipped');
    gameState.flippedCards.push(card);

    // Check for match when two cards are flipped
    if (gameState.flippedCards.length === 2) {
        gameState.moves++;
        movesCount.textContent = gameState.moves;
        gameState.isChecking = true;

        setTimeout(checkMatch, 800);
    }
}

// ===== Check Match =====
function checkMatch() {
    const [card1, card2] = gameState.flippedCards;
    const symbol1 = card1.dataset.symbol;
    const symbol2 = card2.dataset.symbol;

    if (symbol1 === symbol2) {
        // Match found
        card1.classList.add('matched');
        card2.classList.add('matched');
        gameState.matchedPairs++;

        // Check for win
        if (gameState.matchedPairs === cardSymbols.length) {
            setTimeout(handleWin, 500);
        }
    } else {
        // No match
        card1.classList.add('shake');
        card2.classList.add('shake');

        setTimeout(() => {
            card1.classList.remove('flipped', 'shake');
            card2.classList.remove('flipped', 'shake');
        }, 500);
    }

    gameState.flippedCards = [];
    gameState.isChecking = false;
}

// ===== Start Game =====
function startGame() {
    gameState.gameStarted = true;
    gameState.timerInterval = setInterval(updateTimer, 1000);
    startBtn.textContent = 'Playing...';
    startBtn.disabled = true;
}

// ===== Update Timer =====
function updateTimer() {
    gameState.timer++;
    const minutes = Math.floor(gameState.timer / 60);
    const seconds = gameState.timer % 60;
    timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// ===== Handle Win =====
function handleWin() {
    // Stop timer
    clearInterval(gameState.timerInterval);

    // Update final stats
    finalMoves.textContent = gameState.moves;
    const minutes = Math.floor(gameState.timer / 60);
    const seconds = gameState.timer % 60;
    finalTime.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Save best score
    saveBestScore();

    // Show victory modal
    victoryModal.classList.add('active');
}

// ===== Save Best Score =====
function saveBestScore() {
    const currentScore = gameState.moves;
    const savedBest = localStorage.getItem('memoryMatchBest');

    if (!savedBest || currentScore < parseInt(savedBest)) {
        localStorage.setItem('memoryMatchBest', currentScore);
        bestScore.textContent = currentScore;
    }
}

// ===== Load Best Score =====
function loadBestScore() {
    const savedBest = localStorage.getItem('memoryMatchBest');
    bestScore.textContent = savedBest || '--';
}

// ===== Reset Game =====
function resetGame() {
    // Close modal if open
    victoryModal.classList.remove('active');

    // Re-enable start button
    startBtn.textContent = 'Start Game';
    startBtn.disabled = false;

    // Initialize new game
    initGame();
}

// ===== Event Listeners =====
startBtn.addEventListener('click', () => {
    resetGame();
    // Auto-start by clicking first card hint
    startBtn.textContent = 'Click any card!';
});

resetBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);

// ===== Initialize on Load =====
initGame();
