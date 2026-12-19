declare const process: { env: Record<string, string | undefined> };

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
  };
}

interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
  error?: { message?: string };
}

type Lang = 'uz' | 'ru' | 'en';

const MAX_PAYLOAD_CHARS = 32_000;

const FOCUS_ANGLES = [
  'real-world architecture trade-offs',
  'debugging a subtle production failure',
  'edge cases and data integrity',
  'performance bottleneck diagnosis and optimization',
  'security, validation, and threat mitigation',
  'testing strategy and reliability',
  'scaling under sudden traffic spike',
  'cross-functional trade-off or stakeholder decision',
  'post-incident root cause analysis',
];

function getLangLabel(lang: Lang): string {
  if (lang === 'ru') return 'Russian';
  if (lang === 'en') return 'English';
  return 'Uzbek (Latin script, natural modern style)';
}

function parseBody(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    if (raw.length > MAX_PAYLOAD_CHARS) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    const serialized = JSON.stringify(raw);
    if (serialized.length > MAX_PAYLOAD_CHARS) return null;
    return raw as Record<string, unknown>;
  }
  return null;
}

function extractJsonText(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(unfenced);
}

function pickRandomAngles(count: number): string[] {
  const pool = [...FOCUS_ANGLES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

async function callGemini(
  apiKey: string,
  model: string,
  prompt: string,
  temperature: number
): Promise<unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GEMINI_HTTP_${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as GeminiApiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('GEMINI_EMPTY_RESPONSE');
  }

  return extractJsonText(text);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
    return res.status(200).json({ ok: true, aiAvailable: configured });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      aiAvailable: false,
      error: 'GEMINI_API_KEY_NOT_CONFIGURED',
    });
  }

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const body = parseBody(req.body);
  if (!body) {
    return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload' });
  }

  const action = typeof body.action === 'string' ? body.action : '';
  const lang: Lang = body.lang === 'ru' || body.lang === 'en' ? body.lang : 'uz';
  const langName = getLangLabel(lang);

  try {
    if (action === 'analyze_resume') {
      const maskedText = typeof body.maskedText === 'string' ? body.maskedText.slice(0, 12_000) : '';
      const direction = typeof body.direction === 'string' ? body.direction : 'backend';

      if (maskedText.trim().length < 40) {
        return res.status(400).json({ ok: false, error: 'Text too short' });
      }

      const prompt = `
You are a strict HR & security resume screener for towork.uz (target track: "${direction}").
Inspect the document text below (personal contacts are already masked).

TASK 1 — STRICT DOCUMENT VALIDATION:
Decide if this text is genuinely a **CV / Resume** (describing a person's work experience, skills, projects, or career background).
STRICTLY REJECT (` + '`isResume: false`' + `) if it is:
- A university/student record sheet, enrollment card, transcript, gradebook ("Talaba o'quv varaqasi", "Baholash daftarchasi", "Buyruq", "Ta'lim shakli")
- An invoice, receipt, contract, certificate, ID/passport scan, syllabus, essay, news article, or random document.

TASK 2 — ACCURATE EXTRACTION (only if isResume is true):
- Extract ONLY skills explicitly mentioned in the document (do NOT invent default skills).
- Extract ONLY real projects / work achievements (max 5 concise bullets). NEVER put personal name, home address, enrollment date, or administrative headers into projects.

Respond strictly as a single JSON object matching this exact schema (no markdown, no extra text):
{
  "isResume": boolean,
  "confidence": number,
  "documentType": string,
  "rejectionReason": string,
  "candidateName": string,
  "skills": string[],
  "projects": string[],
  "experienceSummary": string
}

Write "documentType", "rejectionReason", and "experienceSummary" in ${langName}. If isResume is true, set "rejectionReason" to "".

DOCUMENT TEXT:
"""
${maskedText}
"""`;

      const result = await callGemini(apiKey, model, prompt, 0.15);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'generate_questions') {
      const profile =
        body.profile && typeof body.profile === 'object'
          ? (body.profile as Record<string, unknown>)
          : {};
      const direction = typeof body.direction === 'string' ? body.direction : 'backend';
      const level = typeof body.level === 'string' ? body.level : 'junior';
      const persona = typeof body.persona === 'string' ? body.persona : 'techlead';
      const excludeQuestions = Array.isArray(body.excludeQuestions)
        ? body.excludeQuestions.filter((q): q is string => typeof q === 'string').slice(-15)
        : [];
      const sessionSeed =
        typeof body.sessionSeed === 'string' ? body.sessionSeed : String(Date.now());
      const angles = pickRandomAngles(4);

      const candidateName =
        typeof profile.candidateName === 'string' ? profile.candidateName : 'Nomzod';
      const skills = Array.isArray(profile.skills) ? profile.skills.slice(0, 12) : [];
      const projects = Array.isArray(profile.projects) ? profile.projects.slice(0, 6) : [];
      const experienceSummary =
        typeof profile.experienceSummary === 'string' ? profile.experienceSummary : '';

      const prompt = `
You are an expert interviewer conducting a **${level.toUpperCase()} ${direction}** mock interview in the **${persona}** persona on towork.uz.
Session seed: ${sessionSeed}

CANDIDATE PROFILE:
- Name: ${candidateName}
- Skills: ${JSON.stringify(skills)}
- Projects / Experience: ${JSON.stringify(projects)}
- Summary: ${experienceSummary}

ANTI-REPETITION RULES:
- Generate **5 COMPLETELY FRESH, NON-GENERIC, HIGHLY SPECIFIC** questions directly anchored to the candidate's actual projects and skills listed above.
- Do NOT reuse or closely paraphrase ANY of these recently asked questions:
${excludeQuestions.map((q, i) => `  ${i + 1}. ${q}`).join('\n') || '  (none)'}
- Use these distinct technical/practical angles for questions 2–5:
  - Q2 angle: ${angles[0]}
  - Q3 angle: ${angles[1]}
  - Q4 angle: ${angles[2]}
  - Q5 (Case Study) angle: ${angles[3]}

PERSONA TONE:
- "mentor": warm, supportive, guiding
- "hr": concise, structured, STAR ownership & business impact focused
- "techlead": rigorous senior engineer probing architecture, failures, metrics, and edge cases

Write ALL user-facing text fields strictly in ${langName}.

Respond strictly as a single JSON object matching this exact schema:
{
  "questions": [
    {
      "id": "q1",
      "index": 1,
      "category": "intro",
      "categoryLabel": string,
      "targetSkill": string,
      "questionText": string,
      "personaNote": string,
      "hint": string,
      "sampleAnswer": string,
      "expectedKeywords": string[],
      "idealAnswer": string
    }
  ]
}

Rules for the 5 items:
- Q1: category "intro" (intro & flagship project ownership defense)
- Q2, Q3, Q4: category "technical" (deep dives referencing specific skills/projects from the profile)
- Q5: category "case" (realistic scenario tailored to ${level} ${direction})
- expectedKeywords: 5–8 short lowercase keywords relevant to grading the answer (mix English tech terms and target-language terms).
- sampleAnswer: concise 2–3 sentence strong demo answer.
- idealAnswer: structured 3-point coaching blueprint.`;

      const result = await callGemini(apiKey, model, prompt, 0.85);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'evaluate_answer') {
      const question =
        body.question && typeof body.question === 'object'
          ? (body.question as Record<string, unknown>)
          : {};
      const userAnswer =
        typeof body.userAnswer === 'string' ? body.userAnswer.slice(0, 4000) : '';
      const persona = typeof body.persona === 'string' ? body.persona : 'techlead';
      const resumeSummary =
        typeof body.resumeSummary === 'string' ? body.resumeSummary.slice(0, 1200) : '';

      if (userAnswer.trim().length < 5) {
        return res.status(400).json({ ok: false, error: 'Answer too short' });
      }

      const prompt = `
You are grading a candidate's interview answer on towork.uz as the **${persona}** interviewer.
Write ALL feedback strings strictly in ${langName}.

CONTEXT:
- Resume summary: ${resumeSummary}
- Question: ${String(question.questionText || '')}
- Target skill: ${String(question.targetSkill || '')}
- Expected concepts: ${JSON.stringify(question.expectedKeywords || [])}
- Candidate's answer: """${userAnswer}"""

Be fair, accurate, and insightful. Penalize vague, off-topic, or copied nonsense honestly (score 1–4). Reward concrete steps, real trade-offs, edge cases, and measurable impact (score 7.5–10).

Respond strictly as a single JSON object matching this exact schema:
{
  "score": number,
  "personaReply": string,
  "strengths": string[],
  "mistakes": string[],
  "coachingTip": string,
  "matchedKeywords": string[],
  "missingKeywords": string[]
}

- score: float between 1.0 and 10.0 rounded to 1 decimal place.
- strengths: 1–3 crisp bullet strings.
- mistakes: 0–3 actionable gap strings (empty array only if score >= 9.5).`;

      const result = await callGemini(apiKey, model, prompt, 0.35);
      return res.status(200).json({ ok: true, data: result });
    }

    return res.status(400).json({ ok: false, error: `Unknown action: ${action}` });
  } catch (err) {
    console.error('Gemini API handler error:', err);
    return res.status(502).json({
      ok: false,
      aiAvailable: true,
      error: err instanceof Error ? err.message : 'GEMINI_REQUEST_FAILED',
    });
  }
}
