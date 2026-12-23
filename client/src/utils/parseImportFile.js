import readXlsxFile from 'read-excel-file/browser';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted && char === '"' && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function keyForHeader(value) {
  const key = String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliases = {
    fullname: 'name', contactname: 'name', customername: 'name', phone: 'phone',
    phonenumber: 'phone', mobilenumber: 'phone', mobile: 'phone', emailaddress: 'email',
    companyname: 'company', datatype: 'dataType', leadtype: 'dataType',
    calloutcome: 'outcome', result: 'outcome', callstatus: 'disposition',
  };
  return aliases[key] || key;
}

export async function parseImportFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  let matrix;
  if (extension === 'csv') {
    matrix = parseCsv(await file.text());
  } else if (extension === 'xlsx') {
    matrix = await readXlsxFile(file);
  } else {
    throw new Error('Choose a CSV or XLSX file.');
  }
  if (matrix.length < 2) throw new Error('The file must contain a header and at least one data row.');
  const headers = matrix[0].map(keyForHeader);
  return matrix.slice(1).map((cells) => Object.fromEntries(headers.map((key, index) => [key, String(cells[index] ?? '').trim()]))).filter((row) => Object.values(row).some(Boolean));
}
