import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
      <div className="shell relative py-20 md:py-28">
        <p className="eyebrow text-gold-light/65">Error 404 · Dossier not found</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="select-none font-serif text-[clamp(6rem,17vw,13rem)] leading-[0.8] tracking-[-0.05em] text-gold/25" aria-hidden="true">
              404
            </p>
            <h1 className="mt-6 font-serif text-[clamp(2.6rem,5vw,4.6rem)] leading-[1.08] tracking-[-0.03em] text-paper">
              这一页，
              <br />
              <span className="text-gold-light">没有档案。</span>
            </h1>
          </div>
          <div className="max-w-md">
            <p className="text-[14px] leading-8 text-paper/55">
              链接可能写错了，或页面已经移动。别担心，你的照片与报告不会因此留在服务器上——它们本来就不在那里。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/" className="btn-paper group">
                返回首页
                <ArrowRight
                  size={15}
                  strokeWidth={1.6}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link to="/report/demo" className="btn-ghost-light">
                查看示例报告
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
