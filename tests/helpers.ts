import { aiAnalysisRawSchema, type AiAnalysisRaw } from '../src/shared/ai-schema';
import { createDemoReport } from '../src/shared/demo-report';
import type { AnalyzeRequestInput } from '../server/request-schema';

/** Convert the curated demo copy into the AI raw schema. Keeps valid fixture copy in one place. */
export function makeRawAnalysis(imageCount = 1): AiAnalysisRaw {
  const demo = createDemoReport({ createdAt: '2026-01-01T00:00:00.000Z' });
  const firstPhoto = demo.photoAnalyses[0];
  const raw = {
    overallSummary: demo.overall.summary,
    nativeEvaluation: demo.narrative.nativeEvaluation,
    currentPresentation: demo.narrative.currentPresentation,
    potential: demo.narrative.potential,
    credibility: demo.narrative.credibility,
    dimensions: demo.dimensions.map((dimension) => ({
      key: dimension.key,
      score: dimension.score,
      reason: dimension.reason,
      strengths: dimension.strengths,
      weaknesses: dimension.weaknesses,
      improvement: dimension.improvement,
    })),
    strengths: demo.strengths,
    weaknesses: demo.weaknesses,
    socialAdvantages: demo.positioning.socialAdvantages,
    style: demo.style,
    priorities: demo.priorities,
    advice: demo.advice.map((item) => ({
      category: item.category,
      title: item.title,
      why: item.why,
      how: item.how,
      effect: item.effect,
      cost: item.cost,
      priority: item.priority,
    })),
    summary: demo.summary,
    limitations: demo.limitations.slice(0, 2),
    photoAnalyses: Array.from({ length: imageCount }, (_, index) => ({
      photoIndex: index,
      summary:
        index === 0
          ? firstPhoto.summary
          : `第 ${index + 1} 张测试照片的可见范围说明：正面平光，仅用于验证逐张分析覆盖。`,
      features: firstPhoto.features.map((feature) => ({
        key: feature.key,
        score: feature.score,
        visibility: feature.visibility,
        note: feature.note,
        box: feature.box,
      })),
    })),
    vibeMatches: demo.vibeMatches,
    humor: demo.humor,
  };
  return aiAnalysisRawSchema.parse(raw);
}

export const TEST_DATA_URL = 'data:image/jpeg;base64,QUJDREVGR0hJSktMTU5PUA==';

export function makeRequest(imageCount = 1): AnalyzeRequestInput {
  const photoTypes = ['front', 'side', 'half', 'auto'] as const;
  return {
    images: Array.from({ length: imageCount }, (_, index) => ({
      dataUrl: TEST_DATA_URL,
      photoType: photoTypes[index % photoTypes.length],
    })),
    profile: {
      ageBand: '25-30',
      focus: ['bone', 'photo'],
    },
    adultConfirmed: true,
  };
}

export function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function modelReply(payload: unknown): Response {
  return jsonResponse({
    choices: [{ message: { content: JSON.stringify(payload) } }],
  });
}

export function okAiPayload(imageCount = 1): unknown {
  return { status: 'ok', analysis: makeRawAnalysis(imageCount) };
}
