const fs=require('fs');const Papa=require('papaparse');const path=require('path');
const datasetDir='dataset';const FILE_PREFIX='RKM 2026 – Attendance  (Responses) - ';
const CSV_FILES={Chennai:{file:'CHE_Attendance.csv',eventDate:'2026-02-22'},Delhi:{file:'DEL_Attendance.csv',eventDate:'2026-02-21'},Hyderabad:{file:'HYD_Attendance.csv',eventDate:'2026-02-22'},Jaipur:{file:'JPR_Attendance.csv',eventDate:'2026-02-22'},Kolkata:{file:'KOL_Attendance.csv',eventDate:'2026-02-22'},Lucknow:{file:'LKO_Attendance.csv',eventDate:'2026-02-18'},Mumbai:{file:'MUM_Attendance.csv',eventDate:'2026-02-21'},Patna:{file:'PAT_Attendance.csv',eventDate:'2026-02-22'}};
function chooseCsv(fileName){const sanitized=path.join(datasetDir,fileName.replace(/\.csv$/i,'-sanitized.csv'));const original=path.join(datasetDir,fileName);return fs.existsSync(sanitized)?sanitized:original;}
function extractDomain(email){const p=(email||'').split('@');return p.length===2?p[1].toLowerCase():'';}
function extractCity(raw){return (raw||'').split('–')[0].split('-')[0].trim();}

const regFile=chooseCsv(`${FILE_PREFIX}Registration Data.csv`);
const regCsv=fs.readFileSync(regFile,'utf8');const regs=Papa.parse(regCsv,{header:true,skipEmptyLines:true}).data;
console.log('first 5 registrations',regs.slice(0,5).map(r=>({city:extractCity(r['Select the City You Will Participate In  ']||''),domain:(r['Domain']||'').trim().toLowerCase()})));

const attendanceMap=new Map();
for(const [city,{file,eventDate}] of Object.entries(CSV_FILES)){
  const filePath=chooseCsv(`${FILE_PREFIX}${file}`);
  const csv=fs.readFileSync(filePath,'utf8');
  const rows=Papa.parse(csv,{header:true,skipEmptyLines:true}).data;
  rows.forEach(r=>{
    let domain=(r['Domain']||'').trim().toLowerCase();
    if(!domain){const raw=(r['Email Address']||r['IITM BS Student Email ID  ']||'').trim().toLowerCase();domain=extractDomain(raw);}    
    if(!domain) return;
    const key=`${domain}|${city}`;
    attendanceMap.set(key,{city,domain});
  });
}
// print some attendanceMap keys
console.log('sample attendance keys',Array.from(attendanceMap.keys()).slice(0,10));

// compute full metrics similar to API
const registrations = regs.map(row => {
  let domain = (row['Domain']||'').trim().toLowerCase();
  if(!domain){
    const rawEmail=(row['IIT Madras BS Student Email ID  ']||'').trim().toLowerCase();
    domain = extractDomain(rawEmail);
  }
  return {
    domain,
    name:(row['Full Name (as per IITM records) ']||'').trim(),
    city: extractCity(row['Select the City You Will Participate In  ']||''),
    gender:(row['Your Gender']||'').trim(),
    sport:'', badmintonType:'', cricketRole:'', house:'', age:null,
    isAttended:false, attendanceSport:'', reportingTime:'', isLateSubmission:false,
  };
}).filter(r=>r.domain);

const totalRegistrations = registrations.length;
const totalAttended = attendanceMap.size;

console.log('totalRegistrations', totalRegistrations);
console.log('totalAttended', totalAttended);

const masterData = registrations.map(r=>{
  const key = `${r.domain}|${r.city}`;
  const att = attendanceMap.get(key);
  return {...r, isAttended:!!att};
});

const matched = masterData.filter(r=>r.isAttended).length;
console.log('matched registrations', matched);

const cityCount = {};
masterData.forEach(r=>{
  cityCount[r.city] = cityCount[r.city] || {reg:0,att:0};
  cityCount[r.city].reg++;
  if(r.isAttended) cityCount[r.city].att++;
});
console.log('cityCounts', cityCount);

