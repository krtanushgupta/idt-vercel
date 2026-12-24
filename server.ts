import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate limiter (per IP, max 15 requests/minute)
const requestCounts = new Map<string, { count: number; resetAt: number }>();
function rateLimiter(req: Request, res: Response, next: () => void) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = requestCounts.get(ip);

  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60000 });
    return next();
  }

  if (entry.count >= 20) {
    return res.status(429).json({
      error: 'Rate limit exceeded. Please wait a minute before requesting another AI analysis.'
    });
  }

  entry.count++;
  next();
}

// Health & configuration status check (never exposes secret key)
app.get('/api/ai/status', (_req: Request, res: Response) => {
  const isConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
  res.json({
    configured: isConfigured,
    model: 'gemini-3.8-flash',
    provider: 'Google Gemini AI'
  });
});

// Real AI Skill Gap Analyzer Endpoint
app.post('/api/ai/analyze-gap', rateLimiter, async (req: Request, res: Response) => {
  try {
    const { roleId, roleTitle, category, skills, experienceLevel } = req.body;

    // Strict input validation
    if (!roleTitle || typeof roleTitle !== 'string') {
      return res.status(400).json({ error: 'Invalid request: "roleTitle" must be a non-empty string.' });
    }

    if (!Array.isArray(skills) || skills.length === 0 || skills.length > 40) {
      return res.status(400).json({ error: 'Invalid request: "skills" must be a non-empty array with at most 40 items.' });
    }

    for (const skill of skills) {
      if (!skill.name || typeof skill.name !== 'string') {
        return res.status(400).json({ error: 'Invalid request: Each skill must have a valid "name".' });
      }
      if (typeof skill.marketDemand !== 'number' || skill.marketDemand < 0 || skill.marketDemand > 100) {
        return res.status(400).json({ error: `Invalid request: skill "${skill.name}" marketDemand must be a number between 0 and 100.` });
      }
      if (typeof skill.personalProficiency !== 'number' || skill.personalProficiency < 0 || skill.personalProficiency > 100) {
        return res.status(400).json({ error: `Invalid request: skill "${skill.name}" personalProficiency must be a number between 0 and 100.` });
      }
    }

    // Server-side API key verification
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim().length === 0) {
      return res.status(503).json({
        error: 'AI service configuration missing. Please ensure GEMINI_API_KEY is configured in your project secrets or server environment.'
      });
    }

    // Initialize @google/genai SDK strictly server-side
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // Compute deterministic numerical metrics beforehand so model is grounded in actual facts
    const skillsSummary = skills.map((s: any) => {
      const gap = Math.max(0, s.marketDemand - s.personalProficiency);
      const isMet = s.personalProficiency >= s.marketDemand;
      return `- ${s.name} (${s.category || 'Competency'}): Market Demand = ${s.marketDemand}%, User Level = ${s.personalProficiency}%, Deficit Gap = ${gap}%, YoY Trend = ${s.growthYoY || 'N/A'}${isMet ? ' [MEETS OR EXCEEDS BENCHMARK]' : ''}`;
    }).join('\n');

    const prompt = `You are a high-level technical career strategist and competency auditor for senior engineering leadership.
Analyze the following candidate's self-assessed competency profile for the career track: "${roleTitle}" (Category: "${category || 'Technology'}", Seniority Level: "${experienceLevel || 'Mid-Level'}").

CURRENT MARKET & PROFICIENCY DATA (SOURCE OF TRUTH - DO NOT FABRICATE OR CHANGE THESE PERCENTAGES):
${skillsSummary}

TASK REQUIREMENTS:
1. Identify the user's strongest skills where proficiency matches or approaches market demand.
2. Identify their most critical skill gaps (highest deficit where market demand is critical).
3. Explain WHY each critical gap matters in real-world enterprise production environments for this specific career.
4. Establish a clear priority order explaining which competencies must be tackled first, second, and third, with recommended weekly hours.
5. Formulate a realistic, structured 4-to-8 week actionable sprint plan with concrete deliverables.
6. Design 2-3 tangible portfolio practice projects with verifiable acceptance criteria that directly prove these competencies to hiring managers.
7. Provide a concise strategic executive summary. Note clearly that market demand percentages reflect baseline industry reference levels.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an objective, senior technical career advisor. Always ground your analysis in the exact skill numbers provided. Do not hallucinate statistics. Return strictly structured JSON matching the provided schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strongestSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  currentProficiency: { type: Type.NUMBER },
                  rationale: { type: Type.STRING }
                },
                required: ['skillName', 'currentProficiency', 'rationale']
              }
            },
            criticalGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  marketDemand: { type: Type.NUMBER },
                  currentProficiency: { type: Type.NUMBER },
                  gapPercentage: { type: Type.NUMBER },
                  importanceToRole: { type: Type.STRING },
                  businessImpact: { type: Type.STRING }
                },
                required: ['skillName', 'marketDemand', 'currentProficiency', 'gapPercentage', 'importanceToRole', 'businessImpact']
              }
            },
            priorityOrder: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  priorityRank: { type: Type.NUMBER },
                  urgencyReason: { type: Type.STRING },
                  suggestedFocusHours: { type: Type.NUMBER }
                },
                required: ['skillName', 'priorityRank', 'urgencyReason', 'suggestedFocusHours']
              }
            },
            weekByWeekPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: { type: Type.NUMBER },
                  weekTitle: { type: Type.STRING },
                  focusSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                  estimatedWeeklyHours: { type: Type.NUMBER },
                  actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['weekNumber', 'weekTitle', 'focusSkills', 'learningObjectives', 'estimatedWeeklyHours', 'actionSteps']
              }
            },
            practiceProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  projectTitle: { type: Type.STRING },
                  targetSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  problemStatement: { type: Type.STRING },
                  architectureOutline: { type: Type.STRING },
                  evidenceOfCompetency: { type: Type.STRING }
                },
                required: ['projectTitle', 'targetSkills', 'problemStatement', 'architectureOutline', 'evidenceOfCompetency']
              }
            },
            strategicSummary: { type: Type.STRING }
          },
          required: ['strongestSkills', 'criticalGaps', 'priorityOrder', 'weekByWeekPlan', 'practiceProjects', 'strategicSummary']
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      return res.status(502).json({ error: 'AI model returned empty response. Please try again.' });
    }

    const parsed = JSON.parse(textOutput);
    return res.json({
      ...parsed,
      generatedAt: new Date().toISOString(),
      modelUsed: 'gemini-3.8-flash'
    });
  } catch (err: any) {
    console.error('AI Skill Gap Analysis Error:', err);
    const message = err?.message || 'Internal error processing AI analysis.';
    return res.status(500).json({ error: `AI analysis failed: ${message}` });
  }
});

// Mount Vite in development or serve built files in production
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] SkillGap Engine full-stack backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to initialize:', err);
  process.exit(1);
});
