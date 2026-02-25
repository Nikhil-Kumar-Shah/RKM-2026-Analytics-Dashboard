const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

const dataDir = path.join('dataset');
const cheFile = path.join(dataDir, 'RKM 2026 \u2013 Attendance  (Responses) - CHE_Attendance.csv');
const regFile = path.join(dataDir, 'RKM 2026 \u2013 Attendance  (Responses) - Registration Data.csv');

const cheParsed = Papa.parse(fs.readFileSync(cheFile, 'utf-8'), { header: true, skipEmptyLines: true });
const regParsed = Papa.parse(fs.readFileSync(regFile, 'utf-8'), { header: true, skipEmptyLines: true });

console.log('CHE attendance rows:', cheParsed.data.length);
console.log('CHE headers:', Object.keys(cheParsed.data[0]));

// Build registration lookup
const regMap = new Map(regParsed.data.map(r => [
  (r['IIT Madras BS Student Email ID  '] || '').trim().toLowerCase(),
  { name: (r['Full Name (as per IITM records) '] || '').trim(),
    city: (r['Select the City You Will Participate In  '] || '').trim(),
    regCity: (r['Select the City You Will Participate In  '] || '').split('\u2013')[0].trim() }
]));

const TARGET_EMAILS = [
  '24f2006397@ds.study.iitm.ac.in',
  '24f3100284@es.study.iitm.ac.in',
  '25f3005255@ds.study.iitm.ac.in',
  '24f2002433@ds.study.iitm.ac.in',
];

console.log('\n--- 4 new attendees: CHE attendance row check ---');
cheParsed.data.forEach((row, i) => {
  const email = (row['Email Address'] || '').trim().toLowerCase();
  if (TARGET_EMAILS.includes(email)) {
    console.log(`Row ${i+1}: "${row['Full Name (as per IITM records)'] || row['Full Name (as per IITM records) ']}" | email="${email}"`);
    // Check how route.ts reads this email for CHE (uses 'Email Address')
    console.log('  Email Address col value:', JSON.stringify(row['Email Address']));
    const reg = regMap.get(email);
    console.log('  In registration CSV:', !!reg, reg ? '| name=' + reg.name + ' | city=' + reg.city : '');
  }
});

console.log('\n--- Registration CSV check for all 4 emails ---');
TARGET_EMAILS.forEach(e => {
  const reg = regMap.get(e);
  if (reg) {
    console.log('FOUND:', e, '| name:', reg.name, '| city:', reg.city);
  } else {
    console.log('NOT FOUND in reg:', e);
  }
});

// Also simulate route.ts attendanceMap for CHE
console.log('\n--- Simulating route.ts attendanceMap for CHE ---');
const attendanceMap = new Map();
cheParsed.data.forEach((row, i) => {
  const email = (row['Email Address'] || '').trim().toLowerCase();
  if (!email) { console.log('Row', i+1, 'has empty email!'); return; }
  if (!attendanceMap.has(email)) {
    attendanceMap.set(email, true);
  } else {
    console.log('Duplicate email in CHE:', email);
  }
});
console.log('attendanceMap size for CHE:', attendanceMap.size);

// Count who in CHE attendance is in registration
let matched = 0, unmatched = 0;
for (const [email] of attendanceMap.entries()) {
  if (regMap.has(email)) matched++;
  else { unmatched++; console.log('  Unmatched CHE email (not in reg):', email); }
}
console.log('CHE matched to reg:', matched, '| unmatched:', unmatched);

// Now simulate full masterData CHE count (reg with isAttended + attendance-only)
let cheAttended = 0;
for (const [email, reg] of regMap.entries()) {
  if (reg.regCity === 'Chennai' && attendanceMap.has(email)) cheAttended++;
}
// attendance-only for CHE
for (const [email] of attendanceMap.entries()) {
  if (!regMap.has(email)) cheAttended++;
}
console.log('\nSimulated CHE attended count:', cheAttended);
