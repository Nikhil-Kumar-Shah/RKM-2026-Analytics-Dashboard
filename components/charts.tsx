"use client"

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell, LabelList,
  PieChart, Pie,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Area, AreaChart,
} from 'recharts';

const COLORS = { primary:'#6366f1', secondary:'#0ea5e9', success:'#10b981', warning:'#f59e0b', danger:'#ef4444', dark:'#0f172a' };
const CITY_PALETTE: Record<string,string> = { Chennai:'#6366f1', Delhi:'#0ea5e9', Hyderabad:'#8b5cf6', Jaipur:'#f59e0b', Kolkata:'#10b981', Lucknow:'#f43f5e', Mumbai:'#06b6d4', Patna:'#84cc16' };
const PIE_COLORS = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#f43f5e','#06b6d4'];
const TT = { borderRadius:'10px', border:'none', boxShadow:'0 10px 25px -5px rgba(0,0,0,.15)', fontSize:'13px' };

export function RegistrationVsAttendanceChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top:10, right:20, left:0, bottom:5 }} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ paddingTop:16, fontSize:13 }} />
        <Bar dataKey="registered" name="Registrations"    fill={COLORS.dark}   radius={[4,4,0,0]} maxBarSize={32} />
        <Bar dataKey="attended"   name="Attendance Count" fill={COLORS.primary} radius={[4,4,0,0]} maxBarSize={32} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AttendanceRateChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top:10, right:20, left:0, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} tickFormatter={v=>`${v}%`} domain={[0,100]} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} formatter={(v:any)=>[`${Number(v).toFixed(1)}%`,'Attendance Rate']} />
        <Bar dataKey="attendanceRate" name="Attendance Rate" radius={[4,4,0,0]} maxBarSize={36}>
          {data.map((e,i)=><Cell key={i} fill={e.attendanceRate>=50?COLORS.success:COLORS.warning} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function NoShowRateChart({ data }: { data: any[] }) {
  const sorted = [...data].sort((a,b)=>b.noShowRate-a.noShowRate);
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={sorted} layout="vertical" margin={{ top:5, right:40, left:50, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} tickFormatter={v=>`${v}%`} domain={[0,100]} />
        <YAxis dataKey="city" type="category" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} width={72} />
        <Tooltip cursor={{ fill:'rgba(239,68,68,.06)' }} contentStyle={TT} formatter={(v:any)=>[`${Number(v).toFixed(1)}%`,'No-show Rate']} />
        <Bar dataKey="noShowRate" name="No-show Rate" radius={[0,4,4,0]} maxBarSize={22}>
          {sorted.map((e,i)=><Cell key={i} fill={e.noShowRate>70?COLORS.danger:e.noShowRate>50?COLORS.warning:COLORS.success} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function FunnelChart({ registered, attended }: { registered:number; attended:number }) {
  const data = [
    { name:'Registrations', value:registered },
    { name:'Attendance Count', value:attended },
    { name:'No-show', value:registered-attended }
  ];
  const fills = [COLORS.dark, COLORS.primary, COLORS.danger];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top:5, right:60, left:70, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" hide />
        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill:'#0f172a', fontWeight:600, fontSize:13 }} width={80} />
        <Tooltip cursor={{ fill:'rgba(0,0,0,.04)' }} contentStyle={TT} />
        <Bar dataKey="value" radius={[0,6,6,0]} barSize={28}>
          {data.map((entry,i)=><Cell key={i} fill={fills[i]} />)}
          <LabelList dataKey="value" position="insideRight" formatter={(v:any)=>v.toLocaleString()} style={{ fill:'#fff', fontWeight:600 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SportPieChart({ data }: { data: { sport:string; registered:number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={data} dataKey="registered" nameKey="sport" cx="50%" cy="50%" innerRadius={60} outerRadius={100}
          paddingAngle={3} label={({ name, percent })=>`${name} ${((percent??0)*100).toFixed(0)}%`} labelLine={{ stroke:'#94a3b8' }}>
        </Pie>
        <Tooltip contentStyle={TT} />
        <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize:13 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function GenderPieChart({ data }: { data: { gender:string; registered:number }[] }) {
  const palette = [COLORS.primary,'#f43f5e','#10b981'];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="registered" nameKey="gender" cx="50%" cy="50%" innerRadius={55} outerRadius={90}
          paddingAngle={3} label={({ name, percent })=>`${name} ${((percent??0)*100).toFixed(0)}%`} labelLine={{ stroke:'#94a3b8' }}>
          {data.map((_,i)=><Cell key={i} fill={palette[i%palette.length]} />)}
        </Pie>
        <Tooltip contentStyle={TT} />
        <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize:13 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function CityRadarChart({ radarData, cities }: { radarData:any[]; cities:string[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="subject" tick={{ fill:'#475569', fontSize:12 }} />
        <PolarRadiusAxis angle={30} domain={[0,100]} tick={{ fill:'#94a3b8', fontSize:10 }} tickFormatter={v=>`${v}%`} />
        {cities.map(city=>(
          <Radar key={city} name={city} dataKey={city}
            stroke={CITY_PALETTE[city]||COLORS.primary} fill={CITY_PALETTE[city]||COLORS.primary} fillOpacity={0.12} strokeWidth={2} />
        ))}
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:12 }} />
        <Tooltip contentStyle={TT} formatter={(v:any)=>`${Number(v).toFixed(1)}%`} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function HouseBarChart({ data }: { data: any[] }) {
  const sorted = [...data].sort((a,b)=>b.registered-a.registered).slice(0,12);
  const showAttendance = sorted.some(d => d.attended > 0);
  return (
    <ResponsiveContainer width="100%" height={Math.max(260, sorted.length * 44 + 40)}>
      <BarChart data={sorted} layout="vertical" margin={{ top:5, right:70, left:96, bottom:5 }} barGap={3}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis dataKey="house" type="category" axisLine={false} tickLine={false} tick={{ fill:'#475569', fontSize:12, fontWeight:600 }} width={94} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:13 }} />
        <Bar dataKey="registered" name="Registrations"    fill={COLORS.dark}   radius={[0,4,4,0]} maxBarSize={14} />
        {showAttendance && (
          <Bar dataKey="attended"   name="Attendance Count" fill={COLORS.primary} radius={[0,4,4,0]} maxBarSize={14} />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HouseRegAttChart({ data }: { data: { house:string; registered:number; attended:number }[] }) {
  // polished stacked horizontal bars with per-house color palette and custom tooltip
  const chartData = data.map(d => ({
    house: (d.house === 'Not Assigned' || !d.house) ? 'Unassigned' : d.house,
    registered: d.registered || 0,
    attended: d.attended || 0,
    noShow: Math.max(0, (d.registered || 0) - (d.attended || 0)),
    attendanceRate: d.registered ? Math.round(((d.attended || 0) / d.registered) * 100) : 0,
  }))
  .sort((a,b) => b.registered - a.registered || b.attendanceRate - a.attendanceRate);

  const attendedColors = chartData.map(c => HOUSE_COLORS[c.house] ?? COLORS.primary);
  const noShowColor = '#e8eefc';

  function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload || payload.length === 0) return null;
    const noShow = payload.find((p:any)=>p.name==='No-show')?.value ?? 0;
    const attended = payload.find((p:any)=>p.name==='Attended')?.value ?? 0;
    const registered = attended + noShow;
    const rate = registered ? Math.round((attended/registered)*100) : 0;
    return (
      <div style={{ background:'#fff', padding:12, borderRadius:8, boxShadow:'0 6px 20px rgba(2,6,23,.12)', fontSize:13 }}>
        <div style={{ fontWeight:700, marginBottom:6 }}>{label}</div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ color:COLORS.primary }}>● Attended: <strong style={{ color:'#0f172a' }}>{attended.toLocaleString()}</strong></div>
          <div style={{ color:'#64748b' }}>● No-show: <strong style={{ color:'#0f172a' }}>{noShow.toLocaleString()}</strong></div>
        </div>
        <div style={{ marginTop:8, color:'#475569' }}>Rate: <strong>{rate}%</strong></div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(320, chartData.length * 44 + 40)}>
      <BarChart data={chartData} layout="vertical" margin={{ top:8, right:20, left:140, bottom:8 }} barGap={8}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis dataKey="house" type="category" axisLine={false} tickLine={false} tick={{ fill:'#0f172a', fontSize:13, fontWeight:700 }} width={140} />
        <Tooltip contentStyle={TT} cursor={{ fill:'rgba(99,102,241,.04)' }} content={<CustomTooltip />} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:13, paddingTop:6 }} />

        <Bar dataKey="noShow" stackId="a" name="No-show" maxBarSize={32} radius={[0,8,8,0]}>
          {chartData.map((_,i)=>(<Cell key={`ns-${i}`} fill={noShowColor} />))}
        </Bar>

        <Bar dataKey="attended" stackId="a" name="Attended" maxBarSize={32} radius={[0,8,8,0]}>
          {chartData.map((_,i)=>(<Cell key={`a-${i}`} fill={attendedColors[i]} />))}
          <LabelList dataKey="attendanceRate" position="insideRight" formatter={(v:any)=> (typeof v === 'number' ? `${v}%` : String(v))} style={{ fill:'#fff', fontWeight:700 }} />
        </Bar>

        {/* right-side registered total labels */}
        <Bar dataKey="registered" name="Registered" fill="transparent" maxBarSize={0}>
          <LabelList dataKey="registered" position="right" formatter={(v:any)=> (typeof v === 'number' ? v.toLocaleString() : String(v))} style={{ fill:'#0f172a', fontWeight:700 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SportByCityChart({ data }: { data: any[] }) {
  // legacy component retained for backward compatibility; renders registration mix only
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top:10, right:20, left:0, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:13 }} />
        <Bar dataKey="badmintonRegistered" name="Badminton" stackId="a" fill={COLORS.primary}   maxBarSize={40} />
        <Bar dataKey="cricketRegistered"   name="Cricket"   stackId="a" fill={COLORS.secondary} maxBarSize={40} />
        <Bar dataKey="bothRegistered"      name="Both"      stackId="a" fill={COLORS.success} radius={[4,4,0,0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// new grouped bars showing registrations vs attendance for each sport
export function SportConversionChart({ registeredData, attendedData }: { registeredData: any[]; attendedData: any[] }) {
  // assumes both arrays have single element with city-scope metrics
  const d = registeredData[0] || {};
  const a = attendedData[0] || {};
  // always include all three sport categories so axes remain stable
  const chartData = [
    { sport: 'Badminton', registered: d.badmintonRegistered || 0, attended: a.badmintonAttended || 0 },
    { sport: 'Cricket',   registered: d.cricketRegistered || 0,   attended: a.cricketAttended || 0 },
    { sport: 'Both',      registered: d.bothRegistered || 0,      attended: a.bothAttended || 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={chartData} margin={{ top:10, right:20, left:0, bottom:5 }} barGap={8}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="sport" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:13 }} />
        <Bar dataKey="registered" name="Registrations" fill={COLORS.dark} radius={[4,4,0,0]} maxBarSize={40} />
        <Bar dataKey="attended"   name="Attendance"    fill={COLORS.primary} radius={[4,4,0,0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AttendanceRateLineChart({ data }: { data: any[] }) {
  const sorted = [...data].sort((a,b)=>b.attendanceRate-a.attendanceRate);
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={sorted} margin={{ top:10, right:20, left:0, bottom:5 }}>
        <defs>
          <linearGradient id="gradAtt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={COLORS.primary} stopOpacity={0.25} />
            <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} tickFormatter={v=>`${v}%`} domain={[0,100]} />
        <Tooltip contentStyle={TT} formatter={(v:any)=>[`${Number(v).toFixed(1)}%`,'Attendance Rate']} />
        <Area type="monotone" dataKey="attendanceRate" name="Attendance Rate"
          stroke={COLORS.primary} strokeWidth={2.5} fill="url(#gradAtt)"
          dot={{ r:5, fill:COLORS.primary, strokeWidth:2, stroke:'#fff' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GenderAttendanceBarChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top:10, right:20, left:0, bottom:5 }} barGap={6}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="gender" axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:13 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:13 }} />
        <Bar dataKey="registered" name="Registrations"    fill={COLORS.dark}   radius={[4,4,0,0]} maxBarSize={44} />
        <Bar dataKey="attended"   name="Attendance Count" fill={COLORS.primary} radius={[4,4,0,4]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}


/* duplicate noop implementation removed — professional `HouseRegAttChart` is defined above */

export function DomainComparisonChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top:10, right:30, left:0, bottom:5 }} barGap={6}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill:'#475569', fontSize:12, fontWeight:600 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ paddingTop:14, fontSize:13 }} />
        <Bar dataKey="registered" name="Registered" fill={COLORS.dark}    radius={[4,4,0,0]} maxBarSize={52} />
        <Bar dataKey="attended"   name="Attended"   fill={COLORS.primary}  radius={[4,4,0,0]} maxBarSize={52} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DomainAttendanceRateChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top:10, right:30, left:0, bottom:5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill:'#475569', fontSize:12, fontWeight:600 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill:'#64748b', fontSize:12 }} tickFormatter={v=>`${v}%`} domain={[0,100]} />
        <Tooltip cursor={{ fill:'rgba(99,102,241,.06)' }} contentStyle={TT} formatter={(v:any)=>[`${Number(v).toFixed(1)}%`,'Attendance Rate']} />
        <Bar dataKey="attendanceRate" name="Attendance Rate" radius={[4,4,0,0]} maxBarSize={56}>
          {data.map((e,i)=><Cell key={i} fill={e.attendanceRate>=50?COLORS.success:COLORS.warning} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

const HOUSE_COLORS: Record<string, string> = {
  Sundarbans: '#10b981',
  Kaziranga:  '#f59e0b',
  Nilgiri:    '#6366f1',
  Nallamala:  '#8b5cf6',
  Corbett:    '#0ea5e9',
  Kanha:      '#f43f5e',
  Bandipur:   '#06b6d4',
  Saranda:    '#84cc16',
  Gir:        '#ec4899',
  Wayanad:    '#14b8a6',
  Pichavaram: '#f97316',
  Namdapha:   '#a78bfa',
  Unknown:    '#94a3b8',
};

// Removed: HouseCityBarChart (replaced by inline HouseScoreboard in city-deep-dive page)
