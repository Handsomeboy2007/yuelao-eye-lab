import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { ClearDataButton } from './ClearDataButton';

const YEAR = new Date().getFullYear();

const FOOTER_GROUPS = [
  {
    title: '探索',
    links: [
      { label: '首页', to: '/' },
      { label: '开始颜值分析', to: '/upload' },
      { label: '示例报告', to: '/report/demo' },
      { label: '示例提升方案', to: '/report/demo/advice' },
    ],
  },
  {
    title: '说明',
    links: [
      { label: '评估体系', to: '/methodology' },
      { label: '隐私说明', to: '/privacy' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-gold/30 bg-[#1d1747] text-paper">
      <div className="shell grid gap-12 py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        <div className="lg:col-span-5">
          <BrandMark />
          <p className="mt-6 max-w-sm text-[13px] leading-7 text-paper/55">
            一套独立设计的八维审美评价体系。我们评价照片中看得见的呈现，不替你定义人的价值。
          </p>
          <p className="mt-4 max-w-sm border-l border-gold/40 pl-4 font-mono text-[9px] uppercase leading-5 tracking-[0.13em] text-paper/35">
            测颜器是一套独立设计的 AI 审美观察工具，不代表任何官方算法或评分标准。结果仅作审美参考，不构成医疗、心理或职业建议。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="font-mono text-[9px] uppercase tracking-[0.24em] text-gold-light/70">
                {group.title}
              </h2>
              <ul className="mt-5 space-y-3.5">
                {group.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="link-underline text-[13px] text-paper/65 transition-colors hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="font-mono text-[9px] uppercase tracking-[0.24em] text-gold-light/70">
              本次会话
            </h2>
            <p className="mt-5 text-[12px] leading-6 text-paper/45">
              报告只在当前标签页保留。照片不上传云端仓库，也不用于训练。
            </p>
            <ClearDataButton
              className="mt-4 text-[12px] text-paper/60 underline decoration-white/20 underline-offset-4 transition-colors hover:text-gold-light"
              data-testid="footer-clear-data"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-2.5 py-5 text-[10px] leading-5 text-paper/35 sm:flex-row sm:items-center sm:justify-between">
          <span>© {YEAR} 测颜器 · 二次元风格独立审美评价</span>
          <span>成年人向 · 默认不保存照片 · 排名为 AI 主观估计</span>
        </div>
      </div>
    </footer>
  );
}
