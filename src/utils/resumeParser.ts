import type {
  DirectionId,
  Language,
  ParsedResume,
  PiiMaskStats,
  ResumeValidationResult,
} from '../types/interview';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (reja.md Security Layer)
const MAX_PDF_PAGES = 15;

export const SKILL_DICTIONARY: string[] = [
  // Backend & Systems
  'Python', 'FastAPI', 'Django', 'Django REST Framework', 'DRF', 'Flask',
  'Node.js', 'Express', 'NestJS', 'Go', 'Golang', 'Java', 'Spring', 'Spring Boot',
  'C#', '.NET', 'ASP.NET', 'PHP', 'Laravel', 'Ruby', 'Rails', 'Rust', 'C++',
  'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Redis', 'Elasticsearch', 'ClickHouse',
  'Kafka', 'RabbitMQ', 'Celery', 'SQLAlchemy', 'Prisma', 'TypeORM',
  'Docker', 'Kubernetes', 'Linux', 'Nginx', 'AWS', 'GCP', 'Azure', 'CI/CD',
  'Git', 'GitHub Actions', 'Terraform', 'Pytest', 'Jest', 'REST API', 'GraphQL',
  'gRPC', 'WebSockets', 'JWT', 'OAuth', 'Microservices',
  // AI / Data
  'PyTorch', 'TensorFlow', 'OpenAI', 'Gemini', 'LangChain', 'RAG',
  'Machine Learning', 'NLP', 'Computer Vision', 'Pandas', 'NumPy', 'Scikit-learn',
  // Frontend & Mobile
  'React', 'TypeScript', 'JavaScript', 'Next.js', 'Vue', 'Nuxt', 'Angular',
  'Svelte', 'Tailwind CSS', 'Bootstrap', 'Redux', 'Redux Toolkit', 'Zustand',
  'React Query', 'HTML5', 'CSS3', 'SASS', 'Vite', 'Webpack', 'Figma',
  'Flutter', 'React Native', 'Swift', 'Kotlin', 'Android', 'iOS',
  // Marketing & Growth
  'Meta Ads', 'Facebook Ads', 'Instagram Ads', 'Google Ads', 'GA4',
  'Google Analytics', 'Yandex Metrika', 'CRM Funnel', 'AmoCRM', 'Bitrix24',
  'Copywriting', 'A/B Testing', 'ROAS', 'CAC', 'LTV', 'CPL', 'CTR',
  'Telegram Ads', 'SEO', 'SMM', 'Targeting', 'Email Marketing', 'Notion', 'Jira',
  // Finance & Analytics
  'Financial Modeling', 'P&L', 'Cash Flow', 'Unit Economics', 'Excel',
  'Power BI', 'Tableau', 'SQL', 'DCF', 'NPV', 'IRR', 'Budgeting',
  'Cohort Analysis', '1C', 'IFRS', 'Accounting', 'PowerPoint', 'Forecasting',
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

interface PdfJsLikeModule {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (params: Record<string, unknown>) => {
    promise: Promise<{
      numPages: number;
      getPage: (pageNum: number) => Promise<{
        getTextContent: () => Promise<{ items: unknown[] }>;
      }>;
      destroy?: () => Promise<void>;
    }>;
  };
}

async function readPdfDocumentLines(
  pdf: Awaited<ReturnType<PdfJsLikeModule['getDocument']>['promise']>
): Promise<string> {
  const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const lines: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    let currentLine = '';
    let lastY: number | null = null;

    for (const rawItem of textContent.items) {
      if (!rawItem || typeof rawItem !== 'object' || !('str' in rawItem)) continue;
      const item = rawItem as { str: string; hasEOL?: boolean; transform?: number[] };
      const text = item.str;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;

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

export async function extractTextFromPdfFile(file: File): Promise<string> {
  const [pdfjsRaw, workerModule] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  const pdfjsLib = pdfjsRaw as unknown as PdfJsLikeModule;

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const rawBytes = new Uint8Array(await file.arrayBuffer());
  let pdf: Awaited<ReturnType<PdfJsLikeModule['getDocument']>['promise']>;

  try {
    pdf = await pdfjsLib.getDocument({
      data: rawBytes.slice(),
      useSystemFonts: true,
    }).promise;
  } catch (workerErr) {
    console.warn('[ToWork Parser] PDF worker load failed, retrying without worker:', workerErr);
    pdf = await pdfjsLib.getDocument({
      data: rawBytes.slice(),
      useSystemFonts: true,
      disableWorker: true,
    }).promise;
  }

  try {
    return await readPdfDocumentLines(pdf);
  } finally {
    await pdf.destroy?.().catch(() => undefined);
  }
}

function collectParagraphText(node: Node): string {
  let out = '';
  for (let i = 0; i < node.childNodes.length; i += 1) {
    const child = node.childNodes[i];
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    const localName = el.localName || el.nodeName.split(':').pop() || '';
    if (localName === 'p') continue;
    if (localName === 't') {
      out += el.textContent ?? '';
    } else if (localName === 'br' || localName === 'cr') {
      out += '\n';
    } else if (localName === 'tab') {
      out += ' ';
    } else {
      out += collectParagraphText(el);
    }
  }
  return out;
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
    const rawLine = collectParagraphText(paragraphs[i]);
    const subLines = rawLine.split(/\r?\n/);
    for (const sub of subLines) {
      const trimmed = sub.replace(/\s+/g, ' ').trim();
      if (trimmed) {
        results.push(trimmed);
      }
    }
  }

  return results;
}

export async function extractTextFromDocxFile(file: File): Promise<string> {
  const jszipMod = await import('jszip');
  const JSZip =
    (jszipMod as unknown as { default?: typeof jszipMod }).default ?? jszipMod;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());

  const lines: string[] = [];

  const headerPaths = Object.keys(zip.files)
    .filter((name) => /^word\/header\d*\.xml$/i.test(name) && !zip.files[name].dir)
    .sort();

  for (const path of headerPaths) {
    const headerFile = zip.file(path);
    if (headerFile) {
      const headerXml = await headerFile.async('text');
      lines.push(...extractParagraphsFromDocxXml(headerXml));
    }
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

/**
 * Privacy-first PII masking tailored for Uzbek, Russian, and English resumes.
 * Distinguishes real phone numbers from long student/gradebook IDs and catches
 * Uzbek neighborhood/street address formats (MFY, ko'chasi, xonadon, -uy).
 */
export function maskPII(rawText: string): { maskedText: string; stats: PiiMaskStats } {
  let phones = 0;
  let emails = 0;
  let addresses = 0;

  // 1. Mask emails
  let masked = rawText.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    () => {
      emails += 1;
      return '[EMAIL_MASKED]';
    }
  );

  // 2. Mask official personal IDs / gradebook / passport / PINFL lines without miscounting as phones
  masked = masked.replace(
    /^((?:Baholash daftarchasi(?: raqami)?|Reyting daftarchasi(?: raqami)?|Talaba ID|Pasport(?: seriya(?:si)?(?: va raqami)?)?|Passport|JSHSHIR|PINFL|INN|СТИР|Зачетная книжка)\s*[:№-]?\s*).+$/gim,
    (_line, prefix: string) => {
      addresses += 1;
      return `${prefix}[ID_MASKED]`;
    }
  );

  // 3. Mask labeled phone lines (catches arbitrary local formatting)
  masked = masked.replace(
    /^((?:Telefon(?: raqami)?|Tel|Phone|Mobile|Aloqa|Телефон|Тел|Моб)\s*:\s*)([^\n]{7,28})$/gim,
    (_line, prefix: string, value: string) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length >= 7 && digits.length <= 13) {
        phones += 1;
        return `${prefix}[PHONE_MASKED]`;
      }
      return `${prefix}${value}`;
    }
  );

  // 4. Mask standalone real phone numbers (must have +, parens, or separator groups — rejects bare 12-digit IDs)
  masked = masked.replace(
    /(?<![\w\d])(?:\+998[\s.-]?\(?\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}|\+\d{1,3}[\s.-]\(?\d{2,3}\)?[\s.-]\d{3}[\s.-]?\d{2}[\s.-]?\d{2}|\(\d{2,3}\)[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}|(?:90|91|93|94|95|97|98|99|33|50|71|77|88)[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2})(?![\w\d])/g,
    () => {
      phones += 1;
      return '[PHONE_MASKED]';
    }
  );

  // 5. Mask labeled address lines (Uzbek, Russian, English including "Uy manzili", "Yashash manzili")
  masked = masked.replace(
    /^((?:Uy\s+manzili|Yashash\s+manzili|Doimiy\s+manzil|Manzil(?:i)?|Yashash\s+joyi|Домашний\s+адрес|Адрес(?:\s+проживания)?|Home\s+address|Address)\s*:\s*).+$/gim,
    (_line, prefix: string) => {
      addresses += 1;
      return `${prefix}[ADDRESS_MASKED]`;
    }
  );

  // 6. Mask unlabeled lines that clearly contain Uzbek street/neighborhood addresses
  masked = masked
    .split(/\r?\n/)
    .map((line) => {
      if (line.includes('[ADDRESS_MASKED]')) return line;
      const isUzAddressLine =
        /\b(?:MFY|mahalla|МФЙ)\b/i.test(line) &&
        /(?:ko['‘’`]?chasi|kuchasi|uy|xonadon|tumani|shahri|viloyati|улица|дом|кв\.?)/i.test(line);
      const isStreetHouseLine =
        /\b(?:ko['‘’`]?chasi|kuchasi)\b/i.test(line) && /\b\d+[a-z]?-?uy\b/i.test(line);
      if (isUzAddressLine || isStreetHouseLine) {
        addresses += 1;
        return '[ADDRESS_MASKED]';
      }
      return line;
    })
    .join('\n');

  return {
    maskedText: masked,
    stats: { phones, emails, addresses },
  };
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’`´]/g, "'")
    .replace(/\s+/g, ' ');
}

function findDetectedSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return SKILL_DICTIONARY.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });
}

function formatRejectReason(docType: string, lang: Language): string {
  if (lang === 'ru') {
    return `Загруженный файл не похож на резюме (обнаружено: ${docType}). Пожалуйста, загрузите настоящее CV с опытом работы, навыками и проектами.`;
  }
  if (lang === 'en') {
    return `The uploaded file does not appear to be a resume (detected: ${docType}). Please upload a real CV containing your skills, projects, or work experience.`;
  }
  return `Yuklangan fayl rezyume emas (aniqlangan hujjat: ${docType}). Iltimos, ko‘nikmalar, loyihalar yoki ish tajribasi yozilgan haqiqiy CV/rezyume yuklang.`;
}

/**
 * Fast local pre-filter that rejects obvious non-resume documents (e.g., student
 * grade sheets, transcripts, contracts, invoices, or too-short/garbled files)
 * before spending an AI API call.
 */
export function validateResumeContentLocal(
  rawText: string,
  lang: Language
): ResumeValidationResult {
  const normalized = normalizeForMatch(rawText);
  const words = normalized.match(/[a-z\u0400-\u04ff]{3,}/gi) ?? [];

  if (normalized.trim().length < 120 || words.length < 18) {
    const docType =
      lang === 'ru'
        ? 'Слишком короткий или пустой документ'
        : lang === 'en'
          ? 'Too short or empty document'
          : 'Juda qisqa yoki bo‘sh hujjat';
    return {
      isResume: false,
      confidence: 0.95,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  // Non-resume academic/official document patterns
  const academicHits = [
    "talaba o'quv varaqasi",
    'oquv varaqasi',
    'baholash daftarchasi',
    'reyting daftarchasi',
    "o'qishga kirgan sanasi",
    "ta'lim shakli",
    'buyruq',
    'fakultet',
    'mutaxassislik',
    'akademik ma',
    'semestr',
    'kurs ishi',
    'учебная карточка',
    'зачетная книжка',
    'зачётная книжка',
    'приказ о зачислении',
    'форма обучения',
    'academic transcript',
    'transcript of records',
    'student record',
  ].filter((phrase) => normalized.includes(phrase));

  const hasUniversityHeader =
    /universitet|institut|университет|институт|university/i.test(normalized) &&
    /talaba|студент|student/i.test(normalized);

  if (academicHits.length >= 2 || (hasUniversityHeader && academicHits.length >= 1)) {
    const docType =
      lang === 'ru'
        ? 'Учебная карточка / документ студента'
        : lang === 'en'
          ? 'Student academic record / transcript'
          : 'Talaba o‘quv varaqasi / universitet hujjati';
    return {
      isResume: false,
      confidence: 0.96,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  const financialLegalHits = [
    'hisob-faktura',
    'hisob faktura',
    'shartnoma',
    'kvitansiya',
    'chek raqami',
    'qoshilgan qiymat soligi',
    'qqs',
    'счет-фактура',
    'счёт-фактура',
    'договор №',
    'квитанция',
    'tax invoice',
    'amount due',
    'bill to',
    'subtotal',
    'payment receipt',
  ].filter((phrase) => normalized.includes(phrase));

  if (financialLegalHits.length >= 2) {
    const docType =
      lang === 'ru'
        ? 'Счёт-фактура / договор / квитанция'
        : lang === 'en'
          ? 'Invoice / contract / receipt'
          : 'Hisob-faktura / shartnoma / kvitansiya';
    return {
      isResume: false,
      confidence: 0.94,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  // Non-resume essays, referats, theses, lecture notes
  const essayHits = [
    'referat',
    'mustaqil ish',
    'kurs ishi',
    'bitiruv malakaviy',
    'diplom ishi',
    'foydalanilgan adabiyotlar',
    'mundarija',
    "ma'ruza",
    'реферат',
    'курсовая работа',
    'дипломная работа',
    'список литературы',
    'оглавление',
    'введение',
    'заключение',
    'bibliography',
    'table of contents',
    'chapter 1',
    'literature review',
    'references:',
  ].filter((phrase) => normalized.includes(phrase));

  const hasUzEssayStructure =
    /(^|[^a-z\u0400-\u04ff])kirish([^a-z\u0400-\u04ff]|$)/i.test(normalized) &&
    /(^|[^a-z\u0400-\u04ff])xulosa([^a-z\u0400-\u04ff]|$)/i.test(normalized);
  const hasRuEssayStructure =
    normalized.includes('введение') && normalized.includes('заключение');

  if (
    essayHits.length >= 2 ||
    (hasUzEssayStructure && essayHits.length >= 1) ||
    hasRuEssayStructure
  ) {
    const docType =
      lang === 'ru'
        ? 'Реферат / курсовая / учебная статья'
        : lang === 'en'
          ? 'Essay / thesis / lecture notes'
          : 'Referat / mustaqil ish / ma’ruza matni';
    return {
      isResume: false,
      confidence: 0.94,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  // Non-resume project plans, technical specs, pitch decks
  const specHits = [
    'strategik va texnik reja',
    'texnik topshiriq',
    'sprint kickoff',
    'pitch deck',
    'loyiha rejasi',
    'bajarilish bosqichlari',
    'mvp arxitekturasi',
    'техническое задание',
    'план проекта',
    'дорожная карта',
    'project charter',
    'product requirements document',
    'technical specification',
  ].filter((phrase) => normalized.includes(phrase));

  if (
    specHits.length >= 2 ||
    normalized.includes('strategik va texnik reja') ||
    normalized.includes('техническое задание')
  ) {
    const docType =
      lang === 'ru'
        ? 'Техническое задание / план проекта / презентация'
        : lang === 'en'
          ? 'Project plan / technical specification / pitch deck'
          : 'Loyiha rejasi / texnik topshiriq / taqdimot';
    return {
      isResume: false,
      confidence: 0.93,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  // Non-resume official letters, statements, applications
  const letterHits = [
    'ariza',
    'tushuntirish xati',
    "ma'lumotnoma",
    'buyruq',
    'ishonchnoma',
    'tilxat',
    'bayonnoma',
    'справка',
    'заявление',
    'приказ',
    'доверенность',
    'протокол',
    'bank statement',
    'account statement',
    'passport',
    'pasport',
  ].filter((phrase) => normalized.includes(phrase));

  const hasStrongOfficialPhrase = [
    'tushuntirish xati',
    'bank statement',
    'account statement',
    'ishonchnoma',
    'доверенность',
    'приказ №',
  ].some((phrase) => normalized.includes(phrase));

  if (letterHits.length >= 2 || hasStrongOfficialPhrase) {
    const docType =
      lang === 'ru'
        ? 'Официальное письмо / справка / заявление'
        : lang === 'en'
          ? 'Official letter / statement / application'
          : 'Rasmiy xat / ariza / ma’lumotnoma';
    return {
      isResume: false,
      confidence: 0.92,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  // Positive resume signal checks
  const sectionSignals = [
    'experience', 'work history', 'employment', 'tajriba', 'ish tajriba', 'опыт работы', 'опыт',
    'skills', 'tech stack', 'technologies', "ko'nikma", 'texnologiya', 'навыки', 'стек',
    'projects', 'portfolio', 'loyiha', 'проект', 'портфолио',
    'education', "ta'lim", 'образование',
    'summary', 'about me', 'profile', 'objective', "o'zim haqimda", 'о себе',
    'resume', 'curriculum vitae', 'rezyume', 'резюме', 'cv',
    'achievements', 'yutuq', 'достижения', 'certificates', 'sertifikat', 'сертификаты',
    'github', 'linkedin',
  ];

  const sectionHits = sectionSignals.filter((s) =>
    new RegExp(`(^|[^a-z\u0400-\u04ff])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z\u0400-\u04ff]|$)`, 'i').test(normalized)
  );
  const detectedSkills = findDetectedSkills(rawText);
  const hasContactInfo =
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(rawText) ||
    /(?:\+998|\+\d{1,3}[\s.-]?\d{2,3}|\b(?:90|91|93|94|95|97|98|99|33|50|71|77|88)[\s.-]?\d{3})/.test(rawText);

  const hasEnoughSignals =
    sectionHits.length >= 2 ||
    (detectedSkills.length >= 2 && (sectionHits.length >= 1 || hasContactInfo));

  if (!hasEnoughSignals) {
    const docType =
      lang === 'ru'
        ? 'Нерелевантный документ (не обнаружены навыки и разделы CV)'
        : lang === 'en'
          ? 'Non-resume document (missing CV sections and skills)'
          : 'Rezyume bo‘lmagan hujjat (CV bo‘limlari va ko‘nikmalar topilmadi)';
    return {
      isResume: false,
      confidence: 0.85,
      documentType: docType,
      reason: formatRejectReason(docType, lang),
    };
  }

  return {
    isResume: true,
    confidence: Math.min(0.95, 0.55 + sectionHits.length * 0.08 + detectedSkills.length * 0.05),
    documentType: 'CV / Resume',
  };
}

export function parseResumeToProfile(
  rawText: string,
  _direction: DirectionId,
  options: {
    fileName: string;
    fileSizeBytes: number;
    source: 'pdf' | 'docx' | 'sample' | 'manual';
  }
): ParsedResume {
  const { maskedText, stats } = maskPII(rawText);

  const lines = maskedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] ?? 'Nomzod';
  const candidateName = firstLine.split(/[—–|-]/)[0].trim().slice(0, 48) || 'Nomzod';

  // Extract ONLY genuinely detected skills — never invent fake default skills
  const detectedSkills = findDetectedSkills(maskedText);
  const skills = detectedSkills.slice(0, 12);

  // Exclude personal/administrative/masked metadata lines from project extraction
  const isMetadataOrAdminLine = (line: string) => {
    const commaCount = (line.match(/,/g) ?? []).length;
    return (
      commaCount >= 5 ||
      line.includes('[ADDRESS_MASKED]') ||
      line.includes('[PHONE_MASKED]') ||
      line.includes('[EMAIL_MASKED]') ||
      line.includes('[ID_MASKED]') ||
      /^(Telefon|Phone|Email|Manzil|Uy\s+manzili|Yashash|Адрес|Address|Skills|Ko[‘'’]?nikmalar|Texnologiyalar|Qisqacha|Loyihalar|Projects|Проекты|Навыки|Talabaning|F\.?\s?I\.?\s?Sh|O[‘'’]?qishga|Ta[‘'’]?lim\s+shakli|Buyruq|Tug[‘'’]?ilgan|Baholash|Reyting|Fakultet|Guruh|Pasport|JSHSHIR|PINFL|Universitet)/i.test(
        line
      )
    );
  };

  const explicitBullets = lines
    .filter((line) => /^\d+[.)]\s+/.test(line) || /^[-•*]\s+/.test(line))
    .map((line) => line.replace(/^\d+[.)]\s+|^[-•*]\s+/, '').trim())
    .filter((line) => line.length > 20 && !isMetadataOrAdminLine(line));

  const fallbackProjectLines =
    explicitBullets.length >= 2
      ? []
      : lines
          .filter(
            (line) =>
              line.length > 24 &&
              !isMetadataOrAdminLine(line) &&
              /loyiha|project|api|dashboard|platform|bot|funnel|model|tizim|service|app|website|магазин|сервис|система/i.test(
                line
              ) &&
              !explicitBullets.includes(line)
          )
          .slice(0, 4 - explicitBullets.length);

  const projects = [...explicitBullets, ...fallbackProjectLines].slice(0, 5);

  const safeProjects =
    projects.length > 0
      ? projects
      : skills.length > 0
        ? [`${skills.slice(0, 4).join(', ')} asosida amaliy vazifalar va loyiha tajribasi`]
        : [];

  const experienceSummary =
    lines.find((l) => !isMetadataOrAdminLine(l) && /tajriba|experience|опыт|yil|year/i.test(l)) ??
    (skills.length > 0
      ? `${skills.slice(0, 4).join(', ')} bo‘yicha amaliy tajriba`
      : 'Tajriba ma’lumotlari rezyumedan olingan');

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
    aiValidated: false,
    documentType: 'CV / Resume',
  };
}
