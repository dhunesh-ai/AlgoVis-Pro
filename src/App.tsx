import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import HomeDashboard from './components/HomeDashboard';
import SortingVisualizer from './components/SortingVisualizer';
import SearchingVisualizer from './components/SearchingVisualizer';
import BenchmarkingDashboard from './components/BenchmarkingDashboard';
import ComplexityReference from './components/ComplexityReference';
import AboutProject from './components/AboutProject';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  
  // Theme state synchronized with localStorage and OS preferences
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Effect to apply/remove "dark" class on document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // View router helper
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <HomeDashboard setActiveTab={setActiveTab} />;
      case 'sorting':
        return <SortingVisualizer />;
      case 'searching':
        return <SearchingVisualizer />;
      case 'benchmark':
        return <BenchmarkingDashboard />;
      case 'complexity':
        return <ComplexityReference />;
      case 'about':
        return <AboutProject />;
      default:
        return <HomeDashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex transition-colors duration-300">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Pane */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen relative">
        
        {/* Top Navbar */}
        <Navbar 
          activeTab={activeTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setMobileOpen={setMobileOpen}
        />

        {/* Dynamic View container with Framer Motion wrapper */}
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="w-full max-w-7xl mx-auto"
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
