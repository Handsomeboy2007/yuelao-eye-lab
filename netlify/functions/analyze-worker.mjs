import { getStore } from '@netlify/blobs';

// Netlify 后台函数：最多可运行 15 分钟，不向触发方返回业务结果。
// 它调用 Vercel 后端的 /api/analyze（AI 密钥仍只在 Vercel 环境变量中），
// 把最终报告或错误写入 Netlify Blobs，供浏览器通过 /api/analyze-status 轮询读取。

const TARGET_ORIGIN = 'https://yuelao-eye-lab.vercel.app';
const STORE_NAME = 'yuelao-analysis-jobs';
const jobKey = (id) => `jobs/${id}`;
const requestKey = (id) => `requests/${id}`;

function normalizeError(payload) {
  const error = payload && typeof payload === 'object' ? payload.error : null;
  if (error && typeof error === 'object' && typeof error.code === 'string' && typeof error.message === 'string') {
    return { code: error.code, message: error.message, retryable: error.retryable !== false };
  }
  return {
    code: 'ANALYSIS_FAILED',
    message: '分析没有成功完成，请稍后重试。',
    retryable: true,
  };
}

export default async (request) => {
  const jobId = request.headers.get('x-yuelao-job-id') ?? '';
  if (!/^[0-9a-f-]{20,64}$/i.test(jobId)) {
    return new Response('Missing job id', { status: 400 });
  }

  const store = getStore({ name: STORE_NAME, consistency: 'strong' });
  const key = jobKey(jobId);
  let result;

  try {
    const body = await store.get(requestKey(jobId), { type: 'text', consistency: 'strong' });
    if (typeof body !== 'string' || body.length === 0) {
      await store.setJSON(key, {
        status: 'error',
        createdAt: Date.now(),
        error: { code: 'JOB_EXPIRED', message: '分析任务已过期，请重新上传照片。', retryable: true },
      });
      return new Response('', { status: 202 });
    }
    // 图片不出现在长期存储里：后台函数拿到请求后立即删除这份临时输入。
    try {
      await store.delete(requestKey(jobId));
    } catch {
      // 即使删除失败，结果读取和 TTL 仍会继续阻止旧任务被使用。
    }
    const response = await fetch(`${TARGET_ORIGIN}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(295_000),
    });
    const text = await response.text();
    let payload = null;
    try {
      payload = JSON.parse(text);
    } catch {
      // 下面按通用上游错误处理。
    }

    if (response.ok && payload && payload.ok === true && payload.report && typeof payload.report === 'object') {
      result = { status: 'done', createdAt: Date.now(), report: payload.report };
    } else {
      result = { status: 'error', createdAt: Date.now(), error: normalizeError(payload) };
    }
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    result = {
      status: 'error',
      createdAt: Date.now(),
      error: timedOut
        ? { code: 'AI_TIMEOUT', message: 'AI 分析用时过长，请稍后重试。', retryable: true }
        : { code: 'API_UNREACHABLE', message: '暂时无法连接分析服务，请稍后重试。', retryable: true },
    };
  }

  try {
    await store.setJSON(key, result);
  } catch (error) {
    console.error('[analyze-worker] failed to store result', error instanceof Error ? error.message : 'unknown');
  }
  return new Response('', { status: 202 });
};

export const config = {
  background: true,
};
