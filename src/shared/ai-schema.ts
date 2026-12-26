import { z } from 'zod';
import { DIMENSION_BY_KEY } from './dimensions';
import { ADVICE_CATEGORIES, COSTS, DIMENSION_KEYS, PRIORITIES } from './types';

const reasonText = z.string().trim().min(20).max(500);
const listText = z.string().trim().min(6).max(160);

const dimensionRawSchema = z.object({
  key: z.enum(DIMENSION_KEYS),
  score: z.number().finite().min(0),
  reason: reasonText,
  strengths: z.array(listText).min(1).max(3),
  weaknesses: z.array(listText).min(1).max(3),
  improvement: z.string().trim().min(15).max(400),
});

const dimensionsRawSchema = z
  .array(dimensionRawSchema)
  .length(8)
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((item, index) => {
      if (seen.has(item.key)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [index, 'key'], message: `维度 ${item.key} 重复出现` });
      }
      seen.add(item.key);
      const spec = DIMENSION_BY_KEY[item.key];
      if (item.score > spec.max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'score'],
          message: `维度 ${item.key} 得分不能超过 ${spec.max}`,
        });
      }
    });
    if (DIMENSION_KEYS.some((key) => !seen.has(key))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: '必须且只能包含全部八个维度' });
    }
  });

const adviceRawSchema = z.object({
  category: z.enum(ADVICE_CATEGORIES),
  title: z.string().trim().min(5).max(80),
  why: z.string().trim().min(15).max(400),
  how: z.array(z.string().trim().min(8).max(160)).min(2).max(4),
  effect: z.string().trim().min(10).max(300),
  cost: z.enum(COSTS),
  priority: z.enum(PRIORITIES),
});

const adviceRawArraySchema = z
  .array(adviceRawSchema)
  .length(7)
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((item, index) => {
      if (seen.has(item.category)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'category'],
          message: `建议分类 ${item.category} 重复出现`,
        });
      }
      seen.add(item.category);
    });
    if (ADVICE_CATEGORIES.some((category) => !seen.has(category))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: '必须且只能包含七个建议分类' });
    }
  });

const priorityRawSchema = z.object({
  area: z.string().trim().min(2).max(40),
  action: z.string().trim().min(12).max(300),
  expected: z.string().trim().min(8).max(200),
});

const paletteList = z.array(z.string().trim().min(1).max(24)).min(3).max(8);

export const aiAnalysisRawSchema = z.object({
  overallSummary: z.string().trim().min(30).max(500),
  nativeEvaluation: z.string().trim().min(30).max(600),
  currentPresentation: z.string().trim().min(30).max(600),
  potential: z.object({
    level: z.enum(['较高', '中等', '有限']),
    description: z.string().trim().min(30).max(500),
  }),
  credibility: z.object({
    level: z.enum(['较高', '中等', '较低']),
    reason: z.string().trim().min(20).max(500),
  }),
  dimensions: dimensionsRawSchema,
  strengths: z.array(listText).min(2).max(5),
  weaknesses: z.array(listText).min(2).max(5),
  socialAdvantages: z.array(listText).min(2).max(5),
  style: z.object({
    hair: z.object({
      recommended: z.array(z.string().trim().min(4).max(60)).min(2).max(4),
      avoid: z.array(z.string().trim().min(3).max(60)).min(2).max(4),
      reason: z.string().trim().min(20).max(400),
    }),
    wardrobe: z.object({
      recommended: z.array(z.string().trim().min(4).max(70)).min(2).max(4),
      colors: paletteList,
      avoid: z.array(z.string().trim().min(3).max(60)).min(2).max(4),
      reason: z.string().trim().min(20).max(400),
    }),
  }),
  priorities: z.array(priorityRawSchema).min(3).max(5),
  advice: adviceRawArraySchema,
  summary: z.object({
    verdict: z.string().trim().min(20).max(500),
    honestNote: z.string().trim().min(15).max(400),
    nextStep: z.string().trim().min(15).max(400),
  }),
  limitations: z.array(z.string().trim().min(12).max(240)).min(2).max(4),
});

export const AI_REFUSAL_CODES = ['MINOR', 'NOT_PORTRAIT', 'MULTIPLE_PEOPLE', 'LOW_VISIBILITY'] as const;
export type AiRefusalCode = (typeof AI_REFUSAL_CODES)[number];

export const aiRawResponseSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    analysis: aiAnalysisRawSchema,
  }),
  z.object({
    status: z.literal('refused'),
    code: z.enum(AI_REFUSAL_CODES),
    message: z.string().trim().min(8).max(240),
  }),
]);

export type AiAnalysisRaw = z.infer<typeof aiAnalysisRawSchema>;
export type AiRawResponse = z.infer<typeof aiRawResponseSchema>;
