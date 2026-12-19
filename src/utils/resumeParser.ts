import type { DirectionId, ParsedResume, PiiMaskStats } from '../types/interview';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (reja.md Security Layer)
const MAX_PDF_PAGES = 15;

const SKILL_DICTIONARY: string[] = [
  'Python', 'FastAPI', 'Django', 'Django REST Framework', 'Flask', 'PostgreSQL',
  'MySQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'Celery', 'RabbitMQ',
  'SQLAlchemy', 'Git', 'Linux', 'Pytest', 'REST API', 'GraphQL', 'JWT',
  'React', 'TypeScript', 'JavaScript', 'Next.js', 'Vue', 'Tailwind CSS',
  'Redux', 'Redux Toolkit', 'React Query', 'HTML5', 'CSS3', 'Vite', 'Figma',
  'Meta Ads', 'Google Ads', 'Google Analytics', 'CRM Funnel', 'AmoCRM',
  'Copywriting', 'A/B Testing', 'ROAS', 'CAC', 'LTV', 'Telegram Ads', 'SEO',
  'Financial Modeling', 'P&L', 'Cash Flow', 'Unit Economics', 'Excel',
  'Power BI', 'SQL', 'DCF', 'Budgeting', 'Cohort Analysis',
];

export type ResumeFileKind = 'pdf' | 'docx';

export function validateResumeFile(
  file: File
): { valid: boolean; kind?: ResumeFileKind; reason?: 'type' | 'size' } {
  const lowerName = file.name.toLowerCase();
  const kind: ResumeFileKind | undefined = lowerName.endsWith('.pdf')
    ? 'pdf'
    : lowerName.endsWith('.docx')
      ? 'docx'
      : undefined;

  if (!kind) {
    return { valid: false, reason: 'type' };
  }

  // Block clearly unrelated MIME types while allowing empty / octet-stream / x-pdf on Windows
  const mime = (file.type || '').toLowerCase();
  if (
    mime.startsWith('image/') ||
    mime.startsWith('video/') ||
    mime.startsWith('audio/') ||
    mime === 'text/html'
  ) {
    return { valid: false, reason: 'type' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, reason: 'size' };
  }

  return { valid: true, kind };
}

/**
 * Extracts text from real-world PDFs (including FlateDecode-compressed and Unicode PDFs)
 * directly in the browser using pdfjs-dist and a Vite-bundled local worker.
 */
export async function extractTextFromPdfFile(file: File): Promise<string> {
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const lines: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    let currentLine = '';
    let lastY: number | null = null;

    for (const rawItem of textContent.items) {
      if (!('str' in rawItem)) continue;
      const item = rawItem as { str: string; hasEOL?: boolean; transform?: number[] };
      const text = item.str;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;

      // Start a new line when Y coordinate shifts noticeably
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }
        currentLine = '';
      }

      if (text) {
        currentLine += currentLine && !currentLine.endsWith(' ') && !text.startsWith(' ')
          ? ` ${text}`
          : text;
      }

      if (item.hasEOL) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
        }
        currentLine = '';
        lastY = null;
      } else if (y !== null) {
        lastY = y;
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
  }

  return lines.join('\n').trim();
}

function extractParagraphsFromDocxXml(xmlString: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    return [];
  }

  const paragraphs = doc.getElementsByTagNameNS('*', 'p');
  const results: string[] = [];

  for (let i = 0; i < paragraphs.length; i += 1) {
    const p = paragraphs[i];
    const runs = p.getElementsByTagNameNS('*', 't');
    let line = '';
    for (let j = 0; j < runs.length; j += 1) {
      line += runs[j].textContent ?? '';
    }
    const cleaned = line.replace(/\s+/g, ' ').trim();
    if (cleaned) {
      results.push(cleaned);
    }
  }

  return results;
}

/**
 * Extracts text from Word (.docx) resumes directly in the browser using jszip + XML parsing.
 */
export async function extractTextFromDocxFile(file: File): Promise<string> {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());

  const lines: string[] = [];

  const headerFile = zip.file('word/header1.xml');
  if (headerFile) {
    const headerXml = await headerFile.async('text');
    lines.push(...extractParagraphsFromDocxXml(headerXml));
  }

  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    return '';
  }

  const docXml = await docFile.async('text');
  lines.push(...extractParagraphsFromDocxXml(docXml));

  return lines.join('\n').trim();
}

