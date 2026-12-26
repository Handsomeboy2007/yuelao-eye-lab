import { ADVICE_CATEGORY_LABELS, DIMENSION_BY_KEY } from './dimensions';
import { buildPositioning, getTier, getTierInfo } from './ranking';
import { FIXED_LIMITATIONS, REPORT_DISCLAIMER, REPORT_PRIVACY_NOTE } from './report-copy';
import type {
  AdviceItem,
  AnalysisReport,
  DimensionKey,
  HumorCopy,
  PhotoAnalysis,
  PhotoFeatureScore,
  ScoreDimension,
  VibeMatch,
} from './types';

export interface DemoReportOptions {
  photosAnalyzed?: number;
  createdAt?: string;
}

type DimensionCopy = Pick<ScoreDimension, 'reason' | 'strengths' | 'weaknesses' | 'improvement'>;

function dimension(key: DimensionKey, score: number, copy: DimensionCopy): ScoreDimension {
  const spec = DIMENSION_BY_KEY[key];
  return {
    key,
    name: spec.name,
    short: spec.short,
    max: spec.max,
    score,
    ...copy,
  };
}

const DEMO_DIMENSIONS: ScoreDimension[] = [
  dimension('bone', 13.5, {
    reason:
      '面部外轮廓整体流畅，颧弓到下颌的过渡自然，面中具备一定支撑感；但下颌缘在照片里不够清晰，侧面立体度难以确认。',
    strengths: ['外轮廓线条干净，颧骨没有明显外扩。', '颧弓到下颌的衔接自然，不显突兀。'],
    weaknesses: ['下颌缘在正面平光下偏模糊，下面部显得略软。', '面中立体度普通，轮廓记忆点不算强。'],
    improvement:
      '用露额、两侧干净的纹理短发和舒展的肩颈体态强化轮廓；拍摄改用侧上方约 45° 光。不要为了追求“锋利”而过度减脂。',
  }),
  dimension('harmony', 14, {
    reason:
      '眉眼、鼻唇的量感比较均衡，整体属于温和清爽的协调型；但中下庭的重点略分散，眉眼与唇部缺少一个明确的视觉中心。',
    strengths: ['五官量感接近，放在一起不冲突。', '整体风格干净，没有夸张或抢戏的单一部位。'],
    weaknesses: ['鼻唇区域的对比度略低，视觉焦点偏弱。', '眉眼量感的衔接普通，缺少一眼记住的点。'],
    improvement:
      '先通过修眉与发型建立上半脸焦点，再用有肩线或清晰领口的上衣平衡面部量感；不建议同时强化多个部位。',
  }),
  dimension('eyes', 10.5, {
    reason:
      '眼型偏长，眼神干净，眼距与眉眼间距基本协调；上睑褶皱在照片中不够清晰，眼周略显疲态，使眼部神采被削弱。',
    strengths: ['眼型线条较顺，眼神不散。', '眉眼间距协调，没有压迫感。'],
    weaknesses: ['上睑略显厚重，眼神聚焦度还能更好。', '眼下有轻微暗沉与倦意，影响清爽度。'],
    improvement:
      '保证睡眠与眼部保湿，修整眉尾杂毛并强调眉峰走势；拍照时看镜头上方一点、微微收下巴，避免瞪眼。',
  }),
  dimension('nose', 6.5, {
    reason:
      '鼻梁高度处于中上水平，鼻头圆润，与面中部衔接自然；鼻翼在正面光下略显宽，鼻尖精致度一般，但整体不破坏协调。',
    strengths: ['鼻梁线条比较顺直，正面不突兀。', '鼻部体量适中，与脸型不冲突。'],
    weaknesses: ['鼻头偏圆，鼻尖立体度普通。', '鼻翼在平光下显宽，面中精致度受限。'],
    improvement:
      '不必针对鼻部做侵入性项目；拍照用略高于视线的侧光塑造鼻梁阴影，眼镜可选窄边细金属框，避免粗框压低鼻梁。',
  }),
  dimension('lipsJaw', 7, {
    reason:
      '唇形厚度适中，唇峰可辨，嘴角走向自然；但嘴唇偏干、颜色偏淡，加上下颌缘不够清晰，使下面部显得收束不足。',
    strengths: ['唇形比例自然，不笑时也不显刻薄。', '下巴形态端正，与脸长比例协调。'],
    weaknesses: ['唇部偏干，气色被拉低。', '下颌缘线不够明确，下面部完成度一般。'],
    improvement:
      '日常使用成分简单的润唇膏，出门前薄涂接近原生唇色的有色润唇。通过沉肩、微收下巴与舌抵上颚的体态练习让下颌线更清晰；唇部医美不是必要项。',
  }),
  dimension('skin', 7, {
    reason:
      '肤色总体均匀，没有明显大面积泛红或活跃痘痘；但照片中可见少量闭口与粗糙感，整体光泽度一般，显得略暗沉。',
    strengths: ['肤色基底干净，没有大面积明显瑕疵。', '面部没有明显油光，整体观感清爽。'],
    weaknesses: ['两颊有少量颗粒感，肤质细腻度一般。', '肤色光泽偏弱，显得气色不够好。'],
    improvement:
      '先把温和洁面、保湿和白天防晒做成习惯；若有闭口，可每周 1–2 次低浓度水杨酸，从低频开始建立耐受。持续明显皮损请咨询正规医院皮肤科。',
  }),
  dimension('proportion', 7, {
    reason:
      '三庭长度接近均衡，左右脸总体对称，五官分布没有明显拥挤；中庭相对略长，加上发际线被遮挡，使上庭比例在照片中不够明确。',
    strengths: ['三庭五眼整体均衡，没有明显比例失衡。', '左右差异在自然范围内，不影响整体观感。'],
    weaknesses: ['中庭略显长，面中留白偏多。', '发型遮住部分发际线，上庭比例不清楚。'],
    improvement:
      '让头发离开额头中部、保留适度蓬松度，避免贴头皮中分拉长脸型；拍照时不要用广角近拍，镜头离脸至少 1.2 米。',
  }),
  dimension('aura', 3, {
    reason:
      '神态放松、没有攻击性，属于干净的书卷气；但表情略平，穿搭与发型缺少明确风格，第一眼氛围尚未形成。',
    strengths: ['神态自然克制，给人可靠的初印象。', '整体干净，没有油腻或用力过猛的感觉。'],
    weaknesses: ['风格记忆点弱，容易被归为“端正但普通”。', '表情较平，镜头前缺少情绪和生命力。'],
    improvement:
      '以“干净、松弛、有结构”为风格主线：利落短发 + 有肩线的外套 + 暖调中性色；拍照时加一个轻微的提嘴角或眼神聚焦。',
  }),
];

