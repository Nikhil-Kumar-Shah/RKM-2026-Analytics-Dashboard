import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

// Copied logic from api/data/route.ts but simplified for CLI

const FILE_PREFIX = 'RKM 2026 – Attendance  (Responses) - ';
const CSV_FILES: Record<string, { file: string; eventDate: string }> = {
  Chennai:   { file: 'CHE_Attendance.csv',          eventDate: '2026-02-22' },
  Delhi:     { file: 'DEL_Attendance.csv',          eventDate: '2026-02-21' },
  Hyderabad: { file: 'HYD_Attendance.csv',          eventDate: '2026-02-22' },
  Jaipur:    { file: 'JPR_Attendance.csv',          eventDate: '2026-02-22' },
  Kolkata:   { file: 'KOL_Attendance.csv',          eventDate: '2026-02-22' },
  Lucknow:   { file: 'LKO_Attendance.csv',          eventDate: '2026-02-18' },
  Mumbai:    { file: 'MUM_Attendance.csv',          eventDate: '2026-02-21' },
  Patna:     { file: 'PAT_Attendance.csv',          eventDate: '2026-02-22' },
};

function extractDomain(email: string): string {
  const parts = (email || '').split('@');
  return parts.length === 2 ? parts[1].toLowerCase() : '';
}
function normalizeCity(raw: string): string {
  const key = (raw || '').trim().toLowerCase();
  const CITY_ALIASES: Record<string,string> = { 'kolkatta':'Kolkata','kolkata':'Kolkata' };
  return CITY_ALIASES[key] ?? (raw||'').trim();
}
function normalizeSport(raw: string): string {
  const s=(raw||'').toLowerCase();
  const hasBadminton=s.includes('badminton');
  const hasCricket=s.includes('cricket');
  if(hasBadminton && hasCricket) return 'Both';
  if(hasBadminton) return 'Badminton';
  if(hasCricket) return 'Cricket';
  return raw.trim()||'Unknown';
}
function extractCity(raw:string):string{
  return (raw||'').split('–')[0].split('-')[0].trim();
}

