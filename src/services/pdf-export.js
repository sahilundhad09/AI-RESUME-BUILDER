// ============================================
// PDF Export Service — Iframe Print Approach
// ============================================
// Uses an invisible iframe with injected styles to leverage the browser's
// native print engine, guaranteeing pixel-perfect PDF output that matches
// the on-screen preview exactly.

/**
 * Collect all stylesheet content from the main document.
 * This includes both <link> stylesheets and inline <style> blocks.
 */
function gatherStyles() {
  let css = '';

  // Grab all linked stylesheets
  for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
    const href = link.getAttribute('href');
    if (href) {
      css += `@import url("${new URL(href, window.location.origin).href}");\n`;
    }
  }

  // Grab all inline <style> blocks
  for (const style of document.querySelectorAll('style')) {
    css += style.textContent + '\n';
  }

  return css;
}

/**
 * Export a resume element to PDF using an invisible iframe + native print.
 * The browser's print-to-PDF renders CSS exactly as shown on screen.
 *
 * @param {HTMLElement} element - The resume template DOM element to print
 * @param {string} fileName - Desired file name (unused in native print, kept for API compat)
 * @returns {Promise<boolean>}
 */
export async function exportToPDF(element, fileName = 'resume') {
  return new Promise((resolve) => {
    try {
      // Create invisible iframe
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;top:-10000px;left:-10000px;width:210mm;height:297mm;border:none;visibility:hidden;';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

      // Build the full HTML for the iframe
      const resumeHTML = element.outerHTML;
      const styles = gatherStyles();

      iframeDoc.open();
      iframeDoc.write(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    ${styles}

    /* ===== PDF PRINT OVERRIDES ===== */
    @page {
      size: A4;
      margin: 0;
    }

    *, *::before, *::after {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: 210mm !important;
      background: white !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    .resume-template {
      width: 210mm !important;
      min-height: 297mm !important;
      max-width: 210mm !important;
      margin: 0 !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      overflow: visible !important;
    }

    /* Prevent awkward page breaks */
    .resume-section {
      page-break-inside: avoid;
    }
    .resume-entry {
      page-break-inside: avoid;
    }

    /* Make sure grids and flexbox render correctly */
    .template-modern {
      width: 210mm !important;
    }
    .template-elegant .elegant-body {
      width: 100% !important;
    }

    /* Force backgrounds to print */
    .template-modern .resume-sidebar,
    .template-creative .resume-header,
    .template-elegant .elegant-side {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  </style>
</head>
<body>
  ${resumeHTML}
</body>
</html>
      `);
      iframeDoc.close();

      // Wait for fonts and styles to load, then print
      iframe.onload = () => {
        setTimeout(() => {
          try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          } catch (e) {
            console.warn('Iframe print blocked, falling back to window print:', e);
            // Fallback: open in new window
            const win = window.open('', '_blank');
            if (win) {
              win.document.write(iframeDoc.documentElement.outerHTML);
              win.document.close();
              win.onload = () => {
                win.focus();
                win.print();
                setTimeout(() => win.close(), 1000);
              };
            }
          }

          // Clean up iframe after a delay
          setTimeout(() => {
            if (iframe.parentNode) {
              document.body.removeChild(iframe);
            }
          }, 2000);

          resolve(true);
        }, 800); // Allow fonts to load
      };

      // Fallback timeout — if iframe never fires onload
      setTimeout(() => {
        if (iframe.parentNode) {
          try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          } catch (e) {
            console.error('PDF print failed entirely:', e);
          }
          setTimeout(() => {
            if (iframe.parentNode) document.body.removeChild(iframe);
          }, 2000);
          resolve(true);
        }
      }, 5000);

    } catch (err) {
      console.error('PDF export failed:', err);
      resolve(false);
    }
  });
}
