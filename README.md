# 🎲 DiceQuest - Classroom Board Game

**DiceQuest** is a fully functional, offline-capable classroom board game where teachers run live game sessions, students/teams participate, and scores are tracked automatically with real-time leaderboards and XLSX export.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Offline](https://img.shields.io/badge/offline-capable-orange)

---

## 📋 Table of Contents

- [Features](#-features)
- [Quick Start](#-quick-start)
- [File Structure](#-file-structure)
- [Game Modes](#-game-modes)
- [Gameplay Flow](#-gameplay-flow)
- [Scoring System](#-scoring-system)
- [Question Management](#-question-management)
- [Export & Reporting](#-export--reporting)
- [Configuration](#-configuration)
- [Sample Data Files](#-sample-data-files)
- [Browser Compatibility](#-browser-compatibility)
- [Troubleshooting](#-troubleshooting)
- [Technical Details](#-technical-details)

---

## ✨ Features

### Core Game Features
- **🎯 Two Game Modes**: Individual (Students) and Team modes
- **🎲 Dice Roll Mechanics**: Animated dice with manual override option
- **🎮 40-Cell Board**: Configurable board with mixed difficulty questions
- **📊 Live Leaderboard**: Top 5-7 players displayed in real-time
- **💾 Auto-Save**: Game state persists using localStorage
- **📥 XLSX Import/Export**: Full offline support for participant and score management

### Question System
- **252 Built-in Questions**: 
  - 84 Easy (10 pts each)
  - 84 Medium (20 pts each)
  - 84 Hard (30 pts each)
  - Categories: Science & History
- **Smart Question Replacement**: Questions replaced ONLY after correct answers
- **Same Difficulty + Points Matching**: Maintains fairness across the board
- **No Repeats Policy**: Questions don't repeat until bucket is exhausted
- **Custom Question Upload**: CSV upload with merge or replace options

### Scoring & Feedback
- **Correct Answer**: Add full points
- **Wrong Answer**: Deduct based on difficulty
  - Easy: 100% deduction (10 pts)
  - Medium: 60% deduction (12 pts)
  - Hard: 30% deduction (9 pts)
- **Real-time Toast Notifications**: Visual feedback for all actions
- **Comprehensive History Tracking**: Every question and answer logged

### Teacher Controls
- **Pause/Resume Game**: Control game flow during class
- **Skip Turn**: Skip current player if needed
- **Manual Dice Override**: Set specific dice values for testing
- **Soft/Hard Reset**: Reset game with or without clearing participants

### Export & Reporting
- **Multi-Sheet XLSX Export**: 
  - **Scores**: Final rankings with detailed stats
  - **History**: Complete answer log with timestamps
  - **Key Sheet**: Questions + correct answers + outcomes
  - **Config**: Game settings and session info
- **Timestamped Filenames**: `dicequest_scores_YYYY-MM-DD_HH-MM.xlsx`

---

## 🚀 Quick Start

### Step 1: Open the Game
Simply open `index.html` in any modern web browser. No installation or server required!

```bash
# Navigate to the project folder
cd dicequest

# Open in browser (double-click or use command line)
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

### Step 2: Setup Your Game

1. **Select Mode**
   - Choose **Individual** for student-based gameplay
   - Choose **Team** for team-based gameplay

2. **Import Participants**
   - Click "Choose File" under "Import Participants"
   - Select your `participants.csv` or `participants.xlsx` file
   - Expected format:
     - **Individual Mode**: `Regd.Id, name`
     - **Team Mode**: `team`

3. **(Optional) Upload Custom Questions**
   - Upload a CSV file with your own questions
   - Choose "Merge" to add to defaults or replace entirely

4. **Start Game**
   - Click **▶️ Start Game**
   - The board initializes with 40 cells
   - First player's turn begins

### Step 3: Play!

1. Click **🎲 Roll Dice** to roll (1-6)
2. Player moves automatically to the target cell
3. A question modal appears
4. Teacher marks the answer as ✅ **Correct** or ❌ **Wrong**
5. Score updates instantly
6. Next player's turn begins

### Step 4: Export Results

- Click **📥 Download Scores** anytime to export game data
- Download includes all sheets (Scores, History, Key Sheet, Config)

---

## 📁 File Structure

```
dicequest/
├── index.html                  # Main HTML file
├── README.md                   # This file
├── participants.csv            # Sample participants (Individual mode)
├── questions.json              # 252 built-in questions
│
├── css/
│   ├── styles.css             # Main styles & layout
│   ├── board.css              # Board-specific styles
│   ├── modal.css              # Modal styles
│   └── toast.css              # Toast notification styles
│
└── js/
    ├── constants.js           # Configurable constants
    ├── state.js               # State management + localStorage
    ├── questions.js           # Question bank & bucket logic
    ├── participants.js        # Participant import (CSV/XLSX)
    ├── game.js                # Game logic (dice, turns, scoring)
    ├── leaderboard.js         # Leaderboard rendering
    ├── export.js              # XLSX export functionality
    ├── ui.js                  # UI rendering & animations
    ├── app.js                 # Main application coordinator
    │
    └── vendor/
        └── xlsx.full.min.js   # SheetJS library (offline XLSX support)
```

---

## 🎮 Game Modes

### Individual Mode

**Participants File Format** (`participants.csv` or `.xlsx`)

```csv
Regd.Id,name
22,Sasi Kumar
19,Ram Prasad
35,Priya Sharma
```

**Accepted Header Variants**:
- `Regd.Id`, `Regd ID`, `RegdId`, `Registration Id`, `Reg No`, `ID`
- `name`, `Name`, `Student Name`

**Features**:
- Each student competes individually
- Leaderboard shows student names and IDs
- Export includes `Regd.Id` column

---

### Team Mode

**Participants File Format** (`participants_teams.csv` or `.xlsx`)

```csv
team
Red Team
Blue Team
Green Team
```

**Accepted Header Variants**:
- `team`, `Team Name`, `name`

**Features**:
- Each team competes as a single player
- Duplicate team names auto-renamed (e.g., "Red Team (2)")
- Export shows team names

---

## 🎯 Gameplay Flow

### 1. Turn Structure

```
Current Player → Roll Dice → Move on Board → Land on Cell → 
Question Modal → Teacher Marks Answer → Score Update → 
Leaderboard Refresh → Next Player's Turn
```

### 2. Movement Rules

- Dice rolls 1-6
- Player moves forward that many cells
- Movement is animated step-by-step
- If player **crosses the last cell** → **Game Ends** (no final question)

### 3. Question Modal

When a player lands on a cell:

1. **Modal Opens** showing:
   - Player/Team name
   - Question category (Science/History)
   - Difficulty badge (Easy/Medium/Hard)
   - Points value
   - Question text

2. **Teacher Actions**:
   - Click "Show Answer" to reveal correct answer
   - Mark as ✅ **Correct** or ❌ **Wrong**

3. **After Marking**:
   - Score updates immediately
   - Answer logged to history
   - If correct: question replaced with new question (same difficulty + points)
   - If wrong: question remains on that cell
   - Next player's turn

---

## 💯 Scoring System

### Configurable Constants (js/constants.js)

```javascript
POINTS: {
  EASY: 10,
  MEDIUM: 20,
  HARD: 30
}

DEDUCTION: {
  EASY: 1.0,    // 100% deduction
  MEDIUM: 0.6,  // 60% deduction
  HARD: 0.3     // 30% deduction
}
```

### Scoring Examples

| Difficulty | Points | Correct | Wrong (Deduction) |
|------------|--------|---------|-------------------|
| Easy       | 10     | +10     | -10 (100%)        |
| Medium     | 20     | +20     | -12 (60%)         |
| Hard       | 30     | +30     | -9 (30%)          |

### Why Different Deduction Rates?

**Fairness Design**: Harder questions have lower penalties to encourage risk-taking:
- **Easy questions**: Full penalty (students should know these)
- **Medium questions**: Moderate penalty (challenging but fair)
- **Hard questions**: Lower penalty (encourages attempting tough questions)

---

## 📚 Question Management

### Built-in Question Bank (252 total)

- **Structure**: `questions.json`
- **Fields**:
  ```json
  {
    "id": "E_S_001",
    "category": "Science",
    "difficulty": "Easy",
    "points": 10,
    "question": "What is the chemical symbol for water?",
    "answer": "H2O"
  }
  ```

### Custom Question Upload

**CSV Format**:
```csv
question,answer,difficulty,category,points
What is photosynthesis?,Process by which plants make food,Easy,Science,10
Who was Napoleon?,French military leader,Medium,History,20
```

**Required Columns**: `question`, `answer`, `difficulty`  
**Optional Columns**: `category`, `points` (auto-assigned if missing)

**Upload Modes**:
1. **Replace**: Clears default questions, uses only uploaded ones
2. **Merge**: Adds uploaded questions to existing bank (duplicates removed)

### Question Replacement Logic

**Critical Rule**: Questions are replaced **ONLY after correct answers**.

#### How It Works:

1. **Question Bank Organization**:
   - Questions grouped into "buckets" by `difficulty + points`
   - Example buckets: `Easy_10`, `Medium_20`, `Hard_30`

2. **On Correct Answer**:
   - Old question marked as "used"
   - New question picked from same bucket (same difficulty + points)
   - Cell's question updated

3. **On Wrong Answer**:
   - Question **remains** on that cell
   - Available for next player landing there

4. **Bucket Exhaustion**:
   - If no unused questions in bucket → recycle used questions
   - Shuffle recycled questions
   - Warning toast shown

---

## 📥 Export & Reporting

### XLSX Export Structure

#### Sheet 1: Scores
| Rank | Regd.Id/Team | Name | Score | Position | Correct | Wrong | Total Turns |
|------|--------------|------|-------|----------|---------|-------|-------------|

#### Sheet 2: History
| Turn # | Player/Team | Player ID | Cell # | Category | Difficulty | Question | Correct/Wrong | Points Change | Timestamp |
|--------|-------------|-----------|--------|----------|------------|----------|---------------|---------------|-----------|

#### Sheet 3: Key Sheet
| Turn # | Cell # | Category | Difficulty | Points | Question | Correct Answer | Player/Team | Result | Score Change |
|--------|--------|----------|------------|--------|----------|----------------|-------------|--------|--------------|

#### Sheet 4: Config
| Configuration | Value |
|---------------|-------|
| Mode | INDIVIDUAL / TEAM |
| Board Size | 40 |
| Session Start | 2024-01-15 10:30:00 |
| Session End | 2024-01-15 11:15:00 |
| Easy Points | 10 |
| Medium Points | 20 |
| Hard Points | 30 |
| Easy Deduction | 100% |
| Medium Deduction | 60% |
| Hard Deduction | 30% |

### Export Anytime

- Click **📥 Download Scores** button
- Available during game or after completion
- Filename format: `dicequest_scores_2024-01-15_10-30.xlsx`

---

## ⚙️ Configuration

### Edit Constants (js/constants.js)

```javascript
const CONSTANTS = {
  // Board size
  BOARD_SIZE: 40,  // Change to any value (20, 50, 100, etc.)
  
  // Points per difficulty
  POINTS: {
    EASY: 10,
    MEDIUM: 20,
    HARD: 30
  },
  
  // Deduction rates (% of points)
  DEDUCTION: {
    EASY: 1.0,    // 100%
    MEDIUM: 0.6,  // 60%
    HARD: 0.3     // 30%
  },
  
  // Leaderboard size
  LEADERBOARD_TOP_COUNT: 7,  // Show top N players
  
  // Animation speeds
  ANIMATION: {
    DICE_ROLL: 800,           // Dice animation (ms)
    PLAYER_MOVE_STEP: 200,    // Movement per cell (ms)
    TOAST_DURATION: 3000      // Toast display time (ms)
  }
};
```

---

## 📄 Sample Data Files

### participants.csv (Individual Mode)

```csv
Regd.Id,name
22,Sasi Kumar
19,Ram Prasad
35,Priya Sharma
41,Amit Patel
28,Sneha Reddy
15,Arjun Singh
```

### participants_teams.csv (Team Mode)

```csv
team
Red Team
Blue Team
Green Team
Yellow Team
```

### custom_questions.csv (Optional)

```csv
question,answer,difficulty,category,points
What is the capital of France?,Paris,Easy,History,10
What is Newton's First Law?,Law of Inertia,Medium,Science,20
Who wrote War and Peace?,Leo Tolstoy,Hard,History,30
```

**Note**: To create `participants.xlsx`, open the CSV in Excel/Google Sheets and save as `.xlsx`.

---

## 🌐 Browser Compatibility

**Tested and Working**:
- ✅ Google Chrome 90+
- ✅ Mozilla Firefox 88+
- ✅ Microsoft Edge 90+
- ✅ Safari 14+
- ✅ Opera 76+

**Requirements**:
- JavaScript enabled
- localStorage support
- ES6 support (all modern browsers)

---

## 🔧 Troubleshooting

### Issue: "Failed to load questions"
**Solution**: Ensure `questions.json` is in the same directory as `index.html`.

### Issue: Participants not importing
**Check**:
1. File has correct headers (`Regd.Id, name` or `team`)
2. No duplicate `Regd.Id` values in Individual mode
3. File encoding is UTF-8

### Issue: Game state not saving
**Check**:
1. Browser allows localStorage
2. Not in Private/Incognito mode
3. Clear browser cache and try again

### Issue: XLSX export not working
**Solution**: Ensure `js/vendor/xlsx.full.min.js` is present and loaded.

### Issue: Dice animation not smooth
**Solution**: Adjust animation speeds in `js/constants.js`:
```javascript
ANIMATION: {
  DICE_ROLL: 500,        // Faster
  PLAYER_MOVE_STEP: 100  // Faster movement
}
```

---

## 🛠 Technical Details

### Architecture

**Modular Design**: Each component is a self-contained module (IIFE pattern)

```
App.js (Coordinator)
    ↓
├─ State.js (localStorage persistence)
├─ Questions.js (bucket management)
├─ Participants.js (CSV/XLSX parsing)
├─ Game.js (game logic)
├─ UI.js (rendering & animations)
├─ Leaderboard.js (ranking display)
└─ Export.js (XLSX generation)
```

### Data Flow

```
User Action → App.js → Module → State.js → localStorage
                                     ↓
                                  UI.js → DOM Update
```

### State Management

- **Centralized State**: Single source of truth in `State.js`
- **Auto-Save**: State saved to localStorage after every action
- **Resume Support**: Prompt to resume on reload

### Question Bucket Algorithm

```javascript
// Buckets organized as: "difficulty_points"
buckets = {
  "Easy_10": { available: [...], used: [...] },
  "Medium_20": { available: [...], used: [...] },
  "Hard_30": { available: [...], used: [...] }
}

// On replacement:
1. Mark old question as "used"
2. Pick from "available" in same bucket
3. If empty → shuffle "used" back to "available"
4. Return new question
```

---

## 📝 License

MIT License - Feel free to use and modify for your classroom!

---

## 🙏 Credits

- **SheetJS (xlsx.full.min.js)**: XLSX import/export functionality
- **Question Database**: Curated educational content

---

## 📞 Support

For issues or questions, please check the Troubleshooting section or review the code comments.

---

**Enjoy playing DiceQuest! 🎲🎮**
