const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// Simple diagnostic: report domain counts in the sanitized dataset.
// No emails are ever referenced.

const dataDir = path.join(__dirname, 'dataset');
const regFile = path.join(dataDir, 'RKM 2026 – Attendance  (Responses) - Registration Data-sanitized.csv');

function countDomains(rows, key = 'Domain') {
  const map = new Map();
  rows.forEach(r => {
    const dom = (r[key] || '').trim().toLowerCase();
    if (dom) map.set(dom, (map.get(dom) || 0) + 1);
  });
  return map;
}

try {
  const regCsv = fs.readFileSync(regFile, 'utf8');
  const regParsed = Papa.parse(regCsv, { header: true, skipEmptyLines: true });
  console.log('Registration domain counts:');
  console.log(countDomains(regParsed.data));

  const attFiles = fs.readdirSync(dataDir)
    .filter(f => f.includes('Attendance') && f.endsWith('-sanitized.csv'));

  for (const f of attFiles) {
    const attCsv = fs.readFileSync(path.join(dataDir, f), 'utf8');
    const attParsed = Papa.parse(attCsv, { header: true, skipEmptyLines: true });
    console.log(`\n${f} attendance domain counts:`);
    console.log(countDomains(attParsed.data));
  }
} catch (e) {
  console.error('diag_che error', e);
}
