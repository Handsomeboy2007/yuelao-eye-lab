import { randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';

// Netlify 同步函数/边缘网关约 30 秒就会中断长请求，而多模态模型整理完整报告经常超过 30 秒。
// 所以 POST /api/analyze 只负责创建任务并触发后台函数，浏览器随后轮询 /api/analyze-status。
// 后台函数最多可运行 15 分钟，它再调用已经部署好的 Vercel 后端（60 秒上限、持有 AI Key）。
// API Key 仍只保存在 Vercel 环境变量里，Netlify 侧不读取、不接触它。

const TARGET_ORIGIN = 'https://yuelao-eye-lab.vercel.app';
const WORKER_PATH = '/.netlify/functions/analyze-worker';
const STORE_NAME = 'yuelao-analysis-jobs';
const JOB_TTL_MS = 30 * 60 * 1000;
const MAX_BODY_BYTES = 4_600_000;
const JOB_ID_PATTERN = /^[0-9a-f-]{20,64}$/i;

const jobKey = (id) => `jobs/${id}`;
const requestKey = (id) => `requests/${id}`;
const getJobs = () => getStore({ name: STORE_NAME, consistency: 'strong' });

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store, max-age=0',
      ...extraHeaders,
    },
  });
}

function failure(status, code, message, retryable = false) {
  return json({ ok: false, error: { code, message, retryable } }, status);
}

async function handleHealth() {
  try {
    const upstream = await fetch(`${TARGET_ORIGIN}/api/health`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store, max-age=0' },
    });
  } catch {
    return failure(503, 'HEALTH_UNREACHABLE', '分析服务健康检查暂时不可用。', true);
  }
}

async function handleAnalyze(request) {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return failure(415, 'UNSUPPORTED_MEDIA_TYPE', '分析请求必须是 JSON。', false);
  }

  let body;
  try {
    body = await request.arrayBuffer();
  } catch {
    return failure(400, 'INVALID_BODY', '分析请求读取失败，请重新提交。', true);
  }
  if (!body.byteLength || body.byteLength > MAX_BODY_BYTES) {
    return failure(413, 'REQUEST_TOO_LARGE', '上传的照片数据过大，请减少照片数量或重新压缩后再试。', false);
  }

  const jobId = randomUUID();
  const createdAt = Date.now();
  const store = getJobs();
  try {
    // 后台函数走的是异步调用通道，入参上限约 256 KB；因此把可能达到数 MB 的
    // 照片请求体暂存在 Blobs，只把任务编号传给后台函数。后台函数读取后会立即删除请求体。
    await Promise.all([
      store.setJSON(jobKey(jobId), { status: 'pending', createdAt }),
      store.set(requestKey(jobId), new TextDecoder().decode(body)),
    ]);
  } catch (error) {
    console.error('[analyze] failed to create job', error instanceof Error ? error.message : 'unknown');
    return failure(503, 'JOB_STORAGE_UNAVAILABLE', '无法创建分析任务，请稍后重试。', true);
  }

  try {
    const origin = new URL(request.url).origin;
    const trigger = await fetch(new URL(WORKER_PATH, origin), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-yuelao-job-id': jobId,
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!trigger.ok) {
      throw new Error(`worker trigger HTTP ${trigger.status}`);
    }
  } catch (error) {
    console.error('[analyze] failed to trigger background worker', error instanceof Error ? error.message : 'unknown');
    try {
      await Promise.all([
        store.setJSON(jobKey(jobId), {
          status: 'error',
          createdAt,
          error: { code: 'JOB_START_FAILED', message: '分析任务启动失败，请稍后重试。', retryable: true },
        }),
        store.delete(requestKey(jobId)),
      ]);
    } catch {
      // 保留 pending 状态，让前端轮询超时并提示重试。
    }
    return failure(503, 'JOB_START_FAILED', '分析任务启动失败，请稍后重试。', true);
  }

  return json({ ok: true, jobId, status: 'pending' }, 202);
}

async function handleStatus(url) {
  const id = url.searchParams.get('id') ?? '';
  if (!JOB_ID_PATTERN.test(id)) {
    return failure(400, 'INVALID_JOB_ID', '分析任务编号无效。', false);
  }

  const store = getJobs();
  const key = jobKey(id);
  let job;
  try {
    job = await store.get(key, { type: 'json', consistency: 'strong' });
  } catch (error) {
    console.error('[analyze-status] failed to read job', error instanceof Error ? error.message : 'unknown');
    return failure(503, 'JOB_STORAGE_UNAVAILABLE', '暂时无法读取分析进度，请稍后重试。', true);
  }

  if (!job || typeof job !== 'object' || typeof job.status !== 'string') {
    return failure(404, 'JOB_NOT_FOUND', '没有找到这次分析任务，可能已过期，请重新上传照片。', true);
  }

  const age = Date.now() - Number(job.createdAt ?? 0);
  if (!Number.isFinite(age) || age > JOB_TTL_MS) {
    try {
      await store.delete(key);
    } catch {
      // 过期读取仍按过期处理。
    }
    return failure(410, 'JOB_EXPIRED', '这次分析任务已过期，请重新上传照片。', true);
  }

  if (job.status === 'done' && job.report && typeof job.report === 'object') {
    // 浏览器拿到报告后立即删除临时结果；报告本身只保存在用户浏览器的本地存储中。
    try {
      await store.delete(key);
    } catch {
      // 删除失败不阻塞返回报告，过期逻辑仍会拦截后续读取。
    }
    return json({ ok: true, status: 'done', report: job.report });
  }

  if (job.status === 'error' && job.error && typeof job.error === 'object') {
    try {
      await store.delete(key);
    } catch {
      // 同上。
    }
    const error = job.error;
    return json(
      {
        ok: false,
        error: {
          code: typeof error.code === 'string' ? error.code : 'ANALYSIS_FAILED',
          message: typeof error.message === 'string' ? error.message : '分析没有成功完成，请稍后重试。',
          retryable: error.retryable !== false,
        },
      },
      502,
    );
  }

  return json({ ok: true, status: 'pending' }, 200, { 'retry-after': '2' });
}

export default async (request) => {
  const url = new URL(request.url);

  if (url.pathname === '/api/health' && request.method === 'GET') {
    return handleHealth();
  }
  if (url.pathname === '/api/analyze-status' && request.method === 'GET') {
    return handleStatus(url);
  }
  if (url.pathname === '/api/analyze' && request.method === 'POST') {
    return handleAnalyze(request);
  }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'GET, POST, OPTIONS' } });
  }
  return failure(404, 'API_NOT_FOUND', '接口不存在。', false);
};

export const config = {
  path: '/api/*',
};
