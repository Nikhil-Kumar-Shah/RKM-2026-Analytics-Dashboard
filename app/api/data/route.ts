import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

// ── Helpers ────────────────────────────────────────────────────────────────────

// pull the part after '@' from an email; returns empty string if missing
function extractDomain(email: string): string {
  const parts = (email || '').split('@');
  return parts.length === 2 ? parts[1].toLowerCase() : '';
}

// ── Static constants ──────────────────────────────────────────────────────────
// Domain counts are fixed for this event; using constants avoids any
// dependency on removable data and ensures the graph never changes.
const STATIC_DOMAIN_STATS: DomainStats[] = [
  { domain: 'ds.study.iitm.ac.in', label: 'DS Programme', registered: 582, attended: 237, attendanceRate: 582 > 0 ? (237/582)*100 : 0 },
  { domain: 'es.study.iitm.ac.in', label: 'ES Programme', registered: 35, attended: 14, attendanceRate: 35 > 0 ? (14/35)*100 : 0 },
];

// ── Types ──────────────────────────────────────────────────────────────────────
export interface MasterRecord {
  // no email is stored – only aggregate analyses are allowed.
  domain: string;        // e.g. "ds.study.iitm.ac.in" or "es.study.iitm.ac.in"
  name: string;
  city: string;
  gender: string;
  sport: string;          // normalised: "Badminton" | "Cricket" | "Both"
  badmintonType: string;
  cricketRole: string;
  house: string;
  age: number | null;
  isAttended: boolean;    // true if any attendance record with matching domain+city exists
  attendanceSport: string;
  reportingTime: string;
  isLateSubmission: boolean;
}

export interface CityStats {
  city: string;
  registered: number;
  attended: number;
  attendanceRate: number;
  noShowRate: number;
  badmintonRegistered: number;
  cricketRegistered: number;
  bothRegistered: number;
  badmintonAttended: number;
  cricketAttended: number;
  maleRegistered: number;
  femaleRegistered: number;
  maleAttended: number;
  femaleAttended: number;
  lateSubmissions: number;
}

export interface SportStats {
  sport: string;
  registered: number;
  attended: number;
  attendanceRate: number;
}

export interface GenderStats {
  gender: string;
  registered: number;
  attended: number;
  attendanceRate: number;
}

export interface HouseStats {
  house: string;
  registered: number;
  attended: number;
  attendanceRate: number;
}

// DomainStats no longer exposed in payload; see static graph logic in frontend.
export interface DomainStats {
  domain: string;   // 'ds.study.iitm.ac.in' | 'es.study.iitm.ac.in' | 'Other'
  label: string;    // short label for chart axis
  registered: number;
  attended: number;
  attendanceRate: number;
}

export interface WinnerRecord {
  city: string;
  name: string;
  // email column is dropped; domain may be derivable but not stored here
  position: string;
  sport: string;   // 'Cricket' | 'Badminton' | 'Squash'
}

export interface DataQuality {
  totalRegistrations: number;
  lateSubmissions: number;
  lateSubmissionPct: number;
  // duplicateEmails removed because no unique identifier remains
  citiesWithLateData: string[];
}

export interface AnalyticsPayload {
  masterData: MasterRecord[];
  totalRegistrations: number;
  totalAttended: number;
  totalNoShows: number;
  overallAttendanceRate: number;
  cityStats: CityStats[];
  sportStats: SportStats[];
  genderStats: GenderStats[];
  houseStats: HouseStats[];
  bestCity: CityStats | null;
  worstCity: CityStats | null;
  dataQuality: DataQuality;
  winnerStats: WinnerRecord[];
  domainStats: DomainStats[];  // safe aggregate by domain
}

// Normalize city names that may differ between files
const CITY_ALIASES: Record<string, string> = {
  'kolkatta': 'Kolkata',
  'kolkata': 'Kolkata',
};
function normalizeCity(raw: string): string {
  const key = (raw || '').trim().toLowerCase();
  return CITY_ALIASES[key] ?? (raw || '').trim();
}

