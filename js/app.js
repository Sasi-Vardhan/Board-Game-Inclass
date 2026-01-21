// Main Application
// Initializes and coordinates all modules

const App = (function() {
  'use strict';
  
  let initialized = false;
  
  // Initialize the application
  async function init() {
    if (initialized) return;
    
    console.log('🎮 Initializing DiceQuest...');
    
    // Check for saved state
    const hasSavedState = State.init();
    
    // Load default questions
    const questionsLoaded = await Questions.loadDefaultQuestions();
    if (!questionsLoaded) {
      UI.showToast('❌ Failed to load questions. Please refresh the page.', 'error');
      return;
    }
    
    // Validate bucket coverage
    const warnings = Questions.validateBucketCoverage();
    if (warnings.length > 0) {
      console.warn('Question bank warnings:', warnings);
    }
    
    // Initialize UI
    UI.init();
    
    // Bind event listeners
    bindEventListeners();
    
    // Check if we should resume
    if (hasSavedState) {
      const shouldResume = confirm('Found a saved game. Do you want to resume?');
      if (shouldResume) {
        resumeSavedGame();
      } else {
        State.hardReset();
        UI.updateGameUI();
      }
    }
    
    initialized = true;
    console.log('✅ DiceQuest initialized successfully');
  }
  
  // Resume saved game
  function resumeSavedGame() {
    UI.showToast('📂 Resumed saved game', 'info');
    UI.updateGameUI();
  }
  
  // Bind all event listeners
  function bindEventListeners() {
    // Mode selection
    document.getElementById('mode-individual')?.addEventListener('change', handleModeChange);
    document.getElementById('mode-team')?.addEventListener('change', handleModeChange);
    
    // File uploads
    document.getElementById('participants-file')?.addEventListener('change', handleParticipantsUpload);
    document.getElementById('questions-file')?.addEventListener('change', handleQuestionsUpload);
    
    // Question upload mode
    document.getElementById('questions-merge')?.addEventListener('change', (e) => {
      // Just for UI feedback
    });
    
    // Game controls
    document.getElementById('start-game-btn')?.addEventListener('click', handleStartGame);
    document.getElementById('pause-game-btn')?.addEventListener('click', handlePauseGame);
    document.getElementById('resume-game-btn')?.addEventListener('click', handleResumeGame);
    document.getElementById('reset-soft-btn')?.addEventListener('click', () => handleResetGame(true));
    document.getElementById('reset-hard-btn')?.addEventListener('click', () => handleResetGame(false));
    
    // Dice and turns
    document.getElementById('roll-dice-btn')?.addEventListener('click', handleRollDice);
    document.getElementById('skip-turn-btn')?.addEventListener('click', handleSkipTurn);
    document.getElementById('manual-dice-toggle')?.addEventListener('change', handleManualDiceToggle);
    document.getElementById('manual-dice-value')?.addEventListener('input', () => {
      // Validation handled in roll
    });
    
    // Question modal
    document.getElementById('show-answer-btn')?.addEventListener('click', UI.toggleAnswer);
    document.getElementById('mark-correct-btn')?.addEventListener('click', () => Game.markAnswer(true));
    document.getElementById('mark-wrong-btn')?.addEventListener('click', () => Game.markAnswer(false));
    document.getElementById('close-modal-btn')?.addEventListener('click', UI.closeQuestionModal);
    
    // Export
    document.getElementById('export-btn')?.addEventListener('click', ExportModule.exportToXLSX);
    
    // View answer board
    document.getElementById('view-answer-board-btn')?.addEventListener('click', UI.showAnswerBoardModal);
    document.getElementById('close-answer-board-btn')?.addEventListener('click', UI.closeAnswerBoardModal);
    
    // Modal close on background click
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.style.display = 'none';
        }
      });
    });
  }
  
  // Handle mode selection
  function handleModeChange() {
    const individualRadio = document.getElementById('mode-individual');
    const teamRadio = document.getElementById('mode-team');
    
    if (individualRadio?.checked) {
      State.setMode(CONSTANTS.MODE.INDIVIDUAL);
      UI.showToast('Mode: Individual', 'info');
    } else if (teamRadio?.checked) {
      State.setMode(CONSTANTS.MODE.TEAM);
      UI.showToast('Mode: Team', 'info');
    }
  }
  
  // Handle participants file upload
  async function handleParticipantsUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const mode = State.getMode();
    if (!mode) {
      UI.showToast('❌ Please select a mode first (Individual or Team)', 'error');
      e.target.value = '';
      return;
    }
    
    try {
      const participants = await Participants.handleFileUpload(file, mode);
      Participants.validate(participants, mode);
      State.setParticipants(participants);
      
      UI.showToast(`✅ Loaded ${participants.length} ${mode === CONSTANTS.MODE.INDIVIDUAL ? 'students' : 'teams'}`, 'success');
      UI.updateGameUI();
    } catch (error) {
      UI.showToast('❌ ' + error.message, 'error');
      console.error('Participants upload error:', error);
    }
    
    e.target.value = '';
  }
  
  // Handle questions file upload
  async function handleQuestionsUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const mergeCheckbox = document.getElementById('questions-merge');
    const mergeMode = mergeCheckbox ? mergeCheckbox.checked : false;
    
    try {
      const result = await Questions.handleQuestionUpload(file, mergeMode);
      UI.showToast(`✅ ${result.mode === 'merged' ? 'Merged' : 'Replaced with'} ${result.count} custom questions`, 'success');
      
      // Reinitialize board if game hasn't started
      const gameState = State.getGameState();
      if (gameState === CONSTANTS.GAME_STATE.NOT_STARTED) {
        Questions.initializeBoard();
        UI.updateGameUI();
      }
    } catch (error) {
      UI.showToast('❌ ' + error.message, 'error');
      console.error('Questions upload error:', error);
    }
    
    e.target.value = '';
  }
  
  // Handle start game
  function handleStartGame() {
    try {
      // Initialize board if not already done
      const board = State.getBoard();
      if (board.length === 0) {
        Questions.initializeBoard();
      }
      
      Game.start();
    } catch (error) {
      UI.showToast('❌ ' + error.message, 'error');
    }
  }
  
  // Handle pause game
  function handlePauseGame() {
    Game.pause();
  }
  
  // Handle resume game
  function handleResumeGame() {
    Game.resume();
  }
  
  // Handle reset game
  function handleResetGame(keepParticipants) {
    const message = keepParticipants 
      ? 'Reset game but keep participants?' 
      : 'Reset everything including participants?';
    
    if (confirm(message)) {
      if (keepParticipants) {
        State.reset(true);
        Questions.initializeBoard();
        UI.showToast('🔄 Game reset (participants kept)', 'info');
      } else {
        State.hardReset();
        UI.showToast('🔄 Everything reset', 'info');
      }
      UI.updateGameUI();
    }
  }
  
  // Handle roll dice
  function handleRollDice() {
    const manualToggle = document.getElementById('manual-dice-toggle');
    const manualValueInput = document.getElementById('manual-dice-value');
    
    let manualValue = null;
    if (manualToggle?.checked && manualValueInput) {
      manualValue = parseInt(manualValueInput.value);
      if (isNaN(manualValue) || manualValue < 1 || manualValue > 6) {
        UI.showToast('❌ Manual dice value must be 1-6', 'error');
        return;
      }
    }
    
    Game.rollDice(manualValue);
  }
  
  // Handle skip turn
  function handleSkipTurn() {
    if (confirm('Skip current player\'s turn?')) {
      Game.skipTurn();
    }
  }
  
  // Handle manual dice toggle
  function handleManualDiceToggle() {
    const toggle = document.getElementById('manual-dice-toggle');
    const valueInput = document.getElementById('manual-dice-value');
    
    if (valueInput) {
      valueInput.disabled = !toggle.checked;
      if (!toggle.checked) {
        valueInput.value = '';
      }
    }
    
    State.setManualDiceMode(toggle.checked);
  }
  
  // Public API
  return {
    init
  };
})();

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
