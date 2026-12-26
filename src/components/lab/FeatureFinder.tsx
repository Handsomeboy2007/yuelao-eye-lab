import { useMemo, useState } from 'react';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

type FinderKey = 'eyes' | 'brows' | 'nose' | 'mouth' | 'shape';
type GlyphKind = FinderKey;

interface FinderOption {
  id: string;
  name: string;
  desc: string;
}

interface FinderCategory {
  key: FinderKey;
  label: string;
  en: string;
  hint: string;
  options: FinderOption[];
}

const FINDER_CATEGORIES: FinderCategory[] = [
  {
    key: 'eyes',
    label: '眼睛',
    en: 'EYES',
    hint: '看眼型的长宽、眼尾方向与上眼皮线条。',
    options: [
      { id: 'eyes-almond', name: '杏眼', desc: '偏圆润、眼尾自然，眼神柔和。' },
      { id: 'eyes-phoenix', name: '丹凤眼', desc: '眼型细长，眼尾略上扬，清冷有神。' },
      { id: 'eyes-round', name: '圆眼', desc: '纵向开合较大，显直率、有少年感。' },
      { id: 'eyes-double', name: '内双 / 单眼皮', desc: '上睑线条更干净，眼神偏内敛。' },
    ],
  },
  {
    key: 'brows',
    label: '眉毛',
    en: 'BROWS',
    hint: '看眉毛的走向、粗细与眉峰位置。',
    options: [
      { id: 'brows-sword', name: '剑眉', desc: '眉峰明显、走势偏上扬，英气利落。' },
      { id: 'brows-straight', name: '平直眉', desc: '横向平直、量感均匀，干净温和。' },
      { id: 'brows-arch', name: '自然弯眉', desc: '弧度柔和，表情看起来更亲切。' },
      { id: 'brows-moon', name: '弯月眉', desc: '线条偏细、弧度更明显，轻柔有亲和力。' },
    ],
  },
  {
    key: 'nose',
    label: '鼻子',
    en: 'NOSE',
    hint: '侧脸或正面都行：重点看鼻梁线条与鼻头形状。',
    options: [
      { id: 'nose-straight', name: '直鼻梁', desc: '鼻背线条平直，干净利落、有立体感。' },
      { id: 'nose-rounded', name: '圆润鼻头', desc: '鼻头肉感、线条柔和，看起来更有亲和力。' },
      { id: 'nose-upturned', name: '小翘鼻', desc: '鼻尖略微上翘，鼻翼收得比较干净。' },
      { id: 'nose-convex', name: '微驼峰鼻', desc: '鼻梁中段有一点起伏，侧面更有辨识度。' },
    ],
  },
  {
    key: 'mouth',
    label: '嘴唇',
    en: 'LIPS',
    hint: '看上下唇的厚薄、唇峰与放松时的嘴角。',
    options: [
      { id: 'mouth-thin', name: '薄唇', desc: '唇部量感偏轻，线条利落、克制。' },
      { id: 'mouth-full', name: '饱满唇', desc: '上下唇量感足，存在感和表情都更强。' },
      { id: 'mouth-m', name: 'M 字唇', desc: '唇峰明显，上唇唇线呈清晰的 M 形。' },
      { id: 'mouth-smile', name: '微笑唇', desc: '嘴角微微上扬，放松时也显得亲和。' },
    ],
  },
  {
    key: 'shape',
    label: '脸型',
    en: 'FACE SHAPE',
    hint: '把头发拨开，看整体外轮廓，而不是只看下颌角。',
    options: [
      { id: 'shape-oval', name: '鹅蛋脸', desc: '轮廓柔和流畅，长宽比例比较协调。' },
      { id: 'shape-round', name: '圆脸', desc: '面颊饱满、下颌线条圆润，显年轻亲和。' },
      { id: 'shape-square', name: '方圆脸', desc: '下颌角更有支撑感，线条清晰、显可靠。' },
      { id: 'shape-long', name: '长脸', desc: '面部纵向偏长，中下庭更有存在感。' },
    ],
  },
];

