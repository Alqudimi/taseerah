import { NavLink } from 'react-router-dom';

/** التنقل السفلي — مصمم أولًا للجوال حيث أغلب مستخدمي اليمن يتصفحون. */
const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/rates', label: 'الصرف' },
  { to: '/prices', label: 'السلع' },
  { to: '/convert', label: 'الحاسبة' },
  { to: '/participate', label: 'شارك' },
] as const;

export function BottomNav(): JSX.Element {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night-900/95 backdrop-blur"
      aria-label="التنقل الرئيسي"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                isActive ? 'text-gold-400' : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
