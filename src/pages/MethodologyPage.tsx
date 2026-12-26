import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/Reveal';
import { DIMENSION_SPECS, SCORE_ANCHORS } from '@/shared/dimensions';
import { TIER_BANDS } from '@/shared/ranking';

const AI_FLOW = [
  {
    title: '本机校验与压缩',
    description:
      '浏览器检查格式、大小与数量，把照片压成最长边 1600px 的 JPEG，并确保总数据量低于服务端限制。原始文件不会上传。',
  },
  {
    title: '服务端校验',
    description:
      'POST /api/analyze 使用 Zod 校验图片、可选资料与成年人确认，限制请求体大小；在真实模式下按 IP 做单实例基础限流。',
  },
  {
    title: '多模态模型分析',
    description:
      '服务端从环境变量读取 AI_API_KEY，调用 OpenAI 兼容的 Chat Completions 视觉接口。提示词内置八维定义、评分锚点、边界与严格 JSON 结构。',
  },
  {
    title: '结构校验与重试',
    description:
      'AI 返回的 JSON 会按 Zod schema 校验；不合法时最多自动重试一次，仍失败就明确报错，不会静默改用演示数据。',
  },
  {
    title: '计算与呈现',
    description:
      '总分由八项得分相加；段位、排名区间、班级与班草 / 校草结论由服务端按固定映射计算，避免模型自行编造不一致的数字。',
  },
];

const ENV_VARS = [
  ['AI_API_KEY', '服务端必填。未设置时 /api/analyze 返回明确标记为 demo 的虚构示例。'],
  ['AI_MODEL', '多模态模型名，默认 gpt-4.1-mini；请使用支持图像输入的模型。'],
  ['AI_API_BASE_URL', 'OpenAI 兼容接口的基础地址，默认 https://api.openai.com/v1。'],
  ['AI_JSON_MODE', '默认 true，发送 response_format={"type":"json_object"}；个别兼容服务不支持时可设为 false。'],
  ['AI_TIMEOUT_MS', '服务端等待模型的时间，默认 55000 ms，上限 58000 ms（低于平台函数超时）。'],
  ['ALLOWED_ORIGINS', '可选，逗号分隔的完整前端 origin。GitHub Pages 前端调用独立后端时必须设置。'],
  ['RATE_LIMIT_MAX', '真实模式下每个 IP 在窗口内的最大分析次数，默认 6；0 表示关闭基础限流。'],
];

const BOUNDARIES = [
  '不声称是“月老鳌烨”官方算法、评分标准或任何官方背书。',
  '不诊断疾病，不猜测健康、族裔、人格、智力、性取向或私生活。',
  '不把正常、自然或多元的面部特征描述成缺陷，不进行外貌羞辱。',
  '不推荐不必要的整容、注射、填充、削骨或其他侵入性项目。',
  '不根据一张照片臆测看不见的侧面、身高、声音或动态气场。',
  '不把排名说成真实统计；所有定位均为 AI 主观审美估计的区间表达。',
  '不将照片写入数据库、文件或用于训练模型；不在前端暴露任何 API 密钥。',
];

