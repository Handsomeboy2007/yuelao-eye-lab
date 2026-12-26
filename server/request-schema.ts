import { z } from 'zod';
import { MAX_PHOTOS, MAX_TOTAL_DATA_URL_CHARS } from '../src/shared/limits';
import { AGE_BANDS, FOCUS_KEYS, GENDERS, PHOTO_TYPES } from '../src/shared/types';

const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export const analyzeRequestSchema = z
  .object({
    images: z
      .array(
        z.object({
          dataUrl: z
            .string()
            .max(1_500_000, '单张照片数据过大')
            .regex(IMAGE_DATA_URL, '仅支持 JPG、PNG、WEBP 图片'),
          photoType: z.enum(PHOTO_TYPES, {
            errorMap: () => ({ message: '照片类型必须是 auto、front、side 或 half' }),
          }),
        }),
      )
      .min(1, '至少上传 1 张照片')
      .max(MAX_PHOTOS, `最多上传 ${MAX_PHOTOS} 张照片`),
    profile: z
      .object({
        gender: z.enum(GENDERS, { errorMap: () => ({ message: '性别参数不合法' }) }).optional(),
        ageBand: z.enum(AGE_BANDS, { errorMap: () => ({ message: '年龄段参数不合法' }) }).optional(),
        heightCm: z
          .number({ invalid_type_error: '身高必须是数字' })
          .int('身高必须是整数')
          .min(120, '身高需在 120–230 cm 之间')
          .max(230, '身高需在 120–230 cm 之间')
          .optional(),
        focus: z
          .array(z.enum(FOCUS_KEYS, { errorMap: () => ({ message: '重点分析项不合法' }) }))
          .max(3, '重点分析最多选择 3 项')
          .optional(),
      })
      .strict()
      .default({}),
    adultConfirmed: z.literal(true),
  })
  .superRefine((value, ctx) => {
    const totalChars = value.images.reduce((sum, image) => sum + image.dataUrl.length, 0);
    if (totalChars > MAX_TOTAL_DATA_URL_CHARS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['images'],
        message: '照片总大小超出上传限制，请减少照片数量或换用更小的照片',
      });
    }
  });

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;

export function describeValidationIssues(issues: z.ZodIssue[]): string {
  const messages: string[] = [];
  for (const issue of issues) {
    if (issue.path.includes('adultConfirmed')) {
      messages.push('需要确认照片中的人物已满 18 周岁并已获授权');
    } else if (issue.message && issue.message !== 'Required' && issue.message !== 'Invalid input') {
      messages.push(issue.message);
    } else if (issue.path.length > 0) {
      messages.push(`字段 ${issue.path.join('.')} 不符合要求`);
    }
  }
  return Array.from(new Set(messages)).slice(0, 3).join('；') || '请求参数不符合要求';
}
