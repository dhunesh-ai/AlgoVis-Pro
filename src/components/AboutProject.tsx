import { 
  Info, 
  Target, 
  HelpCircle, 
  Workflow, 
  Cpu, 
  Database, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutProject() {
  const objectives = [
    {
      title: 'Real-time Algorithm Telemetry',
      desc: 'Create visual-interactive rendering pipelines of core computer science algorithms that yield precise execution metrics like comparisons, swapping operations, and hardware execution times.',
      icon: Cpu,
      color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/30'
    },
    {
      title: 'Empirical Performance Sandbox',
      desc: 'Build high-load sequential load testing routines to verify abstract asymptotic time and space bounds (Big-O) on real machines across diverse data states.',
      icon: Database,
      color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/30'
    },
    {
      title: 'Automated Decision Recommendation',
      desc: 'Engineer a rule-based expert recommendation module that dynamically matches hardware parameters, sorted orientations, and duplicate factors to choose the absolute best algorithm.',
      icon: ShieldCheck,
      color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/30'
    }
  ];

  const workflowSteps = [
    { id: '01', title: 'Dataset Ingestion', desc: 'Accept manual space-separated array parameters or generate random distributions.' },
    { id: '02', title: 'Interactive Trace', desc: 'Visual step-by-step trace showing compared boundaries, swaps, and pivot choices.' },
    { id: '03', title: 'Empirical Profiling', desc: 'Run high-speed sequential background dry runs to record execution times in milliseconds.' },
    { id: '04', title: 'Decision Analysis', desc: 'Synthesize counts, complexities, and speeds through Recharts graphs to choose the optimal solver.' }
  ];

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Intro Banner */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 text-xs font-mono font-bold">
          <Info className="w-3.5 h-3.5 animate-pulse" />
          ACADEMIC OVERVIEW
        </div>
        <h2 className="text-xl md:text-2xl font-black text-slate-950 dark:text-white leading-tight">
          Interactive Performance Sandbox for Advanced Algorithmic Telemetry
        </h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          This project is submitted as a final-year capstone thesis exploring empirical computer science paradigms. The system replaces abstract, mathematical Big-O notations with real-time empirical measurements of data checks, pivot choices, memory footprints, and runtime overheads.
        </p>
      </div>

      {/* Problem Statement and Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Problem Statement Card (5 cols) */}
        <div className="md:col-span-5 bg-slate-900 text-white p-6 rounded-2xl shadow-md space-y-4 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold tracking-wider text-indigo-400 flex items-center gap-1.5 uppercase">
              <HelpCircle className="w-4 h-4" />
              Problem Statement
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Traditional computer science pedagogy evaluates algorithms primarily via asymptotic bounds (e.g. O(n²)). However, these abstract notations mask physical constraints like cache line hopping, CPU branch predictors, and array sortedness state. At small dataset sizes, a highly optimized O(n²) Insertion Sort frequently outperforms a recursive O(n log n) Quick Sort. This project resolves this educational disconnect by delivering a real-time, empirical sandbox.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex items-center gap-2">
            <span>Pedagogical Divergence Solved</span>
          </div>
        </div>

        {/* Project Objectives list (7 cols) */}
        <div className="md:col-span-7 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Target className="w-4 h-4 text-blue-500" />
            Core Objectives
          </h3>

          <div className="space-y-4">
            {objectives.map((obj) => {
              const Icon = obj.icon;
              return (
                <div 
                  key={obj.title} 
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex items-start gap-4 hover:-translate-y-0.5 transition-transform duration-200"
                >
                  <div className={`p-3 rounded-lg shrink-0 ${obj.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{obj.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{obj.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Visual Workflow Flowchart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <Workflow className="w-5 h-5 text-indigo-500" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Workspace Processing Pipeline</h3>
            <p className="text-[10px] text-slate-400">Step-by-step logic of the sandbox framework</p>
          </div>
        </div>

        {/* Flowchart Grid layout */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
          {workflowSteps.map((step, i) => (
            <div key={step.id} className="relative bg-slate-50 dark:bg-slate-800/20 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60 space-y-2">
              {i < 3 && (
                <div className="hidden sm:block absolute top-1/2 -right-3 -translate-y-1/2 z-10 p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              )}
              <div className="text-xs font-mono font-extrabold text-blue-600 dark:text-blue-400">{step.id}</div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">{step.title}</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
