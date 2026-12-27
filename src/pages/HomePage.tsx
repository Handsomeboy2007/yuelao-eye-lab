import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DimensionRadar } from '@/components/DimensionRadar';
import { AnimeMascot } from '@/components/AnimeMascot';
import { Reveal } from '@/components/Reveal';
import { RingGauge } from '@/components/RingGauge';
import { clampPercent, trimScore } from '@/lib/format';
import { createDemoReport } from '@/shared/demo-report';
import { DIMENSION_SPECS } from '@/shared/dimensions';

const OBSERVATION_LAYERS = [
  {
    number: '01',
    title: '原生颜值评价',
    description: '仅从可见结构推测的底子，不假装看穿美颜、滤镜或真实素颜。',
  },
  {
    number: '02',
    title: '当前照片呈现',
    description: '光线、角度、表情与造型如何在镜头里放大或削弱你的优势。',
  },
  {
    number: '03',
    title: '评分可信度',
    description: '哪些能判断、哪些不能，都写清楚；信息不足时会明确降级。',
  },
];

const REPORT_FEATURES = [
  {
    title: '综合评分与八维拆解',
    description: '一个总分、八个维度；每一项都有得分、理由、优势、不足与改善方向。',
  },
  {
    title: '现实定位，不装作统计',
    description: '普通人群位置、同龄人排名区间、班级与班草 / 校草竞争力，全部标注为 AI 主观估计。',
  },
  {
    title: '七类可执行建议',
    description: '发型、眉毛、皮肤、穿搭、体态、拍照、其他。每条写清原因、具体做法、预期效果、费用与优先级。',
  },
  {
    title: '隐私默认克制',
    description: '照片不落盘、不用于训练；报告只在当前浏览器会话中保留，随时可以清除。',
  },
];

const PROCESS_STEPS = [
  {
    number: '01',
    title: '选好照片',
    description: '1–4 张自然光下的单人照：正面为主，能补一张侧面更好。支持 JPG / PNG / WEBP，单张不超过 15 MB。',
  },
  {
    number: '02',
    title: '提交分析',
    description: '照片先在本机压缩。配置了服务端 AI 密钥时，多模态模型会阅读可见信息并返回结构化报告。',
  },
  {
    number: '03',
    title: '读懂报告',
    description: '综合分、八项依据、现实定位与可信度。任何排名都会标注为 AI 主观估计，不是真实统计。',
  },
  {
    number: '04',
    title: '开始行动',
    description: '七类建议逐条写明为什么、怎么做、预期改善、费用与优先级。先做回报最高的一两项。',
  },
];

const PRINCIPLES = [
  {
    number: '01',
    title: '不讨好',
    description: '不因为你想听好话就虚高评分，也不为了显得专业而故意压低。',
  },
  {
    number: '02',
    title: '不贬低',
    description: '指出的是照片呈现中的相对短板，不把正常特征说成缺陷，更不否定你这个人。',
  },
  {
    number: '03',
    title: '不越界',
    description: '不诊断疾病，不猜测身份与私生活，不根据单张照片臆测看不见的结构。',
  },
  {
    number: '04',
    title: '不推销',
    description: '不推荐不必要的整容或医美；先给出低成本、可逆、可执行的改变。',
  },
];

