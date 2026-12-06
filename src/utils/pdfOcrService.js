import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import Tesseract from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const KNOWN_SKILLS = [
  'OBD-II Diagnostics',
  'CAN-Bus Testing',
  'Engine Disassembly',
  'Hydraulic Braking',
  '3-Phase Wiring',
  'TIG Welding',
  'MIG Welding',
  'SMAW',
  'GTAW',
  'PLC Diagnostics',
  'HVAC',
  'VRV/VRF',
  'Refrigerant Recovery',
  'Brazing',
  'Oscilloscope',
  'Multimeter',
  'High-Voltage Safety',
  'EV Powertrain',
  'Blueprint Reading',
  'AutoCAD',
  'SolidWorks',
  'CNC Machining',
  'Hydraulics',
  'Pneumatics',
  '5S',
  'JIS Standards',
  'JavaScript',
  'React',
  'Python',
  'SQL',
  'TypeScript',
  'Node.js',
  'Robotics'
];

/**
 * Extracts text from a PDF (embedded text + Tesseract OCR fallback for scanned pages)
 * or directly from an image file using Tesseract OCR.
 */
export async function extractTextFromFile(file, options = {}) {
  const { ocrLang = 'eng', forceOcr = false, onProgress } = options;
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (!isPdf) {
    onProgress?.({ stage: 'Running OCR on image...', progress: 10 });
    const result = await Tesseract.recognize(file, ocrLang, {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          onProgress?.({
            stage: 'Recognizing text...',
            progress: Math.round(10 + m.progress * 88)
          });
        }
      }
    });
    onProgress?.({ stage: 'Complete', progress: 100 });
    return {
      text: (result.data?.text || '').trim(),
      pagesProcessed: 1,
      methodUsed: 'Tesseract OCR'
    };
  }

  onProgress?.({ stage: 'Loading PDF document...', progress: 5 });
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const totalPages = Math.min(pdf.numPages, 5);

  const pageTexts = [];
  let usedOcr = false;
  let usedEmbeddedText = false;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const basePct = Math.round(((pageNum - 1) / totalPages) * 90) + 5;
    onProgress?.({
      stage: `Reading page ${pageNum} of ${totalPages}...`,
      progress: basePct
    });

    const page = await pdf.getPage(pageNum);
    let embeddedText = '';

    if (!forceOcr) {
      const textContent = await page.getTextContent();
      embeddedText = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    if (!forceOcr && embeddedText.length >= 40) {
      usedEmbeddedText = true;
      pageTexts.push(embeddedText);
    } else {
      usedOcr = true;
      onProgress?.({
        stage: `Running OCR on page ${pageNum} of ${totalPages}...`,
        progress: basePct + 5
      });

      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;

      const ocrResult = await Tesseract.recognize(canvas, ocrLang, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            const pageSpan = 90 / totalPages;
            onProgress?.({
              stage: `OCR page ${pageNum} of ${totalPages}...`,
              progress: Math.min(98, Math.round(basePct + m.progress * pageSpan))
            });
          }
        }
      });

      pageTexts.push((ocrResult.data?.text || '').trim());
    }
  }

  onProgress?.({ stage: 'Complete', progress: 100 });

  let methodUsed = 'PDF Text';
  if (usedOcr && usedEmbeddedText) methodUsed = 'PDF Text + Tesseract OCR';
  else if (usedOcr) methodUsed = 'Tesseract OCR';

  return {
    text: pageTexts.filter(Boolean).join('\n\n'),
    pagesProcessed: totalPages,
    methodUsed
  };
}

/**
 * Parses extracted OCR text into structured profile fields.
 */
export function parseProfileFromOcrText(rawText) {
  const text = (rawText || '').trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // 2. Name (heuristic: first short line with 2-3 capitalized words, no numbers/email)
  let firstName = '';
  let lastName = '';
  for (const line of lines.slice(0, 6)) {
    if (
      !line.includes('@') &&
      !/\d/.test(line) &&
      !/resume|curriculum|vitae|certificate|profile/i.test(line)
    ) {
      const words = line.split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 3 && words.every((w) => w.length <= 20)) {
        firstName = words[0];
        lastName = words.slice(1).join(' ');
        break;
      }
    }
  }

  // 3. Skills
  const detectedSkills = [];
  const lowerText = text.toLowerCase();
  for (const skill of KNOWN_SKILLS) {
    if (lowerText.includes(skill.toLowerCase()) && !detectedSkills.includes(skill)) {
      detectedSkills.push(skill);
    }
  }

  // Also check explicit "Skills:" line
  const skillsLine = lines.find((l) => /^skills\s*[:\-]/i.test(l));
  if (skillsLine) {
    const items = skillsLine
      .replace(/^skills\s*[:\-]\s*/i, '')
      .split(/[,|•·/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 36);
    for (const item of items) {
      if (!detectedSkills.some((s) => s.toLowerCase() === item.toLowerCase())) {
        detectedSkills.push(item);
      }
    }
  }

  // 4. Certifications
  const detectedCerts = [];
  const certKeywords = /\b(certificate|certification|certified|license|diploma|jis|mhlw|osha|epa)\b/i;
  for (const line of lines) {
    if (certKeywords.test(line) && line.length >= 10 && line.length <= 120) {
      const idMatch = line.match(/\b([A-Z]{2,5}-[A-Z0-9-]{3,})\b/);
      const dateMatch = line.match(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4})\b/i);
      const cleanTitle = line
        .replace(idMatch ? idMatch[0] : '', '')
        .replace(/^[-•·*\s]+/, '')
        .trim();

      if (cleanTitle && !detectedCerts.some((c) => c.title.toLowerCase() === cleanTitle.toLowerCase())) {
        detectedCerts.push({
          title: cleanTitle,
          issuer: 'Extracted via PDF OCR',
          date: dateMatch ? dateMatch[0] : 'Verified',
          credentialId: idMatch ? idMatch[0] : `OCR-${Math.floor(1000 + Math.random() * 9000)}`
        });
      }
    }
  }

  // 5. Education
  const detectedEducation = [];
  const eduKeywords = /\b(university|institute|college|polytechnic|academy|school of)\b/i;
  for (const line of lines) {
    if (eduKeywords.test(line) && line.length >= 8 && line.length <= 100) {
      const periodMatch = line.match(/\b(\d{4}\s*[-–]\s*(?:\d{4}|Present))\b/i);
      detectedEducation.push({
        school: line.replace(periodMatch ? periodMatch[0] : '', '').replace(/^[-•·*\s]+/, '').trim(),
        degree: 'Certificate / Diploma',
        field: 'Technical & Engineering',
        period: periodMatch ? periodMatch[0] : 'Completed'
      });
      if (detectedEducation.length >= 2) break;
    }
  }

  return {
    firstName,
    lastName,
    email,
    skills: detectedSkills.slice(0, 12),
    certifications: detectedCerts.slice(0, 5),
    education: detectedEducation
  };
}
