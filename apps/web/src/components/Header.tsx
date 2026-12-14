import { Link } from 'react-router-dom';

/** الترويسة الثابتة — الشعار دائمًا مرتبط بالصفحة الرئيسية. */
export function Header(): JSX.Element {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night-900/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold">
          <img src="/logo.svg" alt="شعار تسعيرة" className="h-9 w-9" />
          <span>تسعيرة</span>
        </Link>
        <span className="chip">أسعار اليمن اليوم</span>
      </div>
    </header>
  );
}