const DEMO_ADVICE: AdviceItem[] = [
  {
    id: 'advice-1',
    category: 'hair',
    categoryLabel: ADVICE_CATEGORY_LABELS.hair,
    title: '用“露额纹理短发”重做上半脸焦点',
    why: '你的中庭略长、发际线被遮挡，贴头皮的发型会让脸型显得更长，也削弱眉眼的存在感。',
    how: [
      '两侧修短，顶部保留 4–5 cm，吹干后用哑光发泥抓出纹理。',
      '选择三七分或四六分，露出部分额头和完整眉眼，不要用厚刘海硬遮。',
      '每 3–4 周修剪一次，重点维持两侧干净、顶部不塌。',
    ],
    effect: '脸的纵向比例更平衡，眉眼成为第一视觉焦点，清爽度和精致度同步提升。',
    cost: '中',
    priority: '高',
  },
  {
    id: 'advice-2',
    category: 'brows',
    categoryLabel: ADVICE_CATEGORY_LABELS.brows,
    title: '修出清晰但不犀利的眉峰',
    why: '眉尾偏散、走向不够清晰，让眼部神采被削弱；你适合干净有型的自然眉，而不是过粗的一字眉。',
    how: [
      '先找专业修眉师修出基础轮廓，之后每 7–10 天清理眉尾和眉头杂毛。',
      '用灰棕色眉笔只补眉尾后 1/3，眉峰略向上，不要画成锐角。',
      '眉毛长度以鼻翼到眼尾的延长线为参考，不必追求完全对称。',
    ],
    effect: '眉眼聚焦度提升，上半脸更有结构，整个人看起来更精神。',
    cost: '低',
    priority: '高',
  },
  {
    id: 'advice-3',
    category: 'skin',
    categoryLabel: ADVICE_CATEGORY_LABELS.skin,
    title: '把皮肤从“没大问题”提升到“有光泽”',
    why: '两颊少量颗粒感和偏暗沉让脸色不够透亮，而皮肤是近距离社交中最先被感知的细节。',
    how: [
      '早：温和洁面 → 保湿 → 防晒；晚：温和洁面 → 保湿，先稳定屏障。',
      '两颊闭口处每周 1–2 次低浓度水杨酸，避开眼周；有刺痛或脱皮立即停用。',
      '连续明显爆痘、泛红或疼痛请咨询皮肤科医生，不要自行叠加多种酸类。',
    ],
    effect: '肤色更均匀、反光更干净，照片和真人都会显得更清爽。',
    cost: '低',
    priority: '中',
  },
  {
    id: 'advice-4',
    category: 'style',
    categoryLabel: ADVICE_CATEGORY_LABELS.style,
    title: '用“轻结构”穿搭托住面部线条',
    why: '五官偏温和、下颌线不强，过软或过松的衣服会让整体更“塌”；有肩线的单品能补足精神感。',
    how: [
      '优先选择肩线清楚、面料有骨感的衬衫夹克、短款工装或针织开衫。',
      '以炭黑、米白、藏蓝、橄榄绿为主，全身颜色控制在 2–3 个以内。',
      '领口选小圆领、翻领或半高领，避免又大又松的领口把视觉重心往下拉。',
    ],
    effect: '肩颈轮廓更利落，温和的五官与有结构的服装形成平衡，气质更完整。',
    cost: '中',
    priority: '中',
  },
  {
    id: 'advice-5',
    category: 'posture',
    categoryLabel: ADVICE_CATEGORY_LABELS.posture,
    title: '打开肩颈，让下颌线“显”出来',
    why: '轻微探颈和圆肩会让下颌缘变模糊，也会削弱你本来干净的书卷气；体态是零成本的放大器。',
    how: [
      '每天靠墙站 5–10 分钟：后脑、肩胛、臀部贴墙，下巴微收。',
      '每工作 45 分钟做一次“沉肩—后展—放松”肩胛操，各 10 次。',
      '走路时想象头顶有根线向上提，目光平视，避免长时间低头看手机。',
    ],
    effect: '肩颈线条舒展，下颌缘更清楚，站姿和镜头前的存在感明显改善。',
    cost: '低',
    priority: '高',
  },
  {
    id: 'advice-6',
    category: 'photo',
    categoryLabel: ADVICE_CATEGORY_LABELS.photo,
    title: '别再让平光吃掉你的立体度',
    why: '当前照片用正面平光，鼻翼被放大、下颌阴影消失，加上近距离广角，脸型被拉长，照片比你本人更吃亏。',
    how: [
      '站在窗边，让光从侧上方约 45° 打来，鼻梁和下颌会形成自然阴影。',
      '镜头离脸 1.2 米以上，用 2× 人像焦段，机位略高于视线 5–10°。',
      '表情不要放空：看镜头后微微提嘴角、眼神聚焦，连拍 10 张选最自然的一张。',
    ],
    effect: '立体度和轮廓清晰度更接近肉眼观感，同一个人的照片完成度可以提升一个档次。',
    cost: '低',
    priority: '高',
  },
  {
    id: 'advice-7',
    category: 'other',
    categoryLabel: ADVICE_CATEGORY_LABELS.other,
    title: '眼镜与配饰：少而准',
    why: '鼻头偏圆、面中留白略多，粗黑框或大 Logo 配饰会压低精致度；合适的细框眼镜能增加面中结构。',
    how: [
      '若需要戴眼镜，优先细金属框、窄边方圆框或半框，镜框宽度不要超过脸宽。',
      '配饰控制在 1–2 件，优先细链、简单手表或纯色帽子。',
      '如果牙齿颜色影响笑容，可先做正规口腔检查和基础洁治，不建议跟风做牙齿贴面。',
    ],
    effect: '面中更精致，整体风格更统一，细节不再抢脸部的戏。',
    cost: '中',
    priority: '中',
  },
];