const EYE_INK = '#3A2A23';
const EYE_SOFT = '#FFF7EC';

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 110" role="presentation" aria-hidden="true" className="h-auto w-full">
      <rect x="3" y="3" width="194" height="104" rx="28" fill={EYE_SOFT} />
      {children}
    </svg>
  );
}

function EyeIris({ cx = 100, cy, r }: { cx?: number; cy: number; r: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#8A5B3E" />
      <circle cx={cx} cy={cy} r={r * 0.48} fill="#2A1B16" />
      <circle cx={cx + r * 0.32} cy={cy - r * 0.35} r={r * 0.27} fill="#FFFDF8" />
    </>
  );
}

/** 简洁线稿，只用于形状自我对照，不是任何真人的五官照片。 */
function FinderGlyph({ kind, id }: { kind: GlyphKind; id: string }) {
  if (kind === 'eyes') {
    if (id === 'eyes-phoenix') {
      return (
        <Frame>
          <path d="M38 66 Q89 30 160 42 Q119 81 38 66 Z" fill="#FFFEFA" stroke={EYE_INK} strokeWidth="4" strokeLinejoin="round" />
          <EyeIris cy={54} r={14} />
          <path d="M38 66 Q89 30 160 42" fill="none" stroke={EYE_INK} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M157 43 L173 35 M156 48 L174 46" fill="none" stroke={EYE_INK} strokeWidth="3.5" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'eyes-round') {
      return (
        <Frame>
          <path d="M55 56 Q100 14 145 56 Q100 101 55 56 Z" fill="#FFFEFA" stroke={EYE_INK} strokeWidth="4" />
          <EyeIris cy={58} r={21} />
          <path d="M54 56 Q100 15 146 56" fill="none" stroke={EYE_INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M77 33 Q100 24 123 33" fill="none" stroke="#C58B6D" strokeWidth="3" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'eyes-double') {
      return (
        <Frame>
          <path d="M44 58 Q100 31 156 58 Q100 84 44 58 Z" fill="#FFFEFA" stroke={EYE_INK} strokeWidth="4" />
          <EyeIris cy={57} r={14} />
          <path d="M45 58 Q100 32 155 58" fill="none" stroke={EYE_INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M46 47 Q100 24 154 47" fill="none" stroke="#C58B6D" strokeWidth="3" strokeLinecap="round" />
        </Frame>
      );
    }
    return (
      <Frame>
        <path d="M42 58 Q100 25 158 58 Q100 89 42 58 Z" fill="#FFFEFA" stroke={EYE_INK} strokeWidth="4" strokeLinejoin="round" />
        <EyeIris cy={58} r={16} />
        <path d="M41 58 Q100 25 159 58" fill="none" stroke={EYE_INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M47 80 Q100 92 153 80" fill="none" stroke="#D6A488" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
      </Frame>
    );
  }

  if (kind === 'brows') {
    if (id === 'brows-sword') {
      return (
        <Frame>
          <path d="M31 67 Q62 35 88 46 L94 56 Q61 47 38 75 Z" fill={EYE_INK} />
          <path d="M169 67 Q138 35 112 46 L106 56 Q139 47 162 75 Z" fill={EYE_INK} />
          <path d="M97 78 L94 91 M103 78 L106 91" fill="none" stroke="#D8AA8F" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'brows-straight') {
      return (
        <Frame>
          <path d="M34 58 Q61 49 87 55" fill="none" stroke={EYE_INK} strokeWidth="12" strokeLinecap="round" />
          <path d="M166 58 Q139 49 113 55" fill="none" stroke={EYE_INK} strokeWidth="12" strokeLinecap="round" />
          <path d="M69 79 Q100 73 131 79" fill="none" stroke="#D8AA8F" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'brows-moon') {
      return (
        <Frame>
          <path d="M30 62 Q58 39 90 59" fill="none" stroke={EYE_INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M170 62 Q142 39 110 59" fill="none" stroke={EYE_INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M76 75 Q100 67 124 75" fill="none" stroke="#D8AA8F" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    return (
      <Frame>
        <path d="M31 64 Q58 42 88 56" fill="none" stroke={EYE_INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M169 64 Q142 42 112 56" fill="none" stroke={EYE_INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M69 82 Q100 73 131 82" fill="none" stroke="#D8AA8F" strokeWidth="2.5" strokeLinecap="round" />
      </Frame>
    );
  }

  if (kind === 'nose') {
    if (id === 'nose-rounded') {
      return (
        <Frame>
          <path d="M100 18 C100 34 97 55 88 70 C76 77 77 94 95 94 C100 102 112 102 117 94 C135 94 136 78 123 70 C114 55 112 34 112 18" fill="#FBE3CF" stroke="#B58164" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M85 87 Q91 92 97 87 M103 88 Q109 93 115 87" fill="none" stroke="#A87255" strokeWidth="3" strokeLinecap="round" />
          <path d="M97 68 Q100 64 104 68" fill="none" stroke="#D6A185" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'nose-upturned') {
      return (
        <Frame>
          <path d="M100 28 C100 44 97 58 87 67 C77 72 82 84 93 82 C98 89 107 89 113 82 C129 86 133 72 119 67 C111 58 110 44 110 28" fill="#FBE3CF" stroke="#B58164" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M87 75 Q93 71 98 76 M108 76 Q114 70 120 76" fill="none" stroke="#A87255" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 59 Q100 51 108 59" fill="none" stroke="#D6A185" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    if (id === 'nose-convex') {
      return (
        <Frame>
          <path d="M103 18 C104 33 109 43 115 53 C117 59 113 65 111 70 C126 76 128 92 111 94 C107 99 97 99 92 94 C76 94 78 82 88 73 C91 65 85 57 91 51 C93 41 95 30 96 18" fill="#FBE3CF" stroke="#B58164" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M90 88 Q97 92 103 87 M108 88 Q114 93 120 88" fill="none" stroke="#A87255" strokeWidth="3" strokeLinecap="round" />
          <path d="M109 50 Q114 55 114 62" fill="none" stroke="#D6A185" strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );
    }
    return (
      <Frame>
        <path d="M100 18 C99 34 98 53 94 68 C85 74 89 89 99 88 C102 94 109 94 112 88 C126 89 130 76 120 68 C114 53 112 34 112 18" fill="#FBE3CF" stroke="#B58164" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M88 84 Q94 88 100 83 M108 84 Q114 89 120 84" fill="none" stroke="#A87255" strokeWidth="3" strokeLinecap="round" />
        <path d="M99 67 Q102 64 106 67" fill="none" stroke="#D6A185" strokeWidth="2.5" strokeLinecap="round" />
      </Frame>
    );
  }

  if (kind === 'mouth') {
    if (id === 'mouth-thin') {
      return (
        <Frame>
          <path d="M44 60 Q70 49 100 56 Q130 49 156 60 Q128 65 100 63 Q72 65 44 60 Z" fill="#D97C77" />
          <path d="M53 65 Q100 79 147 65 Q100 89 53 65 Z" fill="#EBA49D" />
          <path d="M44 60 Q100 69 156 60" fill="none" stroke="#8F4D4A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M72 71 Q100 78 128 71" fill="none" stroke="#FDE8E0" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
        </Frame>
      );
    }
    if (id === 'mouth-full') {
      return (
        <Frame>
          <path d="M40 62 Q66 40 86 52 Q100 45 114 52 Q134 40 160 62 Q122 67 100 65 Q78 67 40 62 Z" fill="#D97873" />
          <path d="M48 67 Q100 110 152 67 Q100 82 48 67 Z" fill="#EC9A93" />
          <path d="M40 62 Q100 72 160 62" fill="none" stroke="#8F4D4A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M67 78 Q100 88 133 78" fill="none" stroke="#FDE8E0" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
        </Frame>
      );
    }
    if (id === 'mouth-m') {
      return (
        <Frame>
          <path d="M40 61 Q63 50 82 55 Q93 58 100 68 Q107 58 118 55 Q137 50 160 61 Q134 70 100 68 Q66 70 40 61 Z" fill="#D97873" />
          <path d="M50 67 Q100 99 150 67 Q100 78 50 67 Z" fill="#EC9A93" />
          <path d="M40 61 Q100 73 160 61" fill="none" stroke="#8F4D4A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M90 61 L100 71 L110 61" fill="none" stroke="#8F4D4A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M72 76 Q100 84 128 76" fill="none" stroke="#FDE8E0" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        </Frame>
      );
    }
    return (
      <Frame>
        <path d="M43 57 Q59 63 72 55 Q86 47 100 56 Q114 47 128 55 Q141 63 157 57 Q132 70 100 68 Q68 70 43 57 Z" fill="#D97873" />
        <path d="M53 65 Q100 89 147 65 Q100 79 53 65 Z" fill="#EC9A93" />
        <path d="M43 57 Q100 72 157 57" fill="none" stroke="#8F4D4A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M43 57 Q36 53 33 46 M157 57 Q164 53 167 46" fill="none" stroke="#8F4D4A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M72 73 Q100 81 128 73" fill="none" stroke="#FDE8E0" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      </Frame>
    );
  }

  // face shapes
  const facePath =
    id === 'shape-round'
      ? 'M100 15 C140 15 159 39 159 59 C159 83 132 99 100 99 C68 99 41 83 41 59 C41 39 60 15 100 15 Z'
      : id === 'shape-square'
        ? 'M67 19 L133 19 C149 25 159 42 159 62 C159 84 136 97 100 99 C64 97 41 84 41 62 C41 42 51 25 67 19 Z'
        : id === 'shape-long'
          ? 'M100 10 C128 10 144 32 143 57 C142 82 123 102 100 102 C77 102 58 82 57 57 C56 32 72 10 100 10 Z'
          : 'M100 15 C131 15 148 37 148 58 C148 82 128 99 100 99 C72 99 52 82 52 58 C52 37 69 15 100 15 Z';
  return (
    <Frame>
      <path d={facePath} fill="#FADBC1" stroke={EYE_INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M80 54 Q86 48 92 54 M108 54 Q114 48 120 54" fill="none" stroke={EYE_INK} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M84 76 Q100 88 116 76" fill="none" stroke="#A55550" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M100 56 L98 68 L103 68" fill="none" stroke="#BD876B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="73" cy="70" rx="10" ry="6" fill="#EC9D8A" opacity="0.5" />
      <ellipse cx="127" cy="70" rx="10" ry="6" fill="#EC9D8A" opacity="0.5" />
    </Frame>
  );
}

export function FeatureFinder() {
  const [activeKey, setActiveKey] = useState<FinderKey>('eyes');
  const [picked, setPicked] = useState<Partial<Record<FinderKey, string>>>({});
  const active = FINDER_CATEGORIES.find((category) => category.key === activeKey) ?? FINDER_CATEGORIES[0];
  const pickedCount = Object.values(picked).filter(Boolean).length;

  const pickedNames = useMemo(
    () =>
      FINDER_CATEGORIES.map((category) => {
        const option = category.options.find((item) => item.id === picked[category.key]);
        return { label: category.label, name: option?.name ?? null };
      }),
    [picked],
  );

  const togglePick = (optionId: string) => {
    setPicked((previous) => ({
      ...previous,
      [active.key]: previous[active.key] === optionId ? undefined : optionId,
    }));
  };

  return (
    <div data-testid="feature-finder" className="rounded-[30px] border border-white/70 bg-white/80 p-4 shadow-[0_20px_60px_rgba(113,81,51,0.10)] backdrop-blur-sm sm:p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B0563C]">
            <Sparkles size={14} aria-hidden="true" />
            Find your features
          </p>
          <h3 className="mt-2 font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight tracking-[-0.02em] text-[#2F211B]">
            对着照片，找到你的五官形状
          </h3>
          <p className="mt-2 max-w-2xl text-[12px] leading-7 text-[#756052]">
            这是自我对照小游戏：看线条、凭第一眼印象选，不需要精确测量。不确定就跳过；再点一次已选卡片可以取消。结果只保存在当前页面。
          </p>
        </div>
        {pickedCount > 0 && (
          <button
            type="button"
            onClick={() => setPicked({})}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3A2A23]/15 bg-white/70 px-3 py-2 text-[11px] font-medium text-[#5A4437] transition-colors hover:border-[#B0563C]/50 hover:text-[#B0563C]"
          >
            <RotateCcw size={12} aria-hidden="true" />
            清空重选
          </button>
        )}
      </div>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="五官分类">
        {FINDER_CATEGORIES.map((category) => {
          const selectedOption = category.options.find((option) => option.id === picked[category.key]);
          const selected = category.key === active.key;
          return (
            <button
              key={category.key}
              id={`finder-tab-${category.key}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`finder-panel-${category.key}`}
              aria-label={`${category.label}分类`}
              onClick={() => setActiveKey(category.key)}
              className={clsx(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[12px] font-medium transition-all',
                selected
                  ? 'border-[#3A2A23] bg-[#3A2A23] text-[#FFF8EF] shadow-[0_6px_18px_rgba(58,42,35,0.18)]'
                  : 'border-[#3A2A23]/12 bg-white/55 text-[#5C463A] hover:border-[#3A2A23]/35 hover:bg-white',
              )}
            >
              {category.label}
              {selectedOption && (
                <span
                  className={clsx(
                    'rounded-full px-1.5 py-0.5 text-[9px]',
                    selected ? 'bg-[#FFF8EF]/20 text-[#FFF8EF]' : 'bg-[#EBDDD0] text-[#7A5D49]',
                  )}
                >
                  {selectedOption.name}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        key={active.key}
        id={`finder-panel-${active.key}`}
        role="tabpanel"
        aria-labelledby={`finder-tab-${active.key}`}
        className="mt-5"
      >
        <p className="text-[12px] leading-6 text-[#876B58]">{active.hint}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {active.options.map((option) => {
            const selected = picked[active.key] === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                aria-label={`${selected ? '取消选择' : '选择'}${option.name}`}
                data-testid={`finder-option-${option.id}`}
                onClick={() => togglePick(option.id)}
                className={clsx(
                  'group relative rounded-[22px] border p-2.5 text-left transition-all duration-200 sm:p-3.5',
                  selected
                    ? 'border-[#D76B4A] bg-[#FFF1E6] shadow-[0_12px_30px_rgba(215,107,74,0.17)]'
                    : 'border-[#3A2A23]/10 bg-white/65 hover:-translate-y-0.5 hover:border-[#D76B4A]/45 hover:bg-white hover:shadow-[0_12px_26px_rgba(87,60,45,0.08)]',
                )}
              >
                {selected && (
                  <span className="absolute right-2.5 top-2.5 z-10 grid h-6 w-6 place-items-center rounded-full bg-[#D76B4A] text-white shadow-sm">
                    <Check size={14} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                )}
                <div className="overflow-hidden rounded-[18px]">
                  <FinderGlyph kind={active.key} id={option.id} />
                </div>
                <p className="mt-2.5 text-[14px] font-semibold tracking-[0.01em] text-[#35251E]">
                  {option.name}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-[#806756]">{option.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-[22px] border border-[#E7D2BD] bg-[#FFF8F0] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-serif text-[1.2rem] leading-none text-[#35251E]">我的五官拼图</p>
          <p className="text-[10px] text-[#927867]">已选 {pickedCount} / {FINDER_CATEGORIES.length} 项 · 自我对照，不是 AI 判定</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" data-testid="finder-summary">
          {pickedNames.map((item) => (
            <span
              key={item.label}
              className={clsx(
                'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[11px]',
                item.name
                  ? 'border-[#D76B4A]/35 bg-[#FFEFE3] text-[#8D3F28]'
                  : 'border-dashed border-[#3A2A23]/15 bg-white/45 text-[#A08A7B]',
              )}
            >
              <span className="opacity-70">{item.label}</span>
              <span className="font-medium">{item.name ?? '还没选'}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
