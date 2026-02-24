import Papa from 'papaparse';
import { registrationDataCSV, attendanceDataCSV } from './data';

export interface RegistrationRecord {
  id: string;
  name: string;
  city: string;
  gender: string;
  sport: string;
}

export interface AttendanceRecord {
  id: string;
  city: string;
  attended: boolean;
}

export interface MasterRecord {
  id: string;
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
    id: row['IIT Madras BS Student Email ID  ']?.trim() || '',
    name: row['Full Name (as per IITM records) '] || '',
    city: row['Select the City You Will Participate In  ']?.split('–')[0]?.trim() || '',
    gender: row['Your Gender'] || '',
    sport: row['Select the Sport You Want to Participate In  '] || '',
  })).filter(r => r.id);

  const attendances: AttendanceRecord[] = attParsed.data.map((row: any) => ({
    id: row['Email Address']?.trim() || '',
    city: row['City']?.trim() || '',
    attended: true,
  })).filter(r => r.id);

  const attendanceMap = new Map(attendances.map(a => [a.id, a]));

  const masterData: MasterRecord[] = registrations.map(reg => {
    const att = attendanceMap.get(reg.id);
    const is_attended = !!att;
    return {
      id: reg.id,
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
