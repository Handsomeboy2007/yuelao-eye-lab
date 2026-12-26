import { useMemo, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClearDataButton } from '@/components/ClearDataButton';
import { DemoBanner } from '@/components/DemoBanner';
import { DimensionCard } from '@/components/DimensionCard';
import { DimensionRadar } from '@/components/DimensionRadar';
import { ReportMissing } from '@/components/ReportMissing';
import { Reveal } from '@/components/Reveal';
import { RingGauge } from '@/components/RingGauge';
import { getColorSwatch } from '@/lib/colors';
import { clampPercent, formatDate, reportCode, trimScore } from '@/lib/format';
import { loadReportById } from '@/lib/report-storage';
import { TIER_BANDS } from '@/shared/ranking';
import type { AnalysisReport, Competitiveness } from '@/shared/types';

const SECTION_LINKS = [
  { id: 'dimensions', label: '八维评分' },
  { id: 'advantages', label: '优劣势' },
  { id: 'positioning', label: '现实定位' },
  { id: 'style', label: '发型穿搭' },
  { id: 'priorities', label: '提升优先级' },
  { id: 'summary', label: '总结' },
];

const EXECUTION_RULES = [
  '先做 1–2 项高优先级，不要同时大改所有地方。',
  '把改变拆成 4 周的小动作，用同条件的照片复盘。',
  '任何让你不适、持续疼痛或涉及侵入性医疗的项目，先暂停并咨询正规专业人士。',
];

