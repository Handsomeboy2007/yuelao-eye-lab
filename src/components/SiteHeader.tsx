import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { to: '/', label: '首页', end: true },
  { to: '/upload', label: '开始分析', end: false },
  { to: '/methodology', label: '评估体系', end: false },
  { to: '/privacy', label: '隐私说明', end: false },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-gold/25 bg-ink-soft/95 text-paper shadow-[0_4px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between gap-4 md:h-[72px]">
        <BrandMark />

        <nav className="hidden items-center gap-9 lg:flex" aria-label="主导航">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `link-underline pb-1.5 text-[12px] tracking-[0.12em] transition-colors ${
                  isActive ? 'text-gold-light' : 'text-paper/60 hover:text-paper'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/upload"
            className="btn hidden min-h-[40px] border border-gold/45 px-4 py-2 text-[12px] text-gold-light hover:border-gold hover:bg-gold hover:text-ink sm:inline-flex"
          >
            上传照片
            <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center border border-white/15 text-paper transition-colors hover:border-gold/70 hover:text-gold-light lg:hidden"
            aria-label={open ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={19} strokeWidth={1.5} /> : <Menu size={19} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-navigation" className="drawer-enter border-t border-gold/25 bg-ink-soft lg:hidden">
          <nav className="shell flex flex-col pb-6 pt-3" aria-label="移动端导航">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between border-b border-white/10 py-4 text-[17px] tracking-[0.08em] ${
                    isActive ? 'text-gold-light' : 'text-paper/85'
                  }`
                }
              >
                {item.label}
                <span className="font-mono text-[10px] text-paper/30" aria-hidden="true">
                  ↗
                </span>
              </NavLink>
            ))}
            <div className="mt-5 flex flex-col gap-3">
              <Link to="/upload" className="btn-paper w-full">
                开始颜值分析
                <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
              </Link>
              <Link to="/report/demo" className="btn-ghost-light w-full">
                先看示例报告
              </Link>
            </div>
            <p className="mt-5 font-mono text-[9px] uppercase leading-5 tracking-[0.2em] text-paper/35">
              独立审美评价体系 · 非官方算法 · 仅限成年人
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
