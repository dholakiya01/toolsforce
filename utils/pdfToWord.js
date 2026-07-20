// Extracts text from a PDF, grouped by page and heuristically reflowed into
// paragraphs (pdf.js only gives positioned text fragments, not paragraphs).
export async function extractPdfPages(file) {
    const pdfjsLib = await import('pdfjs-dist/build/pdf');

    // pdf.js needs a worker script. Loading it from a CDN matching the
    // installed version avoids bundling/build-config complexity in Next.js.
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const pages = [];

    for (let i = 1; i <= pdf.numPages; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        const page = await pdf.getPage(i);
        // eslint-disable-next-line no-await-in-loop
        const textContent = await page.getTextContent();

        // Group text fragments into lines based on their vertical position.
        const lines = [];
        let currentLine = [];
        let lastY = null;

        textContent.items.forEach((item) => {
            const y = item.transform[5];
            if (lastY !== null && Math.abs(y - lastY) > 2) {
                lines.push(currentLine.join(' ').trim());
                currentLine = [];
            }
            currentLine.push(item.str);
            lastY = y;
        });
        if (currentLine.length) lines.push(currentLine.join(' ').trim());

        // Merge lines into paragraphs — a line ending in punctuation, or a
        // short line, is treated as a paragraph break.
        const paragraphs = [];
        let buffer = '';
        lines.forEach((line) => {
            if (!line) return;
            buffer = buffer ? `${buffer} ${line}` : line;
            if (/[.!?:]$/.test(line) || line.length < 40) {
                paragraphs.push(buffer);
                buffer = '';
            }
        });
        if (buffer) paragraphs.push(buffer);

        pages.push({ pageNumber: i, paragraphs });
    }

    return pages;
}

// Builds a real .docx Blob from the extracted pages using the `docx` library.
export async function buildDocxFromPages(pages) {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');

    const children = [];
    pages.forEach((page, pageIndex) => {
        if (!page.paragraphs.length) {
            children.push(new Paragraph({ children: [new TextRun('')], pageBreakBefore: pageIndex > 0 }));
            return;
        }
        page.paragraphs.forEach((text, paragraphIndex) => {
            children.push(
                new Paragraph({
                    children: [new TextRun(text)],
                    pageBreakBefore: pageIndex > 0 && paragraphIndex === 0,
                })
            );
        });
    });

    const doc = new Document({ sections: [{ children }] });
    return Packer.toBlob(doc);
}