const FAQ_ITEMS = [
  {
    question: '测颜器是什么？分数是官方算法吗？',
    answer:
      '测颜器是一套独立设计、二次元风格的 AI 审美观察工具，仅借鉴“骨相 + 五官 + 整体气质”的综合观察思路。它不代表任何机构或官方评分标准，也不应被宣传为官方产品。',
  },
  {
    question: '分数是真实测量吗？可信度有多高？',
    answer:
      '不是。分数是多模态 AI 依据提示词与评分锚点给出的主观审美估计；同一张照片重复分析可能有小幅波动。报告会单独标注“评分可信度”，说明照片数量、角度、光线与遮挡带来的限制。现实排名也只是区间化估计，不是统计调查结果。',
  },
  {
    question: '没有 AI 密钥时会发生什么？',
    answer:
      '页面会显示“演示模式”。演示报告是固定的虚构示例，与上传照片无关，不会冒充真实分析；所有入口都会持续显示“演示模式”标记。只有在服务端配置了 AI_API_KEY 等多模态接口环境变量后，系统才会自动切换为真实分析，并显示所用模型名称。',
  },
  {
    question: '照片会被保存或用于训练吗？',
    answer:
      '本站代码默认不保存照片：照片在本机压缩后经 HTTPS 发送到服务端内存，并转发给你配置的 AI 模型提供商，不写入数据库或文件，也不用于训练。分析报告仅保存在当前标签页的 sessionStorage。你可以随时点击“清除本机数据”删除报告与待分析照片。第三方模型服务商的数据处理与保留政策取决于你选择的提供商，请按需选择支持不保留 / 不训练的 API 方案。',
  },
  {
    question: '可以分析侧脸、半身照或多人照吗？',
    answer:
      '支持 1–4 张正面照、侧面照或半身照，也支持不标注让模型自动判断。请上传单人照片；明显未成年人、多人、非人像或清晰度严重不足的照片会被拒绝，不会硬给分数。没有侧面照时，报告不会猜测看不见的侧面立体度。',
  },
  {
    question: '建议会推荐整容或医美吗？',
    answer:
      '不会推荐不必要的整容、注射、填充或削骨等项目。建议聚焦发型、眉毛、皮肤护理、穿搭、体态、拍照与其他可逆的呈现因素，并标明相对费用等级与优先级。若照片显示持续明显的皮肤问题，会建议咨询正规医院皮肤科，而不是自行诊断或跟风治疗。',
  },
  {
    question: '怎么在手机上使用？',
    answer:
      '线上部署后，用 iPhone 的 Safari 打开网址，点击分享按钮选择“添加到主屏幕”；Android Chrome 可在右上角菜单中选择“安装应用”或“添加到主屏幕”。本站已配置 PWA 清单与基础离线缓存，通过 HTTPS 打开后可以像应用一样从桌面启动。',
  },
];

