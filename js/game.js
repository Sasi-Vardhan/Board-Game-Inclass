// Game Logic Module
// Handles dice roll, movement, turn management, and end conditions

const Game = (function() {
  'use strict';
  
  let isRolling = false;
  let isMoving = false;
  let currentQuestionContext = null;
  
  // Start a new game
  function start() {
    const participants = State.getParticipants();
    if (participants.length === 0) {
      throw new Error('No participants loaded. Please import participants first.');
    }
    
    const board = State.getBoard();
    if (board.length === 0) {
      throw new Error('Board not initialized. Please initialize questions first.');
    }
    
    State.setGameState(CONSTANTS.GAME_STATE.PLAYING);
    UI.showToast('🎮 Game started! Roll the dice to begin.', 'success');
    UI.updateGameUI();
  }
  
  // Pause the game
  function pause() {
    State.setGameState(CONSTANTS.GAME_STATE.PAUSED);
    UI.showToast('⏸️ Game paused', 'info');
    UI.updateGameUI();
  }
  
  // Resume the game
  function resume() {
    State.setGameState(CONSTANTS.GAME_STATE.PLAYING);
    UI.showToast('▶️ Game resumed', 'success');
    UI.updateGameUI();
  }
  
  // End the game
  function end() {
    State.setGameState(CONSTANTS.GAME_STATE.ENDED);
    UI.showToast('🏁 Game ended!', 'info');
    UI.showGameEndScreen();
  }
  
  // Roll dice
  async function rollDice(manualValue = null) {
    const gameState = State.getGameState();
    if (gameState !== CONSTANTS.GAME_STATE.PLAYING) {
      UI.showToast('❌ Cannot roll dice. Game is not playing.', 'error');
      return;
    }
    
    if (isRolling || isMoving) {
      return;  // Prevent multiple rolls
    }
    
    isRolling = true;
    
    const currentPlayer = State.getCurrentPlayer();
    if (!currentPlayer) {
      isRolling = false;
      return;
    }
    
    // Animate dice roll
    let diceValue;
    if (manualValue && manualValue >= CONSTANTS.DICE_MIN && manualValue <= CONSTANTS.DICE_MAX) {
      diceValue = manualValue;
    } else {
      diceValue = Math.floor(Math.random() * CONSTANTS.DICE_MAX) + CONSTANTS.DICE_MIN;
    }
    
    await UI.animateDiceRoll(diceValue);
    
    State.incrementTurnCount();
    isRolling = false;
    
    // Move player
    await movePlayer(currentPlayer, diceValue);
  }
  
  // Move player on board
  async function movePlayer(player, steps) {
    if (isMoving) return;
    isMoving = true;
    
    const oldPosition = player.position;
    const newPosition = oldPosition + steps;
    const lastCell = CONSTANTS.BOARD_SIZE - 1;
    
    // Animate movement
    await UI.animatePlayerMovement(player, oldPosition, newPosition);
    
    // Update position
    State.updatePlayerPosition(player.id, newPosition);
    
    // Check if crossed last cell (game end condition)
    if (newPosition > lastCell) {
      isMoving = false;
      UI.showToast(`🏁 ${player.name} crossed the finish line!`, 'success');
      end();
      return;
    }
    
    // Land on cell and show question
    const board = State.getBoard();
    const cell = board[newPosition];
    
    if (cell && cell.question) {
      currentQuestionContext = {
        player: player,
        cell: cell,
        cellIndex: newPosition,
        question: cell.question
      };
      
      isMoving = false;
      UI.showQuestionModal(currentQuestionContext);
    } else {
      isMoving = false;
      State.nextTurn();
      UI.updateGameUI();
    }
  }
  
  // Handle answer marking (correct/wrong)
  function markAnswer(isCorrect) {
    if (!currentQuestionContext) {
      UI.showToast('❌ No active question', 'error');
      return;
    }
    
    const { player, cell, cellIndex, question } = currentQuestionContext;
    
    let scoreChange = 0;
    
    if (isCorrect) {
      // Add points
      scoreChange = question.points;
      State.updatePlayerScore(player.id, scoreChange, true);
      
      // Replace question (only after correct answer)
      const newQuestion = Questions.replaceQuestion(question, true);
      State.updateCellQuestion(cellIndex, newQuestion);
      
      UI.showToast(`✅ ${player.name} +${scoreChange} (Correct!)`, 'success');
    } else {
      // Deduct points based on difficulty
      const deductionRate = CONSTANTS.DEDUCTION[question.difficulty.toUpperCase()];
      scoreChange = -Math.floor(question.points * deductionRate);
      State.updatePlayerScore(player.id, scoreChange, false);
      
      // Do NOT replace question (keep same question for next player)
      
      const percentage = Math.round(deductionRate * 100);
      UI.showToast(`❌ ${player.name} ${scoreChange} (Wrong • ${question.difficulty} ${percentage}%)`, 'error');
    }
    
    // Record answer history
    State.addAnswerHistory({
      playerId: player.id,
      playerName: player.name,
      cellIndex: cellIndex,
      questionId: question.id,
      question: question.question,
      correctAnswer: question.answer,
      difficulty: question.difficulty,
      category: question.category,
      points: question.points,
      isCorrect: isCorrect,
      scoreChange: scoreChange
    });
    
    // Update UI
    UI.updateLeaderboard();
    UI.closeQuestionModal();
    
    // Clear context
    currentQuestionContext = null;
    
    // Next turn
    State.nextTurn();
    UI.updateGameUI();
  }
  
  // Skip current player's turn
  function skipTurn() {
    const currentPlayer = State.getCurrentPlayer();
    if (currentPlayer) {
      UI.showToast(`⏭️ Skipped ${currentPlayer.name}'s turn`, 'info');
      State.skipPlayer();
      UI.updateGameUI();
    }
  }
  
  // Get current dice roll permission
  function canRoll() {
    const gameState = State.getGameState();
    return gameState === CONSTANTS.GAME_STATE.PLAYING && !isRolling && !isMoving;
  }
  
  // Public API
  return {
    start,
    pause,
    resume,
    end,
    rollDice,
    movePlayer,
    markAnswer,
    skipTurn,
    canRoll,
    isRolling: () => isRolling,
    isMoving: () => isMoving
  };
})();
