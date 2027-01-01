/**
 * AI-сервис с fallback-цепочкой моделей.
 * При ошибке одной модели автоматически пробуем следующую.
 */

import { AI_CONFIG, GEMINI_API_KEY } from '@/constants/config';
import { AIAnalysisResult, AIError, ProblemCluster, Report } from '@/types';
import { getTimePattern } from '@/services/analyticsService';

export type { AIError } from '@/types';

const ENDPOINTS: Record<string, string> = {
  gemini: 'https://generativelanguage.googleapis.com/v1beta/models',
};

function buildPrompt(
  cluster: ProblemCluster,
  reports: Report[],
  timePattern: { peakHours: string; peakDays: string },
): string {
  const descriptions = reports
    .filter((r) => r.description)
    .slice(0, 15)
    .map((r) => `  - ${r.description}`)
    .join('\n');

  return `Ты — урбанист-аналитик транспортной среды. Анализируешь только пользовательские сообщения (не датчики).
Важно: твои выводы — это ГИПОТЕЗЫ, а не доказанные факты.

ДАННЫЕ О ПРОБЛЕМНОЙ ЗОНЕ:
- Категория: ${cluster.categoryId}
- Сообщений: ${cluster.reportsCount}
- Уникальных авторов: ${cluster.uniqueAuthorsCount}
- Приоритет: ${cluster.priorityScore}
- Пиковые часы: ${timePattern.peakHours || 'нет выраженных пиков'}
- Пиковые дни недели (0=вс, 1=пн...): ${timePattern.peakDays || 'нет'}
- Координаты: ${cluster.centerLatitude.toFixed(5)}, ${cluster.centerLongitude.toFixed(5)}

ОПИСАНИЯ ПОЛЬЗОВАТЕЛЕЙ:
${descriptions || '(нет описаний)'}

СФОРМИРУЙ СТРОГО JSON БЕЗ МАРКДАУНА:
{
  "summary": "краткое описание проблемы на русском (1-2 предложения)",
  "possibleCauses": ["причина 1", "причина 2", "причина 3"],
  "recommendations": ["рекомендация 1", "рекомендация 2"],
  "confidence": "low | medium | high",
  "limitations": "ограничения анализа"
}

Не добавляй markdown, не используй \`\`\`, верни только JSON.`;
}

function parseAIResponse(raw: string): Omit<AIAnalysisResult, 'clusterId' | 'model' | 'createdAt'> {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```\s*$/, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('no_json_found');
  }
  const obj = JSON.parse(cleaned.slice(start, end + 1));

  return {
    summary: String(obj.summary ?? ''),
    possibleCauses: Array.isArray(obj.possibleCauses) ? obj.possibleCauses.map(String) : [],
    recommendations: Array.isArray(obj.recommendations) ? obj.recommendations.map(String) : [],
    confidence: (['low', 'medium', 'high'].includes(obj.confidence) ? obj.confidence : 'low') as AIAnalysisResult['confidence'],
    limitations: String(obj.limitations ?? ''),
  };
}

async function callGemini(model: string, prompt: string, signal: AbortSignal): Promise<string> {
  const url = `${ENDPOINTS.gemini}/${model}:generateContent?key=${GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: AI_CONFIG.temperature,
        maxOutputTokens: AI_CONFIG.maxTokens,
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const err = new Error(`gemini_${response.status}`);
    (err as Error & { status?: number }).status = response.status;
    (err as Error & { body?: string }).body = text;
    throw err;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('empty_response');
  return text;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number | undefined): boolean {
  if (!status) return false;
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

export async function analyzeClusterWithAI(
  cluster: ProblemCluster,
  reports: Report[],
): Promise<AIAnalysisResult> {
  if (!GEMINI_API_KEY) {
    throw { code: 'no_key', message: 'AI unavailable: no API key' } as AIError;
  }

  const pattern = getTimePattern(reports);
  const daysMap = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const timePattern = {
    peakHours: pattern.peakHours.map((h) => `${String(h).padStart(2, '0')}:00`).join(', '),
    peakDays: pattern.peakDays.map((d) => daysMap[d]).join(', '),
  };

  const prompt = buildPrompt(cluster, reports, timePattern);

  let lastError: Error | null = null;

  for (const { provider, model } of AI_CONFIG.modelChain) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AI_CONFIG.timeoutMs);

    try {
      let text: string;
      if (provider === 'gemini') {
        text = await callGemini(model, prompt, controller.signal);
      } else {
        throw new Error('unsupported_provider');
      }

      const parsed = parseAIResponse(text);
      clearTimeout(timeout);

      return {
        ...parsed,
        clusterId: cluster.id,
        model: `${provider}:${model}`,
        createdAt: new Date().toISOString(),
      };
    } catch (err) {
      clearTimeout(timeout);
      const error = err as Error & { status?: number; name?: string };

      if (error.name === 'AbortError') {
        lastError = new Error('timeout');
      } else if (error instanceof TypeError && error.message.toLowerCase().includes('network')) {
        // Network error — прерываем всю цепочку
        throw { code: 'offline', message: error.message } as AIError;
      } else if (isRetryableStatus(error.status)) {
        lastError = error;
        await delay(AI_CONFIG.backoffMs);
        continue;
      } else if (error.message === 'no_json_found' || error.message === 'empty_response') {
        lastError = error;
        continue;
      } else {
        lastError = error;
        continue;
      }
    }
  }

  throw {
    code: 'all_models_failed',
    message: lastError?.message ?? 'all models failed',
    lastAttempt: lastError?.message,
  } as AIError;
}

export function isAIError(err: unknown): err is AIError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as AIError).code === 'string'
  );
}