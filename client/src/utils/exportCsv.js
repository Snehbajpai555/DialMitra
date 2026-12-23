function escapeCell(value) {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename, rows, columns) {
  const content = [
    columns.map(([, label]) => escapeCell(label)).join(','),
    ...rows.map((row) => columns.map(([key]) => escapeCell(row[key])).join(',')),
  ].join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
