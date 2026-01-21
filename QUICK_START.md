# 🎲 DiceQuest - Quick Start Guide

## Get Started in 3 Minutes!

### Step 1: Open the Game (10 seconds)
Simply double-click `index.html` to open in your web browser.
**No installation needed!**

### Step 2: Setup (1 minute)

1. **Choose a mode**:
   - Select "Individual (Students)" or "Team Mode"

2. **Import participants**:
   - Click "Choose File" under "Import Participants"
   - Select either:
     - `participants.csv` (for Individual mode - 6 sample students)
     - `participants_teams.csv` (for Team mode - 6 sample teams)
   - You'll see a green success message

3. **Click "▶️ Start Game"**
   - The board appears with 40 cells
   - First player's turn is ready

### Step 3: Play! (2 minutes)

1. **Click "🎲 Roll Dice"** to roll
2. Player moves automatically to the target cell
3. A question appears in a modal
4. **Mark the answer**:
   - Click "✅ Correct" or "❌ Wrong"
5. Score updates automatically
6. Next player's turn begins
7. **Repeat until someone crosses the finish line!**

### 🎁 Bonus: Download Results
Click **"📥 Download Scores"** anytime to get an XLSX file with:
- Final rankings
- Complete answer history
- Answer key with all questions

---

## 🎮 Game Rules Summary

### Scoring
- **Correct**: Get full points (Easy: 10, Medium: 20, Hard: 30)
- **Wrong**: Lose points based on difficulty
  - Easy: -10 (100%)
  - Medium: -12 (60%)
  - Hard: -9 (30%)

### Win Condition
- First player/team to cross the last cell (Cell 40) wins!

### Smart Features
- Questions replace ONLY after correct answers
- Wrong answers keep the question for the next player
- Top 7 players shown in real-time leaderboard
- Game auto-saves (you can close and resume later)

---

## 📁 Sample Files Included

| File | Purpose | Mode |
|------|---------|------|
| `participants.csv` | 6 sample students | Individual |
| `participants_teams.csv` | 6 sample teams | Team |
| `custom_questions_sample.csv` | Example custom questions | Optional upload |
| `questions.json` | 252 built-in questions | Default (pre-loaded) |

---

## 🔧 Need Help?

**Problem**: "Failed to load questions"  
**Fix**: Make sure `questions.json` is in the same folder as `index.html`

**Problem**: Participants not importing  
**Fix**: Check that your CSV has the correct headers:
- Individual mode: `Regd.Id, name`
- Team mode: `team`

**More help**: See `README.md` for detailed documentation

---

## 🌟 Pro Tips

1. **Test mode**: Enable "Manual Dice Override" to set specific rolls
2. **View history**: Click "📋 View Answer Key" to see all questions asked
3. **Pause anytime**: Use "⏸️ Pause" to freeze the game
4. **Custom questions**: Upload your own questions via CSV (see `custom_questions_sample.csv`)
5. **Save progress**: Game auto-saves - just close and reopen `index.html` to resume

---

**Ready? Open `index.html` and start playing! 🎲🎮**
