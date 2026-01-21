// State Management Module
// Handles all game state with localStorage persistence

const State = (function() {
  'use strict';
  
  let state = {
    mode: null,  // INDIVIDUAL or TEAM
    gameState: CONSTANTS.GAME_STATE.NOT_STARTED,
    participants: [],
    currentTurnIndex: 0,
    board: [],  // Array of cells with questions
    questionBanks: {},  // Organized by difficulty+points
    answerHistory: [],
    turnCount: 0,
    manualDiceMode: false,
    sessionStartTime: null
  };
  
  // Initialize state from localStorage or defaults
  function init() {
    const saved = localStorage.getItem(CONSTANTS.STORAGE.GAME_STATE);
    if (saved) {
      try {
        state = JSON.parse(saved);
        return true;  // Has saved state
      } catch (e) {
        console.error('Failed to load saved state:', e);
        return false;
      }
    }
    return false;
  }
  
  // Save current state to localStorage
  function save() {
    try {
      localStorage.setItem(CONSTANTS.STORAGE.GAME_STATE, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error('Failed to save state:', e);
      return false;
    }
  }
  
  // Clear saved state
  function clearStorage() {
    localStorage.removeItem(CONSTANTS.STORAGE.GAME_STATE);
    localStorage.removeItem(CONSTANTS.STORAGE.QUESTION_BANK);
  }
  
  // Reset to default state (soft reset)
  function reset(keepParticipants = false) {
    const participants = keepParticipants ? state.participants : [];
    const mode = keepParticipants ? state.mode : null;
    
    state = {
      mode: mode,
      gameState: CONSTANTS.GAME_STATE.NOT_STARTED,
      participants: participants.map(p => ({
        ...p,
        score: 0,
        position: 0,
        turnsTaken: 0,
        correctAnswers: 0,
        wrongAnswers: 0
      })),
      currentTurnIndex: 0,
      board: [],
      questionBanks: {},
      answerHistory: [],
      turnCount: 0,
      manualDiceMode: false,
      sessionStartTime: null
    };
    save();
  }
  
  // Hard reset (clear everything)
  function hardReset() {
    clearStorage();
    state = {
      mode: null,
      gameState: CONSTANTS.GAME_STATE.NOT_STARTED,
      participants: [],
      currentTurnIndex: 0,
      board: [],
      questionBanks: {},
      answerHistory: [],
      turnCount: 0,
      manualDiceMode: false,
      sessionStartTime: null
    };
  }
  
  // Getters
  function getState() {
    return state;
  }
  
  function getMode() {
    return state.mode;
  }
  
  function getGameState() {
    return state.gameState;
  }
  
  function getParticipants() {
    return state.participants;
  }
  
  function getCurrentPlayer() {
    if (state.participants.length === 0) return null;
    return state.participants[state.currentTurnIndex];
  }
  
  function getBoard() {
    return state.board;
  }
  
  function getAnswerHistory() {
    return state.answerHistory;
  }
  
  function getQuestionBanks() {
    return state.questionBanks;
  }
  
  // Setters
  function setMode(mode) {
    state.mode = mode;
    save();
  }
  
  function setGameState(gameState) {
    state.gameState = gameState;
    if (gameState === CONSTANTS.GAME_STATE.PLAYING && !state.sessionStartTime) {
      state.sessionStartTime = Date.now();
    }
    save();
  }
  
  function setParticipants(participants) {
    state.participants = participants.map((p, index) => ({
      id: p.id,
      name: p.name,
      score: 0,
      position: 0,
      turnsTaken: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      displayOrder: index
    }));
    save();
  }
  
  function setBoard(board) {
    state.board = board;
    save();
  }
  
  function setQuestionBanks(banks) {
    state.questionBanks = banks;
    save();
  }
  
  function updateCellQuestion(cellIndex, newQuestion) {
    if (state.board[cellIndex]) {
      state.board[cellIndex].question = newQuestion;
      save();
    }
  }
  
  function setManualDiceMode(enabled) {
    state.manualDiceMode = enabled;
    save();
  }
  
  // Player actions
  function updatePlayerScore(playerId, scoreChange, isCorrect) {
    const player = state.participants.find(p => p.id === playerId);
    if (player) {
      player.score += scoreChange;
      if (isCorrect) {
        player.correctAnswers++;
      } else {
        player.wrongAnswers++;
      }
      save();
    }
  }
  
  function updatePlayerPosition(playerId, newPosition) {
    const player = state.participants.find(p => p.id === playerId);
    if (player) {
      player.position = newPosition;
      save();
    }
  }
  
  function incrementTurnCount() {
    state.turnCount++;
    save();
  }
  
  function nextTurn() {
    const currentPlayer = getCurrentPlayer();
    if (currentPlayer) {
      currentPlayer.turnsTaken++;
    }
    state.currentTurnIndex = (state.currentTurnIndex + 1) % state.participants.length;
    save();
  }
  
  function skipPlayer() {
    nextTurn();
  }
  
  // Answer history
  function addAnswerHistory(entry) {
    state.answerHistory.push({
      ...entry,
      timestamp: Date.now(),
      turnNumber: state.turnCount
    });
    save();
  }
  
  // Check if game should end
  function checkGameEnd() {
    // Game ends if any player crosses the last cell
    const lastCell = CONSTANTS.BOARD_SIZE - 1;
    return state.participants.some(p => p.position > lastCell);
  }
  
  // Get leaderboard (sorted)
  function getLeaderboard(topN = CONSTANTS.LEADERBOARD_TOP_COUNT) {
    return [...state.participants]
      .sort((a, b) => {
        // Primary: score (descending)
        if (b.score !== a.score) return b.score - a.score;
        // Tie-break: position (descending)
        if (b.position !== a.position) return b.position - a.position;
        // Tie-break: fewer wrong answers
        if (a.wrongAnswers !== b.wrongAnswers) return a.wrongAnswers - b.wrongAnswers;
        // Tie-break: original order
        return a.displayOrder - b.displayOrder;
      })
      .slice(0, topN)
      .map((p, index) => ({
        rank: index + 1,
        ...p
      }));
  }
  
  // Export state for download
  function exportStateForDownload() {
    return {
      mode: state.mode,
      sessionStartTime: state.sessionStartTime,
      sessionEndTime: Date.now(),
      participants: state.participants,
      answerHistory: state.answerHistory,
      config: {
        boardSize: CONSTANTS.BOARD_SIZE,
        deductionRates: CONSTANTS.DEDUCTION,
        points: CONSTANTS.POINTS
      }
    };
  }
  
  // Public API
  return {
    init,
    save,
    reset,
    hardReset,
    clearStorage,
    
    // Getters
    getState,
    getMode,
    getGameState,
    getParticipants,
    getCurrentPlayer,
    getBoard,
    getAnswerHistory,
    getQuestionBanks,
    getLeaderboard,
    
    // Setters
    setMode,
    setGameState,
    setParticipants,
    setBoard,
    setQuestionBanks,
    updateCellQuestion,
    setManualDiceMode,
    
    // Actions
    updatePlayerScore,
    updatePlayerPosition,
    incrementTurnCount,
    nextTurn,
    skipPlayer,
    addAnswerHistory,
    checkGameEnd,
    exportStateForDownload
  };
})();
