import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  Palette,
  ScanFace,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClearDataButton } from '@/components/ClearDataButton';
import { DemoBanner } from '@/components/DemoBanner';
import { ReportMissing } from '@/components/ReportMissing';
import { BeautyBoost } from '@/components/lab/BeautyBoost';
import { FeatureFinder } from '@/components/lab/FeatureFinder';
import { HumorCard } from '@/components/lab/HumorCard';
import { LabPhotoExplorer, type LabPhoto } from '@/components/lab/LabPhotoExplorer';
import { VibeSection } from '@/components/lab/VibeSection';
import { recommendBeautyPreset, type BeautyPresetId } from '@/lib/lab-image';
import { getReportMedia } from '@/lib/report-media';
import { loadReportById } from '@/lib/report-storage';
import { FACE_FEATURE_SPECS } from '@/shared/face-features';

type LabThemeId = 'dawn' | 'mint' | 'peach' | 'sky';

const LAB_THEMES: readonly {
  id: LabThemeId;
  label: string;
  hint: string;
  swatch: string;
}[] = [
  {
    id: 'dawn',
    label: '晨光杏',
    hint: '暖杏 × 奶油白',
    swatch: 'linear-gradient(135deg, #FFE3BF, #FFF7E8, #DDEEFF)',
  },
  {
    id: 'mint',
    label: '薄荷汽水',
    hint: '薄荷绿 × 清透蓝',
    swatch: 'linear-gradient(135deg, #BCEFE0, #F0FFF8, #DDEBFF)',
  },
  {
    id: 'peach',
    label: '蜜桃乌龙',
    hint: '蜜桃粉 × 奶茶杏',
    swatch: 'linear-gradient(135deg, #FFCCD5, #FFF1E7, #FFE7B9)',
  },
  {
    id: 'sky',
    label: '晴空蓝',
    hint: '天空蓝 × 云朵白',
    swatch: 'linear-gradient(135deg, #B9DDFB, #EEF7FF, #F8FBFF)',
  },
] as const;

const SAMPLE_PORTRAIT = `${import.meta.env.BASE_URL}sample-portrait.svg`;

function LabSectionHeading({
  letter,
  en,
  title,
  description,
}: {
  letter: string;
  en: string;
  title: React.ReactNode;
  description: string;
}) {
  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
      <div className="lg:col-span-7">
        <div className="flex items-center gap-3">
          <span className="grid h-8 min-w-8 place-items-center rounded-full border border-[#3A2A23]/20 bg-white/55 px-2 font-mono text-[10px] text-[#8D4D32]">
            {letter}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A35B3D]">{en}</span>
        </div>
        <h2 className="mt-4 font-serif text-[clamp(2rem,4vw,3.45rem)] leading-[1.12] tracking-[-0.03em] text-[#2F211B]">
          {title}
        </h2>
      </div>
      <p className="text-[12px] leading-7 text-[#735C4C] lg:col-span-5">{description}</p>
    </div>
  );
}

