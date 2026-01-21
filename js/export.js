// Export Module
// Exports game data to XLSX with Scores, History, and Key Sheet tabs

const ExportModule = (function() {
  'use strict';
  
  // Generate timestamp for filename
  function getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}_${hours}-${minutes}`;
  }
  
  // Create Scores sheet data
  function createScoresSheet() {
    const participants = State.getParticipants();
    const mode = State.getMode();
    
    // Sort by score (descending)
    const sorted = [...participants].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.position !== a.position) return b.position - a.position;
      return a.wrongAnswers - b.wrongAnswers;
    });
    
    const data = [];
    
    // Header
    if (mode === CONSTANTS.MODE.INDIVIDUAL) {
      data.push(['Rank', 'Regd.Id', 'Name', 'Score', 'Position', 'Correct', 'Wrong', 'Total Turns']);
    } else {
      data.push(['Rank', 'Team', 'Score', 'Position', 'Correct', 'Wrong', 'Total Turns']);
    }
    
    // Data rows
    sorted.forEach((p, index) => {
      if (mode === CONSTANTS.MODE.INDIVIDUAL) {
        data.push([
          index + 1,
          p.id,
          p.name,
          p.score,
          p.position,
          p.correctAnswers || 0,
          p.wrongAnswers || 0,
          p.turnsTaken || 0
        ]);
      } else {
        data.push([
          index + 1,
          p.name,
          p.score,
          p.position,
          p.correctAnswers || 0,
          p.wrongAnswers || 0,
          p.turnsTaken || 0
        ]);
      }
    });
    
    return data;
  }
  
  // Create History sheet data (all answers)
  function createHistorySheet() {
    const history = State.getAnswerHistory();
    
    const data = [];
    
    // Header
    data.push([
      'Turn #',
      'Player/Team',
      'Player ID',
      'Cell #',
      'Category',
      'Difficulty',
      'Question',
      'Correct/Wrong',
      'Points Change',
      'Timestamp'
    ]);
    
    // Data rows
    history.forEach(entry => {
      data.push([
        entry.turnNumber,
        entry.playerName,
        entry.playerId,
        entry.cellIndex,
        entry.category,
        entry.difficulty,
        entry.question,
        entry.isCorrect ? 'Correct' : 'Wrong',
        entry.scoreChange,
        new Date(entry.timestamp).toLocaleString()
      ]);
    });
    
    return data;
  }
  
  // Create Key Sheet data (questions with answers)
  function createKeySheet() {
    const history = State.getAnswerHistory();
    
    const data = [];
    
    // Header
    data.push([
      'Turn #',
      'Cell #',
      'Category',
      'Difficulty',
      'Points',
      'Question',
      'Correct Answer',
      'Player/Team',
      'Result',
      'Score Change'
    ]);
    
    // Data rows
    history.forEach(entry => {
      data.push([
        entry.turnNumber,
        entry.cellIndex,
        entry.category,
        entry.difficulty,
        entry.points,
        entry.question,
        entry.correctAnswer,
        entry.playerName,
        entry.isCorrect ? '✓ Correct' : '✗ Wrong',
        entry.scoreChange
      ]);
    });
    
    return data;
  }
  
  // Create Config sheet data
  function createConfigSheet() {
    const stateData = State.exportStateForDownload();
    
    const data = [];
    
    data.push(['Configuration', 'Value']);
    data.push(['Mode', stateData.mode]);
    data.push(['Board Size', stateData.config.boardSize]);
    data.push(['Session Start', new Date(stateData.sessionStartTime).toLocaleString()]);
    data.push(['Session End', new Date(stateData.sessionEndTime).toLocaleString()]);
    data.push(['']);
    data.push(['Scoring Rules', '']);
    data.push(['Easy Points', stateData.config.points.EASY]);
    data.push(['Medium Points', stateData.config.points.MEDIUM]);
    data.push(['Hard Points', stateData.config.points.HARD]);
    data.push(['']);
    data.push(['Deduction Rates', '']);
    data.push(['Easy Deduction', `${stateData.config.deductionRates.EASY * 100}%`]);
    data.push(['Medium Deduction', `${stateData.config.deductionRates.MEDIUM * 100}%`]);
    data.push(['Hard Deduction', `${stateData.config.deductionRates.HARD * 100}%`]);
    
    return data;
  }
  
  // Export to XLSX
  function exportToXLSX() {
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Create sheets
      const scoresSheet = XLSX.utils.aoa_to_sheet(createScoresSheet());
      const historySheet = XLSX.utils.aoa_to_sheet(createHistorySheet());
      const keySheet = XLSX.utils.aoa_to_sheet(createKeySheet());
      const configSheet = XLSX.utils.aoa_to_sheet(createConfigSheet());
      
      // Add sheets to workbook
      XLSX.utils.book_append_sheet(wb, scoresSheet, 'Scores');
      XLSX.utils.book_append_sheet(wb, historySheet, 'History');
      XLSX.utils.book_append_sheet(wb, keySheet, 'Key Sheet');
      XLSX.utils.book_append_sheet(wb, configSheet, 'Config');
      
      // Generate filename
      const timestamp = getTimestamp();
      const filename = `dicequest_scores_${timestamp}.xlsx`;
      
      // Write file
      XLSX.writeFile(wb, filename);
      
      UI.showToast(`📥 Downloaded: ${filename}`, 'success');
      return true;
    } catch (error) {
      console.error('Export failed:', error);
      UI.showToast('❌ Export failed: ' + error.message, 'error');
      return false;
    }
  }
  
  // Public API
  return {
    exportToXLSX,
    getTimestamp
  };
})();