function scrollToSection(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

interface ReportSectionIntroProps {
  letter: string;
  en: string;
  title: ReactNode;
  description: string;
  dark?: boolean;
}

function ReportSectionIntro({ letter, en, title, description, dark = false }: ReportSectionIntroProps) {
  return (
    <Reveal className="grid gap-7 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div className="flex items-center gap-3">
          <span
            className={clsx(
              'grid h-7 min-w-7 place-items-center border px-2 font-mono text-[10px]',
              dark ? 'border-gold/45 text-gold-light' : 'border-gold-deep/45 text-gold-deep',
            )}
          >
            {letter}
          </span>
          <span className={clsx('eyebrow', dark ? 'text-gold-light/65' : 'text-gold-deep/75')}>{en}</span>
        </div>
        <h2
          className={clsx(
            'mt-5 font-serif text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.12] tracking-[-0.03em]',
            dark ? 'text-paper' : 'text-ink',
          )}
        >
          {title}
        </h2>
      </div>
      <p
        className={clsx(
          'text-[13px] leading-7 lg:col-span-5 lg:pt-12',
          dark ? 'text-paper/50' : 'text-ash-dark',
        )}
      >
        {description}
      </p>
    </Reveal>
  );
}

function narrativeBadgeClass(level: string): string {
  if (level === '较高') return 'border-gold/50 text-gold-light';
  if (level === '中等') return 'border-white/20 text-paper/65';
  return 'border-white/15 text-paper/45';
}

function grassBadgeClass(status: Competitiveness['status']): string {
  if (status === '具备') return 'border-gold bg-gold text-ink';
  if (status === '有潜力') return 'border-gold/55 text-gold-light';
  return 'border-white/15 text-paper/45';
}

function DimensionScoreBar({ report }: { report: AnalysisReport }) {
  return (
    <div className="mt-5 space-y-5">
      {report.dimensions.map((dimension, index) => (
        <div key={dimension.key}>
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-3">
              <span className="font-mono text-[9px] text-gold-deep/70">0{index + 1}</span>
              <h3 className="text-[14px] font-medium leading-6 text-ink">{dimension.name}</h3>
            </div>
            <p className="shrink-0 font-serif text-[1.8rem] leading-none text-ink">
              {trimScore(dimension.score)}
              <span className="ml-1 font-sans text-[10px] text-ash">/ {dimension.max}</span>
            </p>
          </div>
          <div className="mt-2 h-[3px] w-full bg-ink/10">
            <div
              className="h-full bg-ink"
              style={{ width: `${clampPercent((dimension.score / dimension.max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const report = useMemo(() => (id ? loadReportById(id) : null), [id]);

  if (!report) {
    return <ReportMissing kind="report" />;
  }

  const isDemo = report.mode === 'demo';
  const adviceHref = `/report/${report.id}/advice`;
  const { positioning, style } = report;

  return (
    <div className="bg-paper text-ink">
      {isDemo && <DemoBanner context="report" />}

      <section className="relative overflow-hidden bg-ink text-paper" id="report-overview">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-10 md:py-14 lg:py-16">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.15em] text-paper/35">
              <span className="text-gold-light/70">Aesthetic Dossier · {reportCode(report.id)}</span>
              <span className="hidden h-1 w-1 rotate-45 bg-gold/50 sm:inline-block" aria-hidden="true" />
              <span>{isDemo ? '示例档案 · 非真实分析' : formatDate(report.createdAt)}</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={clsx(
                  'border px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em]',
                  isDemo ? 'border-gold/45 text-gold-light' : 'border-white/15 text-paper/50',
                )}
              >
                {isDemo ? 'Demo Sample' : 'AI Vision Report'}
              </span>
              {!isDemo && report.model && (
                <span className="font-mono text-[9px] text-paper/30">{report.model}</span>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="flex flex-col items-center lg:col-span-4">
              <RingGauge score={report.overall.score} size={286} label="综合颜值评分" animate />
              <p className="mt-3.5 text-[11px] tracking-[0.12em] text-paper/40">
                综合颜值评分 · 满分 100
              </p>
              <div className="mt-6 flex items-center gap-3 border border-gold/35 bg-gold/[0.07] px-4 py-3">
                <span className="font-serif text-[2.4rem] leading-none text-gold-light">
                  {report.overall.tier.grade}
                </span>
                <div>
                  <p className="text-[13px] font-medium tracking-wide text-paper">
                    {report.overall.tier.label}
                  </p>
                  <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.15em] text-paper/35">
                    Reality tier · AI estimate
                  </p>
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center border border-gold/40 font-mono text-[10px] text-gold-light">
                  A
                </span>
                <span className="eyebrow text-gold-light/65">Overall Reading</span>
              </div>
              <h1 className="mt-5 font-serif text-[clamp(1.4rem,2.05vw,2rem)] font-normal leading-[1.68] tracking-[-0.01em] text-paper/90">
                {report.overall.summary}
              </h1>

              <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                <div className="border-t border-white/10 pt-4">
                  <dt className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[13px] font-medium tracking-[0.03em] text-paper">原生颜值评价</span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-paper/30">
                      可见底子估计
                    </span>
                  </dt>
                  <dd className="mt-2.5 text-[12.5px] leading-7 text-paper/55">{report.narrative.nativeEvaluation}</dd>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <dt className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[13px] font-medium tracking-[0.03em] text-paper">当前照片呈现效果</span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-paper/30">
                      Presentation
                    </span>
                  </dt>
                  <dd className="mt-2.5 text-[12.5px] leading-7 text-paper/55">{report.narrative.currentPresentation}</dd>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <dt className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[13px] font-medium tracking-[0.03em] text-paper">外貌提升潜力</span>
                    <span
                      className={clsx(
                        'border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
                        narrativeBadgeClass(report.narrative.potential.level),
                      )}
                    >
                      {report.narrative.potential.level}
                    </span>
                  </dt>
                  <dd className="mt-2.5 text-[12.5px] leading-7 text-paper/55">
                    {report.narrative.potential.description}
                  </dd>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <dt className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[13px] font-medium tracking-[0.03em] text-paper">评分可信度</span>
                    <span
                      className={clsx(
                        'border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
                        narrativeBadgeClass(report.narrative.credibility.level),
                      )}
                    >
                      {report.narrative.credibility.level}
                    </span>
                  </dt>
                  <dd className="mt-2.5 text-[12.5px] leading-7 text-paper/55">
                    {report.narrative.credibility.reason}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/30">
                <span>Photos · {report.photosAnalyzed}</span>
                <span>{isDemo ? 'Mode · Demo sample' : `Model · ${report.model ?? 'Multimodal AI'}`}</span>
                <span>System · Independent Aesthetic Framework v1.0</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        className="sticky top-16 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-md md:top-[72px]"
        data-print-hide="true"
      >
        <div className="shell flex h-14 items-center justify-between gap-4">
          <nav
            aria-label="报告章节导航"
            className="no-scrollbar -mx-2 flex flex-1 items-center gap-1 overflow-x-auto"
          >
            {SECTION_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="shrink-0 px-2.5 py-2 text-[11px] tracking-[0.03em] text-ash transition-colors hover:text-ink"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <Link
            to={adviceHref}
            className="hidden shrink-0 items-center gap-1.5 border border-ink bg-ink px-4 py-2.5 text-[11px] font-medium text-paper transition-colors hover:bg-[#2a2822] hover:text-gold-light sm:inline-flex"
          >
            提升建议
            <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-ink/10 bg-gradient-to-br from-[#FFF4DF] via-[#FFE9DB] to-[#E4F2FF]">
        <div
          className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full bg-[#FFD2A6]/45 blur-3xl"
          aria-hidden="true"
        />
        <div className="shell relative flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between md:gap-8 md:py-7">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D55F3F] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
              新 · V2
            </span>
            <div>
              <p className="font-serif text-[1.45rem] leading-tight tracking-[-0.01em] text-ink">
                颜值实验室开门了。
              </p>
              <p className="mt-1.5 max-w-2xl text-[12px] leading-6 text-ash-dark">
                点开每一张照片的六处五官评分，看局部放大与注解；再玩氛围联想、有梗点评、一键上镜和找五官。
              </p>
            </div>
          </div>
          <Link
            to={`/report/${report.id}/lab`}
            data-testid="open-lab"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#D55F3F] px-5 py-3 text-[12px] font-semibold tracking-[0.02em] text-white shadow-[0_12px_26px_rgba(213,95,63,0.24)] transition-all hover:-translate-y-0.5 hover:bg-[#BF5133] md:self-auto"
          >
            进入颜值实验室
            <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="dimensions" className="scroll-mt-32 border-b border-ink/10 bg-paper py-16 md:scroll-mt-36 md:py-24">
        <div className="shell">
          <ReportSectionIntro
            letter="B"
            en="Dimension Scorecard"
            title={
              <>
                八项评分，
                <br />
                <span className="text-gold-deep">逐项说清理由。</span>
              </>
            }
            description="每一项都有得分、评分理由、优势、相对不足与改善方向。八项得分直接相加得到总分；所有分数都是 AI 依据当前照片呈现的主观估计，并非仪器测量。"
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="relative overflow-hidden bg-ink p-6 text-paper md:p-8 lg:col-span-5">
              <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-light/70">
                  Eight-dimension profile
                </p>
                <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-paper/30">
                  % OF MAX
                </span>
              </div>
              <DimensionRadar data={report.dimensions} className="relative mt-3 h-[320px] w-full" />
              <p className="relative mt-3 border-t border-white/10 pt-4 text-[11px] leading-6 text-paper/40">
                雷达图只展示各维度相对自身满分的完成度，不与任何外部样本比较。外圈代表该维度满分。
              </p>
            </div>

            <div className="border border-ink/15 bg-paper-light p-6 md:p-8 lg:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                  Score breakdown
                </p>
                <p className="font-mono text-[9px] text-ash">
                  总分 {trimScore(report.overall.score)} / 100
                </p>
              </div>
              <DimensionScoreBar report={report} />
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                Detailed notes
              </p>
              <h3 className="mt-2 font-serif text-[1.9rem] leading-none text-ink">逐项解读</h3>
            </div>
            <p className="text-[11px] text-ash">“相对不足”指当前照片呈现中的靠后环节，不是永久缺陷。</p>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            {report.dimensions.map((dimension, index) => (
              <DimensionCard key={dimension.key} dimension={dimension} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section id="advantages" className="scroll-mt-32 border-b border-ink/10 bg-paper py-16 md:scroll-mt-36 md:py-24">
        <div className="shell">
          <div id="strengths" className="grid gap-5 lg:grid-cols-2">
            <Reveal>
              <article className="h-full border border-ink/15 bg-[#EAE4D9] p-7 md:p-9">
                <div className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center border border-gold-deep/45 font-mono text-[10px] text-gold-deep">
                    C
                  </span>
                  <span className="eyebrow text-gold-deep/75">Advantages</span>
                </div>
                <h2 className="mt-5 font-serif text-[clamp(2.2rem,3.5vw,3.2rem)] leading-tight tracking-[-0.025em] text-ink">
                  外貌优势
                </h2>
                <p className="mt-3 text-[12px] leading-6 text-ash">
                  这些是你当前照片里最值得保留和放大的部分。它们是底子，也是提升时不该丢掉的筹码。
                </p>
                <ol className="mt-7">
                  {report.strengths.map((item, index) => (
                    <li key={item} className="grid grid-cols-[36px_1fr] gap-3 border-t border-ink/15 py-4">
                      <span className="font-serif text-[1.65rem] leading-none text-gold-deep/60">
                        0{index + 1}
                      </span>
                      <p className="text-[13px] leading-7 text-ash-dark">{item}</p>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>

            <Reveal delay={90}>
              <article className="h-full border border-ink/15 bg-paper-light p-7 md:p-9">
                <div className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center border border-ink/25 font-mono text-[10px] text-ash-dark">
                    D
                  </span>
                  <span className="eyebrow text-ash/70">Relative Weaknesses</span>
                </div>
                <h2 className="mt-5 font-serif text-[clamp(2.2rem,3.5vw,3.2rem)] leading-tight tracking-[-0.025em] text-ink">
                  外貌短板
                </h2>
                <p className="mt-3 text-[12px] leading-6 text-ash">
                  指当前照片呈现中相对靠后的环节，不是对你的定性，更不是“缺陷”。每一个相对短板，在行动方案里都有对应动作。
                </p>
                <ol className="mt-7">
                  {report.weaknesses.map((item, index) => (
                    <li key={item} className="grid grid-cols-[36px_1fr] gap-3 border-t border-ink/15 py-4">
                      <span className="font-serif text-[1.65rem] leading-none text-ink/25">
                        0{index + 1}
                      </span>
                      <p className="text-[13px] leading-7 text-ash-dark">{item}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-5">
                  <p className="text-[11px] leading-6 text-ash">先从高杠杆、可逆的小改变开始。</p>
                  <Link
                    to={adviceHref}
                    className="link-underline inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-gold-deep"
                  >
                    如何改善
                    <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        id="positioning"
        className="relative scroll-mt-32 overflow-hidden bg-ink text-paper md:scroll-mt-36"
      >
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-16 md:py-24">
          <Reveal className="grid gap-7 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="grid h-7 min-w-7 place-items-center border border-gold/45 px-2 font-mono text-[9px] text-gold-light">
                  E–G
                </span>
                <span className="eyebrow text-gold-light/65">Reality Check</span>
              </div>
              <h2 className="mt-5 font-serif text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.12] tracking-[-0.03em] text-paper">
                现实定位，
                <br />
                <span className="text-gold-light">先把前提说清楚。</span>
              </h2>
            </div>
            <p className="text-[13px] leading-7 text-paper/50 lg:col-span-5 lg:pt-12">
              段位、排名与“班草 / 校草”只是帮助理解现实位置的语言。我们把所有数字都写成区间，并反复注明：它们是 AI 主观审美估计，不是统计排名。
            </p>
          </Reveal>

          <div className="mt-7 flex items-start gap-3 border border-gold/35 bg-gold/[0.06] p-4 text-[12px] leading-6 text-paper/65 md:p-5">
            <ShieldCheck
              size={17}
              strokeWidth={1.6}
              className="mt-0.5 shrink-0 text-gold-light/75"
              aria-hidden="true"
            />
            <p>{positioning.disclaimer}</p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            <Reveal className="h-full lg:col-span-5">
              <article className="flex h-full flex-col border border-white/10 bg-white/[0.025] p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-gold-light/65">
                      E — Reality Tier
                    </p>
                    <h3 className="mt-3 font-serif text-[2rem] leading-none text-paper">现实颜值段位</h3>
                  </div>
                  <span className="font-serif text-[4.8rem] leading-[0.8] text-gold-light">
                    {report.overall.tier.grade}
                  </span>
                </div>
                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-[1.15rem] font-medium tracking-wide text-paper">
                    {report.overall.tier.label}
                  </p>
                  <p className="mt-3 text-[13px] leading-7 text-paper/55">{positioning.populationPosition}</p>
                </div>
                <div className="mt-auto pt-7">
                  <p className="font-mono text-[8px] uppercase tracking-[0.15em] text-paper/30">
                    Tier scale · AI estimate
                  </p>
                  <div className="mt-3 grid grid-cols-8 gap-1.5">
                    {TIER_BANDS.map((tier) => {
                      const active = tier.grade === report.overall.tier.grade;
                      return (
                        <div
                          key={tier.grade}
                          title={tier.label}
                          className={clsx(
                            'border py-2.5 text-center font-mono text-[10px]',
                            active
                              ? 'border-gold bg-gold text-ink'
                              : 'border-white/10 text-paper/35',
                          )}
                        >
                          {tier.grade}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[10px] leading-5 text-paper/30">
                    从左到右：由高到低。段位只由综合得分按固定区间映射，不与真实人群样本比较。
                  </p>
                </div>
              </article>
            </Reveal>

            <Reveal delay={80} className="h-full lg:col-span-7">
              <article className="flex h-full flex-col border border-white/10 bg-white/[0.025] p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-gold-light/65">
                      F — Peer Rank Estimate
                    </p>
                    <h3 className="mt-3 font-serif text-[2rem] leading-none text-paper">同龄人排名估计</h3>
                  </div>
                  <span className="border border-white/15 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.13em] text-paper/40">
                    100 peers
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-2">
                  <span className="font-serif text-[clamp(4rem,7vw,6rem)] leading-[0.82] tracking-[-0.03em] text-paper">
                    {positioning.rankBand.min}
                    <span className="mx-2 text-paper/25">–</span>
                    {positioning.rankBand.max}
                  </span>
                  <span className="pb-1.5 text-[12px] leading-6 text-paper/45">
                    / 100 名同龄人中
                    <br />
                    估计排名区间
                  </span>
                </div>

                <div className="mt-7">
                  <div className="relative h-12">
                    <div className="absolute left-0 right-0 top-5 h-px bg-white/15" />
                    <div
                      className="absolute top-3.5 h-4 border-x border-gold/80 bg-gold/25"
                      style={{
                        left: `${((positioning.rankBand.min - 1) / 99) * 100}%`,
                        width: `${Math.max(1.5, ((positioning.rankBand.max - positioning.rankBand.min) / 99) * 100)}%`,
                      }}
                    />
                    {[1, 25, 50, 75, 100].map((mark) => (
                      <span
                        key={mark}
                        className="absolute top-8 -translate-x-1/2 font-mono text-[9px] text-paper/35"
                        style={{ left: `${((mark - 1) / 99) * 100}%` }}
                      >
                        {mark}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between font-mono text-[8px] uppercase tracking-[0.13em] text-paper/25">
                    <span>靠前</span>
                    <span>靠后</span>
                  </div>
                </div>

                <p className="mt-4 text-[13px] leading-7 text-paper/55">
                  排名区间由综合得分按固定对应关系换算，只表达“大致在普通同龄人中的位置”，并非在同一批同龄人样本中实测所得，也没有把性别或其他受保护特征纳入计算。
                </p>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-gold-light/65">
                      Class standing · 40-person estimate
                    </p>
                    <span className="font-mono text-[10px] text-gold-light/80">
                      约第 {positioning.classRankBand.min}–{positioning.classRankBand.max} /{' '}
                      {positioning.classRankBand.total} 名
                    </span>
                  </div>
                  <p className="mt-3 text-[12.5px] leading-7 text-paper/50">{positioning.classCompetitiveness}</p>
                </div>
              </article>
            </Reveal>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  label: 'G — Class-level competitiveness',
                  title: '班草级竞争力',
                  value: positioning.classGrass,
                },
                {
                  label: 'G — Campus-level competitiveness',
                  title: '校草级竞争力',
                  value: positioning.schoolGrass,
                },
              ].map((item, index) => (
                <Reveal key={item.title} delay={index * 70} className="h-full">
                  <article className="flex h-full flex-col border border-white/10 bg-white/[0.025] p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="font-mono text-[8px] uppercase leading-5 tracking-[0.15em] text-paper/30">
                        {item.label}
                      </p>
                      <span
                        className={clsx(
                          'shrink-0 border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em]',
                          grassBadgeClass(item.value.status),
                        )}
                      >
                        {item.value.status}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-[1.9rem] leading-none text-paper">{item.title}</h3>
                    <p className="mt-3.5 text-[12.5px] leading-7 text-paper/50">{item.value.reason}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120} className="h-full lg:col-span-5">
              <article className="flex h-full flex-col border border-white/10 bg-white/[0.025] p-6 md:p-7">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold-light/65">
                  Social presence
                </p>
                <h3 className="mt-3 font-serif text-[1.9rem] leading-none text-paper">日常社交中的外貌优势</h3>
                <ul className="mt-5">
                  {positioning.socialAdvantages.map((advantage, index) => (
                    <li key={advantage} className="flex gap-3 border-t border-white/10 py-4">
                      <span className="mt-0.5 shrink-0 font-mono text-[9px] text-gold-light/65">
                        0{index + 1}
                      </span>
                      <p className="text-[12.5px] leading-7 text-paper/55">{advantage}</p>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="style" className="scroll-mt-32 border-b border-ink/10 bg-paper py-16 md:scroll-mt-36 md:py-24">
        <div className="shell">
          <ReportSectionIntro
            letter="H"
            en="Hair & Wardrobe"
            title={
              <>
                最适合的
                <br />
                <span className="text-gold-deep">发型与穿搭。</span>
              </>
            }
            description="发型与穿搭是最直观的“框架”。它们不改变你的五官，却能决定别人先看到什么。以下方向基于当前照片中可见的脸型、量感与气质给出。"
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <Reveal className="h-full">
              <article className="flex h-full flex-col border border-ink/15 bg-paper-light p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                      H.1 / Hair profile
                    </p>
                    <h3 className="mt-3 font-serif text-[2.1rem] leading-none tracking-[-0.02em] text-ink">
                      发型建议
                    </h3>
                  </div>
                  <span className="select-none font-serif text-[3.4rem] leading-none text-gold-deep/25" aria-hidden="true">
                    发
                  </span>
                </div>
                <p className="mt-4 text-[13px] leading-7 text-ash-dark">{style.hair.reason}</p>
                <div className="mt-6 grid gap-6 sm:grid-cols-[1.2fr_1fr]">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-deep/80">推荐</p>
                    <ul className="mt-3">
                      {style.hair.recommended.map((item, index) => (
                        <li
                          key={item}
                          className="flex gap-3 border-t border-ink/10 py-3 first:border-t-0 first:pt-0"
                        >
                          <span className="mt-0.5 shrink-0 font-mono text-[9px] text-gold-deep/70">
                            0{index + 1}
                          </span>
                          <span className="text-[12.5px] leading-6 text-ash-dark">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/65">尽量避开</p>
                    <ul className="mt-3 space-y-2.5">
                      {style.hair.avoid.map((item) => (
                        <li key={item} className="flex gap-2.5 text-[12px] leading-6 text-ash">
                          <X size={12} strokeWidth={1.7} className="mt-1.5 shrink-0 text-ash/55" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal delay={90} className="h-full">
              <article className="flex h-full flex-col border border-ink/15 bg-paper-light p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                      H.2 / Wardrobe profile
                    </p>
                    <h3 className="mt-3 font-serif text-[2.1rem] leading-none tracking-[-0.02em] text-ink">
                      穿搭建议
                    </h3>
                  </div>
                  <span className="select-none font-serif text-[3.4rem] leading-none text-gold-deep/25" aria-hidden="true">
                    衣
                  </span>
                </div>
                <p className="mt-4 text-[13px] leading-7 text-ash-dark">{style.wardrobe.reason}</p>

                <div className="mt-6 border-t border-ink/10 pt-5">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-deep/80">推荐配色</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {style.wardrobe.colors.map((color) => {
                      const swatch = getColorSwatch(color);
                      return (
                        <span
                          key={color}
                          className="inline-flex items-center gap-2 border border-ink/15 bg-paper px-2.5 py-1.5 text-[11px] text-ash-dark"
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 border border-ink/15"
                            style={swatch ? { backgroundColor: swatch } : { backgroundColor: 'transparent' }}
                            aria-hidden="true"
                          />
                          {color}
                        </span>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[10px] leading-5 text-ash-light">
                    色块为近似示意，实际效果受面料、光线与肤色影响，不构成品牌或消费引导。
                  </p>
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-[1.2fr_1fr]">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-deep/80">推荐风格</p>
                    <ul className="mt-3">
                      {style.wardrobe.recommended.map((item, index) => (
                        <li
                          key={item}
                          className="flex gap-3 border-t border-ink/10 py-3 first:border-t-0 first:pt-0"
                        >
                          <span className="mt-0.5 shrink-0 font-mono text-[9px] text-gold-deep/70">
                            0{index + 1}
                          </span>
                          <span className="text-[12.5px] leading-6 text-ash-dark">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/65">尽量避开</p>
                    <ul className="mt-3 space-y-2.5">
                      {style.wardrobe.avoid.map((item) => (
                        <li key={item} className="flex gap-2.5 text-[12px] leading-6 text-ash">
                          <X size={12} strokeWidth={1.7} className="mt-1.5 shrink-0 text-ash/55" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="priorities" className="scroll-mt-32 border-b border-ink/10 bg-[#EAE4D9] py-16 md:scroll-mt-36 md:py-24">
        <div className="shell">
          <ReportSectionIntro
            letter="I"
            en="Priority Order"
            title={
              <>
                颜值提升，
                <br />
                <span className="text-gold-deep">先做回报最高的事。</span>
              </>
            }
            description="你不需要一次改完所有地方。下面按“投入产出比”排序：先处理影响最大、成本更可控、最好逆转的动作。完整操作步骤与费用等级在行动方案页。"
          />

          <div className="mt-10 grid gap-7 lg:grid-cols-12 lg:gap-8">
            <div className="border-t border-ink/25 lg:col-span-8">
              {report.priorities.map((priority, index) => (
                <Reveal key={`${priority.area}-${index}`} delay={index * 50}>
                  <article className="grid gap-4 border-b border-ink/15 py-6 sm:grid-cols-[64px_1fr] md:py-7">
                    <span className="font-serif text-[3.2rem] leading-[0.85] text-gold-deep/45">
                      0{index + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="border border-ink/15 bg-paper-light px-2.5 py-1 text-[10px] tracking-[0.06em] text-ash-dark">
                          {priority.area}
                        </span>
                        {index < 2 && (
                          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-gold-deep/75">
                            High leverage
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-[14px] leading-7 text-ink">{priority.action}</p>
                      <p className="mt-2.5 text-[12px] leading-6 text-ash">
                        <span className="font-medium text-gold-deep/80">预期：</span>
                        {priority.expected}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100} className="lg:col-span-4">
              <aside className="border border-ink/15 bg-paper-light p-6 md:p-7 lg:sticky lg:top-36">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                  Execution rules
                </p>
                <h3 className="mt-3 font-serif text-[1.9rem] leading-[1.18] text-ink">
                  执行时，
                  <br />
                  记住三件事。
                </h3>
                <ol className="mt-5 space-y-4">
                  {EXECUTION_RULES.map((rule, index) => (
                    <li key={rule} className="flex gap-3 border-t border-ink/10 pt-4 first:border-t-0 first:pt-0">
                      <span className="font-mono text-[9px] text-gold-deep/65">0{index + 1}</span>
                      <p className="text-[12px] leading-6 text-ash-dark">{rule}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 border-t border-ink/10 pt-5">
                  <p className="font-mono text-[8px] uppercase tracking-[0.17em] text-ash/65">
                    Potential / 提升潜力
                  </p>
                  <p className="mt-2 text-[12px] leading-7 text-ash-dark">
                    {report.narrative.potential.description}
                  </p>
                </div>
                <Link to={adviceHref} className="btn-ink group mt-6 w-full">
                  查看完整行动方案
                  <ArrowRight
                    size={15}
                    strokeWidth={1.6}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <p className="mt-2.5 text-center font-mono text-[8px] uppercase tracking-[0.12em] text-ash/65">
                  7 directions · reasons · steps · cost · priority
                </p>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="summary" className="scroll-mt-32 bg-paper py-16 md:scroll-mt-36 md:py-24">
        <div className="shell">
          <ReportSectionIntro
            letter="J"
            en="Closing Note"
            title={
              <>
                总结性评价，
                <br />
                <span className="text-gold-deep">不替你定义自己。</span>
              </>
            }
            description="一份报告的价值，不是给你贴一个永久标签，而是帮你找到下一步最值得做的事。以下总结请和前面的局限说明一起阅读。"
          />

          <Reveal className="mt-10">
            <div className="relative overflow-hidden bg-ink p-7 text-paper md:p-10">
              <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
              <span
                className="pointer-events-none absolute -right-3 -top-8 select-none font-serif text-[11rem] leading-none text-gold/[0.09]"
                aria-hidden="true"
              >
                鳌
              </span>
              <div className="relative max-w-4xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold-light/60">
                  Verdict / 总结
                </p>
                <p className="mt-4 font-serif text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.62] tracking-[-0.01em] text-paper/90">
                  {report.summary.verdict}
                </p>
                <div className="mt-8 grid gap-6 border-t border-white/10 pt-6 md:grid-cols-2">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-light/60">
                      Honest note / 一句实话
                    </p>
                    <p className="mt-3 text-[13px] leading-7 text-paper/60">{report.summary.honestNote}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-light/60">
                      Next step / 下一步
                    </p>
                    <p className="mt-3 text-[13px] leading-7 text-paper/60">{report.summary.nextStep}</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="border border-ink/15 bg-paper-light p-6 md:p-7 lg:col-span-7">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                Limitations / 阅读边界
              </p>
              <h3 className="mt-2.5 font-serif text-[1.7rem] leading-tight text-ink">这份报告的局限</h3>
              <ul className="mt-4 space-y-2.5">
                {report.limitations.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[12px] leading-6 text-ash-dark">
                    <span className="mt-[9px] h-1 w-1 shrink-0 bg-gold-deep/65" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-ink/10 pt-4 text-[11px] leading-6 text-ash">
                {report.meta.disclaimer}
              </p>
            </div>

            <div className="flex flex-col justify-between border border-ink/15 bg-[#EAE4D9] p-6 md:p-7 lg:col-span-5">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                  Next moves
                </p>
                <h3 className="mt-2.5 font-serif text-[1.9rem] leading-[1.2] text-ink">
                  把报告变成
                  <br />
                  一次小行动。
                </h3>
                <p className="mt-3 text-[12px] leading-7 text-ash-dark">
                  从今天开始只选一项最想改、也最改得动的。四到六周后再复盘，不需要把整个人生都押在一次打分上。
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <Link to={adviceHref} className="btn-ink group w-full">
                  查看完整行动方案
                  <ArrowRight
                    size={15}
                    strokeWidth={1.6}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Link
                    to="/upload"
                    className="inline-flex items-center gap-2 text-[11px] text-ash-dark underline decoration-ink/20 underline-offset-4 transition-colors hover:text-gold-deep"
                  >
                    <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
                    重新上传照片
                  </Link>
                  <ClearDataButton
                    className="text-[11px] text-ash underline decoration-ink/20 underline-offset-4 transition-colors hover:text-danger"
                    data-testid="report-clear-data"
                    onCleared={() => navigate('/')}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 border-t border-ink/15 pt-5 text-[10px] leading-6 text-ash sm:flex-row sm:items-start sm:justify-between">
            <p className="max-w-3xl">{report.meta.privacyNote}</p>
            <p className="shrink-0 font-mono text-[8px] uppercase tracking-[0.15em] text-ash/65">
              Privacy by default
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
