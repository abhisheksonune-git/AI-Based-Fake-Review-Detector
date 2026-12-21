import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Home } from '@/components/Home';
import { Detector } from '@/components/Detector';
import { HistoryPage } from '@/components/HistoryPage';
import { HowItWorks } from '@/components/HowItWorks';
import { About } from '@/components/About';
import type { Page } from '@/types';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
      <main>
        {currentPage === 'home' && <Home onNavigate={handleNavigate} />}
        {currentPage === 'detector' && <Detector />}
        {currentPage === 'history' && <HistoryPage />}
        {currentPage === 'how-it-works' && <HowItWorks />}
        {currentPage === 'about' && <About />}
      </main>
    </div>
  );
}

export default App;
