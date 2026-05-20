// ─── Resume Parser Utility ───────────────────────────────────
// Extracts text content from PDF resume files using pdf-parse.

import fs from 'fs';
import pdfParse from 'pdf-parse';

// Parse PDF file and extract text
export async function parseResumePDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);

    return {
      text: data.text,
      pages: data.numpages,
      info: data.info,
    };
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    throw new Error('Failed to parse PDF file. Please ensure it is a valid PDF.');
  }
}

export default { parseResumePDF };