/** 对应 public/sample-portrait.svg（900×1125 示例插画）的归一化近似框。 */
const DEMO_PHOTO_FEATURES: PhotoFeatureScore[] = [
  {
    key: 'eyes',
    name: '眼睛',
    score: 7.8,
    visibility: 'clear',
    note: '眼型偏长，黑白对比干净，平视时眼神清亮；上睑略遮瞳，照片里显得有一点点困。拍照时看镜头上方一点、眼神聚焦，神采会更足。',
    box: { x: 0.3222, y: 0.3911, width: 0.3556, height: 0.0667 },
  },
  {
    key: 'brows',
    name: '眉毛',
    score: 7.2,
    visibility: 'clear',
    note: '眉形自然，眉头到眉峰的过渡柔和，眉尾略散。不需要重画，修干净眉尾杂毛、顺着原生走向补一点灰棕色，精神感会更利落。',
    box: { x: 0.3222, y: 0.3422, width: 0.3556, height: 0.0533 },
  },
  {
    key: 'nose',
    name: '鼻子',
    score: 6.5,
    visibility: 'clear',
    note: '鼻梁线条顺直，鼻头偏圆润，正面平光把鼻翼的存在感放大了。这是光线和镜头带来的呈现差异，换成侧上方自然光会更立体。',
    box: { x: 0.4444, y: 0.4622, width: 0.1111, height: 0.0996 },
  },
  {
    key: 'mouth',
    name: '嘴唇',
    score: 7.0,
    visibility: 'clear',
    note: '唇形自然、厚薄适中，唇色偏淡、状态略干。日常薄涂接近原生唇色的润唇膏，拍照时放松地提一点嘴角，气色会更好。',
    box: { x: 0.4222, y: 0.5822, width: 0.1556, height: 0.0711 },
  },
  {
    key: 'jaw',
    name: '下颌轮廓',
    score: 6.8,
    visibility: 'partial',
    note: '正面可见的下颌线平顺但不够清晰，侧脸轮廓没有提供，只能作参考。拍照时沉肩、微收下巴，发型两侧收干净会让线条更清楚。',
    box: { x: 0.2889, y: 0.5511, width: 0.4222, height: 0.16 },
  },
  {
    key: 'skin',
    name: '皮肤',
    score: 7.4,
    visibility: 'clear',
    note: '肤色均匀、底子干净，眼下和鼻翼有一点点暗沉。规律保湿、防晒与早睡，比反复叠加遮瑕更能留下清透的光泽。',
    box: { x: 0.3111, y: 0.4756, width: 0.0778, height: 0.0667 },
  },
];

