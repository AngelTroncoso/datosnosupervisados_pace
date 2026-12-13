import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Parse a CSV or Excel file and return { data, columns }.
 * columns contains only numeric column names.
 * @param {File} file
 * @returns {Promise<{ data: object[], columns: string[] }>}
 */
export function parseFile(file) {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          const data = results.data;
          const columns = extractNumericColumns(data);
          resolve({ data, columns });
        },
        error: (err) => reject(err),
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const data = XLSX.utils.sheet_to_json(sheet, { defval: null });
          const columns = extractNumericColumns(data);
          resolve({ data, columns });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error('Formato de archivo no soportado. Use .csv, .xlsx o .xls'));
    }
  });
}

function extractNumericColumns(data) {
  if (!data || data.length === 0) return [];
  const allKeys = Object.keys(data[0]);
  return allKeys.filter((key) => {
    // Exclude columns whose name is exactly "id" (case-insensitive) — sequential
    // identifiers pass the numeric check but are meaningless for analysis.
    if (key.trim().toLowerCase() === 'id') return false;
    const sample = data.slice(0, 20);
    const numericCount = sample.filter(
      (row) => row[key] !== null && row[key] !== undefined && !isNaN(Number(row[key]))
    ).length;
    return numericCount >= sample.length * 0.8;
  });
}
