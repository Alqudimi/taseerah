import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { ConverterPage } from './pages/ConverterPage';
import { Dashboard } from './pages/Dashboard';
import { ParticipatePage } from './pages/ParticipatePage';
import { PricesPage } from './pages/PricesPage';
import { RatesPage } from './pages/RatesPage';

/** هيكل التطبيق — صفحة واحدة عربية RTL مع تنقل سفلي للجوال. */
export function App(): JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/rates" element={<RatesPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/convert" element={<ConverterPage />} />
          <Route path="/participate" element={<ParticipatePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <div className="card mt-10 text-center">
                <p className="text-lg font-bold">الصفحة غير موجودة</p>
                <p className="mt-2 text-sm text-slate-400">
                  عُد إلى <a className="text-gold-400" href="/">الصفحة الرئيسية</a>.
                </p>
              </div>
            }
          />
        </Routes>
      </main>
      <BottomNav />
    </BrowserRouter>
  );
}
