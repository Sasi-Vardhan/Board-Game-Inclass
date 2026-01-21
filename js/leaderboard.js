// Leaderboard Module
// Displays top players/teams with live updates

const Leaderboard = (function() {
  'use strict';
  
  // Render leaderboard in specified container
  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error('Leaderboard container not found');
      return;
    }
    
    const leaderboard = State.getLeaderboard();
    const mode = State.getMode();
    
    if (leaderboard.length === 0) {
      container.innerHTML = `
        <div class="leaderboard-empty">
          <p>No participants yet</p>
        </div>
      `;
      return;
    }
    
    let html = `
      <div class="leaderboard-header">
        <h3>🏆 Top ${CONSTANTS.LEADERBOARD_TOP_COUNT}</h3>
      </div>
      <div class="leaderboard-list">
    `;
    
    leaderboard.forEach(player => {
      const displayInfo = Participants.getDisplayInfo(player, mode);
      const medalEmoji = player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : player.rank === 3 ? '🥉' : '';
      
      html += `
        <div class="leaderboard-item ${player.rank <= 3 ? 'top-three' : ''}" data-player-id="${player.id}">
          <div class="rank">
            <span class="rank-number">${medalEmoji || player.rank}</span>
          </div>
          <div class="player-info">
            <div class="player-name">${displayInfo.primary}</div>
            <div class="player-meta">${displayInfo.secondary}</div>
          </div>
          <div class="player-stats">
            <div class="score">${player.score}</div>
            <div class="position">Cell ${player.position}</div>
          </div>
        </div>
      `;
    });
    
    html += `
      </div>
    `;
    
    container.innerHTML = html;
  }
  
  // Update leaderboard (shorthand)
  function update() {
    render('leaderboard');
  }
  
  // Public API
  return {
    render,
    update
  };
})();
