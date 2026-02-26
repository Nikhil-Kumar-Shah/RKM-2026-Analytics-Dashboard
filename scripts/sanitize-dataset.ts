import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

const DATA_DIR = path.join(process.cwd(), 'dataset');


function sanitizeRow(row: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  let domainValue = '';
  for (const key of Object.keys(row)) {
    const lc = key.toLowerCase();
    // drop any phone/contact columns
    if (lc.includes('contact number') || lc.includes('mobile number') || lc.includes('phone')) {
      continue;
    }
    // capture email to compute domain, but do not output it
    if (/email/i.test(key)) {
      const email = (row[key] || '').trim().toLowerCase();
      const parts = email.split('@');
      if (parts.length === 2) domainValue = parts[1];
      continue; // skip email column entirely
    }
    out[key] = row[key];
  }
  if (domainValue) {
    out['Domain'] = domainValue;
  }
  return out;
}

function sanitizeFile(filePath: string) {
  const csv = fs.readFileSync(filePath, 'utf8');
  const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });
  const rows = parsed.data as Record<string, string>[];
  const sanitized = rows.map(sanitizeRow);
  const outCsv = Papa.unparse(sanitized);
  const dest = filePath.replace(/\.csv$/, '-sanitized.csv');
  fs.writeFileSync(dest, outCsv, 'utf8');
  console.log(`wrote ${dest}`);
}

function main() {
  // ignore files that are already sanitized (they contain "-sanitized.csv")
  const files = fs.readdirSync(DATA_DIR).filter(f =>
    f.toLowerCase().endsWith('.csv') && !f.toLowerCase().includes('-sanitized.csv')
  );
  for (const f of files) {
    sanitizeFile(path.join(DATA_DIR, f));
  }
}

main();
