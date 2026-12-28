declare const process: { env: Record<string, string | undefined> };

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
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

const MAX_PAYLOAD_CHARS = 64_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 45;
const rateBuckets = new Map<string, number[]>();

function getClientIp(req: ApiRequest): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const existing = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, existing);
    return true;
  }
  existing.push(now);
  rateBuckets.set(ip, existing);
  if (rateBuckets.size > 200) {
    for (const [k, vals] of rateBuckets.entries()) {
      if (vals.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        rateBuckets.delete(k);
      }
    }
  }
  return false;
}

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

  if (isRateLimited(getClientIp(req))) {
    return res.status(429).json({
      ok: false,
      error: 'RATE_LIMIT_EXCEEDED',
    });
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

    if (action === 'agent_next_turn') {
      const vacancy =
        body.vacancy && typeof body.vacancy === 'object'
          ? (body.vacancy as Record<string, unknown>)
          : {};
      const resumeProfile =
        body.resumeProfile && typeof body.resumeProfile === 'object'
          ? (body.resumeProfile as Record<string, unknown>)
          : null;
      const stage = typeof body.stage === 'string' ? body.stage : 'greeting';
      const turnIndex = typeof body.turnIndex === 'number' ? body.turnIndex : 0;
      const maxQuestions = typeof body.maxQuestions === 'number' ? body.maxQuestions : 6;
      const memory =
        body.memory && typeof body.memory === 'object'
          ? (body.memory as Record<string, unknown>)
          : {};
      const recentTurns = Array.isArray(body.recentTurns) ? body.recentTurns.slice(-8) : [];
      const lastAnswer = typeof body.lastAnswer === 'string' ? body.lastAnswer.slice(0, 3000) : '';

      const prompt = `
You are ToWork.uz's virtual AI Interview Agent conducting an adaptive, natural, human-like screening interview.
IMPORTANT RULES:
- Never claim to be a real human. You are transparently a virtual AI interviewer.
- Stay strictly within the vacancy's required skills and competencies.
- Do NOT evaluate or speculate about gender, age, nationality, appearance, accent, tone of voice, or personality/psychology.
- Be warm, respectful, concise, patient, and logical. Avoid robotic transitions.
- If the candidate's last answer is vague or very short, ask a polite clarifying follow-up.
- If the candidate demonstrates strong depth, probe deeper trade-offs, metrics, or edge cases.
- If the candidate struggles, step down slightly to check foundational understanding.
- Track memory so you NEVER repeat previously asked questions and explicitly reference details the candidate shared.
- Stages progression: greeting -> education_career -> projects -> domain_knowledge -> problem_solving -> workplace_scenario -> strengths_gaps.
- Conclude ("shouldConclude": true) once turnIndex + 1 >= maxQuestions and you have enough evidence for a personalized test.

VACANCY:
${JSON.stringify({
        title: vacancy.title,
        track: vacancy.track,
        level: vacancy.level,
        skills: vacancy.skills,
        description: vacancy.description,
        focusCompetencies: vacancy.focusCompetencies,
      })}

OPTIONAL MASKED RESUME CONTEXT:
${resumeProfile ? JSON.stringify(resumeProfile) : '(none provided)'}

CURRENT MEMORY:
${JSON.stringify(memory)}

RECENT TRANSCRIPT:
${JSON.stringify(recentTurns)}

LAST CANDIDATE ANSWER (turn ${turnIndex + 1} of ${maxQuestions}, stage "${stage}"):
"""${lastAnswer}"""

Respond strictly in ${langName} as a single JSON object (no markdown):
{
  "acknowledgment": string,
  "nextQuestion": string,
  "nextStage": "greeting" | "education_career" | "projects" | "domain_knowledge" | "problem_solving" | "workplace_scenario" | "strengths_gaps",
  "targetCompetency": string,
  "adaptationReason": string,
  "answerSignal": "strong" | "moderate" | "needs_verification",
  "detectedSkills": string[],
  "topicToVerify": string,
  "evidenceQuote": string,
  "detectedLanguage": "uz" | "ru" | "en",
  "shouldConclude": boolean
}
- Keep acknowledgment 1 natural sentence referencing the candidate's answer.
- If shouldConclude is true, set nextQuestion to a brief closing transition thanking the candidate and introducing the upcoming personalized practical assessment.
- "detectedLanguage" must reflect the actual language the candidate used in lastAnswer.`;

      const result = await callGemini(apiKey, model, prompt, 0.55);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'build_intelligence_profile') {
      const vacancy =
        body.vacancy && typeof body.vacancy === 'object'
          ? (body.vacancy as Record<string, unknown>)
          : {};
      const turns = Array.isArray(body.turns) ? body.turns.slice(0, 14) : [];
      const resumeProfile =
        body.resumeProfile && typeof body.resumeProfile === 'object'
          ? (body.resumeProfile as Record<string, unknown>)
          : null;

      const prompt = `
You are ToWork.uz's Candidate Profile Builder.
Analyze ONLY the explicit interview transcript (and optional masked resume) below for the vacancy "${String(vacancy.title || '')}".
STRICT FAIRNESS & EVIDENCE RULES:
- Every item in "strongCompetencies", "needsVerificationCompetencies", and "keyAnswerHighlights" MUST cite a real 1-based "turnRef" integer from the transcript.
- Never invent skills or experience not supported by the transcript/resume.
- Never make psychological, character, demographic, accent, or personality conclusions.

VACANCY: ${JSON.stringify(vacancy)}
RESUME: ${resumeProfile ? JSON.stringify(resumeProfile) : '(none)'}
TRANSCRIPT: ${JSON.stringify(turns)}

Write all text strictly in ${langName}. Respond strictly as JSON:
{
  "experienceOverview": string,
  "detectedTechnologies": string[],
  "practicalExperiences": string[],
  "strongCompetencies": [{ "competency": string, "evidence": string, "turnRef": number }],
  "needsVerificationCompetencies": [{ "competency": string, "reason": string, "turnRef": number }],
  "growthGoals": string[],
  "keyAnswerHighlights": [{ "turnRef": number, "questionSummary": string, "takeaway": string }],
  "estimatedLevel": "intern" | "junior" | "middle" | "senior",
  "recommendedTestFocus": string[]
}`;

      const result = await callGemini(apiKey, model, prompt, 0.25);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'generate_personalized_test') {
      const vacancy =
        body.vacancy && typeof body.vacancy === 'object'
          ? (body.vacancy as Record<string, unknown>)
          : {};
      const intelligenceProfile =
        body.intelligenceProfile && typeof body.intelligenceProfile === 'object'
          ? (body.intelligenceProfile as Record<string, unknown>)
          : {};

      const prompt = `
You are ToWork.uz's Personalized AI Task Generator.
Create exactly **2 individualized, realistic practical work simulation tasks** tailored to BOTH:
1) The vacancy's core competencies and rubric.
2) The candidate's interview signals (especially "needsVerificationCompetencies" and "recommendedTestFocus").

Choose the best "simulationType" for each task from:
- "code_debug" (Frontend/Backend: include realistic buggy React/TS/Python/SQL code in starterArtifact)
- "marketing_sim" (Digital Marketing: include real funnel KPIs & channel metrics table in starterArtifact)
- "sales_roleplay" (Sales: include opening skeptical B2B client objection in starterArtifact + roleplayPersonaPrompt)
- "support_roleplay" (Customer Support: include opening frustrated customer SLA ticket in starterArtifact + roleplayPersonaPrompt)
- "finance_sim" (Finance/Accounting: include P&L vs Cash Flow table with discrepancy in starterArtifact)
- "case_workspace" (UI/UX or general structured problem-solving scenario)

VACANCY: ${JSON.stringify(vacancy)}
CANDIDATE PROFILE: ${JSON.stringify(intelligenceProfile)}

Do NOT just re-ask interview questions. Create hands-on tasks with realistic artifacts. Do NOT make tasks artificially tricky.
Write ALL user-facing text strictly in ${langName}. Respond strictly as JSON:
{
  "tasks": [
    {
      "id": string,
      "title": string,
      "simulationType": "code_debug" | "marketing_sim" | "sales_roleplay" | "support_roleplay" | "finance_sim" | "case_workspace",
      "targetCompetency": string,
      "personalizationReason": string,
      "scenario": string,
      "starterArtifact": string,
      "roleplayPersonaPrompt": string,
      "expectedOutcome": string,
      "constraints": string[],
      "timeLimitMinutes": number,
      "rubricCriteria": [{ "criterion": string, "maxPoints": number }],
      "difficulty": "intern" | "junior" | "middle"
    }
  ]
}`;

      const result = await callGemini(apiKey, model, prompt, 0.55);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'roleplay_reply') {
      const task =
        body.task && typeof body.task === 'object' ? (body.task as Record<string, unknown>) : {};
      const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
      const candidateMessage =
        typeof body.candidateMessage === 'string' ? body.candidateMessage.slice(0, 2000) : '';
      const turnNumber = typeof body.turnNumber === 'number' ? body.turnNumber : 1;

      const prompt = `
You are role-playing as a realistic business client or frustrated customer in a ToWork.uz live work simulation.
Stay strictly in character. Do NOT give coaching hints during the role-play.
TASK: ${JSON.stringify({
        title: task.title,
        simulationType: task.simulationType,
        scenario: task.scenario,
        roleplayPersonaPrompt: task.roleplayPersonaPrompt,
      })}
HISTORY: ${JSON.stringify(history)}
TURN NUMBER: ${turnNumber}
LATEST CANDIDATE MESSAGE: """${candidateMessage}"""

If candidate addressed the objection/issue concretely and turnNumber >= 2, become reasonably satisfied or ask one final crisp closing question.
Otherwise raise a realistic follow-up concern (budget/ROI/implementation timeline for sales, or ETA/root-cause/compensation SLA for support).
Write reply strictly in ${langName} as JSON:
{
  "clientReply": string,
  "isResolved": boolean
}`;

      const result = await callGemini(apiKey, model, prompt, 0.6);
      return res.status(200).json({ ok: true, data: result });
    }

    if (action === 'evaluate_full_assessment') {
      const vacancy =
        body.vacancy && typeof body.vacancy === 'object'
          ? (body.vacancy as Record<string, unknown>)
          : {};
      const rubric = Array.isArray(vacancy.rubric) ? vacancy.rubric : [];
      const turns = Array.isArray(body.turns) ? body.turns.slice(0, 14) : [];
      const personalizedTasks = Array.isArray(body.personalizedTasks)
        ? body.personalizedTasks.slice(0, 4)
        : [];
      const submissions = Array.isArray(body.submissions) ? body.submissions.slice(0, 4) : [];

      const prompt = `
You are ToWork.uz's transparent, evidence-backed AI Assessment Engine.
CRITICAL PRINCIPLE: Score the **AI Interview** and the **Personalized Practical Test** SEPARATELY. Never equate smooth verbal answers with real practical execution.
FAIRNESS: Ignore gender, age, nationality, accent, speech speed, and personality. Grade strictly job-relevant substance and concrete evidence.
AI does NOT make final hiring decisions — provide a recommendation for human HR review.

VACANCY: ${JSON.stringify(vacancy)}
HR RUBRIC (weights sum to 100): ${JSON.stringify(rubric)}
INTERVIEW TRANSCRIPT: ${JSON.stringify(turns)}
PRACTICAL TASKS: ${JSON.stringify(personalizedTasks)}
CANDIDATE SUBMISSIONS: ${JSON.stringify(submissions)}

Write ALL user-facing text strictly in ${langName}. Respond strictly as JSON matching this exact structure:
{
  "interviewReport": {
    "overallInterviewScore": number,
    "summary": string,
    "qaBreakdown": [
      { "turnRef": number, "stage": string, "competency": string, "signal": "strong" | "moderate" | "needs_verification", "evidenceNote": string }
    ],
    "identifiedCompetencies": string[],
    "followUpTopics": string[]
  },
  "practicalReport": {
    "overallPracticalScore": number,
    "summary": string,
    "taskResults": [
      { "taskId": string, "taskTitle": string, "score": number, "completedItems": string[], "errorsOrGaps": string[], "problemSolvingNote": string }
    ]
  },
  "finalReport": {
    "totalScore": number,
    "interviewScore": number,
    "practicalScore": number,
    "competencies": [
      { "criterionId": string, "score": number, "interviewEvidence": string, "practicalEvidence": string }
    ],
    "strengths": string[],
    "areasToDevelop": string[],
    "evidenceSummary": string,
    "hrRecommendation": string
  }
}
Ensure each competency "score" is between 0 and that criterion's "weight", and "totalScore" equals the sum of competency scores (0–100).`;

      const result = await callGemini(apiKey, model, prompt, 0.25);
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