const DEMO_PHOTO_ANALYSES: PhotoAnalysis[] = [
  {
    photoIndex: 0,
    label: '示例插画 · 正面',
    summary: '正面平视、光线均匀的示例插画；六处定位与评分均为固定示例，不对应任何真实上传照片。',
    features: DEMO_PHOTO_FEATURES,
  },
];

const DEMO_VIBE_MATCHES: VibeMatch[] = [
  {
    name: '白敬亭',
    kind: 'celebrity',
    match: 64,
    reason: '清爽、克制的少年感，搭配干净的眉眼与书卷气，属于同一频道的气质参考。',
  },
  {
    name: '夏目贵志',
    kind: 'anime',
    match: 57,
    reason: '温和、没有攻击性的治愈系氛围，是这份示例里最接近的二次元气质联想。',
  },
  {
    name: '彭于晏',
    kind: 'celebrity',
    match: 41,
    reason: '硬朗、运动感更强的路线。示例里的轮廓清晰度还没走到那一挂，适合当作风格灵感。',
  },
];

const DEMO_HUMOR: HumorCopy = {
  headline: '真话是：底子在线，这张照片有点拖后腿。',
  lines: [
    '眉眼是清清爽爽的「图书馆靠窗位」氛围，但平光加贴头皮发型，硬是把你导成了「刚开完组会的助教」——不是颜值掉线，是灯光太抢戏。',
    '中庭略长、眉毛偏淡，再加正面近拍，就像好听的歌被开成了 0.8 倍速：不是不行，是拍子没踩上。退后半步、镜头略高，气场马上回来。',
    '鼻头圆一点本来很亲和，真该被吐槽的是「平光 + 近拍」这对放大镜组合。放心，我只拿照片和造型开涮，不拿你的五官当笑话。',
    '我爱说真话：这张底子值得一次认真理发、一束侧上方自然光和一次放松的笑，而不是一张随手拍就给自己的颜值结案。',
  ],
};

