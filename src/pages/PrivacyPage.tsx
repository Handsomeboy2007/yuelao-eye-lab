import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ClearDataButton } from '@/components/ClearDataButton';
import { Reveal } from '@/components/Reveal';

const SECTIONS = [
  { id: 'collect', title: '我们收集什么' },
  { id: 'photos', title: '照片如何处理' },
  { id: 'storage', title: '保存在哪里、保存多久' },
  { id: 'third-parties', title: '第三方服务' },
  { id: 'choices', title: '你的选择与删除方式' },
  { id: 'minors', title: '未成年人' },
  { id: 'security', title: '安全边界与更新' },
];

function scrollToId(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

export default function PrivacyPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="shell relative py-16 md:py-24">
          <div className="flex items-center gap-4">
            <span className="h-px w-9 bg-gold/70" />
            <p className="eyebrow text-gold-light/75">Privacy / 隐私说明</p>
          </div>
          <div className="mt-6 grid gap-9 lg:grid-cols-12 lg:items-end">
            <h1 className="font-serif text-[clamp(3rem,6vw,5.8rem)] leading-[1.04] tracking-[-0.04em] text-paper lg:col-span-7">
              照片来了，
              <br />
              <span className="text-gold-light">然后就走。</span>
            </h1>
            <p className="max-w-md text-[14px] leading-8 text-paper/55 lg:col-span-5">
              默认不长期保存照片：异步分析用的临时数据在读取后立即删除，不写入永久数据库，不用于模型训练，不要求注册或提供真实姓名。下面是我们实际采用的数据处理方式。
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[9px] uppercase tracking-[0.15em] text-gold-light/50">
            <span>No account</span>
            <span>Temporary handoff only</span>
            <span>No training</span>
            <span>Session-only report</span>
          </div>
        </div>
      </section>

      <section className="bg-paper py-14 md:py-20 lg:py-24">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:col-span-3">
            <div className="border border-ink/15 bg-paper-light p-5 lg:sticky lg:top-28">
              <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-gold-deep/75">On this page</p>
              <nav className="mt-4 flex flex-col gap-0.5" aria-label="隐私说明目录">
                {SECTIONS.map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToId(section.id)}
                    className="flex items-baseline gap-3 px-0 py-2 text-left text-[12px] leading-6 text-ash-dark transition-colors hover:text-gold-deep"
                  >
                    <span className="font-mono text-[8px] text-gold-deep/60">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {section.title}
                  </button>
                ))}
              </nav>
              <div className="mt-4 border-t border-ink/10 pt-4">
                <p className="text-[11px] leading-6 text-ash">
                  你可以随时清除当前标签页里的报告与待分析照片。
                </p>
                <ClearDataButton
                  className="btn-outline mt-3 min-h-[38px] w-full px-3 py-2 text-[11px] hover:border-danger/35 hover:text-danger"
                  data-testid="privacy-clear-data"
                >
                  清除本机数据
                </ClearDataButton>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="max-w-3xl space-y-12">
              <Reveal>
                <section id="collect" className="scroll-mt-32">
                  <p className="eyebrow text-gold-deep/75">01 / What We Collect</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    我们收集什么
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      <strong className="font-medium text-ink">你主动提供的照片</strong>
                      ：用于本次审美分析。支持 JPG、PNG、WEBP，最多 4 张。照片在你的浏览器内先被解码、重编码为 JPEG 并压缩，然后才可能发送给分析服务。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">完全可选的资料</strong>
                      ：性别、年龄段、身高与希望重点分析的方面。留空不影响分析；这些信息只用于让措辞与建议更贴合，身高不会从照片中推断。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">必需的确认</strong>
                      ：你是否确认照片中人物已满 18 周岁并已获授权。这项确认会随分析请求一起发送到服务端，作为成年人保护与授权校验的一部分。
                    </p>
                    <p>
                      我们不需要也不要求真实姓名、手机号、邮箱、账号或联系方式。本站代码不接入广告、第三方统计或跨站追踪 Cookie。托管平台（如 Vercel 或 GitHub Pages）可能按其自身政策记录常规访问日志（如 IP、时间、请求路径、浏览器信息）；这些基础设施日志不由本站代码控制。
                    </p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="photos" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">02 / Photo Handling</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    照片如何处理
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      <strong className="font-medium text-ink">真实 AI 模式</strong>
                      ：照片经 HTTPS 以 JSON 请求发送到本站的 /api/analyze 服务端函数；服务端校验格式后，将其作为 data URL 转发给你在环境变量中配置的多模态 AI 模型提供商，并把模型返回的文本整理为报告。为避免网关在 30 秒处中断长报告，生产入口会把压缩后的照片请求短暂写入托管平台的临时对象存储（Netlify Blobs），交给后台分析函数读取后立即删除。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">不长期保存、不训练、不做人脸识别</strong>
                      ：不把照片写入永久数据库、长期文件或访问日志，不将照片用于训练模型，也不用于人脸识别、身份比对或构建人脸库。后台函数拿到临时请求后立即从 Netlify Blobs 删除它；分析报告结果只用于一次轮询领取，领取后立即删除。颜值实验室的“氛围联想”只是模型输出的风格文字，不是人脸识别或生物特征比对，指数不代表真实相似度。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">演示模式</strong>
                      ：如果未配置 AI_API_KEY，或 /api/health 不可达，页面会明确显示“演示模式”。此时照片不会发送给 AI，分析页与报告页使用内置的固定虚构示例，不读取照片内容。上传页只在本机显示预览。
                    </p>
                    <p>
                      API 密钥只保存在服务端环境变量中，不进入前端代码、不返回给浏览器。/api/health 只暴露模式与模型名称。
                    </p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="storage" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">03 / Storage & Retention</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    保存在哪里、保存多久
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      <strong className="font-medium text-ink">待分析照片与实验室预览</strong>
                      ：只存在于当前标签页的内存 object URL 中。演示模式在分析后释放；真实 AI 分析成功后，压缩后的预览只保留在当前标签页内存中，供五官放大镜与一键上镜使用，不写入 sessionStorage、localStorage、IndexedDB 或服务器文件。刷新、关闭标签页、完成下一次分析或点击“清除本机数据”即释放。一键美颜的裁切与调色只在浏览器 Canvas 中完成，不会上传给美颜服务。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">真实分析报告</strong>
                      ：只写入当前标签页的 sessionStorage。它不包含照片、不包含 data URL，也不写入服务器。关闭标签页或点击“清除本机数据”后即删除；刷新页面后仍可在同一标签页继续查看。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">异步分析的临时交接记录</strong>
                      ：生产环境在 Netlify 的临时对象存储中保存两类短生命周期数据：已压缩的照片请求（后台函数读取后立即删除）和等待轮询的报告结果（浏览器领取后立即删除）。任务记录带 30 分钟有效期；超过有效期后不再提供读取。它们不会进入永久数据库、分析日志或训练集。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">离线缓存（PWA）</strong>
                      ：生产环境会注册 service worker，只缓存静态页面、样式、脚本与图标，以便添加到手机主屏幕后离线打开外壳。它明确跳过 /api/ 请求，不缓存照片或分析报告。
                    </p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="third-parties" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">04 / Third Parties</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    第三方服务
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      <strong className="font-medium text-ink">AI 模型提供商</strong>
                      ：真实模式下，照片会被转发给你部署时选择的模型接口（例如 OpenAI 或兼容服务）。该提供商如何记录、保留或使用请求，受其自身条款与数据政策约束，本站代码无法替其承诺“零保留”。请选择支持不保留 / 不训练的企业级配置，并自行评估合规性。
                    </p>
                    <p>
                      <strong className="font-medium text-ink">托管平台</strong>
                      ：Netlify 负责公开静态入口、异步任务调度与临时对象存储（Netlify Blobs），Vercel 运行持有 AI 密钥的分析后端，GitHub Pages 只提供静态演示模式，智谱等模型提供商按自身政策处理请求。它们可能记录标准访问与错误日志。若要在 Pages 上使用真实 AI，需要把 VITE_API_BASE_URL 指向你自行部署的后端，并把 Pages origin 加入服务端的 ALLOWED_ORIGINS。
                    </p>
                    <p>本站没有接入广告网络、用户画像、第三方分析 SDK 或对外出售数据的业务。</p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="choices" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">05 / Your Choices</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    你的选择与删除方式
                  </h2>
                  <ul className="mt-5 space-y-3">
                    {[
                      '不上传照片、不填写任何可选资料，直接退出或查看虚构示例。',
                      '在照片卡片右上角或预览弹窗中删除任意照片；离开上传页即释放全部预览。',
                      '在报告页、行动方案页、颜值实验室、隐私页或页脚点击“清除本机数据”（需二次确认），删除 sessionStorage 中的报告并释放待分析照片与实验室内存预览。',
                      '关闭标签页或退出无痕窗口，当前标签页内存与 sessionStorage 会被清除。',
                      '服务端不长期保存照片与报告；异步任务数据会在读取后立即删除，记录带 30 分钟有效期。第三方模型提供商的记录需按其政策另行行使权利。',
                    ].map((item, index) => (
                      <li key={item} className="flex gap-3 text-[13px] leading-7 text-ash-dark">
                        <span className="mt-0.5 shrink-0 font-mono text-[9px] text-gold-deep/65">
                          0{index + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col justify-between gap-4 border border-gold-deep/30 bg-[#EDE4D4] p-5 sm:flex-row sm:items-center">
                    <p className="text-[12px] leading-6 text-ash-dark">
                      现在就可以清除当前标签页里的报告与待分析照片。
                    </p>
                    <ClearDataButton
                      className="btn-ink min-h-[40px] shrink-0 px-5 py-2 text-[11px]"
                      data-testid="privacy-clear-data-inline"
                    >
                      清除本机数据
                    </ClearDataButton>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="minors" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">06 / Minors</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    未成年人
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      本站仅面向年满 18 周岁的成年人。提交前必须主动勾选成年人确认；服务端也会校验该确认。AI 被要求在照片明显呈现儿童特征时拒绝评分，并提示更换照片或停止使用。
                    </p>
                    <p>
                      如果你未满 18 周岁，请不要上传自己或他人的照片。若你认为某张照片被错误处理，请通过运营者渠道联系我们；由于服务端不留存照片，我们无法从服务器中“删除”一份本就不存在的副本。
                    </p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <section id="security" className="scroll-mt-32 border-t border-ink/15 pt-10">
                  <p className="eyebrow text-gold-deep/75">07 / Security & Updates</p>
                  <h2 className="mt-4 font-serif text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.16] tracking-[-0.02em] text-ink">
                    安全边界与更新
                  </h2>
                  <div className="prose-cn mt-4">
                    <p>
                      我们采用服务端环境变量保管密钥、请求结构与大小校验、同源 / 白名单 CORS、响应不缓存、基础 IP 限流与最小化数据收集。但任何网络服务都无法承诺绝对安全；请使用 HTTPS 部署，并避免在公共设备上传私人照片。
                    </p>
                    <p>
                      基础限流保存在单个服务端实例内存中，在 Serverless 多实例环境下不是全局限流；正式公开运营前，建议在网关或分布式存储层增加配额、滥用防护与监控。
                    </p>
                    <p>
                      本说明最后更新于 2026 年 12 月。若数据处理方式发生重大变化，我们会更新本页并标注新日期。如需行使你的权利，请通过你获取本站的渠道联系运营者。
                    </p>
                  </div>
                </section>
              </Reveal>

              <Reveal>
                <div className="flex flex-col gap-5 border border-ink/15 bg-paper-light p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold-deep/75">
                      Keep exploring
                    </p>
                    <p className="mt-2 text-[13px] leading-6 text-ash-dark">了解评价体系，或先看看报告长什么样。</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-x-5 gap-y-2">
                    <Link to="/methodology" className="link-underline inline-flex items-center gap-1.5 text-[12px] font-medium text-ink">
                      评估体系
                      <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                    <Link to="/report/demo" className="link-underline inline-flex items-center gap-1.5 text-[12px] font-medium text-gold-deep">
                      示例报告
                      <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