export async function extractTextFromResumeFile(
  file: File,
  kind: ResumeFileKind
): Promise<string> {
  return kind === 'pdf' ? extractTextFromPdfFile(file) : extractTextFromDocxFile(file);
}

export function maskPII(rawText: string): { maskedText: string; stats: PiiMaskStats } {
  let phones = 0;
  let emails = 0;
  let addresses = 0;

  // Mask emails
  let masked = rawText.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    () => {
      emails += 1;
      return '[EMAIL_MASKED]';
    }
  );

  // Mask phone numbers (+998..., international or local formats)
  masked = masked.replace(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,3}\)?[\s.-]?)\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/g,
    () => {
      phones += 1;
      return '[PHONE_MASKED]';
    }
  );

  // Mask address lines (Manzil / Адрес / Address / street keywords)
  masked = masked.replace(
    /^(?:Manzil|Адрес|Address|Yashash joyi)\s*:\s*.+$/gim,
    (line) => {
      addresses += 1;
      const prefix = line.split(':')[0];
      return `${prefix}: [ADDRESS_MASKED]`;
    }
  );

  return {
    maskedText: masked,
    stats: { phones, emails, addresses },
  };
}

export function parseResumeToProfile(
  rawText: string,
  direction: DirectionId,
  options: { fileName: string; fileSizeBytes: number; source: 'pdf' | 'docx' | 'sample' | 'manual' }
): ParsedResume {
  const { maskedText, stats } = maskPII(rawText);
  const lower = maskedText.toLowerCase();

  // Extract candidate name from first non-empty line if available
  const lines = maskedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] ?? 'Nomzod';
  const candidateName = firstLine.split(/[—–|-]/)[0].trim().slice(0, 48) || 'Nomzod';

  // Detect matching skills from dictionary
  const detectedSkills = SKILL_DICTIONARY.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });

  // Fallback direction defaults if custom text had sparse keywords
  const fallbackMap: Record<DirectionId, string[]> = {
    backend: ['Python', 'FastAPI', 'PostgreSQL', 'REST API'],
    frontend: ['React', 'TypeScript', 'Tailwind CSS', 'REST API'],
    marketing: ['Meta Ads', 'ROAS', 'CRM Funnel', 'A/B Testing'],
    finance: ['Financial Modeling', 'P&L', 'Cash Flow', 'Excel'],
  };

  const skills = detectedSkills.length >= 2 ? detectedSkills.slice(0, 10) : fallbackMap[direction];

  // Detect project lines: prioritize explicit numbered/bulleted project entries and ignore comma-dense skills rows
  const isMetadataOrSkillsLine = (line: string) => {
    const commaCount = (line.match(/,/g) ?? []).length;
    return (
      commaCount >= 4 ||
      /^(Telefon|Phone|Email|Manzil|Адрес|Address|Skills|Ko‘nikmalar|Ko'nikmalar|Texnologiyalar|Qisqacha|Loyihalar|Projects|Проекты|Навыки)/i.test(
        line
      )
    );
  };

  const explicitBullets = lines
    .filter((line) => /^\d+[.)]\s+/.test(line) || /^[-•]\s+/.test(line))
    .map((line) => line.replace(/^\d+[.)]\s+|^[-•]\s+/, '').trim())
    .filter((line) => line.length > 20 && !isMetadataOrSkillsLine(line));

  const fallbackProjectLines =
    explicitBullets.length >= 2
      ? []
      : lines
          .filter(
            (line) =>
              line.length > 24 &&
              !isMetadataOrSkillsLine(line) &&
              /loyiha|project|api|dashboard|platform|bot|funnel|model|tizim/i.test(line) &&
              !explicitBullets.includes(line)
          )
          .slice(0, 4 - explicitBullets.length);

  const projects = [...explicitBullets, ...fallbackProjectLines].slice(0, 4);

  const safeProjects =
    projects.length > 0
      ? projects
      : [`${skills.slice(0, 3).join(', ')} asosida amaliy loyiha va tizimli vazifalar`];

  const experienceSummary =
    lines.find((l) => /tajriba|experience|опыт|yil|year/i.test(l)) ??
    `${skills.slice(0, 4).join(', ')} bo‘yicha amaliy tajriba`;

  return {
    fileName: options.fileName,
    fileSizeBytes: options.fileSizeBytes,
    rawText,
    maskedText,
    piiStats: stats,
    candidateName,
    skills,
    projects: safeProjects,
    experienceSummary,
    source: options.source,
    parsedAt: new Date().toISOString(),
  };
}
