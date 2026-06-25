import { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Sliders, 
  Plus, 
  Info, 
  Cpu, 
  Shuffle, 
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Search,
  CheckCircle,
  XCircle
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

import { SearchingAlgorithmName } from '../types';
import { 
  linearSearchGenerator,
  binarySearchGenerator,
  jumpSearchGenerator,
  interpolationSearchGenerator,
  searchingComplexity,
  SearchStep
} from '../utils/searchingAlgorithms';

export default function SearchingVisualizer() {
  // Control States
  const [datasetSize, setDatasetSize] = useState<number>(15);
  const [array, setArray] = useState<number[]>([]);
  const [target, setTarget] = useState<number>(42);
  const [manualInput, setManualInput] = useState<string>('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [selectedAlgo, setSelectedAlgo] = useState<SearchingAlgorithmName>('Binary Search');
  const [speed, setSpeed] = useState<number>(200); // ms delay
  const [autoSortedMessage, setAutoSortedMessage] = useState<boolean>(false);

  // Player States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Visualizer step feedback state
  const [visualStep, setVisualStep] = useState<SearchStep>({
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons: 0,
    message: 'Press Start to run the search process.',
    type: 'start',
  });

  // Background CPU measurements
  const [actualCpuTime, setActualCpuTime] = useState<number>(0);

  // Comparative Test Results State
  const [comparisonResults, setComparisonResults] = useState<any[]>([]);
  const [hasRunComparison, setHasRunComparison] = useState<boolean>(false);

  // References
  const generatorRef = useRef<Generator<SearchStep, SearchStep, unknown> | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const originalArrayRef = useRef<number[]>([]);

  // Check if current algorithm needs a sorted array
  const needsSorted = (algo: SearchingAlgorithmName) => {
    return algo !== 'Linear Search';
  };

  // Generate random array
  const generateRandomArray = (size: number, forceSorted = false) => {
    const newArray: number[] = [];
    for (let i = 0; i < size; i++) {
      newArray.push(Math.floor(Math.random() * 90) + 10);
    }
    
    // Sort if needed
    if (forceSorted) {
      newArray.sort((a, b) => a - b);
      setAutoSortedMessage(true);
    } else {
      setAutoSortedMessage(false);
    }

    setArray(newArray);
    originalArrayRef.current = [...newArray];
    
    // Pick a random element from the array as a default target so search is found by default
    const randomTargetIndex = Math.floor(Math.random() * newArray.length);
    setTarget(newArray[randomTargetIndex]);

    resetVisualizer(newArray, newArray[randomTargetIndex]);
  };

  // Generate dataset on mount or size change
  useEffect(() => {
    const mustBeSorted = needsSorted(selectedAlgo);
    generateRandomArray(datasetSize, mustBeSorted);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [datasetSize]);

  // If selected algorithm changes, adjust array sorting if necessary
  useEffect(() => {
    if (needsSorted(selectedAlgo)) {
      // Check if array is already sorted
      const isSorted = array.every((val, i) => i === 0 || val >= array[i - 1]);
      if (!isSorted) {
        const sortedArray = [...array].sort((a, b) => a - b);
        setArray(sortedArray);
        setAutoSortedMessage(true);
        resetVisualizer(sortedArray, target);
      }
    } else {
      setAutoSortedMessage(false);
    }
  }, [selectedAlgo]);

  // Reset visualizer
  const resetVisualizer = (customArray?: number[], customTarget?: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsPlaying(false);
    setIsFinished(false);
    setIsPaused(false);
    generatorRef.current = null;

    const baseArray = customArray || [...array];
    const baseTarget = customTarget !== undefined ? customTarget : target;

    setVisualStep({
      currentIndex: null,
      low: null,
      high: null,
      mid: null,
      comparisons: 0,
      message: `Visualizer reset. Searching for target ${baseTarget}. Press Start.`,
      type: 'start',
    });
    setActualCpuTime(0);
  };

  // Handle manual input
  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const trimmed = manualInput.trim();
    if (!trimmed) {
      setManualError('Please enter some numbers.');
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
      parsed.push(num);
    }

    if (parsed.length < 3) {
      setManualError('Enter at least 3 numbers.');
      return;
    }
    if (parsed.length > 30) {
      setManualError('Limit manual array size to 30 elements for text readability.');
      return;
    }

    // Sort if current algorithm requires it
    if (needsSorted(selectedAlgo)) {
      parsed.sort((a, b) => a - b);
      setAutoSortedMessage(true);
    } else {
      setAutoSortedMessage(false);
    }

    setDatasetSize(parsed.length);
    setArray(parsed);
    originalArrayRef.current = [...parsed];

    // Pick target from manual array or fallback to first element
    const newTarget = parsed.includes(target) ? target : parsed[0];
    setTarget(newTarget);
    resetVisualizer(parsed, newTarget);
  };

  // Initialize Search Generator
  const initializeGenerator = (srcArray: number[], searchTarget: number) => {
    switch (selectedAlgo) {
      case 'Linear Search':
        return linearSearchGenerator(srcArray, searchTarget);
      case 'Binary Search':
        return binarySearchGenerator(srcArray, searchTarget);
      case 'Jump Search':
        return jumpSearchGenerator(srcArray, searchTarget);
      case 'Interpolation Search':
        return interpolationSearchGenerator(srcArray, searchTarget);
      default:
        return linearSearchGenerator(srcArray, searchTarget);
    }
  };

  // Measure background instant CPU run
  const measureActualCpuTime = (algoName: SearchingAlgorithmName, srcArray: number[], searchTarget: number): number => {
    const t0 = performance.now();
    const generator = (() => {
      switch (algoName) {
        case 'Linear Search': return linearSearchGenerator(srcArray, searchTarget);
        case 'Binary Search': return binarySearchGenerator(srcArray, searchTarget);
        case 'Jump Search': return jumpSearchGenerator(srcArray, searchTarget);
        case 'Interpolation Search': return interpolationSearchGenerator(srcArray, searchTarget);
      }
    })();

    let done = false;
    while (!done) {
      const stepResult = generator.next();
      done = stepResult.done ?? false;
    }
    const t1 = performance.now();
    return Number((t1 - t0).toFixed(4));
  };

  // Run one search step
  const runOneStep = (): boolean => {
    if (!generatorRef.current) {
      generatorRef.current = initializeGenerator([...array], target);

      // Measure CPU duration instantly
      const duration = measureActualCpuTime(selectedAlgo, [...array], target);
      setActualCpuTime(duration);
    }

    const nextStep = generatorRef.current.next();
    setVisualStep(nextStep.value);

    if (nextStep.done) {
      setIsPlaying(false);
      setIsFinished(true);
      setIsPaused(false);
      return false;
    }
    return true;
  };

  // Play controls
  const handlePlayToggle = () => {
    if (isFinished) {
      resetVisualizer();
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

  // Play loop
  useEffect(() => {
    if (isPlaying) {
      const nextIteration = () => {
        const hasMore = runOneStep();
        if (hasMore) {
          timerRef.current = setTimeout(nextIteration, speed);
        }
      };
      timerRef.current = setTimeout(nextIteration, speed);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, speed, selectedAlgo, target]);

  // Run multi-search comparisons side by side on this exact data
  const runComparativeEvaluation = () => {
    const dataset = [...array];
    const searchTarget = target;
    const algos: SearchingAlgorithmName[] = [
      'Linear Search',
      'Binary Search',
      'Jump Search',
      'Interpolation Search',
    ];

    const results = algos.map((algoName) => {
      const t0 = performance.now();
      const generator = (() => {
        switch (algoName) {
          case 'Linear Search': return linearSearchGenerator(dataset, searchTarget);
          case 'Binary Search': return binarySearchGenerator(dataset, searchTarget);
          case 'Jump Search': return jumpSearchGenerator(dataset, searchTarget);
          case 'Interpolation Search': return interpolationSearchGenerator(dataset, searchTarget);
        }
      })();

      let done = false;
      let lastStep: SearchStep | null = null;
      while (!done) {
        const stepResult = generator.next();
        done = stepResult.done ?? false;
        if (stepResult.value) {
          lastStep = stepResult.value;
        }
      }
      const t1 = performance.now();
      const duration = Number((t1 - t0).toFixed(4));

      return {
        name: algoName,
        timeMs: duration,
        comparisons: lastStep?.comparisons ?? 0,
        complexity: searchingComplexity[algoName].average,
        spaceComplexity: searchingComplexity[algoName].space,
      };
    });

    setComparisonResults(results);
    setHasRunComparison(true);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Parameter Selection Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Control Panel (5 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-500" />
              Search Options
            </h3>

            {/* Target Element Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Target Element (Value to find)</span>
                <span className="text-[10px] text-purple-500 font-mono">Target: {target}</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={target}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setTarget(val);
                    resetVisualizer(array, val);
                  }}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
                  placeholder="Type target element"
                />
                <button
                  onClick={() => {
                    // Pick a random element from existing array
                    if (array.length > 0) {
                      const idx = Math.floor(Math.random() * array.length);
                      const randomTarget = array[idx];
                      setTarget(randomTarget);
                      resetVisualizer(array, randomTarget);
                    }
                  }}
                  className="px-3 py-2 text-xs font-bold rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-100/50 cursor-pointer"
                  title="Randomize search target from dataset"
                >
                  Pick Exist
                </button>
              </div>
            </div>

            {/* Dataset Size Slider */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Dataset Size ({datasetSize} elements)</label>
              <div className="flex items-center gap-3">
                <input 
                  type="range"
                  min="5"
                  max="25"
                  value={datasetSize}
                  onChange={(e) => setDatasetSize(Number(e.target.value))}
                  disabled={isPlaying}
                  className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-600 disabled:opacity-50"
                />
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 w-6 text-right">{datasetSize}</span>
              </div>
            </div>

            {/* Manual Entry */}
            <form onSubmit={handleManualSubmit} className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Custom Manual Array</span>
                <span className="text-[10px] text-slate-400 font-mono">(space-separated)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. 10 20 30 40 50"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  disabled={isPlaying}
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-purple-500/50 focus:bg-white dark:focus:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={isPlaying}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer flex items-center gap-1 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" /> Set
                </button>
              </div>
              {manualError && (
                <div className="flex items-center gap-1.5 text-[11px] text-red-500 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{manualError}</span>
                </div>
              )}
            </form>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => generateRandomArray(datasetSize, needsSorted(selectedAlgo))}
                disabled={isPlaying}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
              >
                <Shuffle className="w-3.5 h-3.5" /> Randomize
              </button>
              <button
                onClick={() => resetVisualizer()}
                className="px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Algorithm selection */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Select Searching Paradigm</h3>
            <div className="grid grid-cols-2 gap-2">
              {(['Linear Search', 'Binary Search', 'Jump Search', 'Interpolation Search'] as SearchingAlgorithmName[]).map((algo) => (
                <button
                  key={algo}
                  id={`btn-algo-${algo.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => {
                    setSelectedAlgo(algo);
                    resetVisualizer();
                  }}
                  disabled={isPlaying}
                  className={`px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer border ${
                    selectedAlgo === algo
                      ? 'bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-500/10'
                      : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  } disabled:opacity-50`}
                >
                  {algo}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Active Visualization Screen (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between min-h-[440px]">
            
            {/* Visualizer Upper Meta */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-50 dark:border-slate-800/60 pb-4 gap-3">
              <div>
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2.5 py-1 rounded-full uppercase font-mono tracking-wider">
                  {selectedAlgo} Visualizer
                </span>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-1">
                  Speed: {speed}ms delay | Target: <span className="font-bold text-purple-600 dark:text-purple-400">{target}</span>
                </p>
              </div>

              {/* Player Controllers */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 mr-2">
                  <Sliders className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="range"
                    min="50"
                    max="1500"
                    step="50"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-24 md:w-32 h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                </div>

                <button
                  onClick={runOneStep}
                  disabled={isPlaying || isFinished}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 cursor-pointer transition-all"
                  title="Step Forward (Step-by-step)"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  id="play-pause-btn"
                  onClick={handlePlayToggle}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 cursor-pointer transition-all ${
                    isPlaying 
                      ? 'bg-amber-500 hover:bg-amber-600 shadow-md shadow-amber-500/10' 
                      : 'bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-500/10'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-white" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" /> {isFinished ? 'Restart' : 'Start'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Notification Badge if auto-sorted */}
            {autoSortedMessage && (
              <div className="mx-2 mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200/50 text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>Dataset has been sorted automatically. Algorithms like {selectedAlgo} require sorted records.</span>
              </div>
            )}

            {/* Searching Visualizer Grid blocks */}
            <div className="flex-1 flex flex-wrap items-center justify-center gap-2.5 py-10 px-4 min-h-[220px]">
              {array.map((value, idx) => {
                // Determine layout states
                const isChecking = visualStep.currentIndex === idx;
                const isMid = visualStep.mid === idx;
                const isFound = visualStep.type === 'found' && visualStep.currentIndex === idx;
                
                // Boundaries
                const inRange = visualStep.low !== null && visualStep.high !== null && idx >= visualStep.low && idx <= visualStep.high;

                let cardStyle = 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-100 dark:border-slate-800';
                let effectIcon = null;

                if (isFound) {
                  cardStyle = 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20 scale-110';
                  effectIcon = <CheckCircle className="absolute -top-1 -right-1 w-4 h-4 text-white bg-emerald-600 rounded-full" />;
                } else if (isMid) {
                  cardStyle = 'bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-500/20 scale-105';
                } else if (isChecking) {
                  cardStyle = 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/10';
                } else if (inRange) {
                  cardStyle = 'bg-blue-50/70 dark:bg-blue-950/20 border-blue-400 text-blue-700 dark:text-blue-300 ring-1 ring-blue-400/30';
                }

                return (
                  <div
                    key={idx}
                    className="relative flex flex-col items-center group"
                  >
                    {/* Index header */}
                    <span className="text-[9px] font-mono font-bold text-slate-400 mb-1">
                      idx {idx}
                    </span>

                    {/* Block card */}
                    <div 
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border font-mono font-extrabold text-sm transition-all duration-300 relative ${cardStyle}`}
                    >
                      {value}
                      {effectIcon}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Found or Not Found Alert Badge */}
            {isFinished && (
              <div className="mx-2 mb-4">
                {visualStep.type === 'found' ? (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 rounded-xl flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Success: Target {target} found at Index {visualStep.currentIndex}! Search completed successfully in {visualStep.comparisons} comparisons.</span>
                  </div>
                ) : (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 rounded-xl flex items-center gap-2 text-xs text-rose-700 dark:text-rose-400 font-bold">
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    <span>Completed: Target {target} was not found in the dataset. Verified in {visualStep.comparisons} comparisons.</span>
                  </div>
                )}
              </div>
            )}

            {/* Current Step Description Box */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/50 flex gap-3 items-start">
              <Info className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Execution Stream Details</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono">
                  {visualStep.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Searching Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Probing Comparisons</p>
          <p className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">{visualStep.comparisons}</p>
          <div className="text-[10px] text-slate-500 mt-1">Total condition evaluations performed</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Search Run Time</p>
          <p className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
            {actualCpuTime > 0 ? `${actualCpuTime} ms` : 'Waiting...'}
          </p>
          <div className="text-[10px] text-slate-500 mt-1">Actual background CPU duration of search execution</div>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-slate-400">COMPLEXITY ANALYSIS</span>
            <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 uppercase font-mono">{selectedAlgo}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <div>
              <p className="text-[10px] font-semibold text-slate-400">Average Case Time</p>
              <p className="text-xs font-mono font-bold text-purple-400">{searchingComplexity[selectedAlgo].average}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-400">Space Complexity</p>
              <p className="text-xs font-mono font-bold text-teal-400">{searchingComplexity[selectedAlgo].space}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Comparative Evaluation of Searching Algorithms */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Comparative Search Evaluation</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run all 4 search paradigms side-by-side on this exact array to view their efficiency mapping.
            </p>
          </div>
          <button
            onClick={runComparativeEvaluation}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md shadow-purple-500/10 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" /> Evaluate Search Paradigms
          </button>
        </div>

        {hasRunComparison ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Table layout */}
            <div className="lg:col-span-5 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold">
                    <th className="py-2.5">Search Paradigm</th>
                    <th className="py-2.5 text-right">Comparisons</th>
                    <th className="py-2.5 text-right">Avg Complexity</th>
                    <th className="py-2.5 text-right">Time (ms)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                  {comparisonResults.map((res) => (
                    <tr 
                      key={res.name}
                      className={res.name === selectedAlgo ? 'bg-purple-50/30 dark:bg-purple-950/20 font-semibold text-purple-600 dark:text-purple-400' : 'text-slate-700 dark:text-slate-300'}
                    >
                      <td className="py-3 font-medium flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          res.name === 'Linear Search' ? 'bg-blue-500' :
                          res.name === 'Binary Search' ? 'bg-purple-500' :
                          res.name === 'Jump Search' ? 'bg-teal-500' : 'bg-amber-500'
                        }`} />
                        {res.name}
                      </td>
                      <td className="py-3 text-right font-mono">{res.comparisons}</td>
                      <td className="py-3 text-right font-mono text-slate-500">{res.complexity}</td>
                      <td className="py-3 text-right font-mono text-purple-500 dark:text-purple-400 font-bold">{res.timeMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Recharts chart layout */}
            <div className="lg:col-span-7">
              <div className="h-64 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/50">
                <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider mb-2">Comparisons Needed (Lower is better)</p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={comparisonResults}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, background: '#1e293b', color: '#fff' }} />
                    <Bar dataKey="comparisons" fill="#9333ea" radius={[4, 4, 0, 0]}>
                      {comparisonResults.map((entry, index) => {
                        const colors = ['#3b82f6', '#9333ea', '#14b8a6', '#f59e0b'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-3">
            <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-full text-purple-500">
              <Search className="w-6 h-6 animate-pulse" />
            </div>
            <div className="max-w-md">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Search Efficiency Mapping Available</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                Click "Evaluate Search Paradigms" to test and graph all search algorithms against the current target element instantly.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
