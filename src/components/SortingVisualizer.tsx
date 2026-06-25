import { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft,
  Sliders, 
  Plus, 
  Info, 
  Cpu, 
  Shuffle, 
  AlertCircle,
  HelpCircle,
  GitCompare,
  Terminal,
  Activity,
  Repeat,
  Clock,
  Hash,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from 'recharts';

import { SortingAlgorithmName, SortVisualizerStep, AlgorithmComplexity } from '../types';
import { 
  bubbleSortGenerator,
  selectionSortGenerator,
  insertionSortGenerator,
  mergeSortGenerator,
  quickSortGenerator,
  heapSortGenerator,
  sortingComplexity
} from '../utils/sortingAlgorithms';

// Academic explanations dictionary
const algoEducation = {
  'Bubble Sort': {
    description: 'Bubble Sort repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. This simple process is repeated until the list is fully sorted.',
    bestScenario: 'Nearly sorted arrays where its early-termination check achieves linear O(n) performance.',
    worstScenario: 'Large datasets in random or reversed order due to its rigid O(n²) quadratic comparisons.'
  },
  'Selection Sort': {
    description: 'Selection Sort divides the list into a sorted part and an unsorted part. It repeatedly searches the unsorted segment for the absolute minimum element and swaps it to its final position.',
    bestScenario: 'Systems where writing to memory is extremely costly. It guarantees at most O(n) memory swaps.',
    worstScenario: 'Any dataset size where comparison overhead must be minimized. It performs O(n²) comparisons even on already-sorted lists.'
  },
  'Insertion Sort': {
    description: 'Insertion Sort builds the final sorted array one element at a time. It extracts one element from the unsorted region and inserts it into its correct position in the sorted sublist.',
    bestScenario: 'Extremely small datasets (often used as the base case in hybrid algorithms like Timsort) or nearly-sorted records.',
    worstScenario: 'Reversed datasets where every single element must shift back through the entire sorted list.'
  },
  'Merge Sort': {
    description: 'Merge Sort is a stable, divide-and-conquer algorithm. It recursively splits the array into single-element subarrays, then merges them in a sorted fashion back to full size.',
    bestScenario: 'Linked lists or when stable, highly predictable O(n log n) runtime is absolutely critical.',
    worstScenario: 'Memory-constrained embedded systems, as it requires O(n) temporary buffer space to merge.'
  },
  'Quick Sort': {
    description: 'Quick Sort is an extremely fast divide-and-conquer algorithm. It selects a "pivot" element and partitions the array such that all smaller elements go left and larger elements go right, then repeats recursively.',
    bestScenario: 'Large, random, in-memory arrays where cache-locality makes its average O(n log n) extremely fast.',
    worstScenario: 'Already sorted arrays when a poor pivot selection (like always picking the boundary) degrades performance to O(n²).'
  },
  'Heap Sort': {
    description: 'Heap Sort is an in-place comparison sort that visualizes elements as a binary tree heap. It builds a max heap, extracts the maximum element, and places it at the sorted end of the array recursively.',
    bestScenario: 'Applications needing guaranteed O(n log n) worst-case performance without incurring the O(n) memory overhead of Merge Sort.',
    worstScenario: 'High-speed processors where Quick Sort\'s superior CPU cache locality is preferred over Heap Sort\'s random tree-pointer jumps.'
  }
};

export default function SortingVisualizer() {
  // Core Configuration States
  const [datasetSize, setDatasetSize] = useState<number>(18);
  const [array, setArray] = useState<number[]>([]);
  const [manualInput, setManualInput] = useState<string>('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [selectedAlgo, setSelectedAlgo] = useState<SortingAlgorithmName>('Quick Sort');
  
  // Custom Speed State: 1 (Slowest, 800ms) to 100 (Fastest, 10ms)
  const [speedSlider, setSpeedSlider] = useState<number>(75); 

  // Calculated delay in ms based on speed slider
  const speed = Math.max(10, 800 - speedSlider * 7.8);

  // pre-generated steps for flawless step backward/forward
  const [steps, setSteps] = useState<SortVisualizerStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);

  // Player Play/Pause States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Glowing Green Wave animation progress index
  const [sortedHighlightIdx, setSortedHighlightIdx] = useState<number>(-1);

  // Live wall-clock stopwatch for visuals
  const [playTime, setPlayTime] = useState<number>(0);
  const [actualCpuTime, setActualCpuTime] = useState<number>(0);

  // Comparative report states
  const [comparisonResults, setComparisonResults] = useState<any[]>([]);
  const [hasRunComparison, setHasRunComparison] = useState<boolean>(false);
  const [isRunningComparison, setIsRunningComparison] = useState<boolean>(false);

  // Element ID tracker for stable Framer Motion swap layouts
  const initialArrayWithIds = useRef<{ id: number; value: number }[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  // Generate random array
  const generateRandomArray = (size: number) => {
    const newArray: number[] = [];
    for (let i = 0; i < size; i++) {
      // numbers between 10 and 100 for elegant height scaling
      newArray.push(Math.floor(Math.random() * 85) + 15);
    }
    setArray(newArray);
  };

  // Synchronize initial array values with stable Framer Motion ID mappings
  useEffect(() => {
    const arrayWithIds = array.map((val, idx) => ({ id: idx, value: val }));
    initialArrayWithIds.current = arrayWithIds;
  }, [array]);

  // Handle speed and size defaults on mount
  useEffect(() => {
    generateRandomArray(datasetSize);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [datasetSize]);

  // Core background generator aggregator to record ALL steps instantly
  const generateAllSteps = (algoName: SortingAlgorithmName, startArray: number[]): SortVisualizerStep[] => {
    const generator = (() => {
      switch (algoName) {
        case 'Bubble Sort': return bubbleSortGenerator([...startArray]);
        case 'Selection Sort': return selectionSortGenerator([...startArray]);
        case 'Insertion Sort': return insertionSortGenerator([...startArray]);
        case 'Merge Sort': return mergeSortGenerator([...startArray]);
        case 'Quick Sort': return quickSortGenerator([...startArray]);
        case 'Heap Sort': return heapSortGenerator([...startArray]);
      }
    })();

    const stepsList: SortVisualizerStep[] = [];
    let done = false;
    while (!done) {
      const res = generator.next();
      done = res.done ?? false;
      if (res.value) {
        stepsList.push(res.value);
      }
    }
    return stepsList;
  };

  // Re-generate steps sequence whenever array, dataset size, or algorithm changes
  useEffect(() => {
    if (array.length > 0) {
      const initialStep: SortVisualizerStep = {
        array: [...array],
        comparing: null,
        swapping: null,
        active: null,
        message: 'Visualizer ready. Click Start, Step Forward, or slide the Speed controller.',
        comparisons: 0,
        swaps: 0,
      };

      const t0 = performance.now();
      const generated = generateAllSteps(selectedAlgo, array);
      const t1 = performance.now();

      setSteps([initialStep, ...generated]);
      setCurrentStepIdx(0);
      setIsFinished(false);
      setIsPlaying(false);
      setIsPaused(false);
      setSortedHighlightIdx(-1);
      setPlayTime(0);
      setActualCpuTime(Number((t1 - t0).toFixed(4)));
    }
  }, [array, selectedAlgo]);

  // Automatically scroll log console to the bottom on step updates
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTo({
        top: logContainerRef.current.scrollHeight,
        behavior: isPlaying ? 'auto' : 'smooth'
      });
    }
  }, [currentStepIdx, isPlaying]);

  // Main animation play loop
  useEffect(() => {
    if (isPlaying) {
      const runNext = () => {
        setCurrentStepIdx((prev) => {
          if (prev < steps.length - 1) {
            timerRef.current = setTimeout(runNext, speed);
            return prev + 1;
          } else {
            setIsPlaying(false);
            setIsFinished(true);
            return prev;
          }
        });
      };
      timerRef.current = setTimeout(runNext, speed);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, steps, speed]);

  // Wall clock stopwatch effect
  useEffect(() => {
    let stopwatch: NodeJS.Timeout | null = null;
    if (isPlaying) {
      const startWallTime = performance.now() - playTime;
      const updateTime = () => {
        setPlayTime(performance.now() - startWallTime);
        stopwatch = setTimeout(updateTime, 40);
      };
      stopwatch = setTimeout(updateTime, 40);
    }
    return () => {
      if (stopwatch) clearTimeout(stopwatch);
    };
  }, [isPlaying]);

  // Finished sorted green wave effect
  useEffect(() => {
    if (isFinished) {
      setSortedHighlightIdx(-1);
      let i = -1;
      const waveInterval = setInterval(() => {
        i++;
        if (i >= datasetSize) {
          clearInterval(waveInterval);
        }
        setSortedHighlightIdx(i);
      }, 35);
      return () => clearInterval(waveInterval);
    } else {
      setSortedHighlightIdx(-1);
    }
  }, [isFinished, datasetSize]);

  // Control Functions
  const handlePlayToggle = () => {
    if (isFinished) {
      // restart
      const savedScrollY = window.scrollY;
      setCurrentStepIdx(0);
      setIsFinished(false);
      setIsPlaying(true);
      setIsPaused(false);
      setSortedHighlightIdx(-1);
      setPlayTime(0);
      
      // Explicitly restore scroll position on the next frame to prevent any layout transition scrolls
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY, behavior: 'auto' });
      });
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      setIsPaused(true);
    } else {
      setIsPlaying(true);
      setIsPaused(false);
    }
  };

  const resetVisualizer = () => {
    const savedScrollY = window.scrollY;
    setIsPlaying(false);
    setIsPaused(false);
    setIsFinished(false);
    setCurrentStepIdx(0);
    setSortedHighlightIdx(-1);
    setPlayTime(0);

    requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollY, behavior: 'auto' });
    });
  };

  const handleStepForward = () => {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleStepBackward = () => {
    if (currentStepIdx > 0) {
      setIsFinished(false);
      setSortedHighlightIdx(-1);
      setCurrentStepIdx((prev) => prev - 1);
    }
  };

  // Manual configuration parser
  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const trimmed = manualInput.trim();
    if (!trimmed) {
      setManualError('Please enter space-separated numbers.');
      return;
    }

    const tokens = trimmed.split(/[\s,]+/);
    const parsed: number[] = [];

    for (const token of tokens) {
      const num = Number(token);
      if (isNaN(num)) {
        setManualError(`"${token}" is not a valid number.`);
        return;
      }
      if (num < 10 || num > 100) {
        setManualError('Numbers must be between 10 and 100 for proper visual scale.');
        return;
      }
      parsed.push(num);
    }

    if (parsed.length < 5) {
      setManualError('Please enter at least 5 numbers.');
      return;
    }
    if (parsed.length > 40) {
      setManualError('Limit size to 40 items to preserve layout spacing.');
      return;
    }

    setDatasetSize(parsed.length);
    setArray(parsed);
  };

  // Run heavy background analysis comparing all 6 algorithms
  const runComparativeAnalysis = () => {
    setIsRunningComparison(true);
    const dataset = [...array];
    const algos: SortingAlgorithmName[] = [
      'Bubble Sort',
      'Selection Sort',
      'Insertion Sort',
      'Merge Sort',
      'Quick Sort',
      'Heap Sort',
    ];

    setTimeout(() => {
      const results = algos.map((algoName) => {
        const t0 = performance.now();
        const stepsList = generateAllSteps(algoName, dataset);
        const t1 = performance.now();
        const duration = Number((t1 - t0).toFixed(4));

        const lastStep = stepsList[stepsList.length - 1];

        return {
          name: algoName,
          timeMs: duration,
          comparisons: lastStep?.comparisons ?? 0,
          swaps: lastStep?.swaps ?? 0,
          bestComplexity: sortingComplexity[algoName].best,
          worstComplexity: sortingComplexity[algoName].worst,
        };
      });

      setComparisonResults(results);
      setHasRunComparison(true);
      setIsRunningComparison(false);
    }, 400);
  };

  // Find stable IDs mapping for raw values
  const getStepArrayWithIds = (stepArray: number[]) => {
    const used = new Set<number>();
    return stepArray.map((val) => {
      const match = initialArrayWithIds.current.find(item => item.value === val && !used.has(item.id));
      if (match) {
        used.add(match.id);
        return match;
      }
      return { id: Math.random(), value: val };
    });
  };

  // Deduce semantic pointer labels dynamically for the active algorithm
  const getIndexRole = (idx: number, step: SortVisualizerStep, algo: SortingAlgorithmName): string | null => {
    if (!step) return null;
    const { comparing, swapping, active } = step;

    if (algo === 'Bubble Sort') {
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[0] ? 'j' : 'j + 1';
      }
      if (swapping && swapping.includes(idx)) {
        return 'swap';
      }
    }

    if (algo === 'Selection Sort') {
      if (active && active.includes(idx)) {
        return 'i (start)';
      }
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[1] ? 'Min' : 'j (scan)';
      }
      if (swapping && swapping.includes(idx)) {
        return 'swap';
      }
    }

    if (algo === 'Insertion Sort') {
      if (active && active.includes(idx)) {
        return 'Key';
      }
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[0] ? 'j' : 'j + 1';
      }
      if (swapping && swapping.includes(idx)) {
        return 'shift';
      }
    }

    if (algo === 'Merge Sort') {
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[0] ? 'L ptr' : 'R ptr';
      }
      if (swapping && swapping.includes(idx)) {
        return 'place';
      }
      if (active && active.includes(idx)) {
        if (idx === active[0]) return 'Left';
        if (idx === active[active.length - 1]) return 'Right';
      }
    }

    if (algo === 'Quick Sort') {
      if (active && active.includes(idx)) {
        return 'Pivot';
      }
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[0] ? 'i' : 'j';
      }
      if (swapping && swapping.includes(idx)) {
        return 'swap';
      }
    }

    if (algo === 'Heap Sort') {
      if (active && active.includes(idx)) {
        return 'Root';
      }
      if (comparing && comparing.includes(idx)) {
        return idx === comparing[0] ? 'node' : 'child';
      }
      if (swapping && swapping.includes(idx)) {
        return 'swap';
      }
    }

    return null;
  };

  // Get semantic state color tags
  const getConsoleTagColor = (item: any) => {
    if (item.isSwap) return 'text-orange-500 bg-orange-500/10 border border-orange-500/20';
    if (item.isCompare) return 'text-blue-500 bg-blue-500/10 border border-blue-500/20';
    if (item.isActive) return 'text-purple-500 bg-purple-500/10 border border-purple-500/20';
    return 'text-slate-400 bg-slate-500/10 border border-slate-500/10';
  };

  const getSpeedLabel = () => {
    if (speed <= 25) return 'Turbo';
    if (speed <= 120) return 'Fast';
    if (speed <= 300) return 'Normal';
    if (speed <= 600) return 'Slow';
    return 'Very Slow';
  };

  // Current visual step data
  const visualStep = steps[currentStepIdx] || {
    array: array,
    comparing: null,
    swapping: null,
    active: null,
    message: 'Preparing timeline data...',
    comparisons: 0,
    swaps: 0,
  };

  const stepArrayWithIds = getStepArrayWithIds(visualStep.array);
  const maxVal = Math.max(...array, 1);
  const currentComplexity: AlgorithmComplexity = sortingComplexity[selectedAlgo];
  const eduDetails = algoEducation[selectedAlgo];

  // Dynamic progress percentage
  const progressPercent = steps.length > 1 ? (currentStepIdx / (steps.length - 1)) * 100 : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Intro Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-xs font-mono font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            MODULE 1: SORTING INTERACTIVE SANDBOX
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Sorting Algorithm Visualization & Comparative Analysis
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Trace index pivots, partition boundaries, element shifts, and physical memory swappings live with advanced telemetry.
          </p>
        </div>
      </div>

      {/* Grid Layout containing controls on left, visualizer dashboard on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Configuration Cards (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Dataset Configuration Panel */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-500" />
              1. Dataset Configuration
            </h3>

            {/* Slider control */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex justify-between">
                <span>Array Density (Size)</span>
                <span className="font-mono text-blue-600 dark:text-blue-400 font-extrabold">{datasetSize} items</span>
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="range"
                  min="8"
                  max="40"
                  value={datasetSize}
                  onChange={(e) => setDatasetSize(Number(e.target.value))}
                  disabled={isPlaying}
                  className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Manual entry field */}
            <form onSubmit={handleManualSubmit} className="space-y-1.5 pt-1 border-t border-slate-50 dark:border-slate-800/40">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Manual Element Input</span>
                <span className="text-[10px] text-slate-400 font-mono">(10 - 100, space separated)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. 42 18 95 63 34 81 12"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  disabled={isPlaying}
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500/50 focus:bg-white dark:focus:bg-slate-900 font-mono"
                />
                <button
                  type="submit"
                  disabled={isPlaying}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer disabled:opacity-40 transition-colors"
                >
                  Apply
                </button>
              </div>
              {manualError && (
                <div className="flex items-center gap-1 text-[10px] text-red-500 font-bold">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{manualError}</span>
                </div>
              )}
            </form>

            {/* Action buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-50 dark:border-slate-800/40">
              <button
                type="button"
                onClick={() => generateRandomArray(datasetSize)}
                disabled={isPlaying}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-45"
              >
                <Shuffle className="w-3.5 h-3.5 text-blue-500" /> Shuffle
              </button>
              <button
                type="button"
                onClick={resetVisualizer}
                className="px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-500" /> Reset
              </button>
            </div>
          </div>

          {/* Algorithm Selection Panel */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Hash className="w-4 h-4 text-purple-500" />
              2. Algorithm Paradigm
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort'] as SortingAlgorithmName[]).map((algo) => (
                <button
                  key={algo}
                  id={`btn-algo-${algo.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => {
                    setSelectedAlgo(algo);
                    setSortedHighlightIdx(-1);
                  }}
                  disabled={isPlaying}
                  className={`px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer border ${
                    selectedAlgo === algo
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10'
                      : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  } disabled:opacity-50`}
                >
                  {algo}
                </button>
              ))}
            </div>
          </div>

          {/* Abstract Complexity Info Card */}
          <div className="bg-slate-950 text-white p-6 rounded-2xl shadow-xl space-y-5 relative overflow-hidden border border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-[10px] font-mono tracking-widest text-slate-500">ACADEMIC COMPLEXITY</span>
              <span className="text-[10px] font-extrabold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase font-mono">{selectedAlgo}</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium">
              {eduDetails.description}
            </p>

            <div className="grid grid-cols-2 gap-4 text-xs pt-1">
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Worst Case Time</p>
                <p className="text-xs font-mono font-bold text-amber-400 mt-0.5">{currentComplexity.worst}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Space Complexity</p>
                <p className="text-xs font-mono font-bold text-teal-400 mt-0.5">{currentComplexity.space}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Best Case Time</p>
                <p className="text-xs font-mono font-bold text-emerald-400 mt-0.5">{currentComplexity.best}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Average Time</p>
                <p className="text-xs font-mono font-bold text-indigo-400 mt-0.5">{currentComplexity.average}</p>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800/80 text-[11px] leading-relaxed">
              <p className="text-slate-400 font-medium"><span className="text-emerald-400 font-bold">Optimal:</span> {eduDetails.bestScenario}</p>
              <p className="text-slate-400 font-medium"><span className="text-rose-400 font-bold">Vulnerability:</span> {eduDetails.worstScenario}</p>
            </div>
          </div>

        </div>

        {/* Right Column: Visualization Canvas, Stream & Metrics (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Visualizer Stage */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md p-6 flex flex-col justify-between relative overflow-hidden">
            
            {/* Visualizer Top Control Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-50 dark:border-slate-800/60 pb-4 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {selectedAlgo} Animation Engine
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono mt-1">
                  Speed: {getSpeedLabel()} ({speed}ms delay)
                </p>
              </div>

              {/* Player Controllers */}
              <div className="flex items-center flex-wrap gap-2">
                
                {/* Speed Slider */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-100/60 dark:border-slate-800/40 mr-1">
                  <Sliders className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={speedSlider}
                    onChange={(e) => setSpeedSlider(Number(e.target.value))}
                    className="w-20 md:w-28 h-1 bg-slate-200 dark:bg-slate-850 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    title="Dragging right increases animation speed"
                  />
                  <span className="text-[10px] font-mono font-bold text-slate-500 w-4 text-right">Hz</span>
                </div>

                {/* Step Backward */}
                <button
                  type="button"
                  onClick={handleStepBackward}
                  disabled={isPlaying || currentStepIdx === 0}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 disabled:opacity-20 cursor-pointer transition-all"
                  title="Step Backward (Previous State)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Play/Pause Main Button */}
                <button
                  type="button"
                  id="play-pause-btn"
                  onClick={handlePlayToggle}
                  className={`px-4 py-2 rounded-xl text-xs font-black text-white flex items-center gap-2 cursor-pointer transition-all ${
                    isPlaying 
                      ? 'bg-amber-500 hover:bg-amber-600 shadow-md shadow-amber-500/10' 
                      : 'bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-500/10'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-white" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" /> {isFinished ? 'Restart' : 'Start'}
                    </>
                  )}
                </button>

                {/* Step Forward */}
                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={isPlaying || isFinished}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 disabled:opacity-20 cursor-pointer transition-all"
                  title="Step Forward (Next State)"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Main Interactive Animation Canvas */}
            <div className="relative flex items-end justify-center h-80 w-full gap-1 px-4 border border-slate-50 dark:border-slate-800/40 bg-slate-50/20 dark:bg-slate-950/20 rounded-2xl overflow-hidden pt-16 pb-6 mt-4">
              {/* Glassy Background Grid Marks */}
              <div className="absolute inset-0 grid grid-rows-5 pointer-events-none opacity-10">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="border-b border-slate-400 w-full" />
                ))}
              </div>

              {/* Fluid Animated Bars */}
              {stepArrayWithIds.map((item, idx) => {
                const isComparing = visualStep.comparing?.includes(idx);
                const isSwapping = visualStep.swapping?.includes(idx);
                const isActive = visualStep.active?.includes(idx);
                const isSorted = isFinished && idx <= sortedHighlightIdx;

                const heightPercent = (item.value / maxVal) * 100;
                const role = getIndexRole(idx, visualStep, selectedAlgo);

                // Build rich color schemes with glows
                let barColor = 'from-indigo-500 to-purple-500 dark:from-indigo-600/80 dark:to-purple-600/80';
                let barShadow = '';

                if (isSorted) {
                  barColor = 'from-emerald-500 to-teal-500';
                  barShadow = 'shadow-[0_0_15px_rgba(16,185,129,0.55)]';
                } else if (isSwapping) {
                  barColor = 'from-rose-500 to-orange-500 animate-pulse';
                  barShadow = 'shadow-[0_0_15px_rgba(239,68,68,0.5)]';
                } else if (isComparing) {
                  barColor = 'from-blue-500 to-cyan-400';
                  barShadow = 'shadow-[0_0_15px_rgba(59,130,246,0.5)]';
                } else if (isActive) {
                  // pivot or specific active bounds
                  if (selectedAlgo === 'Quick Sort') {
                    barColor = 'from-amber-400 to-yellow-500';
                    barShadow = 'shadow-[0_0_15px_rgba(245,158,11,0.5)]';
                  } else {
                    barColor = 'from-cyan-400 to-teal-400';
                    barShadow = 'shadow-[0_0_15px_rgba(34,211,238,0.5)]';
                  }
                }

                return (
                  <motion.div
                    layout
                    key={item.id}
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                    className="flex-1 flex flex-col items-center justify-end h-full relative"
                  >
                    {/* Educational Role Indicators Above Bars */}
                    <AnimatePresence>
                      {role && (
                        <motion.span
                          initial={{ opacity: 0, y: -12, scale: 0.7 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -12 }}
                          className={`absolute bottom-[calc(100%+24px)] text-[9px] font-mono font-black px-1.5 py-0.5 rounded shadow-md z-1 z-10 select-none ${
                            isSwapping ? 'bg-rose-500 text-white' :
                            isComparing ? 'bg-blue-600 text-white' :
                            isActive ? 'bg-amber-500 text-slate-950' :
                            'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {role}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Value readout top */}
                    {datasetSize <= 25 && (
                      <span className={`text-[10px] font-mono font-bold mb-1 select-none transition-all duration-150 ${
                        isComparing ? 'text-blue-500 font-black scale-110' :
                        isSwapping ? 'text-orange-500 font-black scale-110' :
                        isSorted ? 'text-emerald-500' :
                        'text-slate-400 dark:text-slate-500'
                      }`}>
                        {item.value}
                      </span>
                    )}

                    {/* Bar Element */}
                    <motion.div
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                      className={`w-full rounded-t-xl bg-gradient-to-t ${barColor} ${barShadow} relative group cursor-help`}
                    >
                      {/* Tooltip detail */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900 text-white text-[9px] font-mono px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl pointer-events-none whitespace-nowrap">
                        Val: {item.value} | Index: {idx}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Glowing Active Progress Bar */}
            <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 mt-4 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-150 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Sorting message display card */}
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800/50 flex gap-3 items-center">
              <div className={`p-2 rounded-xl shrink-0 ${
                isFinished ? 'bg-emerald-500/10 text-emerald-500' :
                isPlaying ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-400/10 text-slate-400'
              }`}>
                {isFinished ? (
                  <CheckCircle2 className="w-5 h-5 animate-bounce" />
                ) : (
                  <Info className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 dark:text-slate-500 font-mono">
                  {isFinished ? 'SUCCESS' : isPlaying ? 'EXECUTING STEP' : 'STANDBY'}
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-200 font-bold font-mono leading-tight">
                  {visualStep.message}
                </p>
              </div>
            </div>
          </div>

          {/* Real-time Telemetry Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Comparisons */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform duration-150">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Comparisons</p>
                <Activity className="w-4 h-4 text-blue-500" />
              </div>
              <div className="mt-3">
                <p className="text-2xl font-black text-slate-800 dark:text-white font-mono">{visualStep.comparisons}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">Operations to verify</p>
              </div>
            </div>

            {/* Swaps */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform duration-150">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Swaps / Shifts</p>
                <Repeat className="w-4 h-4 text-orange-500" />
              </div>
              <div className="mt-3">
                <p className="text-2xl font-black text-slate-800 dark:text-white font-mono">{visualStep.swaps}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">Physical moves</p>
              </div>
            </div>

            {/* Clock Timeline */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform duration-150">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Timeline Run</p>
                <Clock className="w-4 h-4 text-purple-500" />
              </div>
              <div className="mt-3">
                <p className="text-2xl font-black text-slate-800 dark:text-white font-mono">
                  {(playTime / 1000).toFixed(2)}s
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">Animation duration</p>
              </div>
            </div>

            {/* CPU empirical time */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform duration-150">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">CPU Solver</p>
                <Cpu className="w-4 h-4 text-teal-500" />
              </div>
              <div className="mt-3">
                <p className="text-2xl font-black text-slate-800 dark:text-white font-mono">
                  {actualCpuTime > 0 ? `${actualCpuTime}ms` : 'Waiting...'}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">Raw sorting overhead</p>
              </div>
            </div>
          </div>

          {/* Scrolling Hacker Event Console Log Terminal */}
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
            {/* Terminal Header Bar */}
            <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-mono text-slate-300 font-extrabold uppercase">Live Execution Trace Stream</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono font-bold text-slate-500 mr-2">STEP: {currentStepIdx} / {steps.length - 1}</span>
                <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : isPaused ? 'bg-amber-500' : 'bg-slate-600'}`} />
              </div>
            </div>

            {/* Console list output */}
            <div ref={logContainerRef} className="p-4 max-h-56 overflow-y-auto font-mono text-[11px] space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
              {currentStepIdx === 0 ? (
                <p className="text-slate-500 italic">Timeline trace pending start. Run or Step forward to trace terminal logs.</p>
              ) : (
                steps.slice(0, currentStepIdx + 1).map((s, idx) => {
                  const isSwap = s.swapping !== null && s.swapping.length > 0;
                  const isComp = s.comparing !== null && s.comparing.length > 0;
                  const isActv = s.active !== null && s.active.length > 0;

                  let tag = 'INFO';
                  let tagStyle = 'text-slate-400 bg-slate-800/50';
                  let rowStyle = 'text-slate-300';

                  if (isSwap) {
                    tag = 'SWAP';
                    tagStyle = 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
                    rowStyle = 'text-amber-200/90 font-bold';
                  } else if (isComp) {
                    tag = 'COMP';
                    tagStyle = 'text-blue-400 bg-blue-500/10 border border-blue-500/20';
                    rowStyle = 'text-blue-200/85';
                  } else if (isActv) {
                    tag = 'PVOT';
                    tagStyle = 'text-purple-400 bg-purple-500/10 border border-purple-500/20';
                    rowStyle = 'text-purple-200/90';
                  }

                  if (idx === currentStepIdx) {
                    rowStyle += ' bg-slate-900 pl-1 border-l-2 border-blue-500 text-white';
                  }

                  return (
                    <div key={idx} className={`py-1 px-1.5 rounded transition-colors flex items-start gap-2.5 ${rowStyle}`}>
                      <span className="text-slate-600 font-semibold shrink-0 select-none">[{idx.toString().padStart(3, '0')}]</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 tracking-wider font-mono ${tagStyle}`}>
                        {tag}
                      </span>
                      <span className="flex-1 select-all">{s.message}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Dataset Comparative Testing Module */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800/60 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-indigo-500 animate-pulse" />
              Comparative Testing on Active Dataset
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Run all 6 sorting algorithms instantly in the background on this exact array to compile comparisons, swaps, and execution times side-by-side.
            </p>
          </div>
          <button
            onClick={runComparativeAnalysis}
            disabled={isRunningComparison || isPlaying}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/10 hover:scale-[1.01] transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
          >
            {isRunningComparison ? (
              <>
                <Cpu className="w-4 h-4 animate-spin" /> Compiling Report...
              </>
            ) : (
              <>
                <Cpu className="w-4 h-4" /> Run Side-by-Side Analysis
              </>
            )}
          </button>
        </div>

        {hasRunComparison ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            
            {/* Table layout (5 Cols) */}
            <div className="lg:col-span-5 overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800/40">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Algorithm</th>
                    <th className="py-3 px-3 text-right">Comparisons</th>
                    <th className="py-3 px-3 text-right">Swaps</th>
                    <th className="py-3 px-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {comparisonResults.map((res) => (
                    <tr 
                      key={res.name}
                      className={res.name === selectedAlgo ? 'bg-blue-50/30 dark:bg-blue-950/20 font-bold text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}
                    >
                      <td className="py-3 px-4 font-extrabold flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          res.name === 'Bubble Sort' ? 'bg-blue-500' :
                          res.name === 'Selection Sort' ? 'bg-purple-500' :
                          res.name === 'Insertion Sort' ? 'bg-teal-500' :
                          res.name === 'Merge Sort' ? 'bg-amber-500' :
                          res.name === 'Quick Sort' ? 'bg-rose-500' : 'bg-emerald-500'
                        }`} />
                        {res.name}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium">{res.comparisons}</td>
                      <td className="py-3 px-3 text-right font-mono font-medium">{res.swaps}</td>
                      <td className="py-3 px-4 text-right font-mono text-indigo-500 dark:text-indigo-400 font-bold">{res.timeMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Comparison Charts layout (7 Cols) */}
            <div className="lg:col-span-7">
              <div className="h-64 bg-slate-50/20 dark:bg-slate-900/45 rounded-2xl p-4 border border-slate-100/60 dark:border-slate-800/60 shadow-inner">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-3">Asymptotic Run comparison (Comparisons count)</p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={comparisonResults}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.1} />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: 10, borderRadius: 12, background: '#0f172a', color: '#fff', border: 'none' }} />
                    <Bar dataKey="comparisons" radius={[6, 6, 0, 0]}>
                      {comparisonResults.map((entry, index) => {
                        const colors = ['#3b82f6', '#a855f7', '#14b8a6', '#f59e0b', '#f43f5e', '#10b981'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-14 px-4 rounded-2xl border-2 border-dashed border-slate-100 dark:border-slate-800 text-center space-y-3 bg-slate-50/20 dark:bg-slate-900/20">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-full text-indigo-500 animate-pulse">
              <GitCompare className="w-5 h-5" />
            </div>
            <div className="max-w-md">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">No Side-by-Side Compilation Generated</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                Compile a live benchmarking table to compare swaps, checks, and time across all 6 algorithms.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
