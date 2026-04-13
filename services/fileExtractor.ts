import mammoth from 'mammoth';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/build/pdf.mjs';
import * as XLSX from 'xlsx';

// This is required for pdfjs to work in a non-bundled environment
// @ts-ignore
GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.mjs`;

/**
 * Extracts text content from various file types (PDF, DOCX, XLSX, TXT).
 * @param file The file object to process.
 * @returns A promise that resolves to the extracted text as a string.
 */
export const extractTextFromFile = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    if (file.type === 'application/pdf') {
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        let text = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            // Ensure item.str exists before joining
            text += content.items.map(item => ('str' in item ? item.str : '')).join(' ');
        }
        return text;
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const { value } = await mammoth.extractRawText({ arrayBuffer });
        return value;
    } else if (file.type.includes('spreadsheetml') || file.type.includes('excel')) {
        const workbook = XLSX.read(arrayBuffer, { type: 'buffer' });
        let text = '';
        workbook.SheetNames.forEach(sheetName => {
            text += `--- Hoja: ${sheetName} ---\n`;
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            text += (jsonData as any[][]).map(row => row.join('\t')).join('\n') + '\n';
        });
        return text;
    } else if (file.type === 'text/plain') {
        const decoder = new TextDecoder('utf-8');
        return decoder.decode(arrayBuffer);
    }
    // Return empty string for unsupported types to avoid errors
    return '';
};