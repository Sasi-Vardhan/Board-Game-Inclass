// Participants Module
// Handles participant import from CSV/XLSX with Individual and Team modes

const Participants = (function() {
  'use strict';
  
  // Parse CSV text
  function parseCSV(text) {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('File is empty or has no data rows');
    }
    
    const header = lines[0].split(',').map(h => h.trim().toLowerCase());
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const cells = line.split(',').map(c => c.trim());
      const row = {};
      
      header.forEach((col, index) => {
        row[col] = cells[index] || '';
      });
      
      data.push(row);
    }
    
    return { header, data };
  }
  
  // Parse XLSX using SheetJS
  function parseXLSX(arrayBuffer) {
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    
    if (jsonData.length < 2) {
      throw new Error('File is empty or has no data rows');
    }
    
    const header = jsonData[0].map(h => String(h).trim().toLowerCase());
    const data = [];
    
    for (let i = 1; i < jsonData.length; i++) {
      if (!jsonData[i] || jsonData[i].length === 0) continue;
      
      const row = {};
      header.forEach((col, index) => {
        row[col] = String(jsonData[i][index] || '').trim();
      });
      
      data.push(row);
    }
    
    return { header, data };
  }
  
  // Find column in header (case-insensitive, flexible matching)
  function findColumn(header, possibleNames) {
    for (let name of possibleNames) {
      if (header.includes(name)) {
        return name;
      }
    }
    return null;
  }
  
  // Parse Individual Mode participants
  function parseIndividual(data, header) {
    const idCol = findColumn(header, CONSTANTS.PARTICIPANT_COLUMNS.INDIVIDUAL.ID);
    const nameCol = findColumn(header, CONSTANTS.PARTICIPANT_COLUMNS.INDIVIDUAL.NAME);
    
    if (!idCol || !nameCol) {
      throw new Error(`Required columns not found. Expected: "Regd.Id" and "name". Found: ${header.join(', ')}`);
    }
    
    const participants = [];
    const seenIds = new Set();
    const errors = [];
    
    data.forEach((row, index) => {
      const id = row[idCol];
      const name = row[nameCol];
      
      // Validation
      if (!id || !name) {
        errors.push(`Row ${index + 2}: Missing Regd.Id or name`);
        return;
      }
      
      // Check for duplicate IDs
      if (seenIds.has(id)) {
        errors.push(`Row ${index + 2}: Duplicate Regd.Id "${id}"`);
        return;
      }
      
      seenIds.add(id);
      participants.push({
        id: id,
        name: name
      });
    });
    
    if (errors.length > 0) {
      throw new Error('Validation errors:\n' + errors.join('\n'));
    }
    
    if (participants.length === 0) {
      throw new Error('No valid participants found');
    }
    
    return participants;
  }
  
  // Parse Team Mode participants
  function parseTeam(data, header) {
    const teamCol = findColumn(header, CONSTANTS.PARTICIPANT_COLUMNS.TEAM.TEAM);
    
    if (!teamCol) {
      throw new Error(`Required column not found. Expected: "team". Found: ${header.join(', ')}`);
    }
    
    const teams = [];
    const seenNames = new Map();  // Track team names and count occurrences
    
    data.forEach((row, index) => {
      const teamName = row[teamCol];
      
      if (!teamName) {
        return;  // Skip empty rows
      }
      
      // Handle duplicate team names
      let finalName = teamName;
      let id = `TEAM_${String(index + 1).padStart(3, '0')}`;
      
      if (seenNames.has(teamName)) {
        const count = seenNames.get(teamName) + 1;
        seenNames.set(teamName, count);
        finalName = `${teamName} (${count})`;
        
        if (window.UI) {
          UI.showToast(`⚠️ Duplicate team name "${teamName}" renamed to "${finalName}"`, 'warning');
        }
      } else {
        seenNames.set(teamName, 1);
      }
      
      teams.push({
        id: id,
        name: finalName,
        originalName: teamName
      });
    });
    
    if (teams.length === 0) {
      throw new Error('No valid teams found');
    }
    
    return teams;
  }
  
  // Handle file upload
  async function handleFileUpload(file, mode) {
    return new Promise((resolve, reject) => {
      const fileName = file.name.toLowerCase();
      const isCSV = fileName.endsWith('.csv');
      const isXLSX = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
      
      if (!isCSV && !isXLSX) {
        reject(new Error('Invalid file type. Please upload a CSV or XLSX file.'));
        return;
      }
      
      const reader = new FileReader();
      
      reader.onload = function(e) {
        try {
          let parsed;
          
          if (isCSV) {
            const text = e.target.result;
            parsed = parseCSV(text);
          } else {
            const arrayBuffer = e.target.result;
            parsed = parseXLSX(arrayBuffer);
          }
          
          let participants;
          
          if (mode === CONSTANTS.MODE.INDIVIDUAL) {
            participants = parseIndividual(parsed.data, parsed.header);
          } else {
            participants = parseTeam(parsed.data, parsed.header);
          }
          
          resolve(participants);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = function() {
        reject(new Error('Failed to read file'));
      };
      
      if (isCSV) {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    });
  }
  
  // Validate participants
  function validate(participants, mode) {
    if (!participants || participants.length === 0) {
      throw new Error('No participants loaded');
    }
    
    if (mode === CONSTANTS.MODE.INDIVIDUAL) {
      // Check for duplicate IDs
      const ids = participants.map(p => p.id);
      const uniqueIds = new Set(ids);
      if (ids.length !== uniqueIds.size) {
        throw new Error('Duplicate Regd.Id found');
      }
    }
    
    // Check for minimum participants
    if (participants.length < 1) {
      throw new Error('At least 1 participant is required');
    }
    
    return true;
  }
  
  // Get participant display info
  function getDisplayInfo(participant, mode) {
    if (mode === CONSTANTS.MODE.INDIVIDUAL) {
      return {
        primary: participant.name,
        secondary: `ID: ${participant.id}`
      };
    } else {
      return {
        primary: participant.name,
        secondary: 'Team'
      };
    }
  }
  
  // Public API
  return {
    handleFileUpload,
    validate,
    getDisplayInfo,
    parseCSV,
    parseXLSX
  };
})();
