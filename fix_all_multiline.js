// Find ALL rows with embedded newlines by tracking quote balance
const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

const dataDir = path.join('dataset');
const regFile = path.join(dataDir, 'RKM 2026 \u2013 Attendance  (Responses) - Registration Data.csv');
let raw = fs.readFileSync(regFile, 'utf-8');

// Split into raw lines
const lines = raw.split('\n').map(l => l.replace(/\r$/, ''));
console.log('Total raw lines (incl header):', lines.length);

// Walk through lines and track which are "continuation" lines
// A proper row starts with: M/D/YYYY (old rows) OR , (new added rows with empty timestamp)
// A continuation line is one that's part of a multi-line field
const datePattern = /^\d{1,2}\/\d{1,2}\/\d{4}/;
const newRowPattern = /^,\S/; // our added rows start with comma then name

const multiLineRows = [];
let openQuotes = 0;
let rowStartLine = 1; // 1-based, line 0 is header

for (let i = 1; i < lines.length; i++) {
  if (!lines[i].trim()) continue;
  
  const isRowStart = datePattern.test(lines[i]) || newRowPattern.test(lines[i]);
  
  if (isRowStart && openQuotes === 0) {
    rowStartLine = i;
  }
  
  // Count quote parity in this line
  let inMode = false;
  for (let c = 0; c < lines[i].length; c++) {
    if (lines[i][c] === '"') {
      if (!inMode && c + 1 < lines[i].length && lines[i][c+1] === '"') {
        c++; // escaped double quote
      } else {
        inMode = !inMode;
      }
    }
  }
  
  // Actually: simpler approach - if a line is NOT a proper row start
  // it MUST be a continuation
  if (!isRowStart && openQuotes === 0 && i > 0) {
    multiLineRows.push({ continuationLine: i + 1, prevLine: i, prevContent: lines[i-1].slice(0, 80), thisContent: lines[i].slice(0, 80) });
  }
}

console.log('\nFound', multiLineRows.length, 'continuation lines:');
multiLineRows.forEach(r => {
  console.log('  Continuation at line', r.continuationLine);
  console.log('    Prev:', r.prevContent);
  console.log('    This:', r.thisContent);
  console.log();
});

// Now fix ALL embedded newlines
let fixCount = 0;
// Use quote-balanced approach: find all \n that are inside an open quoted field
let inQuote = false;
let i = 0;
const result = [];
while (i < raw.length) {
  const ch = raw[i];
  if (ch === '"') {
    // Check for escaped quote
    if (inQuote && i+1 < raw.length && raw[i+1] === '"') {
      result.push(ch, raw[i+1]);
      i += 2;
      continue;
    }
    inQuote = !inQuote;
    result.push(ch);
  } else if (ch === '\n' && inQuote) {
    // Embedded newline inside a quoted field - replace with space
    // But also remove preceding \r if present
    if (result.length > 0 && result[result.length-1] === '\r') {
      result.pop();
    }
    result.push(' ');
    fixCount++;
  } else {
    result.push(ch);
  }
  i++;
}
const fixed = result.join('');
console.log('\nFixed', fixCount, 'embedded newlines.');

fs.writeFileSync(regFile, fixed, 'utf8');

const rawNew = fs.readFileSync(regFile, 'utf-8');
const ppNew = Papa.parse(rawNew, { header: true, skipEmptyLines: true });
console.log('Papaparse after fix:', ppNew.data.length);
console.log('PP errors:', ppNew.errors.length);

const rawLinesNew = rawNew.split('\n').filter(l => l.replace(/\r/,'').trim());
console.log('Raw lines after fix:', rawLinesNew.length, '=> data:', rawLinesNew.length - 1);

const rohit = ppNew.data.find(r => (r['IIT Madras BS Student Email ID  '] || '').trim() === '25f3005963@ds.study.iitm.ac.in');
console.log('\nRohit Singh present:', !!rohit, rohit ? '| medical: ' + rohit['Do you have any medical condition or injury that the organizers should be aware of?  '] : '');

// City distribution
const cityCount = {};
ppNew.data.forEach(r => {
  const city = (r['Select the City You Will Participate In  '] || '').split('\u2013')[0].trim() || '(empty)';
  cityCount[city] = (cityCount[city] || 0) + 1;
});
console.log('\nCity distribution:');
Object.entries(cityCount).sort((a, b) => b[1] - a[1]).forEach(([c, n]) => console.log('  ' + c + ': ' + n));
console.log('Total:', Object.values(cityCount).reduce((a,b)=>a+b,0));
