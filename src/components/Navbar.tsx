import { Menu, Sun, Moon, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  setMobileOpen: (open: boolean) => void;
}

export default function Navbar({ activeTab, darkMode, setDarkMode, setMobileOpen }: NavbarProps) {
  const getBreadcrumb = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Home Dashboard';
      case 'sorting':
        return 'Sorting Algorithm Visualizer';
      case 'searching':
        return 'Searching Efficiency Evaluator';
      case 'benchmark':
        return 'Algorithm Performance & Benchmarking';
      case 'complexity':
        return 'Complexity Cheat Sheet';
      case 'about':
        return 'About Capstone Project';
      default:
        return 'Workspace';
    }
  };

  return (
    <header 
      id="top-navbar"
      className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 px-6 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger menu */}
        <button
          id="mobile-menu-toggle"
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Breadcrumb / Title */}
        <div className="flex items-center gap-1.5 font-sans">
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
            Capstone
          </span>
          <span className="text-slate-400 text-xs font-mono">/</span>
          <h2 className="text-sm md:text-base font-semibold text-slate-800 dark:text-slate-100">
            {getBreadcrumb()}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick academic details in dark mode/light mode */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Performance Engine Active
          </span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          id="theme-toggle-btn"
          onClick={() => setDarkMode(!darkMode)}
          className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white shadow-sm hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>
      </div>
    </header>
  );
}
