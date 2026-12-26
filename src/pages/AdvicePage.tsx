import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdviceCard } from '@/components/AdviceCard';
import { ClearDataButton } from '@/components/ClearDataButton';
import { DemoBanner } from '@/components/DemoBanner';
import { ReportMissing } from '@/components/ReportMissing';
import { Reveal } from '@/components/Reveal';
import { loadReportById } from '@/lib/report-storage';
import { PRIORITY_WEIGHT } from '@/shared/dimensions';
import type { Cost, Priority } from '@/shared/types';

const PRIORITY_ORDER = ['高', '中', '低'] as const;
const PRIORITY_FILTERS = ['全部', ...PRIORITY_ORDER] as const;
const COST_ORDER = ['低', '中', '高'] as const;
const COST_FILTERS = ['全部', ...COST_ORDER] as const;

type PriorityFilter = (typeof PRIORITY_FILTERS)[number];
type CostFilter = (typeof COST_FILTERS)[number];

const COST_GUIDE = [
  { label: '低', description: '日常护理、修整、体态与拍照习惯，主要是时间与持续度。' },
  { label: '中', description: '一次理发、基础护肤、风格单品或单次专业服务。' },
  { label: '高', description: '持续投入或专业项目；先评估必要性、风险与可逆性，不冲动消费。' },
];

