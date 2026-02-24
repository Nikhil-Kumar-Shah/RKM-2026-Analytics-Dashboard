import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

// ── Types ──────────────────────────────────────────────────────────────────────
export interface MasterRecord {
  email: string;
  name: string;
  city: string;
  gender: string;
  sport: string;          // normalised: "Badminton" | "Cricket" | "Both"
  badmintonType: string;
  cricketRole: string;
  house: string;
  age: number | null;
  isAttended: boolean;
  attendanceSport: string;
  reportingTime: string;
  isLateSubmission: boolean;
  isDuplicate: boolean;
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
  email: string;
  contact: string;
  position: string;
  sport: string;   // 'Cricket' | 'Badminton' | 'Squash'
}

export interface DataQuality {
  totalRegistrations: number;
  lateSubmissions: number;
  lateSubmissionPct: number;
  duplicateEmails: number;
  missingPhone: number;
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
  domainStats: DomainStats[];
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
    const regFile = path.join(datasetDir, `${FILE_PREFIX}Registration Data.csv`);
    const regCsv = fs.readFileSync(regFile, 'utf-8');
    const regParsed = Papa.parse(regCsv, { header: true, skipEmptyLines: true });

    interface RegRow {
      [key: string]: string;
    }

    const registrations = (regParsed.data as RegRow[]).map((row) => ({
      email: (row['IIT Madras BS Student Email ID  '] || '').trim().toLowerCase(),
      name: (row['Full Name (as per IITM records) '] || '').trim(),
      city: extractCity(row['Select the City You Will Participate In  '] || ''),
      gender: (row['Your Gender'] || '').trim(),
      sport: normalizeSport(row['Select the Sport You Want to Participate In  '] || ''),
      badmintonType: (row['Preferred participation Type in Badminton'] || '').trim(),
      cricketRole: (row['Preferred Role in Cricket'] || '').trim(),
      house: (row['House Affiliation  '] || '').trim(),
      age: row['Your age'] ? parseInt(row['Your age'], 10) || null : null,
    })).filter(r => r.email);

    // ── 2. Parse All Attendance Files ───────────────────────────────────────
    // Map: email → { city, sport, time, timestamp, isLate }
    const attendanceMap = new Map<string, {
      city: string; sport: string; reportingTime: string;
      isLate: boolean; timestamp: string;
      name: string; gender: string;
    }>();

    const emailCount = new Map<string, number>(); // for duplicate detection
    const dataQualityFlags = {
      lateSubmissions: 0,
      duplicateEmails: 0,
      missingPhone: 0,
      citiesWithLateData: new Set<string>(),
    };