export default function LabPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const report = useMemo(() => (id ? loadReportById(id) : null), [id]);
  const [theme, setTheme] = useState<LabThemeId>('dawn');

  const media = useMemo(() => (report && report.mode === 'ai' ? getReportMedia(report.id) : null), [report]);

  const photos = useMemo<LabPhoto[]>(() => {
    if (!report) return [];
    if (report.mode === 'demo') {
      const analysis = report.photoAnalyses[0];
      if (!analysis) return [];
      return [
        {
          id: 'sample-portrait',
          src: SAMPLE_PORTRAIT,
          width: 900,
          height: 1125,
          analysis,
        },
      ];
    }
    if (!media) return [];
    const list: LabPhoto[] = [];
    media.forEach((image, index) => {
      const analysis = report.photoAnalyses.find((item) => item.photoIndex === index);
      if (!analysis) return;
      list.push({
        id: image.id,
        src: image.previewUrl,
        width: image.width,
        height: image.height,
        analysis,
      });
    });
    return list;
  }, [media, report]);

  const recommendedPreset = useMemo<BeautyPresetId>(
    () => (report ? recommendBeautyPreset(report) : 'warm'),
    [report],
  );

  if (!report) return <ReportMissing kind="lab" />;

  const isDemo = report.mode === 'demo';
  const reportHref = `/report/${report.id}`;
  const adviceHref = `/report/${report.id}/advice`;
  const realPhotoMissing = !isDemo && photos.length === 0;

  return (
    <div
      data-testid="lab-page"
      data-theme={theme}
      className={clsx('lab-shell min-h-screen text-[#2F211B]', `lab-theme-${theme}`)}
    >
      {isDemo && <DemoBanner context="lab" />}

      <section className="relative overflow-hidden">
        <div className="lab-orb lab-orb-a" aria-hidden="true" />
        <div className="lab-orb lab-orb-b" aria-hidden="true" />
        <div className="shell relative pb-10 pt-8 md:pb-14 md:pt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.15em] text-[#86705F]">
              <Link to="/" className="transition-colors hover:text-[#B0563C]">
                月老鳌烨
              </Link>
              <span aria-hidden="true">/</span>
              <Link to={reportHref} className="transition-colors hover:text-[#B0563C]">
                颜值报告
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#A35B3D]">颜值实验室</span>
            </div>
            <span
              className={clsx(
                'rounded-full border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]',
                isDemo
                  ? 'border-[#C78A5C]/45 bg-white/55 text-[#955634]'
                  : 'border-[#528C83]/35 bg-white/55 text-[#356E67]',
              )}
            >
              {isDemo ? 'Lab · 示例插画互动' : 'Lab · 真实报告 · 仅供娱乐'}
            </span>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B0563C]">
                <Sparkles size={14} aria-hidden="true" />
                Yuelao Eye Lab · V2
              </p>
              <h1 className="mt-4 font-serif text-[clamp(3.2rem,7.3vw,6.8rem)] font-medium leading-[0.95] tracking-[-0.055em] text-[#2C1D18]">
                颜值
                <span className="relative inline-block text-[#D26040]">
                  实验室
                  <svg
                    viewBox="0 0 260 20"
                    role="presentation"
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 w-full text-[#F0A56E]"
                  >
                    <path
                      d="M5 13 C56 3 117 19 164 10 C196 4 226 11 255 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-2xl text-[14px] leading-8 text-[#5E4739]">
                把一张照片拆成六个可以点开的小秘密：点一下鼻子，看看局部放大与评分；顺手照照自己的五官，再玩一次一键上镜。
                <span className="mt-2 block text-[12px] text-[#8A705D]">
                  这里的联想、分数与吐槽都只是娱乐和造型参考，不是人脸识别，更不是给你的人生下定义。
                </span>
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link
                  to={reportHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#2F211B] px-5 py-3 text-[12px] font-medium text-[#FFF8EF] shadow-[0_12px_28px_rgba(47,33,27,0.18)] transition-transform hover:-translate-y-0.5 hover:bg-[#402D25]"
                >
                  <ArrowLeft size={15} strokeWidth={1.7} aria-hidden="true" />
                  返回完整报告
                </Link>
                <Link
                  to={adviceHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#3A2A23]/20 bg-white/55 px-5 py-3 text-[12px] font-medium text-[#49352A] transition-colors hover:border-[#D26040]/50 hover:bg-white hover:text-[#99472F]"
                >
                  <ClipboardList size={15} strokeWidth={1.7} aria-hidden="true" />
                  查看行动方案
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[#7C6554]">
                <span className="inline-flex items-center gap-1.5">
                  <ScanFace size={13} aria-hidden="true" />
                  每张照片 6 个可点区域
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles size={13} aria-hidden="true" />
                  3 条氛围联想
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <WandSparkles size={13} aria-hidden="true" />
                  本机一键上镜
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[28px] border border-white/75 bg-white/62 p-4 shadow-[0_18px_50px_rgba(113,81,51,0.09)] backdrop-blur-md sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A35B3D]">
                    <Palette size={14} aria-hidden="true" />
                    明亮背景切换
                  </p>
                  <span className="text-[10px] text-[#947B68]">点一下，换个心情</span>
                </div>
                <div
                  className="mt-3 grid grid-cols-2 gap-2"
                  role="group"
                  aria-label="实验室背景切换"
                  data-testid="lab-theme-switcher"
                >
                  {LAB_THEMES.map((item) => {
                    const active = item.id === theme;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`lab-theme-${item.id}`}
                        aria-pressed={active}
                        aria-label={`切换为${item.label}背景`}
                        onClick={() => setTheme(item.id)}
                        className={clsx(
                          'group flex items-center gap-2.5 rounded-2xl border px-2.5 py-2.5 text-left transition-all',
                          active
                            ? 'border-[#D26040] bg-white text-[#38261E] shadow-[0_8px_20px_rgba(210,96,64,0.13)]'
                            : 'border-[#3A2A23]/10 bg-white/45 text-[#6E5748] hover:border-[#D26040]/35 hover:bg-white/80',
                        )}
                      >
                        <span
                          className="h-8 w-8 shrink-0 rounded-full border border-white shadow-[inset_0_0_0_1px_rgba(58,42,35,0.08)]"
                          style={{ background: item.swatch }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 text-[12px] font-medium">
                            {item.label}
                            {active && <Check size={12} strokeWidth={2.5} aria-hidden="true" />}
                          </span>
                          <span className="mt-0.5 block truncate text-[9px] opacity-65">{item.hint}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-[#8D7664]">
                  <ShieldCheck size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                  背景切换只改变本页配色，不会保存到你的账号，也不会影响报告数据。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="shell relative z-10 pb-16 md:pb-24">
        {realPhotoMissing && (
          <div className="mb-10 rounded-[26px] border border-[#D7A37C]/45 bg-white/70 px-5 py-4 text-[12px] leading-7 text-[#704C39] shadow-[0_12px_30px_rgba(113,81,51,0.07)]">
            <strong className="font-semibold">照片预览已经释放：</strong>
            刷新或关闭标签页后，为了隐私，真实照片不会再留在内存里；本页的氛围联想、轻吐槽和找五官仍可继续玩。想要五官放大镜与一键上镜，请重新上传照片分析。
          </div>
        )}

        <section id="face-map" className="scroll-mt-28">
          <LabSectionHeading
            letter="01"
            en="Face Map · 五官放大镜"
            title={
              <>
                先点开五官，
                <br />
                <span className="text-[#C45739]">再听我细说。</span>
              </>
            }
            description="每一张照片都有眼睛、眉毛、鼻子、嘴唇、下颌轮廓和皮肤六个可见区域的 0–10 分。点照片上的色框，或点区域标签，右侧会放大该处并给出具体注解。"
          />
          <LabPhotoExplorer photos={photos} isDemo={isDemo} />
          <details className="mt-4 rounded-2xl border border-white/75 bg-white/55 px-4 py-3 text-[11px] leading-6 text-[#7C6655]">
            <summary className="cursor-pointer font-medium text-[#5E4739]">分数是怎么理解的？</summary>
            <p className="mt-2">
              8–10 分：该区域在当前照片里表现突出；6–7.9 分：中上、有优势；5–5.9 分：普通常见水平；低于 5 分：当前照片的呈现或状态偏弱。它是视觉审美的主观估计，不是医学或仪器测量。
              {FACE_FEATURE_SPECS.map((spec) => spec.description).join('；')}。
            </p>
          </details>
        </section>

        <section id="vibe" className="mt-16 scroll-mt-28 md:mt-24">
          <LabSectionHeading
            letter="02"
            en="Vibe Matches · 氛围联想"
            title={
              <>
                如果非要联想，
                <br />
                <span className="text-[#C45739]">你会是哪种氛围？</span>
              </>
            }
            description="从神态、风格与造型出发的三条主观氛围联想：两位明星气质参考，一位动漫角色气质参考。它不识别你的身份，也不测量真实相似度。"
          />
          <VibeSection matches={report.vibeMatches} />
        </section>

        <section id="roast" className="mt-16 scroll-mt-28 md:mt-24">
          <LabSectionHeading
            letter="03"
            en="Playful Notes · 有梗点评"
            title={
              <>
                我嘴有点损，
                <br />
                <span className="text-[#C45739]">但只损照片和造型。</span>
              </>
            }
            description="幽默是反应快、有梗，不是刻薄。这里可以调侃打光、角度、滤镜、发型和表情，但不拿五官、身体或身份开玩笑——我不会为了好笑把你变成笑话。"
          />
          <HumorCard humor={report.humor} isDemo={isDemo} />
        </section>

        <section id="beauty" className="mt-16 scroll-mt-28 md:mt-24">
          <LabSectionHeading
            letter="04"
            en="One-tap Glow · 一键美颜"
            title={
              <>
                气色可以开挂，
                <br />
                <span className="text-[#C45739]">五官不必重画。</span>
              </>
            }
            description="根据报告里相对靠后的皮肤或整体气质，推荐一款光色滤镜。所有处理都在浏览器里完成，不把照片发给美颜服务，也不会修改五官形状。"
          />
          <BeautyBoost photos={photos} recommendedPreset={recommendedPreset} isDemo={isDemo} />
        </section>

        <section id="finder" className="mt-16 scroll-mt-28 md:mt-24">
          <LabSectionHeading
            letter="05"
            en="Feature Finder · 找五官"
            title={
              <>
                现在，轮到你
                <br />
                <span className="text-[#C45739]">找到自己的五官。</span>
              </>
            }
            description="眼睛、眉毛、鼻子、嘴唇、脸型五组手绘线稿，慢慢对照，点击最像的那一个。选错也没关系，再点一下就能取消；这是你的自我观察，不是 AI 给你贴标签。"
          />
          <FeatureFinder />
        </section>

        <section className="mt-16 overflow-hidden rounded-[32px] border border-white/75 bg-gradient-to-br from-white/75 via-white/55 to-white/70 p-6 shadow-[0_18px_50px_rgba(113,81,51,0.08)] backdrop-blur-sm sm:p-8 md:mt-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A35B3D]">
                Back to real life
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-[1.15] tracking-[-0.025em] text-[#30211B]">
                玩够了，回到认真变好看的部分。
              </h2>
              <p className="mt-3 max-w-2xl text-[12px] leading-7 text-[#776151]">
                实验室负责让你轻松一点；真正可执行的改变，在完整报告和行动方案里。把分数当作一次有趣的旁观，不要当作对自己的审判。
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <Link
                to={reportHref}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2F211B] px-5 py-3 text-[12px] font-medium text-[#FFF8EF] shadow-[0_12px_28px_rgba(47,33,27,0.16)] transition-transform hover:-translate-y-0.5 lg:w-auto"
              >
                返回完整报告
                <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </Link>
              <Link
                to={adviceHref}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#3A2A23]/20 bg-white/55 px-5 py-3 text-[12px] font-medium text-[#49352A] transition-colors hover:border-[#D26040]/50 hover:bg-white hover:text-[#99472F] lg:w-auto"
              >
                查看完整行动方案
                <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </Link>
              <ClearDataButton
                className="text-center text-[11px] text-[#8B7362] underline decoration-[#3A2A23]/20 underline-offset-4 transition-colors hover:text-[#B0462E] lg:text-right"
                data-testid="lab-clear-data"
                onCleared={() => navigate('/')}
              >
                清除本机报告和照片
              </ClearDataButton>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
