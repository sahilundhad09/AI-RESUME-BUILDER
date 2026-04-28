// ============================================
// PDF Export Service
// ============================================

import html2pdf from 'html2pdf.js';

export async function exportToPDF(element, fileName = 'resume') {
    const opt = {
        margin: 0,
        filename: `${fileName}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
            scale: 2,
            useCORS: true,
            letterRendering: true,
            logging: false
        },
        jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait'
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    try {
        await html2pdf().set(opt).from(element).save();
        return true;
    } catch (err) {
        console.error('PDF export failed:', err);
        return false;
    }
}