function extractSportFromPosition(pos: string): string {
  const p = (pos || '').toLowerCase();
  if (p.includes('badminton')) return 'Badminton';
  if (p.includes('cricket'))  return 'Cricket';
  if (p.includes('squash'))   return 'Squash';
  return 'Other';
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function normalizeSport(raw: string): string {
  const s = (raw || '').toLowerCase();
  const hasBadminton = s.includes('badminton');
  const hasCricket = s.includes('cricket');
  if (hasBadminton && hasCricket) return 'Both';
  if (hasBadminton) return 'Badminton';
  if (hasCricket) return 'Cricket';
  return raw.trim() || 'Unknown';
}

function extractCity(raw: string): string {
  return (raw || '').split('–')[0].split('-')[0].trim();
}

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

// ── Main Handler ──────────────────────────────────────────────────────────────
export async function GET() {
  try {
    const datasetDir = path.join(process.cwd(), 'dataset');

    // ── 1. Parse Registration Data ──────────────────────────────────────────
    // helper will prefer `*-sanitized.csv` variant if it exists
    function chooseCsv(fileName: string): string {
      const sanitized = path.join(datasetDir, fileName.replace(/\.csv$/i, '-sanitized.csv'));
      const original = path.join(datasetDir, fileName);
      return fs.existsSync(sanitized) ? sanitized : original;
    }

    const regFile = chooseCsv(`${FILE_PREFIX}Registration Data.csv`);
    const regCsv = fs.readFileSync(regFile, 'utf-8');
    const regParsed = Papa.parse(regCsv, { header: true, skipEmptyLines: true });

    interface RegRow {
      [key: string]: string;
    }

    // build registration list; record domain separately, drop email completely
    const registrations = (regParsed.data as RegRow[]).map((row) => {
      // look for an explicit Domain column first; if missing, parse email
      let domain = (row['Domain'] || '').trim().toLowerCase();
      if (!domain) {
        const rawEmail = (row['IIT Madras BS Student Email ID  '] || '').trim().toLowerCase();
        domain = extractDomain(rawEmail);
      }
      return {
        domain,
        name: (row['Full Name (as per IITM records) '] || '').trim(),
        city: extractCity(row['Select the City You Will Participate In  '] || ''),
        gender: (row['Your Gender'] || '').trim(),
        sport: normalizeSport(row['Select the Sport You Want to Participate In  '] || ''),
        badmintonType: (row['Preferred participation Type in Badminton'] || '').trim(),
        cricketRole: (row['Preferred Role in Cricket'] || '').trim(),
        house: (row['House Affiliation  '] || '').trim(),
        age: row['Your age'] ? parseInt(row['Your age'], 10) || null : null,
        isAttended: false,
        attendanceSport: '',
        reportingTime: '',
        isLateSubmission: false,
      };
    }).filter(r => r.domain);

    // ── 2. Parse All Attendance Files ───────────────────────────────────────
    // we no longer attempt to match individuals; attendance data is treated
    // separately and aggregated purely by city, sport, and gender. this avoids
    // the "blender" effect where a single domain hit marked every registration
    // as attended.
    interface AttendanceRow {
      city: string;
      sport: string;
      gender: string;
      reportingTime: string;
      isLate: boolean;
      timestamp: string;
      domain: string;
    }

    const attendanceRecords: AttendanceRow[] = [];
    const dataQualityFlags = {
      lateSubmissions: 0,
      citiesWithLateData: new Set<string>(),
    };

    for (const [city, { file, eventDate }] of Object.entries(CSV_FILES)) {
      const filePath = chooseCsv(`${FILE_PREFIX}${file}`);
      if (!fs.existsSync(filePath)) continue;

      const csv = fs.readFileSync(filePath, 'utf-8');
      const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });

      for (const row of parsed.data as RegRow[]) {
        // attendance files may also include Domain column after sanitisation
        // prefer explicitly provided Domain when available
        let domain = (row['Domain'] || '').trim().toLowerCase();
        if (!domain) {
          const rawEmail = city === 'Delhi'
            ? (row['IITM BS Student Email ID  '] || row['Email Address'] || '').trim().toLowerCase()
            : (row['Email Address'] || '').trim().toLowerCase();
          domain = extractDomain(rawEmail);
        }
        if (!domain) continue;

        const timestamp = (row['Timestamp'] || '').trim();
        let isLate = false;
        if (timestamp) {
          const submittedDate = new Date(timestamp).toISOString().slice(0, 10);
          isLate = submittedDate > eventDate;
          if (isLate) {
            dataQualityFlags.lateSubmissions++;
            dataQualityFlags.citiesWithLateData.add(city);
          }
        }

        const sport = city === 'Delhi'
          ? normalizeSport(row['Which sport(s) will you participate in at Delhi?'] || '')
          : normalizeSport(row['Sport Participated In  '] || '');

        const attGender = (row['Gender'] || '').trim();
        const reportingTime = (row['Time of Reporting (approx.)  '] || '').trim();

        attendanceRecords.push({ city, sport, gender: attGender, reportingTime, isLate, timestamp, domain });
      }
    }

    // ── 3. Build Master Dataset ─────────────────────────────────────────────
    // since personal identifiers have been stripped, we cannot accurately
    // correlate individual registration rows with attendance entries. the
    // master dataset therefore contains registration records only; the
    // attendance metrics are computed separately from the raw attendance CSVs.
    const masterData: MasterRecord[] = registrations.map((reg) => ({
      ...reg,
      // attendance fields are intentionally empty/false because we cannot
      // tie registrations to specific attendance rows without exposing
      // identifying information.
      isAttended: false,
      attendanceSport: '',
      reportingTime: '',
      isLateSubmission: false,
    }));

    // ── 4. Compute Metrics ──────────────────────────────────────────────────
    // Registration count = only those who filled the registration form.
    // Attendance count   = number of rows across all attendance files.
    const totalRegistrations = registrations.length;
    const totalAttended = attendanceRecords.length;
    const totalNoShows = totalRegistrations - totalAttended;
    const overallAttendanceRate = totalRegistrations > 0
      ? (totalAttended / totalRegistrations) * 100
      : 0;

    // Build a simple map of attendance counts by city, plus late/genre/sport
    const cityAttended = new Map<string, number>();
    for (const a of attendanceRecords) {
      cityAttended.set(a.city, (cityAttended.get(a.city) || 0) + 1);
    }

    // City stats (registration side updated first)
    const cityMap = new Map<string, CityStats>();
    for (const r of registrations) {
      if (!r.city) continue;
      if (!cityMap.has(r.city)) {
        cityMap.set(r.city, {
          city: r.city,
          registered: 0, attended: 0,
          attendanceRate: 0, noShowRate: 0,
          badmintonRegistered: 0, cricketRegistered: 0, bothRegistered: 0,
          badmintonAttended: 0, cricketAttended: 0,
          maleRegistered: 0, femaleRegistered: 0,
          maleAttended: 0, femaleAttended: 0,
          lateSubmissions: 0,
        });
      }
      const cs = cityMap.get(r.city)!;
      cs.registered++;
      if (r.sport === 'Badminton') cs.badmintonRegistered++;
      else if (r.sport === 'Cricket') cs.cricketRegistered++;
      else if (r.sport === 'Both') cs.bothRegistered++;
      if (r.gender === 'Male') cs.maleRegistered++;
      else if (r.gender === 'Female') cs.femaleRegistered++;
    }

    // overlay attendance numbers and demographic splits where possible
    for (const a of attendanceRecords) {
      const cs = cityMap.get(a.city);
      if (!cs) continue; // attendance in a city with no registrations
      cs.attended += 1;
      if (a.sport === 'Badminton') cs.badmintonAttended++;
      else if (a.sport === 'Cricket') cs.cricketAttended++;
      if (a.gender === 'Male') cs.maleAttended++;
      else if (a.gender === 'Female') cs.femaleAttended++;
      if (a.isLate) cs.lateSubmissions++;
    }

    const cityStats: CityStats[] = Array.from(cityMap.values()).map(cs => ({
      ...cs,
      attendanceRate: cs.registered > 0 ? (cs.attended / cs.registered) * 100 : 0,
      noShowRate: cs.registered > 0 ? ((cs.registered - cs.attended) / cs.registered) * 100 : 0,
    })).sort((a, b) => a.city.localeCompare(b.city));

    // Sport stats (registrations + attended counts)
    const sportMap = new Map<string, { reg: number; att: number }>();
    for (const r of registrations) {
      const s = r.sport || 'Unknown';
      if (!sportMap.has(s)) sportMap.set(s, { reg: 0, att: 0 });
      sportMap.get(s)!.reg++;
    }
    for (const a of attendanceRecords) {
      const s = a.sport || 'Unknown';
      if (!sportMap.has(s)) sportMap.set(s, { reg: 0, att: 0 });
      sportMap.get(s)!.att++;
    }
    const sportStats: SportStats[] = Array.from(sportMap.entries()).map(([sport, v]) => ({
      sport,
      registered: v.reg,
      attended: v.att,
      attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
    })).sort((a, b) => b.registered - a.registered);

    // Gender stats
    const genderMap = new Map<string, { reg: number; att: number }>();
    for (const r of registrations) {
      const g = r.gender || 'Unknown';
      if (!genderMap.has(g)) genderMap.set(g, { reg: 0, att: 0 });
      genderMap.get(g)!.reg++;
    }
    for (const a of attendanceRecords) {
      const g = a.gender || 'Unknown';
      if (!genderMap.has(g)) genderMap.set(g, { reg: 0, att: 0 });
      genderMap.get(g)!.att++;
    }
    const genderStats: GenderStats[] = Array.from(genderMap.entries()).map(([gender, v]) => ({
      gender,
      registered: v.reg,
      attended: v.att,
      attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
    })).sort((a, b) => b.registered - a.registered);

    // House stats
    const houseMap = new Map<string, { reg: number; att: number }>();
    for (const r of registrations) {
      const h = r.house || 'Unknown';
      if (!houseMap.has(h)) houseMap.set(h, { reg: 0, att: 0 });
      houseMap.get(h)!.reg++;
      // attendance by house is unknown because attendance rows lack house info
    }
    const houseStats: HouseStats[] = Array.from(houseMap.entries())
      .filter(([h]) => h && h !== 'Unknown')
      .map(([house, v]) => ({
        house,
        registered: v.reg,
        attended: 0,
        attendanceRate: 0,
      }))
      .sort((a, b) => b.registered - a.registered);

    const sortedByRate = [...cityStats].sort((a, b) => b.attendanceRate - a.attendanceRate);

    // ── 5. Parse Winners CSV ────────────────────────────────────────────────
    // use `chooseCsv` helper so sanitized version is honoured
    const winnersFile = chooseCsv(`${FILE_PREFIX}Winners Data.csv`);
    let winnerStats: WinnerRecord[] = [];
    if (fs.existsSync(winnersFile)) {
      const winnerCsv = fs.readFileSync(winnersFile, 'utf-8');
      const winnerParsed = Papa.parse(winnerCsv, { header: true, skipEmptyLines: true });
      winnerStats = (winnerParsed.data as RegRow[]).map(row => ({
        city:     normalizeCity(row['City'] || ''),
        name:     (row['Name'] || '').trim(),
        position: (row['Position'] || '').trim(),
        sport:    extractSportFromPosition(row['Position'] || ''),
      })).filter(w => w.name && w.city);
    }

    // ── 6. Domain statistics are static constants ─────────────────────────────
    // use static domain stats rather than computing from data
    const domainStats: DomainStats[] = STATIC_DOMAIN_STATS;

    const payload: AnalyticsPayload = {
      masterData,
      totalRegistrations,
      totalAttended,
      totalNoShows,
      overallAttendanceRate,
      cityStats,
      sportStats,
      genderStats,
      houseStats,
      bestCity: sortedByRate[0] || null,
      worstCity: sortedByRate[sortedByRate.length - 1] || null,
      winnerStats,
      domainStats,
      dataQuality: {
        totalRegistrations,
        lateSubmissions: dataQualityFlags.lateSubmissions,
        lateSubmissionPct: dataQualityFlags.lateSubmissions > 0
          ? (dataQualityFlags.lateSubmissions / (totalAttended || 1)) * 100
          : 0,
        citiesWithLateData: Array.from(dataQualityFlags.citiesWithLateData),
      },
    };

    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate' },
    });
  } catch (err) {
    console.error('API /api/data error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