    for (const [city, { file, eventDate }] of Object.entries(CSV_FILES)) {
      const filePath = path.join(datasetDir, `${FILE_PREFIX}${file}`);
      if (!fs.existsSync(filePath)) continue;

      const csv = fs.readFileSync(filePath, 'utf-8');
      const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });

      for (const row of parsed.data as RegRow[]) {
        let email = '';

        if (city === 'Delhi') {
          // DEL has a dedicated IITM email column
          email = (row['IITM BS Student Email ID  '] || row['Email Address'] || '').trim().toLowerCase();
        } else {
          email = (row['Email Address'] || '').trim().toLowerCase();
        }

        if (!email) continue;

        // Count for duplicate detection
        emailCount.set(email, (emailCount.get(email) || 0) + 1);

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

        let sport = '';
        if (city === 'Delhi') {
          sport = normalizeSport(row['Which sport(s) will you participate in at Delhi?'] || '');
        } else {
          sport = normalizeSport(row['Sport Participated In  '] || '');
        }

        // Name: DEL uses trailing-space variant, others don't
        const attName = (
          row['Full Name (as per IITM records) '] ||
          row['Full Name (as per IITM records)'] || ''
        ).trim();
        const attGender = (row['Gender'] || '').trim();

        const reportingTime = (row['Time of Reporting (approx.)  '] || '').trim();

        // Only store first occurrence (dedup)
        if (!attendanceMap.has(email)) {
          attendanceMap.set(email, { city, sport, reportingTime, isLate, timestamp, name: attName, gender: attGender });
        }
      }
    }

    // Count duplicates
    for (const count of emailCount.values()) {
      if (count > 1) dataQualityFlags.duplicateEmails += count - 1;
    }

    // ── 3. Build Master Dataset ─────────────────────────────────────────────
    const regEmailSet = new Set(registrations.map(r => r.email));

    const masterData: MasterRecord[] = registrations.map((reg) => {
      const att = attendanceMap.get(reg.email);
      return {
        ...reg,
        isAttended: !!att,
        attendanceSport: att?.sport || '',
        reportingTime: att?.reportingTime || '',
        isLateSubmission: att?.isLate || false,
        isDuplicate: (emailCount.get(reg.email) || 0) > 1,
      };
    });

    // Append attendance-only records: attended but email not in registration dataset.
    // These are real participants who either skipped the registration form or
    // registered with a different email address. Excluding them silently would
    // undercount attendance in every city metric.
    for (const [email, att] of attendanceMap.entries()) {
      if (regEmailSet.has(email)) continue; // already in masterData above
      masterData.push({
        email,
        name:             att.name    || '',
        city:             att.city    || '',
        gender:           att.gender  || '',
        sport:            att.sport   || '',
        badmintonType:    '',
        cricketRole:      '',
        house:            '',
        age:              null,
        isAttended:       true,
        attendanceSport:  att.sport   || '',
        reportingTime:    att.reportingTime || '',
        isLateSubmission: att.isLate  || false,
        isDuplicate:      false,
      });
    }

    // Missing phone count from registrations
    const regCsvParsed = regParsed.data as RegRow[];
    dataQualityFlags.missingPhone = regCsvParsed.filter(
      r => !(r['Contact Number (WhatsApp preferred)  '] || '').trim()
    ).length;

    // ── 4. Compute Metrics ──────────────────────────────────────────────────
    // Registration count = only those who filled the registration form.
    // Attendance count   = everyone who attended (including attendance-only records).
    const totalRegistrations = registrations.length;
    const totalAttended = masterData.filter(d => d.isAttended).length;
    const totalNoShows = totalRegistrations - masterData.filter(d => d.isAttended && regEmailSet.has(d.email)).length;
    const overallAttendanceRate = totalRegistrations > 0
      ? (totalAttended / totalRegistrations) * 100
      : 0;

    // City stats
    const cityMap = new Map<string, CityStats>();
    for (const r of masterData) {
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
      const isRegistered = regEmailSet.has(r.email);

      if (isRegistered) {
        cs.registered++;
        // Sport registration counts
        if (r.sport === 'Badminton') cs.badmintonRegistered++;
        else if (r.sport === 'Cricket') cs.cricketRegistered++;
        else if (r.sport === 'Both') cs.bothRegistered++;
        // Gender registration counts
        if (r.gender === 'Male') cs.maleRegistered++;
        else if (r.gender === 'Female') cs.femaleRegistered++;
      }

      if (r.isAttended) {
        cs.attended++;
        const attSport = r.attendanceSport || r.sport;
        if (attSport === 'Badminton') cs.badmintonAttended++;
        else if (attSport === 'Cricket') cs.cricketAttended++;
        if (r.gender === 'Male') cs.maleAttended++;
        else if (r.gender === 'Female') cs.femaleAttended++;
      }

      if (r.isLateSubmission) cs.lateSubmissions++;
    }

    const cityStats: CityStats[] = Array.from(cityMap.values()).map(cs => ({
      ...cs,
      attendanceRate: cs.registered > 0 ? (cs.attended / cs.registered) * 100 : 0,
      noShowRate: cs.registered > 0 ? ((cs.registered - cs.attended) / cs.registered) * 100 : 0,
    })).sort((a, b) => a.city.localeCompare(b.city));

    // Sport stats
    const sportMap = new Map<string, { reg: number; att: number }>();
    for (const r of masterData) {
      const s = r.sport || 'Unknown';
      if (!sportMap.has(s)) sportMap.set(s, { reg: 0, att: 0 });
      if (regEmailSet.has(r.email)) sportMap.get(s)!.reg++;
      if (r.isAttended) sportMap.get(s)!.att++;
    }
    const sportStats: SportStats[] = Array.from(sportMap.entries()).map(([sport, v]) => ({
      sport,
      registered: v.reg,
      attended: v.att,
      attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
    })).sort((a, b) => b.registered - a.registered);

    // Gender stats
    const genderMap = new Map<string, { reg: number; att: number }>();
    for (const r of masterData) {
      const g = r.gender || 'Unknown';
      if (!genderMap.has(g)) genderMap.set(g, { reg: 0, att: 0 });
      if (regEmailSet.has(r.email)) genderMap.get(g)!.reg++;
      if (r.isAttended) genderMap.get(g)!.att++;
    }
    const genderStats: GenderStats[] = Array.from(genderMap.entries()).map(([gender, v]) => ({
      gender,
      registered: v.reg,
      attended: v.att,
      attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
    })).sort((a, b) => b.registered - a.registered);

    // House stats
    const houseMap = new Map<string, { reg: number; att: number }>();
    for (const r of masterData) {
      if (!regEmailSet.has(r.email)) continue; // attendance-only: no house data
      const h = r.house || 'Unknown';
      if (!houseMap.has(h)) houseMap.set(h, { reg: 0, att: 0 });
      houseMap.get(h)!.reg++;
      if (r.isAttended) houseMap.get(h)!.att++;
    }
    const houseStats: HouseStats[] = Array.from(houseMap.entries())
      .filter(([h]) => h && h !== 'Unknown')
      .map(([house, v]) => ({
        house,
        registered: v.reg,
        attended: v.att,
        attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
      }))
      .sort((a, b) => b.registered - a.registered);

    const sortedByRate = [...cityStats].sort((a, b) => b.attendanceRate - a.attendanceRate);

    // ── 5. Parse Winners CSV ────────────────────────────────────────────────
    const winnersFile = path.join(datasetDir, `${FILE_PREFIX}Winners Data.csv`);
    let winnerStats: WinnerRecord[] = [];
    if (fs.existsSync(winnersFile)) {
      const winnerCsv = fs.readFileSync(winnersFile, 'utf-8');
      const winnerParsed = Papa.parse(winnerCsv, { header: true, skipEmptyLines: true });
      winnerStats = (winnerParsed.data as RegRow[]).map(row => ({
        city:     normalizeCity(row['City'] || ''),
        name:     (row['Name'] || '').trim(),
        email:    (row['Student Email ID'] || '').trim().toLowerCase(),
        contact:  (row['Contact Number'] || '').trim(),
        position: (row['Position'] || '').trim(),
        sport:    extractSportFromPosition(row['Position'] || ''),
      })).filter(w => w.name && w.city);
    }

    // ── 6. Compute Email Domain Stats ─────────────────────────────────────────
    const domainMap = new Map<string, { reg: number; att: number }>();
    for (const r of masterData) {
      const domain = r.email.includes('@es.') ? 'es.study.iitm.ac.in'
        : r.email.includes('@ds.') ? 'ds.study.iitm.ac.in'
        : 'Other';
      if (!domainMap.has(domain)) domainMap.set(domain, { reg: 0, att: 0 });
      if (regEmailSet.has(r.email)) domainMap.get(domain)!.reg++;
      if (r.isAttended) domainMap.get(domain)!.att++;
    }
    const domainStats: DomainStats[] = Array.from(domainMap.entries())
      .map(([domain, v]) => ({
        domain,
        label: domain === 'ds.study.iitm.ac.in' ? 'DS Programme'
          : domain === 'es.study.iitm.ac.in' ? 'ES Programme'
          : 'Other',
        registered: v.reg,
        attended: v.att,
        attendanceRate: v.reg > 0 ? (v.att / v.reg) * 100 : 0,
      }))
      .sort((a, b) => b.registered - a.registered);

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
          ? (dataQualityFlags.lateSubmissions / masterData.filter(d => d.isAttended).length) * 100
          : 0,
        duplicateEmails: dataQualityFlags.duplicateEmails,
        missingPhone: dataQualityFlags.missingPhone,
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
