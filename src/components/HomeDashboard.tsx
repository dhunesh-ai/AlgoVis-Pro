import { 
  ArrowRight, 
  BarChart2, 
  Search, 
  Gauge, 
  BookOpen, 
  Cpu, 
  Zap, 
  GitCompare, 
  ShieldCheck 
} from 'lucide-react';
import { motion } from 'motion/react';

interface HomeDashboardProps {
  setActiveTab: (tab: string) => void;
}

export default function HomeDashboard({ setActiveTab }: HomeDashboardProps) {
  const stats = [
    { label: 'Sorting Algorithms', value: '6 Modules', desc: 'Bubble, Selection, Insertion, Merge, Quick, Heap', color: 'from-blue-500 to-indigo-500', icon: BarChart2 },
    { label: 'Searching Algorithms', value: '4 Modules', desc: 'Linear, Binary, Jump, Interpolation', color: 'from-purple-500 to-pink-500', icon: Search },
    { label: 'Performance Analytics', value: 'Live Engine', desc: 'Comparing time, comparisons & operations', color: 'from-teal-500 to-emerald-500', icon: Gauge },
    { label: 'Complexity Bounds', value: 'Big-O Proofs', desc: 'Time and space boundary analysis', color: 'from-amber-500 to-orange-500', icon: BookOpen },
  ];

  const modules = [
    {
      id: 'sorting',
      title: 'Module 1: Sorting Visualization & Analysis',
      desc: 'Step-by-step interactive animations of 6 classic sorting algorithms with adjustable speeds, manual input, and live comparisons of complexity constraints, swaps, and execution comparisons.',
      accent: 'blue',
      icon: BarChart2,
      tag: '6 ALGORITHMS'
    },
    {
      id: 'searching',
      title: 'Module 2: Searching Execution Evaluator',
      desc: 'Analyze target scanning across 4 search paradigms. Visualizes step-by-step bounds refinement with precise pointers, auto-sorting notices, and efficiency tracking.',
      accent: 'purple',
      icon: Search,
      tag: '4 ALGORITHMS'
    },
    {
      id: 'benchmark',
      title: 'Module 3: Benchmark & Decision Engine',
      desc: 'Run rigorous, high-concurrency algorithm run tests on the same dataset. Visualizes execution metrics via interactive comparison graphs and utilizes a heuristic algorithm recommender.',
      accent: 'teal',
      icon: Gauge,
      tag: 'ANALYTICS ENGINE'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl" />
        
        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono">
            <Cpu className="w-3..5 h-3.5 animate-spin" />
            COMPUTER SCIENCE CAPSTONE PROJECT
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent leading-tight">
            Interactive Performance Analysis and Visualization of Sorting and Searching Algorithms
          </h1>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-3xl">
            An advanced academic framework designed to map, execute, and bench-test elementary and advanced computer science algorithms. Evaluate algorithm efficiency in real-time under varying state conditions, size complexities, and order orientations.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => setActiveTab('sorting')}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all duration-200 flex items-center gap-2 cursor-pointer group"
            >
              Launch Sorting Visualizer
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700/60 text-slate-200 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer"
            >
              Explore Project Objectives
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-slate-200 dark:hover:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-tr ${stat.color} text-white shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider">MODULE 0{i + 1}</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{stat.value}</h3>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">{stat.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{stat.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Module Overview Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Core Project Module Architectures</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Navigate directly to the interactive visualization engines</p>
          </div>
          <button
            onClick={() => setActiveTab('benchmark')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
          >
            Go to Benchmark Decision Engine <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {modules.map((mod, i) => {
            const Icon = mod.icon;
            const borderColors = {
              blue: 'hover:border-blue-500/50 dark:hover:border-blue-500/30',
              purple: 'hover:border-purple-500/50 dark:hover:border-purple-500/30',
              teal: 'hover:border-teal-500/50 dark:hover:border-teal-500/30'
            };
            const accents = {
              blue: 'bg-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40',
              purple: 'bg-purple-500 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40',
              teal: 'bg-teal-500 text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40'
            };

            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                onClick={() => setActiveTab(mod.id)}
                className={`bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group ${borderColors[mod.accent as keyof typeof borderColors]}`}
              >
                <div className="flex items-center justify-between mb-5">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${accents[mod.accent as keyof typeof accents]}`}>
                    {mod.tag}
                  </span>
                  <div className="p-2 rounded-lg text-slate-400 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors duration-200">
                    <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 text-slate-500 dark:text-slate-400 shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200 leading-tight">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Highlights / Educational Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/40 dark:to-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2.5">
            <Zap className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Why Performance Visualization Matters</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            While Big-O complexity provides asymptotic limits, real-world execution depends on machine architectures, cache properties, and data configurations (e.g., sortedness). Bubble sort may run fast on a fully sorted list, while Quick Sort can degrade to quadratic complexity with poor pivot choices on already-sorted datasets unless randomized. This project allows you to inspect actual operation counts in real time.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-1">
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-indigo-500" />
              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">Empirical Run Analysis</span>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">Complexity Verification</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/40 dark:to-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">System Features & Capabilities</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
              <span>Yield-state algorithm control generators (Pause, Step, Speed slider)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
              <span>Automated arrays generation & manual space-separated array entry validation</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
              <span>Full benchmarking engine tracking execution time in milliseconds</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>Deterministic recommendation system matching algorithms to data distributions</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