(async()=>{
  const datasetDir = path.join(process.cwd(),'dataset');
  // parse registration
  const regFile = fs.existsSync(path.join(datasetDir, `${FILE_PREFIX}Registration Data-sanitized.csv`))
    ? path.join(datasetDir, `${FILE_PREFIX}Registration Data-sanitized.csv`)
    : path.join(datasetDir, `${FILE_PREFIX}Registration Data.csv`);
  const regCsv = fs.readFileSync(regFile,'utf-8');
  const regParsed = Papa.parse(regCsv,{header:true,skipEmptyLines:true});
  interface RegRow{[key:string]:string;}
  const registrations = (regParsed.data as RegRow[]).map(row=>{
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
      sport: normalizeSport(row['Select the Sport You Want to Participate In  ']||''),
      badmintonType:(row['Preferred participation Type in Badminton']||'').trim(),
      cricketRole:(row['Preferred Role in Cricket']||'').trim(),
      house:(row['House Affiliation  ']||'').trim(),
      age: row['Your age']?parseInt(row['Your age'],10)||null:null,
      isAttended:false,
      attendanceSport:'', reportingTime:'', isLateSubmission:false,
    };
  }).filter(r=>r.domain);

  // parse attendance files independently
  interface AttRow { city:string; sport:string; gender:string; reportingTime:string; isLate:boolean; timestamp:string; domain:string; }
  const attendanceRecords: AttRow[] = [];
  const dataQualityFlags={lateSubmissions:0,citiesWithLateData:new Set<string>()};
  // helper to prefer sanitized attendance files
  function chooseCsv(fileName: string): string {
    const sanitized = path.join(datasetDir, fileName.replace(/\.csv$/i, '-sanitized.csv'));
    const original = path.join(datasetDir, fileName);
    return fs.existsSync(sanitized) ? sanitized : original;
  }

  for(const [city,{file,eventDate}] of Object.entries(CSV_FILES)){
    const filePath = chooseCsv(`${FILE_PREFIX}${file}`);
    if(!fs.existsSync(filePath)) continue;
    const csv=fs.readFileSync(filePath,'utf-8');
    const parsed=Papa.parse(csv,{header:true,skipEmptyLines:true});
    for(const row of parsed.data as RegRow[]){
      let domain = (row['Domain']||'').trim().toLowerCase();
      if(!domain){
        const rawEmail=city==='Delhi'
          ? (row['IITM BS Student Email ID  ']||row['Email Address']||'').trim().toLowerCase()
          : (row['Email Address']||'').trim().toLowerCase();
        domain = extractDomain(rawEmail);
      }
      if(!domain) continue;
      const timestamp=(row['Timestamp']||'').trim();
      let isLate=false;
      if(timestamp){const submittedDate=new Date(timestamp).toISOString().slice(0,10);
        isLate=submittedDate>eventDate;
        if(isLate){dataQualityFlags.lateSubmissions++;dataQualityFlags.citiesWithLateData.add(city);}
      }
      const sport = city==='Delhi' ? normalizeSport(row['Which sport(s) will you participate in at Delhi?']||'') : normalizeSport(row['Sport Participated In  ']||'');
      const attGender=(row['Gender']||'').trim();
      const reportingTime=(row['Time of Reporting (approx.)  ']||'').trim();
      attendanceRecords.push({city,sport,gender:attGender,reportingTime,isLate,timestamp,domain});
    }
  }

  const totalRegistrations=registrations.length;
  const totalAttended=attendanceRecords.length;
  const totalNoShows=totalRegistrations-totalAttended;
  const overallAttendanceRate= totalRegistrations>0? (totalAttended/totalRegistrations)*100:0;

  // build cityStats to mirror API results
  const cityMap = new Map<string, any>();
  registrations.forEach(r => {
    if (!r.city) return;
    if (!cityMap.has(r.city)) {
      cityMap.set(r.city, { city: r.city, registered:0, attended:0, attendanceRate:0, noShowRate:0, badmintonRegistered:0, cricketRegistered:0, bothRegistered:0, badmintonAttended:0, cricketAttended:0, maleRegistered:0, femaleRegistered:0, maleAttended:0, femaleAttended:0, lateSubmissions:0 });
    }
    const cs = cityMap.get(r.city);
    cs.registered++;
    if(r.sport==='Badminton') cs.badmintonRegistered++;
    else if(r.sport==='Cricket') cs.cricketRegistered++;
    else if(r.sport==='Both') cs.bothRegistered++;
    if(r.gender==='Male') cs.maleRegistered++;
    else if(r.gender==='Female') cs.femaleRegistered++;
  });
  attendanceRecords.forEach(a=>{
    const cs = cityMap.get(a.city);
    if(!cs) return;
    cs.attended++;
    if(a.sport==='Badminton') cs.badmintonAttended++;
    else if(a.sport==='Cricket') cs.cricketAttended++;
    if(a.gender==='Male') cs.maleAttended++;
    else if(a.gender==='Female') cs.femaleAttended++;
    if(a.isLate) cs.lateSubmissions++;
  });
  const cityStatsArr = Array.from(cityMap.values()).map(cs=>({
    ...cs,
    attendanceRate: cs.registered>0?(cs.attended/cs.registered)*100:0,
    noShowRate: cs.registered>0?((cs.registered-cs.attended)/cs.registered)*100:0,
  })).sort((a,b)=>a.city.localeCompare(b.city));

  console.log('metrics',{
    totalRegistrations,totalAttended,totalNoShows,overallAttendanceRate,
    cityStats:cityStatsArr,sportStats:[],genderStats:[],houseStats:[],bestCity:null,worstCity:null,
    dataQuality:dataQualityFlags,
  });

  // also print breakdown per file/city for sanity
  const regByCity: Record<string, number> = {};
  (regParsed.data as RegRow[]).forEach(r => {
    const city = extractCity(r['Select the City You Will Participate In  '] || '');
    if (!city) return;
    regByCity[city] = (regByCity[city] || 0) + 1;
  });
  console.log('registrations per city', regByCity);

  const attendByCity: Record<string, number> = {};
  attendanceRecords.forEach(a => {
    attendByCity[a.city] = (attendByCity[a.city] || 0) + 1;
  });
  console.log('attendance records per city', attendByCity);

  // we no longer join registrations with attendance
  console.log('matched registration count N/A (no join performed)');
})();
