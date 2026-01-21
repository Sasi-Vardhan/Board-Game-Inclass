// UI Module
// Handles all DOM rendering, animations, modals, and toasts

const UI = (function() {
  'use strict';
  
  let toastTimeout = null;
  let currentModalContext = null;
  let showAnswerVisible = false;
  
  // Initialize UI
  function init() {
    updateGameUI();
    Leaderboard.update();
  }
  
  // Show toast notification
  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }
    
    toastTimeout = setTimeout(() => {
      toast.className = 'toast';
    }, CONSTANTS.ANIMATION.TOAST_DURATION);
  }
  
  // Update game UI based on current state
  function updateGameUI() {
    const gameState = State.getGameState();
    const currentPlayer = State.getCurrentPlayer();
    const mode = State.getMode();
    
    // Update current player display
    const currentPlayerEl = document.getElementById('current-player');
    if (currentPlayerEl && currentPlayer) {
      const displayInfo = Participants.getDisplayInfo(currentPlayer, mode);
      currentPlayerEl.innerHTML = `
        <div class="current-player-info">
          <span class="label">Current Turn:</span>
          <span class="player-name">${displayInfo.primary}</span>
          <span class="player-meta">${displayInfo.secondary}</span>
        </div>
      `;
    }
    
    // Update control buttons
    updateControlButtons(gameState);
    
    // Update board
    renderBoard();
    
    // Update leaderboard
    Leaderboard.update();
  }
  
  // Update control button states
  function updateControlButtons(gameState) {
    const startBtn = document.getElementById('start-game-btn');
    const pauseBtn = document.getElementById('pause-game-btn');
    const resumeBtn = document.getElementById('resume-game-btn');
    const rollBtn = document.getElementById('roll-dice-btn');
    const skipBtn = document.getElementById('skip-turn-btn');
    
    if (startBtn) {
      startBtn.disabled = gameState !== CONSTANTS.GAME_STATE.NOT_STARTED;
    }
    
    if (pauseBtn) {
      pauseBtn.style.display = gameState === CONSTANTS.GAME_STATE.PLAYING ? 'inline-block' : 'none';
    }
    
    if (resumeBtn) {
      resumeBtn.style.display = gameState === CONSTANTS.GAME_STATE.PAUSED ? 'inline-block' : 'none';
    }
    
    if (rollBtn) {
      rollBtn.disabled = !Game.canRoll();
    }
    
    if (skipBtn) {
      skipBtn.disabled = gameState !== CONSTANTS.GAME_STATE.PLAYING;
    }
  }
  
  // Render the game board
  function renderBoard() {
    const boardContainer = document.getElementById('board');
    if (!boardContainer) return;
    
    const board = State.getBoard();
    const participants = State.getParticipants();
    
    if (board.length === 0) {
      boardContainer.innerHTML = '<p class="board-empty">Board not initialized</p>';
      return;
    }
    
    let html = '<div class="board-grid">';
    
    board.forEach((cell, index) => {
      const question = cell.question;
      const playersOnCell = participants.filter(p => p.position === index);
      
      html += `
        <div class="board-cell" data-cell-index="${index}">
          <div class="cell-number">${index + 1}</div>
          <div class="cell-content">
            <span class="cell-difficulty ${question.difficulty.toLowerCase()}">${question.difficulty}</span>
            <span class="cell-points">${question.points}pts</span>
          </div>
          ${playersOnCell.length > 0 ? `
            <div class="cell-players">
              ${playersOnCell.map(p => `<span class="player-token" data-player-id="${p.id}">${p.name.charAt(0)}</span>`).join('')}
            </div>
          ` : ''}
        </div>
      `;
    });
    
    html += '</div>';
    boardContainer.innerHTML = html;
  }
  
  // Animate dice roll
  async function animateDiceRoll(finalValue) {
    const diceDisplay = document.getElementById('dice-display');
    if (!diceDisplay) return;
    
    diceDisplay.className = 'dice-display rolling';
    
    // Random animation
    const animationDuration = CONSTANTS.ANIMATION.DICE_ROLL;
    const interval = 100;
    const iterations = Math.floor(animationDuration / interval);
    
    for (let i = 0; i < iterations; i++) {
      const randomValue = Math.floor(Math.random() * 6) + 1;
      diceDisplay.textContent = randomValue;
      await sleep(interval);
    }
    
    // Show final value
    diceDisplay.textContent = finalValue;
    diceDisplay.className = 'dice-display final';
    
    await sleep(300);
    diceDisplay.className = 'dice-display';
  }
  
  // Animate player movement
  async function animatePlayerMovement(player, fromPos, toPos) {
    const steps = toPos - fromPos;
    const lastCell = CONSTANTS.BOARD_SIZE - 1;
    
    for (let i = 1; i <= steps; i++) {
      const currentPos = fromPos + i;
      
      // Update player position in state temporarily for rendering
      State.updatePlayerPosition(player.id, currentPos);
      renderBoard();
      
      // Stop at last cell
      if (currentPos > lastCell) {
        break;
      }
      
      await sleep(CONSTANTS.ANIMATION.PLAYER_MOVE_STEP);
    }
  }
  
  // Show question modal
  function showQuestionModal(context) {
    currentModalContext = context;
    showAnswerVisible = false;
    
    const modal = document.getElementById('question-modal');
    if (!modal) return;
    
    const { player, question } = context;
    const mode = State.getMode();
    const displayInfo = Participants.getDisplayInfo(player, mode);
    
    document.getElementById('modal-player-name').textContent = displayInfo.primary;
    document.getElementById('modal-question-category').textContent = question.category;
    document.getElementById('modal-question-difficulty').textContent = question.difficulty;
    document.getElementById('modal-question-difficulty').className = `difficulty-badge ${question.difficulty.toLowerCase()}`;
    document.getElementById('modal-question-points').textContent = `${question.points} points`;
    document.getElementById('modal-question-text').textContent = question.question;
    
    // Hide answer initially
    document.getElementById('modal-answer-section').style.display = 'none';
    document.getElementById('show-answer-btn').textContent = 'Show Answer';
    
    modal.style.display = 'flex';
  }
  
  // Toggle show/hide answer
  function toggleAnswer() {
    showAnswerVisible = !showAnswerVisible;
    
    const answerSection = document.getElementById('modal-answer-section');
    const showAnswerBtn = document.getElementById('show-answer-btn');
    const answerText = document.getElementById('modal-answer-text');
    
    if (showAnswerVisible && currentModalContext) {
      answerText.textContent = currentModalContext.question.answer;
      answerSection.style.display = 'block';
      showAnswerBtn.textContent = 'Hide Answer';
    } else {
      answerSection.style.display = 'none';
      showAnswerBtn.textContent = 'Show Answer';
    }
  }
  
  // Close question modal
  function closeQuestionModal() {
    const modal = document.getElementById('question-modal');
    if (modal) {
      modal.style.display = 'none';
    }
    currentModalContext = null;
    showAnswerVisible = false;
  }
  
  // Show game end screen
  function showGameEndScreen() {
    const modal = document.getElementById('end-game-modal');
    if (!modal) return;
    
    const leaderboard = State.getLeaderboard(10);  // Show top 10
    const mode = State.getMode();
    
    let html = '<h2>🏁 Game Completed!</h2>';
    html += '<h3>Final Rankings</h3>';
    html += '<div class="final-rankings">';
    
    leaderboard.forEach(player => {
      const displayInfo = Participants.getDisplayInfo(player, mode);
      const medalEmoji = player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : player.rank === 3 ? '🥉' : '';
      
      html += `
        <div class="ranking-item">
          <span class="rank">${medalEmoji || player.rank}</span>
          <span class="name">${displayInfo.primary}</span>
          <span class="score">${player.score} pts</span>
        </div>
      `;
    });
    
    html += '</div>';
    html += '<button onclick="ExportModule.exportToXLSX()" class="btn btn-primary">📥 Download Results</button>';
    html += '<button onclick="UI.closeEndGameModal()" class="btn btn-secondary">Close</button>';
    
    document.getElementById('end-game-content').innerHTML = html;
    modal.style.display = 'flex';
    
    // Also render answer board
    renderAnswerBoard();
  }
  
  // Render answer board (key sheet)
  function renderAnswerBoard() {
    const container = document.getElementById('answer-board-content');
    if (!container) return;
    
    const history = State.getAnswerHistory();
    
    if (history.length === 0) {
      container.innerHTML = '<p>No questions answered yet.</p>';
      return;
    }
    
    let html = `
      <table class="answer-board-table">
        <thead>
          <tr>
            <th>Turn</th>
            <th>Player/Team</th>
            <th>Cell</th>
            <th>Category</th>
            <th>Difficulty</th>
            <th>Question</th>
            <th>Correct Answer</th>
            <th>Result</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    history.forEach(entry => {
      const resultClass = entry.isCorrect ? 'correct' : 'wrong';
      const resultIcon = entry.isCorrect ? '✓' : '✗';
      const pointsDisplay = entry.scoreChange > 0 ? `+${entry.scoreChange}` : entry.scoreChange;
      
      html += `
        <tr class="${resultClass}">
          <td>${entry.turnNumber}</td>
          <td>${entry.playerName}</td>
          <td>${entry.cellIndex + 1}</td>
          <td>${entry.category}</td>
          <td><span class="difficulty-badge ${entry.difficulty.toLowerCase()}">${entry.difficulty}</span></td>
          <td class="question-text">${entry.question}</td>
          <td>${entry.correctAnswer}</td>
          <td class="result">${resultIcon}</td>
          <td class="points">${pointsDisplay}</td>
        </tr>
      `;
    });
    
    html += `
        </tbody>
      </table>
    `;
    
    container.innerHTML = html;
  }
  
  // Close end game modal
  function closeEndGameModal() {
    const modal = document.getElementById('end-game-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }
  
  // Show answer board modal
  function showAnswerBoardModal() {
    renderAnswerBoard();
    const modal = document.getElementById('answer-board-modal');
    if (modal) {
      modal.style.display = 'flex';
    }
  }
  
  // Close answer board modal
  function closeAnswerBoardModal() {
    const modal = document.getElementById('answer-board-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }
  
  // Update leaderboard (wrapper)
  function updateLeaderboard() {
    Leaderboard.update();
  }
  
  // Helper: sleep function
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // Public API
  return {
    init,
    showToast,
    updateGameUI,
    updateControlButtons,
    renderBoard,
    animateDiceRoll,
    animatePlayerMovement,
    showQuestionModal,
    toggleAnswer,
    closeQuestionModal,
    showGameEndScreen,
    closeEndGameModal,
    showAnswerBoardModal,
    closeAnswerBoardModal,
    renderAnswerBoard,
    updateLeaderboard
  };
})();
