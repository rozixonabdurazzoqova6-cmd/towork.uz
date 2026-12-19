import type { DirectionId, ParsedResume, PiiMaskStats } from '../types/interview';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (reja.md Security Layer)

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

export function validatePdfFile(file: File): { valid: boolean; reason?: 'type' | 'size' } {
  const isPdfName = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = file.type === 'application/pdf' || file.type === '';
  if (!isPdfName || !isPdfMime) {
    return { valid: false, reason: 'type' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

/**
 * Lightweight browser-native PDF text extractor for uncompressed PDF text streams
 * and plain-text PDFs. If a PDF is heavily compressed/scanned, returns empty string
 * so the UI cleanly prompts manual paste or sample load without failing.
 */
export async function extractTextFromPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(buffer);

  const chunks: string[] = [];

  // Extract parenthesized PDF text literals: (Hello World) Tj / TJ
  const literalRegex = /\(([^()\\]{2,200}(?:\\.[^()\\]{0,200})*)\)\s*(?:Tj|'|")/g;
  let match: RegExpExecArray | null;
  while ((match = literalRegex.exec(raw)) !== null) {
    const cleaned = match[1]
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, ' ')
      .replace(/\\t/g, ' ')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\');
    if (/[A-Za-z0-9\u0400-\u04FF]/.test(cleaned)) {
      chunks.push(cleaned);
    }
  }

  // Also inspect TJ array strings: [(Hello) -20 (World)] TJ
  const arrayRegex = /\[([^\]]{3,800})\]\s*TJ/g;
  while ((match = arrayRegex.exec(raw)) !== null) {
    const inner = match[1];
    const partRegex = /\(([^()\\]{1,150}(?:\\.[^()\\]{0,150})*)\)/g;
    let partMatch: RegExpExecArray | null;
    const lineParts: string[] = [];
    while ((partMatch = partRegex.exec(inner)) !== null) {
      lineParts.push(
        partMatch[1]
          .replace(/\\\(/g, '(')
          .replace(/\\\)/g, ')')
          .replace(/\\\\/g, '\\')
      );
    }
    const joined = lineParts.join('');
    if (/[A-Za-z0-9\u0400-\u04FF]{2,}/.test(joined)) {
      chunks.push(joined);
    }
  }

  const combined = chunks
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Ensure extracted text actually looks like human-readable resume content
  const readableWords = combined.match(/[A-Za-z\u0400-\u04FF]{3,}/g) ?? [];
  if (readableWords.length < 10) {
    return '';
  }

  return combined;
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
  options: { fileName: string; fileSizeBytes: number; source: 'pdf' | 'sample' | 'manual' }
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