function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={`按${label}筛选`}
      className="flex min-w-0 flex-col gap-2 xs:flex-row xs:items-center xs:gap-3"
    >
      <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.16em] text-ash/70">{label}</span>
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={clsx(
                'min-h-[34px] shrink-0 border px-3 py-1.5 text-[11px] transition-colors',
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/15 text-ash-dark hover:border-gold-deep/55 hover:text-ink',
              )}
            >
              {option === '全部' ? '全部' : option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AdvicePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const report = useMemo(() => (id ? loadReportById(id) : null), [id]);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('全部');
  const [costFilter, setCostFilter] = useState<CostFilter>('全部');

  const sortedAdvice = useMemo(() => {
    if (!report) return [];
    return [...report.advice].sort(
      (a, b) => PRIORITY_WEIGHT[a.priority as Priority] - PRIORITY_WEIGHT[b.priority as Priority],
    );
  }, [report]);

  if (!report) {
    return <ReportMissing kind="advice" />;
  }

  const isDemo = report.mode === 'demo';
  const reportHref = `/report/${report.id}`;
  const counts: Record<Priority, number> = { 高: 0, 中: 0, 低: 0 };
  report.advice.forEach((item) => {
    counts[item.priority] += 1;
  });
  const costCounts: Record<Cost, number> = { 低: 0, 中: 0, 高: 0 };
  report.advice.forEach((item) => {
    costCounts[item.cost] += 1;
  });

  const filteredAdvice = sortedAdvice.filter(
    (item) =>
      (priorityFilter === '全部' || item.priority === priorityFilter) &&
      (costFilter === '全部' || item.cost === costFilter),
  );

  const resetFilters = () => {
    setPriorityFilter('全部');
    setCostFilter('全部');
  };

  return (
    <div className="bg-paper text-ink">
      {isDemo && <DemoBanner context="advice" />}

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-9 md:py-14">
          <Link
            to={reportHref}
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.05em] text-paper/50 transition-colors hover:text-gold-light"
          >
            <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
            返回评分报告
          </Link>

          <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-4">
                <span className="h-px w-9 bg-gold/70" />
                <p className="eyebrow text-gold-light/75">Action Plan · 行动方案</p>
              </div>
              <h1 className="mt-6 font-serif text-[clamp(2.45rem,5.4vw,5.3rem)] leading-[1.07] tracking-[-0.04em] text-paper">
                把分数，
                <br />
                <span className="text-gold-light">变成可执行的改变。</span>
              </h1>
              <p className="mt-5 max-w-2xl text-[14px] leading-8 text-paper/55">
                不建议不必要的整容或医美。先专注可逆、可控、可负担的细节：发型、眉毛、皮肤、穿搭、体态、拍照与其他。按优先级做，不要一次全改。
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="grid grid-cols-3 border border-white/10 bg-white/[0.025]">
                {PRIORITY_ORDER.map((priority, index) => (
                  <div
                    key={priority}
                    className={clsx('px-2 py-5 text-center', index > 0 && 'border-l border-white/10')}
                  >
                    <p
                      className={clsx(
                        'font-serif text-[2.6rem] leading-none',
                        priority === '高' ? 'text-gold-light' : 'text-paper/75',
                      )}
                    >
                      {counts[priority]}
                    </p>
                    <p className="mt-2.5 text-[10px] tracking-[0.1em] text-paper/40">{priority}优先级</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-5 text-paper/35">
                费用等级（低 / 中 / 高）为相对量级，不代表具体报价。所有建议均不构成医疗意见，效果因人而异。
              </p>
            </div>
          </div>
        </div>
      </section>

      <div
        className="sticky top-16 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-md md:top-[72px]"
        data-print-hide="true"
      >
        <div className="shell flex h-14 items-center justify-between gap-4">
          <p className="truncate font-mono text-[9px] uppercase tracking-[0.16em] text-gold-deep/75">
            Action Plan · {report.advice.length} Directions
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[34px] items-center gap-2 border border-ink/15 px-3 py-1.5 text-[11px] text-ash-dark transition-colors hover:border-gold-deep/60 hover:text-ink"
            >
              <Printer size={13} strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden sm:inline">打印 / 存为 PDF</span>
              <span className="sm:hidden">打印</span>
            </button>
            <Link
              to={reportHref}
              className="hidden items-center gap-1.5 text-[11px] text-ash-dark transition-colors hover:text-gold-deep sm:inline-flex"
            >
              评分报告
              <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <section className="bg-paper py-10 md:py-14 lg:py-16">
        <div className="shell">
          <div className="grid gap-5 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="h-full border border-ink/15 bg-paper-light p-6 md:p-8">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                  Before you start
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.8rem,2.8vw,2.5rem)] leading-[1.2] tracking-[-0.02em] text-ink">
                  先做 1–2 项，做完再回来。
                </h2>
                <p className="mt-3 text-[13px] leading-7 text-ash-dark">
                  不要同时开启七条战线。选一项高优先级、费用可接受的动作，坚持 4 周；在同样的自然光、角度和表情下重拍对比，再决定下一步。比起一次冲动改造，稳定的小改变更容易留下结果。
                </p>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 pt-4 text-[11px] text-ash">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={13} strokeWidth={1.6} className="text-gold-deep/70" aria-hidden="true" />
                    以可逆改变为先
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-gold-deep/60" aria-hidden="true" />
                    不推销品牌或机构
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-gold-deep/60" aria-hidden="true" />
                    不推荐不必要的手术
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={80} className="lg:col-span-5">
              <div className="h-full border border-ink/15 bg-[#EAE4D9] p-6 md:p-8">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/75">
                  Cost levels
                </p>
                <h2 className="mt-3 font-serif text-[1.8rem] leading-none text-ink">费用等级怎么读</h2>
                <dl className="mt-4 space-y-3">
                  {COST_GUIDE.map((item) => (
                    <div key={item.label} className="flex gap-3 border-t border-ink/10 pt-3 first:border-t-0 first:pt-0">
                      <dt className="w-7 shrink-0 font-serif text-[1.4rem] leading-none text-gold-deep/75">
                        {item.label}
                      </dt>
                      <dd className="text-[12px] leading-6 text-ash-dark">{item.description}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[10px] leading-5 text-ash">
                  当前方案：低费用 {costCounts.低} 项 · 中等费用 {costCounts.中} 项 · 较高费用 {costCounts.高} 项。
                </p>
              </div>
            </Reveal>
          </div>

          <div
            className="mt-8 flex flex-col gap-5 border-y border-ink/15 py-5 xl:flex-row xl:items-center xl:justify-between xl:gap-8"
            data-print-hide="true"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-7">
              <FilterGroup label="优先级" options={PRIORITY_FILTERS} value={priorityFilter} onChange={setPriorityFilter} />
              <FilterGroup label="费用" options={COST_FILTERS} value={costFilter} onChange={setCostFilter} />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 xl:justify-end">
              <p className="text-[11px] text-ash" data-testid="advice-count">
                显示 {filteredAdvice.length} / {report.advice.length} 条建议
              </p>
              {(priorityFilter !== '全部' || costFilter !== '全部') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] text-gold-deep underline decoration-gold-deep/30 underline-offset-4 transition-colors hover:decoration-gold-deep"
                >
                  清除筛选
                </button>
              )}
            </div>
          </div>

          {filteredAdvice.length > 0 ? (
            <div className="mt-6 space-y-5" id="advice-list">
              {filteredAdvice.map((advice) => {
                const originalIndex = report.advice.findIndex((item) => item.id === advice.id);
                return (
                  <Reveal key={advice.id}>
                    <AdviceCard advice={advice} index={originalIndex >= 0 ? originalIndex : 0} />
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-ink/25 bg-paper-light p-10 text-center">
              <p className="font-serif text-[1.7rem] leading-tight text-ink">这个筛选组合下没有建议。</p>
              <p className="mt-2 text-[12px] leading-6 text-ash">
                可以放宽优先级或费用条件，也可以一次只保留一个筛选。
              </p>
              <button type="button" onClick={resetFilters} className="btn-outline mt-5 min-h-[40px] px-5 py-2">
                清除筛选
              </button>
            </div>
          )}

          <div
            className="mt-9 flex flex-col gap-5 border-t border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
            data-print-hide="true"
          >
            <Link
              to={reportHref}
              className="inline-flex items-center gap-2 self-start text-[12px] font-medium text-ink transition-colors hover:text-gold-deep"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              返回评分报告
            </Link>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 text-[11px] text-ash-dark underline decoration-ink/20 underline-offset-4 transition-colors hover:text-gold-deep"
              >
                <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
                重新分析
              </Link>
              <ClearDataButton
                className="text-[11px] text-ash underline decoration-ink/20 underline-offset-4 transition-colors hover:text-danger"
                data-testid="advice-clear-data"
                onCleared={() => navigate('/')}
              />
            </div>
          </div>

          <p className="mt-6 text-[10px] leading-6 text-ash">
            {report.meta.privacyNote} {report.meta.disclaimer}
          </p>
        </div>
      </section>
    </div>
  );
}