export default function HomePage() {
  const demo = useMemo(() => createDemoReport({ photosAnalyzed: 2 }), []);
  const tierShort = demo.overall.tier.label.split(' · ')[0] ?? demo.overall.tier.label;

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -bottom-[5vw] left-0 select-none whitespace-nowrap font-serif text-[22vw] font-medium leading-none tracking-[-0.04em] text-white/[0.022]"
          aria-hidden="true"
        >
          ANIME!
        </div>

        <div className="shell relative grid min-h-[calc(100svh-72px)] items-center gap-14 py-16 md:py-20 lg:grid-cols-12 lg:gap-6 lg:py-24">
          <div className="lg:col-span-7 lg:pr-4">
            <div className="flex items-center gap-4">
              <span className="h-px w-9 bg-gold/70" />
              <p className="eyebrow text-gold-light/90">二次元颜测器 · Anime Face Meter · Est. 2026</p>
            </div>

            <h1 className="mt-8 font-serif text-[clamp(4rem,9.1vw,8.2rem)] font-normal leading-[0.96] tracking-[-0.055em] text-paper">
              把颜值，
              <br />
              <span className="text-gold-light">说清楚。</span>
            </h1>

            <p className="mt-5 font-serif text-[clamp(1.1rem,1.8vw,1.5rem)] italic leading-none tracking-[0.01em] text-paper/50">
              Clear eyes. Cute vibes.
            </p>

            <p className="mt-8 max-w-[34rem] text-[15px] leading-[1.95] text-paper/65 md:text-[16px]">
              不讨好，也不贬低。上传人像照片，从骨相轮廓、五官协调到照片呈现，得到一份直接、具体、可执行的八维审美分析报告。
              <span className="mt-1 block text-paper/40">我们只评价镜头里看得见的呈现，不替你定义人的价值。</span>
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/upload" className="btn-paper group min-w-[190px]">
                开始颜值分析
                <ArrowUpRight
                  size={16}
                  strokeWidth={1.6}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link to="/report/demo" className="btn-ghost-light group min-w-[172px]">
                查看示例报告
                <ArrowRight
                  size={15}
                  strokeWidth={1.6}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <p className="mt-4 font-mono text-[9px] uppercase leading-5 tracking-[0.14em] text-paper/35">
              无需注册 · 默认不保存照片 · 演示数据全程明示
            </p>

            <dl className="mt-12 grid max-w-[520px] grid-cols-3 border-t border-white/10 pt-6 md:mt-16">
              {[
                { label: '评估维度', en: 'Dimensions', value: '08' },
                { label: '总分制', en: 'Points', value: '100' },
                { label: '提升方向', en: 'Areas', value: '07' },
              ].map((stat, index) => (
                <div key={stat.en} className={index > 0 ? 'border-l border-white/10 pl-5 sm:pl-8' : ''}>
                  <dt className="text-[10px] tracking-[0.16em] text-paper/45">{stat.label}</dt>
                  <dd className="mt-2.5 font-serif text-[2.7rem] leading-none text-paper md:text-[3.25rem]">
                    {stat.value}
                  </dd>
                  <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-gold-light/55">
                    {stat.en}
                  </p>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-5">
            <div
              className="pointer-events-none absolute -right-24 -top-24 hidden h-80 w-80 rounded-full border border-gold/20 xl:block"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-12 -top-12 hidden h-80 w-80 rounded-full border border-white/[0.06] xl:block"
              aria-hidden="true"
            />
            <span
              className="absolute -left-12 top-32 hidden -rotate-90 font-mono text-[8px] uppercase tracking-[0.36em] text-paper/25 xl:block"
              aria-hidden="true"
            >
               Anime Face Meter — Vol. 01
            </span>

            <div className="relative mx-auto w-full max-w-[468px] lg:ml-auto lg:mr-0">
              <div className="relative rounded-[28px] border-2 border-gold/35 bg-[#211849]/95 p-6 shadow-lift backdrop-blur-sm md:p-8">
                <span className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-gold/45" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-gold/45" aria-hidden="true" />

                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.19em] text-gold-light/80">
                    Anime Face Scan · No. 001
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-white/15 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-paper/45">
                    <span className="h-1 w-1 rounded-full bg-gold" />
                    Sample
                  </span>
                </div>

                <div className="mt-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow text-paper/35">综合审美档案</p>
                    <h2 className="mt-2.5 font-serif text-[2rem] leading-none text-paper">
                      {demo.overall.tier.grade} · {tierShort}
                    </h2>
                    <p className="mt-2.5 text-[11px] tracking-wide text-paper/40">
                      {demo.overall.tier.label} / 示例档案
                    </p>
                  </div>
                  <AnimeMascot className="-mt-4 h-28 w-28 shrink-0 drop-shadow-[4px_5px_0_rgba(255,92,168,0.25)]" />
                </div>

                <div className="mt-4 flex flex-col items-center">
                  <RingGauge score={demo.overall.score} size={218} showTicks label="示例综合评分" />
                  <span className="-mt-2 border border-gold/35 px-3.5 py-1.5 font-sans text-[10px] tracking-[0.12em] text-gold-light">
                    {demo.overall.tier.grade} · {demo.overall.tier.short}
                  </span>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-white/10 pt-5">
                  {demo.dimensions.slice(0, 4).map((dimension) => (
                    <div key={dimension.key}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] tracking-wide text-paper/55">{dimension.short}</span>
                        <span className="font-mono text-[9px] text-paper/35">
                          {trimScore(dimension.score)}/{dimension.max}
                        </span>
                      </div>
                      <div className="mt-2 h-[2px] bg-white/10">
                        <div
                          className="h-full bg-gold/80"
                          style={{ width: `${clampPercent((dimension.score / dimension.max) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.15em] text-paper/30">
                  <span>Demo file · Not a real analysis</span>
                  <span>01 / 01</span>
                </div>
              </div>

              <p className="mt-4 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-paper/30 lg:text-right">
                Sample dossier · 非真实用户数据
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t-2 border-gold/20 bg-[#1d1747]">
        <div className="shell no-scrollbar flex items-center gap-8 overflow-x-auto whitespace-nowrap py-4 font-mono text-[9px] uppercase tracking-[0.19em] text-paper/35">
          {DIMENSION_SPECS.map((dimension, index) => (
            <span key={dimension.key} className="inline-flex shrink-0 items-center gap-8">
              {index > 0 && <span className="h-1 w-1 rotate-45 bg-gold/60" aria-hidden="true" />}
              <span>
                {dimension.name} <span className="text-gold-light/55">{dimension.max}</span>
              </span>
            </span>
          ))}
        </div>
      </div>

      <section className="relative bg-paper py-24 md:py-32 lg:py-40">
        <div className="shell">
          <Reveal className="grid gap-9 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-deep">01 / 评估框架</span>
                <span className="h-px w-12 bg-gold-deep/30" />
              </div>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.4vw,5rem)] leading-[1.08] tracking-[-0.035em] text-ink">
                八个维度，
                <br />
                <span className="text-gold-deep">一张完整的脸。</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-14">
              <p className="text-[15px] leading-8 text-ash-dark">
                不只盯着单个五官。轮廓骨相、五官协调、皮肤状态与整体气质一起看，才接近一个人在现实里的完整观感。
              </p>
              <p className="mt-4 text-[12px] leading-6 text-ash">
                总分 = 各维度得分直接相加，不额外加权。每个分数都必须有理由、优势、不足与改善方向。
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
            {DIMENSION_SPECS.map((dimension, index) => (
              <Reveal key={dimension.key} delay={(index % 4) * 55} className="h-full">
                <article className="group flex h-full flex-col border-t border-ink/20 py-6 transition-colors duration-300 hover:border-gold-deep md:py-7">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-gold-deep/70">
                      DIM {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-serif text-[2.45rem] leading-none text-ink">
                      {dimension.max}
                      <span className="ml-1 font-sans text-[10px] tracking-wide text-ash">/ 分</span>
                    </span>
                  </div>
                  <h3 className="mt-10 text-[20px] font-semibold leading-snug tracking-[0.01em] text-ink">
                    {dimension.name}
                  </h3>
                  <p className="mt-3 flex-1 text-[13px] leading-7 text-ash-dark">{dimension.description}</p>
                  <div className="mt-7 h-px w-full bg-ink/10">
                    <div
                      className="h-px bg-gold-deep/70 transition-colors duration-300 group-hover:bg-gold-deep"
                      style={{ width: `${(dimension.max / 20) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-ash/70">
                    <span>Weight</span>
                    <span>{dimension.max}% of total</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2 border-t border-ink/15 pt-5 text-[11px] leading-6 text-ash sm:flex-row sm:items-center sm:justify-between">
            <span>评分是 AI 基于照片可见信息的主观审美估计，不是仪器测量。</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ash/70">
              08 Dimensions · 100 Points
            </span>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-14 top-1/2 hidden -translate-y-1/2 select-none font-serif text-[30rem] leading-none text-white/[0.025] lg:block"
          aria-hidden="true"
        >
          相
        </div>
        <div className="shell relative py-24 md:py-32 lg:py-40">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
            <Reveal className="lg:col-span-7 lg:pr-10">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-light/70">02 / 观察原则</span>
                <span className="h-px w-12 bg-gold/30" />
              </div>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.5vw,5rem)] leading-[1.08] tracking-[-0.035em] text-paper">
                底子，和照片，
                <br />
                <span className="text-gold-light">是两件事。</span>
              </h2>
              <p className="mt-5 font-serif text-[1.2rem] italic leading-none text-paper/35">
                We read the frame, not your worth.
              </p>
              <div className="mt-8 max-w-[36rem] space-y-4 text-[14px] leading-[1.95] text-paper/60 md:text-[15px]">
                <p>
                  同一张脸，在不同光线、角度、发型和表情下，会得到不同的照片呈现。只凭一张照片，没人能诚实地说自己看穿了滤镜、骨相或真实素颜。
                </p>
                <p>
                  所以报告把“原生底子估计”“当前照片呈现”“提升潜力”分开写；可信度不足时会明确降级，而不是装作确定。
                </p>
              </div>
              <div className="mt-9 border-l border-gold/50 pl-5 text-[12px] leading-7 text-paper/45">
                不臆测看不见的骨相
                <span className="mx-2 text-gold/50" aria-hidden="true">
                  ·
                </span>
                不把正常特征说成缺陷
                <span className="mx-2 text-gold/50" aria-hidden="true">
                  ·
                </span>
                不推荐不必要的整容
              </div>
            </Reveal>

            <div className="lg:col-span-5 lg:pl-4">
              <Reveal delay={100}>
                <p className="eyebrow text-gold-light/55">Three Layers of an Honest Read</p>
                <div className="mt-6">
                  {OBSERVATION_LAYERS.map((layer) => (
                    <div key={layer.number} className="grid grid-cols-[56px_1fr] gap-4 border-t border-white/10 py-6">
                      <span className="font-serif text-[2.4rem] leading-none text-gold/45">{layer.number}</span>
                      <div>
                        <h3 className="text-[17px] font-medium tracking-wide text-paper">{layer.title}</h3>
                        <p className="mt-2 text-[12.5px] leading-7 text-paper/45">{layer.description}</p>
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-white/10 pt-5 font-mono text-[8px] uppercase leading-5 tracking-[0.15em] text-paper/25">
                    Visible evidence only / Uncertainty is stated, not hidden.
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-paper py-24 md:py-32 lg:py-40">
        <div className="shell">
          <Reveal className="grid gap-9 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-deep">03 / 报告内容</span>
                <span className="h-px w-12 bg-gold-deep/30" />
              </div>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[1.08] tracking-[-0.035em] text-ink">
                不只一个分数，
                <br />
                <span className="text-gold-deep">更是一份行动依据。</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-14">
              <p className="text-[15px] leading-8 text-ash-dark">
                报告不是“你几分”的判决书，而是一份审美档案：哪里是优势，哪里在拖后腿，先改什么，为什么改，改完大概会怎样。
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="relative h-full overflow-hidden bg-ink p-6 text-paper md:p-9">
                <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
                <div className="relative flex items-center justify-between gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold-light/75">
                    Report Preview / 示例
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-paper/30">
                    Not real user data
                  </span>
                </div>

                <div className="relative mt-7 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
                  <div className="flex flex-col items-center">
                    <RingGauge score={demo.overall.score} size={202} showTicks label="示例综合评分" />
                    <span className="mt-2 border border-gold/40 px-3 py-1.5 font-mono text-[9px] tracking-[0.15em] text-gold-light">
                      {demo.overall.tier.grade} · {demo.overall.tier.short}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[11px] tracking-wide text-paper/55">八维轮廓 · 维度完成度</p>
                      <span className="font-mono text-[8px] text-paper/25">% OF MAX</span>
                    </div>
                    <DimensionRadar data={demo.dimensions} className="mt-2 h-[272px] w-full min-w-0" />
                  </div>
                </div>

                <div className="relative mt-7 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="eyebrow text-paper/35">提升优先级 · Priority Actions</span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-paper/25">示例</span>
                  </div>
                  <div className="mt-3 grid md:grid-cols-3">
                    {demo.priorities.slice(0, 3).map((priority, index) => (
                      <div
                        key={priority.area}
                        className={
                          index === 0
                            ? 'py-3 md:pr-5'
                            : 'border-t border-white/10 py-3 md:border-l md:border-t-0 md:px-5'
                        }
                      >
                        <span className="font-mono text-[9px] text-gold-light/70">0{index + 1}</span>
                        <p className="mt-1.5 text-[13px] tracking-wide text-paper/85">{priority.area}</p>
                        <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-paper/40">
                          {priority.expected}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between border border-ink/15 bg-paper-light p-7 md:p-9">
                <div>
                  <p className="eyebrow text-gold-deep">What You Get</p>
                  <h3 className="mt-5 font-serif text-[2.1rem] leading-[1.16] tracking-[-0.02em] md:text-[2.5rem]">
                    拿得到的东西，
                    <br />
                    不止是“几分”。
                  </h3>
                  <div className="mt-7">
                    {REPORT_FEATURES.map((feature, index) => (
                      <div key={feature.title} className="grid grid-cols-[28px_1fr] gap-3 border-t border-ink/10 py-5">
                        <span className="font-mono text-[9px] text-gold-deep/70">0{index + 1}</span>
                        <div>
                          <h4 className="text-[14px] font-semibold tracking-[0.01em] text-ink">{feature.title}</h4>
                          <p className="mt-1.5 text-[12px] leading-6 text-ash-dark">{feature.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                  <Link
                    to="/report/demo"
                    className="link-underline inline-flex items-center gap-2 text-[12px] font-medium text-ink"
                  >
                    查看完整示例报告
                    <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/report/demo/advice"
                    className="link-underline inline-flex items-center gap-2 text-[12px] font-medium text-gold-deep"
                  >
                    查看示例提升方案
                    <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/report/demo/lab"
                className="link-underline inline-flex items-center gap-2 text-[12px] font-bold text-gold-deep"
                  >
                    先逛示例颜值实验室（V2）
                    <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#F8ECFF] py-24 md:py-32 lg:py-36">
        <div className="shell">
          <Reveal className="grid gap-9 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-deep">04 / 使用流程</span>
                <span className="h-px w-12 bg-gold-deep/30" />
              </div>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,4.8rem)] leading-[1.08] tracking-[-0.035em] text-ink">
                从一张照片，
                <br />
                <span className="text-gold-deep">到一份行动清单。</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pt-14">
              <p className="text-[15px] leading-8 text-ash-dark">
                全程不需要注册，也不强制填写性别、年龄或身高。你只需要提供照片、确认已满 18 周岁并同意本次处理，其余资料都可以留空。
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 60}>
                <div className="border-t border-ink/25 pt-5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-[3.2rem] leading-none text-gold-deep/35">{step.number}</span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-ash/55">
                      STEP {index + 1} / 4
                    </span>
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-7 text-ash-dark">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12">
            <div className="grid gap-5 border border-gold-deep/30 bg-paper-light p-6 md:grid-cols-[180px_1fr] md:gap-8 md:p-8">
              <div>
                <p className="eyebrow text-gold-deep/75">About Demo Mode</p>
                <p className="mt-2.5 font-serif text-[1.8rem] leading-none text-ink">关于演示模式</p>
              </div>
              <div>
                <p className="text-[13px] leading-7 text-ash-dark">
                  如果服务端没有配置 AI 密钥，或者网站托管在纯静态的 GitHub Pages 上，页面会明确显示“演示模式”：其中的评分、排名与建议是固定的虚构示例，不会假装读过你的照片。配置服务端多模态 API 后，系统会自动切换为真实分析，并显示所用模型名称。
                </p>
                <Link
                  to="/methodology"
                  className="link-underline mt-4 inline-flex items-center gap-2 text-[12px] font-medium text-gold-deep"
                >
                  查看评估体系与真实分析接入方式
                  <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-24 md:py-32 lg:py-40">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
            <Reveal className="lg:col-span-5">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-light/70">05 / 评价边界</span>
                <span className="h-px w-12 bg-gold/30" />
              </div>
              <blockquote className="mt-7 font-serif text-[clamp(2.35rem,3.9vw,3.55rem)] leading-[1.18] tracking-[-0.03em] text-paper">
                <span className="block whitespace-nowrap">“审美可以很主观，</span>
                <span className="block whitespace-nowrap text-gold-light">但评价必须有边界。”</span>
              </blockquote>
              <p className="mt-7 max-w-md text-[14px] leading-[1.95] text-paper/55">
                我们相信直接不等于刻薄，诚实也不等于故意打低分。真正有用的评价，应该让你更清楚自己可以改变什么，而不是更讨厌自己。
              </p>
              <div className="mt-8 max-w-md border border-white/10 bg-white/[0.025] p-5 text-[11px] leading-6 text-paper/40">
                <span className="mb-2 block font-mono text-[8px] uppercase tracking-[0.18em] text-gold-light/60">
                  Independent System Statement
                </span>
                 测颜器是一套独立设计的审美评价工具。它借鉴综合观察思路，但不代表任何机构或官方标准，也不应被宣传为官方产品。
              </div>
            </Reveal>

            <div className="lg:col-span-7 lg:pl-6">
              <div className="grid gap-x-10 sm:grid-cols-2">
                {PRINCIPLES.map((principle) => (
                  <Reveal key={principle.number}>
                    <div className="border-t border-white/10 py-7">
                      <span className="font-serif text-[2.8rem] leading-none text-gold/35">{principle.number}</span>
                      <h3 className="mt-4 text-[21px] font-medium tracking-wide text-paper">{principle.title}</h3>
                      <p className="mt-3 max-w-[280px] text-[13px] leading-7 text-paper/50">{principle.description}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <p className="mt-3 border-t border-white/10 pt-5 text-[11px] leading-6 text-paper/30">
                不提供医疗诊断，不猜测族裔、健康、身份或私生活；不根据单张照片臆测看不见的结构。审美是多元的，本报告只提供一种有依据的参考。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper py-24 md:py-32 lg:py-36">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <span className="eyebrow text-gold-deep">06 / FAQ</span>
              <span className="h-px w-10 bg-gold-deep/30" />
            </div>
            <h2 className="mt-6 font-serif text-[clamp(2.25rem,3.6vw,3.35rem)] leading-[1.14] tracking-[-0.03em] text-ink">
              <span className="block whitespace-nowrap">在你上传之前，</span>
              <span className="block whitespace-nowrap text-gold-deep">先说清楚。</span>
            </h2>
            <p className="mt-5 max-w-sm text-[14px] leading-8 text-ash-dark">
              关于算法来源、分数可信度、隐私与演示模式，这里不藏着掖着。还有疑问，可以在正式上线后通过运营者渠道询问。
            </p>
          </Reveal>

          <div className="lg:col-span-8">
            {FAQ_ITEMS.map((item) => (
              <Reveal key={item.question}>
                <details className="faq-item group border-b border-ink/15 first:border-t">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left">
                    <span className="pr-3 text-[15px] font-medium leading-7 tracking-[0.01em] text-ink md:text-[16px]">
                      {item.question}
                    </span>
                    <span className="faq-plus grid h-7 w-7 shrink-0 place-items-center border border-ink/15 text-ink transition-transform duration-300">
                      <Plus size={14} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  </summary>
                  <div className="max-w-3xl pb-7 pr-6 text-[13px] leading-[1.9] text-ash-dark md:pr-16 md:text-[14px]">
                    {item.answer}
                  </div>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-serif text-[28vw] leading-none tracking-[-0.06em] text-white/[0.022]"
          aria-hidden="true"
        >
          颜值
        </div>
        <div className="shell relative py-24 text-center md:py-32 lg:py-36">
          <p className="eyebrow text-gold-light/70">Final Note</p>
          <h2 className="mt-6 font-serif text-[clamp(2.9rem,6vw,5.8rem)] leading-[1.06] tracking-[-0.04em] text-paper">
            准备好，
            <br />
            <span className="text-gold-light">听一句真话了吗？</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[14px] leading-8 text-paper/55">
            不急着给自己下定义。先看清照片里的优势与短板，再决定要改变什么。
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/upload" className="btn-paper group min-w-[190px]">
              开始颜值分析
              <ArrowUpRight
                size={16}
                strokeWidth={1.6}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link to="/report/demo" className="btn-ghost-light group min-w-[172px]">
              先看示例报告
              <ArrowRight
                size={15}
                strokeWidth={1.6}
                className="transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
          <p className="mt-5 font-mono text-[9px] uppercase leading-5 tracking-[0.16em] text-paper/30">
            真实 AI 分析通常 2–4 分钟 · 免费模型高峰期可能更久 · 无需注册
          </p>
        </div>
      </section>
    </>
  );
}
