// DiceQuest - Game Configuration Constants
// All configurable game parameters are centralized here

const CONSTANTS = {
  // Board Configuration
  BOARD_SIZE: 40,  // Total number of cells on the board
  
  // Dice Configuration
  DICE_MIN: 1,
  DICE_MAX: 6,
  
  // Scoring Configuration
  POINTS: {
    EASY: 10,
    MEDIUM: 20,
    HARD: 30
  },
  
  // Deduction rates when answer is wrong (% of question points)
  DEDUCTION: {
    EASY: 1.0,    // 100% deduction
    MEDIUM: 0.6,  // 60% deduction
    HARD: 0.3     // 30% deduction
  },
  
  // Leaderboard Configuration
  LEADERBOARD_TOP_COUNT: 7,  // Show top 5-7 players
  
  // Animation Durations (milliseconds)
  ANIMATION: {
    DICE_ROLL: 800,
    PLAYER_MOVE_STEP: 200,
    TOAST_DURATION: 3000
  },
  
  // Storage Keys
  STORAGE: {
    GAME_STATE: 'dicequest_state',
    QUESTION_BANK: 'dicequest_questions'
  },
  
  // Game Modes
  MODE: {
    INDIVIDUAL: 'INDIVIDUAL',
    TEAM: 'TEAM'
  },
  
  // Question Difficulties
  DIFFICULTY: {
    EASY: 'Easy',
    MEDIUM: 'Medium',
    HARD: 'Hard'
  },
  
  // Question Categories
  CATEGORY: {
    SCIENCE: 'Science',
    HISTORY: 'History'
  },
  
  // Game States
  GAME_STATE: {
    NOT_STARTED: 'NOT_STARTED',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    ENDED: 'ENDED'
  },
  
  // File upload constraints
  MAX_FILE_SIZE: 5 * 1024 * 1024,  // 5MB
  
  // Participant file column names (case-insensitive matching)
  PARTICIPANT_COLUMNS: {
    INDIVIDUAL: {
      ID: ['regd.id', 'regd id', 'regdid', 'registration id', 'reg no', 'id', 'regno'],
      NAME: ['name', 'student name', 'studentname']
    },
    TEAM: {
      TEAM: ['team', 'team name', 'teamname', 'name']
    }
  },
  
  // Question file column names
  QUESTION_COLUMNS: {
    QUESTION: ['question', 'q', 'ques'],
    ANSWER: ['answer', 'ans', 'correct answer'],
    DIFFICULTY: ['difficulty', 'level', 'diff'],
    CATEGORY: ['category', 'subject', 'cat'],
    POINTS: ['points', 'marks', 'score']
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONSTANTS;
}
