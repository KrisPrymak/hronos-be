export function toCsv(rows: ReadonlyArray<ReadonlyArray<string | number>>): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

function csvCell(value: string | number): string {
  if (typeof value === 'number') {
    return String(value);
  }

  const text = /^[\t\r\n]|^\s*[=+\-@]/.test(value) ? "'" + value : value;
  return '"' + text.replace(/"/g, '""') + '"';
}
