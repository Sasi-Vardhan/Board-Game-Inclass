// Questions Module
// Manages question bank, buckets, replacement logic, and custom uploads

const Questions = (function() {
  'use strict';
  
  let allQuestions = [];
  let questionBuckets = {};  // Key: "difficulty_points" -> {available: [], used: []}
  
  // Load questions from JSON file
  async function loadDefaultQuestions() {
    try {
      const response = await fetch('questions.json');
      const questions = await response.json();
      allQuestions = questions;
      organizeBuckets(questions);
      return true;
    } catch (error) {
      console.error('Failed to load questions:', error);
      return false;
    }
  }
  
  // Organize questions into buckets by difficulty and points
  function organizeBuckets(questions) {
    questionBuckets = {};
    
    questions.forEach(q => {
      const key = `${q.difficulty}_${q.points}`;
      if (!questionBuckets[key]) {
        questionBuckets[key] = {
          available: [],
          used: [],
          difficulty: q.difficulty,
          points: q.points
        };
      }
      questionBuckets[key].available.push(q);
    });
    
    // Shuffle available questions in each bucket
    for (let key in questionBuckets) {
      questionBuckets[key].available = shuffle(questionBuckets[key].available);
    }
    
    State.setQuestionBanks(questionBuckets);
  }
  
  // Fisher-Yates shuffle
  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  
  // Get a random question from a specific bucket
  function getQuestion(difficulty, points) {
    const key = `${difficulty}_${points}`;
    const bucket = questionBuckets[key];
    
    if (!bucket) {
      console.error(`No bucket found for ${difficulty}/${points}`);
      return null;
    }
    
    // If available is empty, recycle from used
    if (bucket.available.length === 0) {
      if (bucket.used.length === 0) {
        console.error(`No questions in bucket ${key}`);
        return null;
      }
      // Recycle: move used to available and shuffle
      bucket.available = shuffle([...bucket.used]);
      bucket.used = [];
      
      // Show warning toast
      if (window.UI) {
        UI.showToast(`⚠️ ${difficulty} (${points}pts) questions exhausted — recycling used questions.`, 'warning');
      }
    }
    
    // Get next available question
    const question = bucket.available.shift();
    return question;
  }
  
  // Replace a question after it's used (only if answered correctly)
  function replaceQuestion(oldQuestion, markAsUsed = true) {
    const key = `${oldQuestion.difficulty}_${oldQuestion.points}`;
    const bucket = questionBuckets[key];
    
    if (!bucket) {
      console.error(`No bucket found for ${key}`);
      return oldQuestion;  // Return same question if no bucket
    }
    
    // Mark old question as used
    if (markAsUsed) {
      bucket.used.push(oldQuestion);
    }
    
    // Get a new question from the same bucket
    const newQuestion = getQuestion(oldQuestion.difficulty, oldQuestion.points);
    
    if (!newQuestion) {
      // If we can't get a new question, return the old one
      console.warn(`Could not replace question in ${key}`);
      return oldQuestion;
    }
    
    State.save();
    return newQuestion;
  }
  
  // Initialize board with random questions
  function initializeBoard() {
    const board = [];
    const boardSize = CONSTANTS.BOARD_SIZE;
    
    // Distribution strategy: mix of difficulties across the board
    // Easy: 50%, Medium: 30%, Hard: 20%
    const distribution = [];
    const easyCount = Math.floor(boardSize * 0.5);
    const mediumCount = Math.floor(boardSize * 0.3);
    const hardCount = boardSize - easyCount - mediumCount;
    
    for (let i = 0; i < easyCount; i++) distribution.push(CONSTANTS.DIFFICULTY.EASY);
    for (let i = 0; i < mediumCount; i++) distribution.push(CONSTANTS.DIFFICULTY.MEDIUM);
    for (let i = 0; i < hardCount; i++) distribution.push(CONSTANTS.DIFFICULTY.HARD);
    
    // Shuffle distribution
    const shuffledDist = shuffle(distribution);
    
    // Create board cells
    for (let i = 0; i < boardSize; i++) {
      const difficulty = shuffledDist[i];
      const points = CONSTANTS.POINTS[difficulty.toUpperCase()];
      const question = getQuestion(difficulty, points);
      
      if (question) {
        board.push({
          index: i,
          question: question
        });
      } else {
        console.error(`Could not get question for cell ${i}`);
        // Fallback: use a simple placeholder
        board.push({
          index: i,
          question: {
            id: `PLACEHOLDER_${i}`,
            difficulty: difficulty,
            points: points,
            category: 'General',
            question: 'Placeholder question',
            answer: 'Placeholder answer'
          }
        });
      }
    }
    
    State.setBoard(board);
    return board;
  }
  
  // Parse CSV text for questions
  function parseQuestionCSV(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV file is empty or has no data rows');
    }
    
    // Parse header
    const header = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    // Find column indices
    const findColumnIndex = (possibleNames) => {
      for (let name of possibleNames) {
        const index = header.indexOf(name);
        if (index !== -1) return index;
      }
      return -1;
    };
    
    const questionIdx = findColumnIndex(CONSTANTS.QUESTION_COLUMNS.QUESTION);
    const answerIdx = findColumnIndex(CONSTANTS.QUESTION_COLUMNS.ANSWER);
    const difficultyIdx = findColumnIndex(CONSTANTS.QUESTION_COLUMNS.DIFFICULTY);
    const categoryIdx = findColumnIndex(CONSTANTS.QUESTION_COLUMNS.CATEGORY);
    const pointsIdx = findColumnIndex(CONSTANTS.QUESTION_COLUMNS.POINTS);
    
    if (questionIdx === -1 || answerIdx === -1 || difficultyIdx === -1) {
      throw new Error('CSV must contain question, answer, and difficulty columns');
    }
    
    // Parse data rows
    const questions = [];
    const errors = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const cells = line.split(',').map(c => c.trim());
      
      const question = questionIdx !== -1 ? cells[questionIdx] : '';
      const answer = answerIdx !== -1 ? cells[answerIdx] : '';
      const difficulty = difficultyIdx !== -1 ? cells[difficultyIdx] : '';
      const category = categoryIdx !== -1 ? cells[categoryIdx] : 'General';
      let points = pointsIdx !== -1 ? parseInt(cells[pointsIdx]) : null;
      
      // Validation
      if (!question || !answer) {
        errors.push(`Line ${i + 1}: Missing question or answer`);
        continue;
      }
      
      // Validate and normalize difficulty
      const normalizedDiff = difficulty.charAt(0).toUpperCase() + difficulty.slice(1).toLowerCase();
      if (!['Easy', 'Medium', 'Hard'].includes(normalizedDiff)) {
        errors.push(`Line ${i + 1}: Invalid difficulty "${difficulty}". Must be Easy, Medium, or Hard`);
        continue;
      }
      
      // Auto-assign points if not provided
      if (!points || isNaN(points)) {
        points = CONSTANTS.POINTS[normalizedDiff.toUpperCase()];
      }
      
      // Validate category
      const normalizedCategory = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
      if (!['Science', 'History', 'General'].includes(normalizedCategory)) {
        errors.push(`Line ${i + 1}: Invalid category "${category}". Should be Science or History`);
        // Don't skip, just use as-is
      }
      
      questions.push({
        id: `CUSTOM_${Date.now()}_${i}`,
        category: normalizedCategory,
        difficulty: normalizedDiff,
        points: points,
        question: question,
        answer: answer
      });
    }
    
    if (errors.length > 0) {
      throw new Error('CSV parsing errors:\n' + errors.join('\n'));
    }
    
    if (questions.length === 0) {
      throw new Error('No valid questions found in CSV');
    }
    
    return questions;
  }
  
  // Handle question file upload
  async function handleQuestionUpload(file, mergeMode = false) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = function(e) {
        try {
          const text = e.target.result;
          const newQuestions = parseQuestionCSV(text);
          
          if (mergeMode) {
            // Merge: add to existing questions
            allQuestions = [...allQuestions, ...newQuestions];
          } else {
            // Replace: use only new questions
            allQuestions = newQuestions;
          }
          
          // Re-organize buckets
          organizeBuckets(allQuestions);
          
          // Re-initialize board with new questions
          const board = initializeBoard();
          
          resolve({
            success: true,
            count: newQuestions.length,
            mode: mergeMode ? 'merged' : 'replaced'
          });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = function() {
        reject(new Error('Failed to read file'));
      };
      
      reader.readAsText(file);
    });
  }
  
  // Get bucket statistics
  function getBucketStats() {
    const stats = {};
    for (let key in questionBuckets) {
      const bucket = questionBuckets[key];
      stats[key] = {
        difficulty: bucket.difficulty,
        points: bucket.points,
        available: bucket.available.length,
        used: bucket.used.length,
        total: bucket.available.length + bucket.used.length
      };
    }
    return stats;
  }
  
  // Validate bucket coverage for board
  function validateBucketCoverage() {
    const warnings = [];
    
    // Check if we have questions for all required difficulty/points combinations
    for (let difficulty of ['Easy', 'Medium', 'Hard']) {
      const points = CONSTANTS.POINTS[difficulty.toUpperCase()];
      const key = `${difficulty}_${points}`;
      
      if (!questionBuckets[key]) {
        warnings.push(`Missing questions for ${difficulty}/${points}`);
      } else if (questionBuckets[key].available.length + questionBuckets[key].used.length < 5) {
        warnings.push(`Only ${questionBuckets[key].available.length + questionBuckets[key].used.length} questions in ${difficulty}/${points} bucket`);
      }
    }
    
    return warnings;
  }
  
  // Public API
  return {
    loadDefaultQuestions,
    organizeBuckets,
    getQuestion,
    replaceQuestion,
    initializeBoard,
    handleQuestionUpload,
    parseQuestionCSV,
    getBucketStats,
    validateBucketCoverage,
    getAllQuestions: () => allQuestions,
    getBuckets: () => questionBuckets
  };
})();
