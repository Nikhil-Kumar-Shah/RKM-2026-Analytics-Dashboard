const fs=require('fs');const path=require('path');const Papa=require('papaparse');
const datasetDir='dataset';const FILE_PREFIX='RKM 2026 – Attendance  (Responses) - ';
function chooseCsv(fileName){const sanitized=path.join(datasetDir,fileName.replace(/\.csv$/i,'-sanitized.csv'));const original=path.join(datasetDir,fileName);return fs.existsSync(sanitized)?sanitized:original;}
const file=chooseCsv(`${FILE_PREFIX}Winners Data.csv`);
console.log('using winners file',file);
const data=Papa.parse(fs.readFileSync(file,'utf8'),{header:true,skipEmptyLines:true}).data;
console.log('rows',data.length);
console.log(data.slice(0,5));
