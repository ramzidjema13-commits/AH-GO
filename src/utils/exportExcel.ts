export interface ExportResult {
  copied: boolean;
  filename: string;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportToExcelAndClipboard(
  filenameBase: string,
  headers: string[],
  rows: (string | number)[][]
): Promise<ExportResult> {
  // Semicolon-delimited UTF-8 CSV with BOM opens cleanly in French/European Excel
  const csvLines = [
    headers.map(escapeCsvCell).join(';'),
    ...rows.map((row) => row.map(escapeCsvCell).join(';')),
  ];
  const csvContent = '\uFEFF' + csvLines.join('\r\n');

  // Tab-delimited text for instant paste into Excel / Google Sheets
  const tsvContent = [
    headers.join('\t'),
    ...rows.map((row) => row.map((v) => String(v ?? '')).join('\t')),
  ].join('\n');

  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(tsvContent);
      copied = true;
    }
  } catch {
    copied = false;
  }

  const filename = `${filenameBase}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { copied, filename };
}
