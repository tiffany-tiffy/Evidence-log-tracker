// Turn the evidence list into CSV text (for Excel / Google Sheets)
const clean = (value) => '"' + String(value ?? '').replace(/"/g, '""') + '"';

export function toCSV(items) {
  const header = ['ID', 'Description', 'Collected By', 'Date', 'Status'];
  const rows = items.map((i) => [i.id, i.description, i.collectedBy, i.date, i.status].map(clean).join(','));
  return [header.join(','), ...rows].join('\n');
}

export function formatTime(value) {
  const d = new Date(value);
  return isNaN(d) ? String(value) : d.toLocaleString();
}