/** 固定的虚构示例报告。不与任何上传照片关联，不得作为真实 AI 分析展示。 */
export function createDemoReport(options: DemoReportOptions = {}): AnalysisReport {
  const overallScore =
    Math.round(DEMO_DIMENSIONS.reduce((sum, item) => sum + item.score, 0) * 10) / 10;
  const tier = getTier(overallScore);
  const socialAdvantages = [
    '第一印象干净、没有攻击性，适合建立“靠谱、舒服”的社交初印象。',
    '眉眼温和、五官协调，在需要亲和力的场景（同学相处、初次见面、面试）更容易获得信任。',
    '底子偏耐看型，提升细节完成度之后，长期相处中的好感度会比第一眼更占优。',
  ];
  const positioning = buildPositioning(overallScore, socialAdvantages);

  return {
    schemaVersion: 2,
    id: 'demo',
    createdAt: options.createdAt ?? new Date().toISOString(),
    mode: 'demo',
    model: null,
    photosAnalyzed: Math.min(4, Math.max(1, options.photosAnalyzed ?? 1)),
    overall: {
      score: overallScore,
      tier: getTierInfo(tier),
      summary:
        '你的外轮廓流畅、五官量感均衡，属于耐看、干净的协调型底子；目前主要被发型、眉形、唇部气色与平光拍摄拖住了完成度。提升的重点不是大改五官，而是把细节管理做对。',
    },
    narrative: {
      nativeEvaluation:
        '从可见结构推测，你的原生底子处于普通人群中上：轮廓流畅、五官量感均衡，眉眼条件比鼻唇与下面部更有优势。需要说明，这是基于当前照片的估计，并非对纯素颜的确定性判断。',
      currentPresentation:
        '当前照片整体干净端正，但平光、遮挡发际线的发型和偏淡的唇色削弱了立体度与气色。你本人可能比照片更精神，当前照片的呈现完成度没有完全跟上底子。',
      potential: {
        level: '较高',
        description:
          '可改变因素的空间集中在发型、眉形、唇部气色、体态与拍摄光线。若这几项做到位，协调、清爽的优势会更明显，整体完成度有机会提升一个台阶；实际效果取决于执行与持续度，不作分数承诺。',
      },
      credibility: {
        level: '中等',
        reason:
          '正面主视角清晰、光线均匀，能支持对轮廓、比例与皮肤状态的观察；但缺少标准侧面照、发际线被遮挡，且是静态照片，无法确认侧面立体度、动态神态与真实素颜状态。',
      },
    },
    dimensions: DEMO_DIMENSIONS,
    strengths: [
      '外轮廓流畅，颧骨与下颌衔接自然，骨相基础干净。',
      '五官量感均衡，眉眼与唇形都偏耐看，协调度高于记忆点。',
      '肤色基底清爽，整体没有攻击性；书卷气与可靠感是社交初印象优势。',
    ],
    weaknesses: [
      '下颌缘与面中立体度在照片里偏弱，轮廓支撑没有完全显出来。',
      '眉尾、唇色和发型缺少精细打理，细节完成度低于底子水平。',
      '风格与表情偏平，第一眼辨识度不足，容易被归入“端正但普通”。',
      '平光拍摄放大了鼻翼与面中留白，当前照片的呈现略吃亏。',
    ],
    positioning,
    style: {
      hair: {
        recommended: [
          '两侧推短、顶部保留 4–5 cm 的纹理短发',
          '侧分露额、顶部有蓬松度的轻纹理',
          '露出眉眼的清爽短碎发',
        ],
        avoid: ['贴头皮的中分', '厚重齐刘海遮住发际线', '过高过紧的背头（会拉长中庭）'],
        reason:
          '中庭略长，适合用顶部横向蓬松与露眉来平衡比例；两侧收干净可以让下颌线更明确。关键是让头发离开额头中部，同时保留自然纹理。',
      },
      wardrobe: {
        recommended: [
          'Clean Fit 简洁合身的基础款',
          '有肩线的衬衫夹克、短款工装或针织开衫',
          '小圆领、翻领与半高领交替，避免过松领口',
        ],
        colors: ['炭黑', '米白', '藏蓝', '橄榄绿', '浅灰', '驼色'],
        avoid: ['大 Logo 与复杂印花', '过紧或过于柔软塌陷的领口', '高饱和荧光色'],
        reason:
          '增加肩线与领口结构，可以平衡中下庭的软线条，让整体更精神；暖调中性色也能把偏淡的唇色和肤色衬托得更干净。',
      },
    },
    priorities: [
      {
        area: '发型与眉毛',
        action: '把发型改成露额、两侧干净的纹理短发，同时修出清晰的眉峰与眉尾。',
        expected: '上半脸焦点更清晰，立体度与精神感立刻提升。',
      },
      {
        area: '体态与下颌线',
        action: '每天 10 分钟肩颈打开与靠墙站立；拍照时沉肩、微收下巴，避免伸脖子。',
        expected: '下颌缘更清晰，肩颈舒展让脸显得更紧致。',
      },
      {
        area: '皮肤与唇部气色',
        action: '固定洁面、保湿、防晒；两颊局部低浓度水杨酸每周 1–2 次；随身用有色润唇。',
        expected: '细腻度与气色提升，照片里的疲态明显减弱。',
      },
      {
        area: '光线、角度与表情',
        action: '在窗边用侧上方 45° 自然光，镜头离脸 1.2 米以上并略高于视线，自然提嘴角。',
        expected: '鼻梁与下颌阴影更明确，照片呈现更接近肉眼观感。',
      },
    ],
    advice: DEMO_ADVICE,
    summary: {
      verdict:
        '你的底子属于普通人群中上，胜在轮廓流畅、五官协调与干净的书卷气；当前照片没有把优势完全呈现出来。这不是一张需要“大改”的脸，而是一套需要更精细管理的呈现。',
      honestNote:
        '如果只改一件事，先把发型和眉形做对；如果只改两件，再加上体态。它们比任何单点微调都更能提升你的整体完成度。',
      nextStep:
        '从高优先级里选 1–2 项执行 4 周，再在同样的自然光和角度下重拍对比。不要用一张照片给自己下永久结论。',
    },
    photoAnalyses: DEMO_PHOTO_ANALYSES,
    vibeMatches: DEMO_VIBE_MATCHES,
    humor: DEMO_HUMOR,
    limitations: [
      '未提供标准侧面照，无法可靠判断鼻额角、下颌角与侧面立体度。',
      '发际线被部分遮挡，上庭比例与额头形态的判断受限。',
      ...FIXED_LIMITATIONS.slice(0, 2),
    ],
    meta: {
      disclaimer: REPORT_DISCLAIMER,
      privacyNote: REPORT_PRIVACY_NOTE,
    },
  };
}