export default function MethodologyPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-55" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-16 md:py-24 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="h-px w-9 bg-gold/70" />
                <p className="eyebrow text-gold-light/75">Methodology · Independent v1.0</p>
              </div>
              <h1 className="mt-6 font-serif text-[clamp(3rem,6vw,5.8rem)] leading-[1.04] tracking-[-0.04em] text-paper">
                我们如何
                <br />
                <span className="text-gold-light">看一张脸。</span>
              </h1>
              <p className="mt-6 max-w-2xl text-[15px] leading-8 text-paper/60">
                一套公开规则、承认局限的审美观察框架。我们尽量把“为什么给这个分”“为什么是这个段位”“哪些不能判断”都说清楚，让你可以质疑、可以复盘，而不是只能相信一个黑箱数字。
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/upload" className="btn-paper group">
                  开始一次分析
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.6}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Link to="/report/demo" className="btn-ghost-light group">
                  查看示例报告
                  <ArrowRight
                    size={15}
                    strokeWidth={1.6}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-5 lg:pt-8">
              <div className="border border-gold/35 bg-white/[0.025] p-6 md:p-7">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={16} strokeWidth={1.6} className="text-gold-light/75" aria-hidden="true" />
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-light/75">
                    Independent system statement
                  </p>
                </div>
                <p className="mt-4 text-[13px] leading-7 text-paper/60">
                  本站是一套独立设计的审美评价体系，仅借鉴“骨相 + 五官 + 整体气质”的综合观察思路。它
                  <strong className="font-medium text-paper">不是</strong>
                  月老鳌烨官方算法、评分标准或官方产品，也不代表其本人或团队的观点。
                </p>
                <p className="mt-4 border-t border-white/10 pt-4 text-[12px] leading-7 text-paper/40">
                  不提供医疗、心理或职业建议。审美标准是多元的，本体系提供的是一种有依据的参考，不是关于“人的价值”的裁决。
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-paper py-20 md:py-28">
        <div className="shell">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-gold-deep/75">01 / The Eight Dimensions</p>
              <h2 className="mt-5 font-serif text-[clamp(2.4rem,4.3vw,4rem)] leading-[1.12] tracking-[-0.03em] text-ink">
                八维评分，
                <br />
                <span className="text-gold-deep">公开每一项满分。</span>
              </h2>
            </div>
            <div className="lg:col-span-7 lg:pt-10">
              <p className="text-[14px] leading-8 text-ash-dark">
                总分 100 分，等于八项得分直接相加，不额外加权、不设隐藏加分项。每一维的得分都会附上评分理由、优势、相对不足与改善方向；AI 不允许只返回一个裸分。
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIMENSION_SPECS.map((dimension, index) => (
              <Reveal key={dimension.key} delay={(index % 4) * 50} className="h-full">
                <article className="flex h-full flex-col border border-ink/15 bg-paper-light p-5 md:p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[9px] tracking-[0.18em] text-gold-deep/70">
                      DIM {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-serif text-[2.1rem] leading-none text-ink">
                      {dimension.max}
                      <span className="ml-1 font-sans text-[10px] text-ash">分</span>
                    </span>
                  </div>
                  <h3 className="mt-6 text-[17px] font-semibold leading-snug text-ink">{dimension.name}</h3>
                  <p className="mt-2.5 text-[12px] leading-6 text-ash-dark">{dimension.description}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow text-gold-deep/75">02 / Scoring Anchors</p>
              <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,3rem)] leading-[1.15] tracking-[-0.025em] text-ink">
                分数不是凭感觉，
                <br />
                而是先对锚点。
              </h2>
              <p className="mt-4 max-w-md text-[13px] leading-7 text-ash-dark">
                AI 需要先判断该维度得分占满分的比例，再落到具体数字。这些锚点是校准工具，不是对真实人群的统计测量，也不能消除模型之间的差异。
              </p>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-8">
              <div className="border-t border-ink/20">
                {SCORE_ANCHORS.map((anchor, index) => (
                  <div
                    key={anchor.range}
                    className="grid gap-2 border-b border-ink/15 py-4 sm:grid-cols-[130px_70px_1fr] sm:items-baseline sm:gap-4"
                  >
                    <span className="font-mono text-[10px] tracking-[0.04em] text-gold-deep">
                      {String(index + 1).padStart(2, '0')} · {anchor.range}
                    </span>
                    <span className="text-[14px] font-semibold text-ink">{anchor.label}</span>
                    <span className="text-[12.5px] leading-6 text-ash-dark">{anchor.note}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#EAE4D9] py-20 md:py-28">
        <div className="shell">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-gold-deep/75">03 / From Score to Reality</p>
              <h2 className="mt-5 font-serif text-[clamp(2.4rem,4.3vw,4rem)] leading-[1.12] tracking-[-0.03em] text-ink">
                从分数到定位，
                <br />
                <span className="text-gold-deep">用的是固定映射。</span>
              </h2>
            </div>
            <div className="lg:col-span-7 lg:pt-10">
              <p className="text-[14px] leading-8 text-ash-dark">
                模型只负责八项得分与文字依据；总分、段位、排名区间、“班草 / 校草”结论由服务端用下面的固定规则计算。分数不是百分位，排名也不是在真实同龄人样本里测出来的。
              </p>
            </div>
          </Reveal>

          <Reveal className="mt-10 overflow-hidden border border-ink/15 bg-paper-light">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-ink/15 bg-[#F5F1E8]">
                    <th className="px-5 py-4 font-mono text-[8px] font-normal uppercase tracking-[0.16em] text-ash/70">
                      综合分
                    </th>
                    <th className="px-5 py-4 font-mono text-[8px] font-normal uppercase tracking-[0.16em] text-ash/70">
                      段位
                    </th>
                    <th className="px-5 py-4 font-mono text-[8px] font-normal uppercase tracking-[0.16em] text-ash/70">
                      100 名同龄人中的估计排名
                    </th>
                    <th className="px-5 py-4 font-mono text-[8px] font-normal uppercase tracking-[0.16em] text-ash/70">
                      人群位置描述
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {TIER_BANDS.map((tier) => (
                    <tr key={tier.grade} className="border-b border-ink/10 last:border-b-0">
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-[11px] text-gold-deep">
                        {tier.min}–{tier.max}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-serif text-[1.65rem] leading-none text-ink">{tier.grade}</span>
                        <span className="ml-2 text-[11px] text-ash-dark">{tier.label}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-[11px] text-ink">
                        {tier.rank[0]}–{tier.rank[1]} 名
                      </td>
                      <td className="px-5 py-4 text-[11.5px] leading-6 text-ash-dark">{tier.populationPosition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <div className="mt-7 grid gap-5 lg:grid-cols-3">
            <Reveal>
              <div className="h-full border border-ink/15 bg-paper-light p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold-deep/75">Class estimate</p>
                <h3 className="mt-3 text-[16px] font-semibold text-ink">普通大学班级</h3>
                <p className="mt-2.5 text-[12px] leading-7 text-ash-dark">
                  按 40 人班级估算：把 100 人排名区间按比例换算为班内名次（如 29–43 名 → 约 12–17 名）。这是换算，不是对你们班级的实测。
                </p>
              </div>
            </Reveal>
            <Reveal delay={50}>
              <div className="h-full border border-ink/15 bg-paper-light p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold-deep/75">Class-level status</p>
                <h3 className="mt-3 text-[16px] font-semibold text-ink">班草级竞争力</h3>
                <p className="mt-2.5 text-[12px] leading-7 text-ash-dark">
                  综合分 ≥ 88：具备；80–87.9：有潜力；低于 80：暂不具备。结论限定于当前照片中的相对吸引力，是社交语境代称，不限定性别。
                </p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="h-full border border-ink/15 bg-paper-light p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold-deep/75">Campus-level status</p>
                <h3 className="mt-3 text-[16px] font-semibold text-ink">校草级竞争力</h3>
                <p className="mt-2.5 text-[12px] leading-7 text-ash-dark">
                  综合分 ≥ 90：具备；83–89.9：有潜力；低于 83：暂不具备。身高、动态神态、风格与传播场景无法由单张照片可靠判断，不纳入分数。
                </p>
              </div>
            </Reveal>
          </div>

          <p className="mt-6 flex items-start gap-2.5 border-l border-gold-deep/50 pl-4 text-[11px] leading-6 text-ash">
            <ShieldCheck size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold-deep/70" aria-hidden="true" />
            上述段位、排名和竞争力全部是 AI 主观审美估计；不是真实统计排名，不是科学测量，也不是官方称号。请把它们当作粗略坐标，而不是对自己或他人的判决。
          </p>
        </div>
      </section>

      <section className="bg-paper py-20 md:py-28">
        <div className="shell">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-gold-deep/75">04 / How the AI Pipeline Works</p>
              <h2 className="mt-5 font-serif text-[clamp(2.4rem,4.3vw,4rem)] leading-[1.12] tracking-[-0.03em] text-ink">
                真实分析怎么跑，
                <br />
                <span className="text-gold-deep">演示模式何时出现。</span>
              </h2>
            </div>
            <div className="lg:col-span-7 lg:pt-10">
              <p className="text-[14px] leading-8 text-ash-dark">
                真实 AI 分析需要一个多模态模型服务。当前端调用 /api/health 发现服务端配置了密钥时，上传页会显示“真实 AI 分析已连接”；否则明确显示“演示模式”，绝不把虚构示例伪装成真实结果。
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {AI_FLOW.map((step, index) => (
                <Reveal key={step.title} delay={index * 45} className="h-full">
                  <article className="flex h-full flex-col border-t border-ink/20 pt-4">
                    <span className="font-mono text-[9px] tracking-[0.18em] text-gold-deep/70">
                      STEP {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-2.5 text-[16px] font-semibold text-ink">{step.title}</h3>
                    <p className="mt-2 text-[12px] leading-7 text-ash-dark">{step.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120} className="lg:col-span-5">
              <div className="border border-ink/15 bg-[#F8F6F1] p-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-gold-deep/75">
                  Server environment
                </p>
                <h3 className="mt-2.5 font-serif text-[1.8rem] leading-tight text-ink">密钥只住在服务端</h3>
                <p className="mt-2 text-[12px] leading-6 text-ash">
                  以下变量只在部署平台的服务端环境中配置；不会打包进前端，也不会由 /api/health 返回。
                </p>
                <dl className="mt-4">
                  {ENV_VARS.map(([name, description]) => (
                    <div key={name} className="border-t border-ink/10 py-3">
                      <dt>
                        <code className="font-mono text-[10px] text-gold-deep">{name}</code>
                      </dt>
                      <dd className="mt-1 text-[11px] leading-6 text-ash-dark">{description}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-8 border border-gold-deep/30 bg-[#EDE4D4] p-6 md:flex md:items-start md:justify-between md:gap-8 md:p-7">
            <div className="max-w-3xl">
              <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-gold-deep/80">Demo mode</p>
              <h3 className="mt-2.5 font-serif text-[1.8rem] leading-tight text-ink">没有密钥，就诚实地展示虚构示例。</h3>
              <p className="mt-2.5 text-[12.5px] leading-7 text-ash-dark">
                在纯静态 GitHub Pages 上，或 Vercel 没有配置 AI_API_KEY 时，分析页与报告页会持续显示“演示模式”横幅。演示报告内置固定示例，不分析上传照片、不调用模型；完整的上传、预览、删除与查看流程仍然可用，方便你先体验产品并验证部署。
              </p>
            </div>
            <Link to="/privacy" className="link-underline mt-4 inline-flex shrink-0 items-center gap-2 text-[12px] font-medium text-gold-deep md:mt-1">
              查看隐私说明
              <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-20 md:py-28">
          <Reveal className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="eyebrow text-gold-light/65">05 / What We Do Not Do</p>
              <h2 className="mt-5 font-serif text-[clamp(2.4rem,4.3vw,4rem)] leading-[1.12] tracking-[-0.03em] text-paper">
                有些事，
                <br />
                <span className="text-gold-light">我们明确不做。</span>
              </h2>
              <p className="mt-5 max-w-md text-[13px] leading-8 text-paper/50">
                这份清单和方法本身一样重要。如果你在报告里看到违反它的内容，请把它视为需要修正的错误，而不是“专业判断”。
              </p>
            </div>
            <div className="lg:col-span-7">
              {BOUNDARIES.map((item, index) => (
                <Reveal key={item} delay={index * 35}>
                  <div className="grid grid-cols-[34px_1fr] gap-3 border-t border-white/10 py-4 last:border-b">
                    <span className="font-mono text-[9px] leading-6 text-gold-light/55">
                      0{index + 1}
                    </span>
                    <p className="text-[13px] leading-7 text-paper/65">{item}</p>
                  </div>
                </Reveal>
              ))}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/upload" className="btn-paper">
                  开始真实或示例分析
                  <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
                </Link>
                <Link to="/report/demo" className="btn-ghost-light">
                  先看示例报告
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
