import Papa from 'papaparse';
import { registrationDataCSV, attendanceDataCSV } from './data';

// extract domain from email string
function extractDomain(email: string): string {
  const parts = (email || '').split('@');
  return parts.length === 2 ? parts[1].toLowerCase() : '';
}

export interface RegistrationRecord {
  domain: string;
  name: string;
  city: string;
  gender: string;
  sport: string;
}

export interface AttendanceRecord {
  domain: string;
  city: string;
  attended: boolean;
}

export interface MasterRecord {
  domain: string;
  name: string;
  city: string;
  gender: string;
  sport: string;
  is_registered: boolean;
  is_attended: boolean;
  no_show: boolean;
  conversion_status: 'Attended' | 'No-show';
}

export function getMasterData(): MasterRecord[] {
  const regParsed = Papa.parse(registrationDataCSV, { header: true, skipEmptyLines: true });
  const attParsed = Papa.parse(attendanceDataCSV, { header: true, skipEmptyLines: true });

  const registrations: RegistrationRecord[] = regParsed.data.map((row: any) => ({
    domain: extractDomain((row['IIT Madras BS Student Email ID  ']?.trim() || '').toLowerCase()),
    name: row['Full Name (as per IITM records) '] || '',
    city: row['Select the City You Will Participate In  ']?.split('–')[0]?.trim() || '',
    gender: row['Your Gender'] || '',
    sport: row['Select the Sport You Want to Participate In  '] || '',
  })).filter(r => r.domain);

  const attendances: AttendanceRecord[] = attParsed.data.map((row: any) => ({
    domain: extractDomain((row['Email Address']?.trim() || '').toLowerCase()),
    city: row['City']?.trim() || '',
    attended: true,
  })).filter(r => r.domain);

  const attendanceMap = new Map(attendances.map(a => [`${a.domain}|${a.city}`, a]));

  const masterData: MasterRecord[] = registrations.map(reg => {
    const key = `${reg.domain}|${reg.city}`;
    const att = attendanceMap.get(key);
    const is_attended = !!att;
    return {
      domain: reg.domain,
      name: reg.name,
      city: reg.city,
      gender: reg.gender,
      sport: reg.sport,
      is_registered: true,
      is_attended,
      no_show: !is_attended,
      conversion_status: is_attended ? 'Attended' : 'No-show',
    };
  });

  return masterData;
}

export function getMetrics(data: MasterRecord[]) {
  const totalRegistrations = data.length;
  const totalAttended = data.filter(d => d.is_attended).length;
  const overallAttendanceRate = totalRegistrations > 0 ? (totalAttended / totalRegistrations) * 100 : 0;

  const cityStatsMap = new Map<string, { registered: number; attended: number }>();
  
  data.forEach(d => {
    if (!d.city) return;
    const stats = cityStatsMap.get(d.city) || { registered: 0, attended: 0 };
    stats.registered += 1;
    if (d.is_attended) stats.attended += 1;
    cityStatsMap.set(d.city, stats);
  });

  const cityStats = Array.from(cityStatsMap.entries()).map(([city, stats]) => {
    const attendanceRate = stats.registered > 0 ? (stats.attended / stats.registered) * 100 : 0;
    const noShowRate = 100 - attendanceRate;
    return {
      city,
      ...stats,
      attendanceRate,
      noShowRate,
    };
  });

  const sortedByRate = [...cityStats].sort((a, b) => b.attendanceRate - a.attendanceRate);
  const bestCity = sortedByRate.length > 0 ? sortedByRate[0] : null;
  const worstCity = sortedByRate.length > 0 ? sortedByRate[sortedByRate.length - 1] : null;

  return {
    totalRegistrations,
    totalAttended,
    overallAttendanceRate,
    cityStats,
    bestCity,
    worstCity,
  };
}
