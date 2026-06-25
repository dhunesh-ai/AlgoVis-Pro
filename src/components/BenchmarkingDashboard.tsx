import { useState } from 'react';
import { 
  Gauge, 
  Cpu, 
  TrendingUp, 
  Award, 
  Info, 
  AlertCircle, 
  Sliders, 
  Play,
  Zap,
  BarChart2,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Cell
} from 'recharts';

import { 
  SortingAlgorithmName, 
  SearchingAlgorithmName, 
  BenchmarkResult 
} from '../types';
import { bubbleSortGenerator, selectionSortGenerator, insertionSortGenerator, mergeSortGenerator, quickSortGenerator, heapSortGenerator, sortingComplexity } from '../utils/sortingAlgorithms';
import { linearSearchGenerator, binarySearchGenerator, jumpSearchGenerator, interpolationSearchGenerator, searchingComplexity } from '../utils/searchingAlgorithms';

type BenchmarkCategory = 'sorting' | 'searching';
type DatasetOrientation = 'random' | 'sorted' | 'reversed' | 'duplicates';

export default function BenchmarkingDashboard() {
  const [category, setCategory] = useState<BenchmarkCategory>('sorting');
  const [size, setSize] = useState<number>(100);
  const [orientation, setOrientation] = useState<DatasetOrientation>('random');
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [hasRun, setHasRun] = useState<boolean>(false);
  const [searchTarget, setSearchTarget] = useState<number>(45);

  // Helper: Generate dataset based on configuration
  const generateDataset = (datasetSize: number, mode: DatasetOrientation): number[] => {
    const arr: number[] = [];
    if (mode === 'random') {
      for (let i = 0; i < datasetSize; i++) {
        arr.push(Math.floor(Math.random() * 2000) + 10);
      }
    } else if (mode === 'sorted') {
      for (let i = 0; i < datasetSize; i++) {
        arr.push(i * 10 + 5);
      }
    } else if (mode === 'reversed') {
      for (let i = datasetSize - 1; i >= 0; i--) {
        arr.push(i * 10 + 5);
      }
    } else if (mode === 'duplicates') {
      const uniquePool = [50, 150, 400, 750, 1100];
      for (let i = 0; i < datasetSize; i++) {
        arr.push(uniquePool[Math.floor(Math.random() * uniquePool.length)]);
      }
    }
    return arr;
  };

  // Run Benchmark logic
  const runBenchmarkSuite = () => {
    setLoading(true);
    setResults([]);

    // Wrap in a tiny timeout to let the loader render
    setTimeout(() => {
      const dataset = generateDataset(size, orientation);

      if (category === 'sorting') {
        const sortingAlgos: SortingAlgorithmName[] = [
          'Bubble Sort',
          'Selection Sort',
          'Insertion Sort',
          'Merge Sort',
          'Quick Sort',
          'Heap Sort'
        ];

        const benchmarkRuns: BenchmarkResult[] = sortingAlgos.map((algoName) => {
          // Clone the dataset
          const testArray = [...dataset];
          const t0 = performance.now();
          const generator = (() => {
            switch (algoName) {
              case 'Bubble Sort': return bubbleSortGenerator(testArray);
              case 'Selection Sort': return selectionSortGenerator(testArray);
              case 'Insertion Sort': return insertionSortGenerator(testArray);
              case 'Merge Sort': return mergeSortGenerator(testArray);
              case 'Quick Sort': return quickSortGenerator(testArray);
              case 'Heap Sort': return heapSortGenerator(testArray);
            }
          })();

          let done = false;
          let finalStep = null;
          while (!done) {
            const stepResult = generator.next();
            done = stepResult.done ?? false;
            if (stepResult.value) {
              finalStep = stepResult.value;
            }
          }
          const t1 = performance.now();
          const timeMs = Number((t1 - t0).toFixed(4));

          return {
            algorithmName: algoName,
            executionTimeMs: timeMs,
            comparisons: finalStep?.comparisons ?? 0,
            swaps: finalStep?.swaps ?? 0,
            timeComplexity: sortingComplexity[algoName].average,
            spaceComplexity: sortingComplexity[algoName].space
          };
        });

        // Sort results: fastest first, then fewest comparisons
        benchmarkRuns.sort((a, b) => {
          if (a.executionTimeMs !== b.executionTimeMs) {
            return a.executionTimeMs - b.executionTimeMs;
          }
          return a.comparisons - b.comparisons;
        });

        setResults(benchmarkRuns);
      } else {
        // Searching benchmark
        // Searching requires a target. Let's make sure the target exists in the array if random
        let testTarget = searchTarget;
        let searchDataset = [...dataset];
        
        // For binary/jump/interpolation, search dataset must be sorted
        searchDataset.sort((a, b) => a - b);
        
        // Pick target from middle of dataset if target is random or not present
        if (!searchDataset.includes(testTarget)) {
          testTarget = searchDataset[Math.floor(searchDataset.length / 2)];
          setSearchTarget(testTarget);
        }

        const searchingAlgos: SearchingAlgorithmName[] = [
          'Linear Search',
          'Binary Search',
          'Jump Search',
          'Interpolation Search'
        ];

        const benchmarkRuns: BenchmarkResult[] = searchingAlgos.map((algoName) => {
          const t0 = performance.now();
          const generator = (() => {
            switch (algoName) {
              case 'Linear Search': return linearSearchGenerator(searchDataset, testTarget);
              case 'Binary Search': return binarySearchGenerator(searchDataset, testTarget);
              case 'Jump Search': return jumpSearchGenerator(searchDataset, testTarget);
              case 'Interpolation Search': return interpolationSearchGenerator(searchDataset, testTarget);
            }
          })();

          let done = false;
          let finalStep = null;
          while (!done) {
            const stepResult = generator.next();
            done = stepResult.done ?? false;
            if (stepResult.value) {
              finalStep = stepResult.value;
            }
          }
          const t1 = performance.now();
          const timeMs = Number((t1 - t0).toFixed(4));

          return {
            algorithmName: algoName,
            executionTimeMs: timeMs,
            comparisons: finalStep?.comparisons ?? 0,
            timeComplexity: searchingComplexity[algoName].average,
            spaceComplexity: searchingComplexity[algoName].space
          };
        });

        // Sort results: fastest first
        benchmarkRuns.sort((a, b) => {
          if (a.executionTimeMs !== b.executionTimeMs) {
            return a.executionTimeMs - b.executionTimeMs;
          }
          return a.comparisons - b.comparisons;
        });

        setResults(benchmarkRuns);
      }

      setHasRun(true);
      setLoading(false);
    }, 400);
  };

  // Heuristic-based recommendation engine explanation compiler
  const getRecommendationExplanation = (bestAlgo: string): string => {
    if (category === 'sorting') {
      if (orientation === 'sorted') {
        return `Insertion Sort is highly recommended for already-sorted or nearly-sorted datasets. Since elements require no shifting, Insertion Sort processes the array in linear O(n) time, executing only ${results.find(r => r.algorithmName === 'Insertion Sort')?.comparisons || (size - 1)} comparisons and 0 swaps, outperforming even Quick Sort's split recursion.`;
      }
      if (orientation === 'reversed') {
        return `Merge Sort or Heap Sort is recommended for highly-reversed data at size ${size}. Quick Sort is vulnerable to O(n²) degradation under poor pivot choices (e.g. choosing the last item in a strictly reversed array), whereas Merge Sort and Heap Sort maintain a strict, guaranteed O(n log n) runtime of under ${results.find(r => r.algorithmName === 'Merge Sort')?.executionTimeMs || 0.1} ms with consistent spatial limits.`;
      }
      if (size >= 500) {
        return `Quick Sort or Merge Sort is recommended because they operate under O(n log n) time. For size ${size}, an O(n log n) algorithm performs roughly ${Math.floor(size * Math.log2(size))} operations, whereas quadratic O(n²) algorithms like Bubble Sort and Selection Sort scale exponentially to perform over ${Math.floor(size * size / 2)} comparisons and swaps, resulting in severe CPU bottlenecks.`;
      }
      return `${bestAlgo} is recommended for this random dataset. It represents the lowest empirical CPU runtime of ${results[0]?.executionTimeMs} ms and a highly efficient operation count of ${results[0]?.comparisons} comparisons, making it ideal for standard memory storage.`;
    } else {
      // Searching
      if (bestAlgo === 'Interpolation Search') {
        return `Interpolation Search is recommended because the dataset is sorted and relatively uniform. In uniform arrays, Interpolation Search calculates probing indices via mathematical proximity rather than division, yielding near-optimal O(log log n) time complexity, requiring only ${results.find(r => r.algorithmName === 'Interpolation Search')?.comparisons} comparisons.`;
      }
      if (bestAlgo === 'Binary Search') {
        return `Binary Search is recommended as it guarantees steady O(log n) performance. Under size ${size}, Binary Search can isolate the target in at most ${Math.ceil(Math.log2(size))} comparisons by dividing the search scope in half during each iteration, completely bypassing Linear Search's O(n) scanning constraints.`;
      }
      return `${bestAlgo} is recommended based on empirical test results, performing the target acquisition in ${results[0]?.executionTimeMs} ms and only ${results[0]?.comparisons} comparisons.`;
    }
  };

  const bestAlgorithm = results[0]?.algorithmName || '';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Configuration Header Card */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-50 dark:border-slate-800/60 pb-5 gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Gauge className="w-5 h-5 text-indigo-500" />
              Algorithm Benchmark Dashboard
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run comparative load tests on sorting and searching mechanisms to explore asymptotic divergence.
            </p>
          </div>

          {/* Module Switcher Category */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => {
                setCategory('sorting');
                setHasRun(false);
                setResults([]);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${category === 'sorting' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              Sorting Modules
            </button>
            <button
              onClick={() => {
                setCategory('searching');
                setHasRun(false);
                setResults([]);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${category === 'searching' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              Searching Modules
            </button>
          </div>
        </div>

        {/* Configurations Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          
          {/* Dataset Size Option */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Dataset Size</label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              disabled={loading}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value={10}>10 elements</option>
              <option value={20}>20 elements</option>
              <option value={50}>50 elements</option>
              <option value={100}>100 elements</option>
              <option value={500}>500 elements</option>
              <option value={1000}>1000 elements (High-Load)</option>
            </select>
          </div>

          {/* Dataset Orientation / Distribution */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Data Property / Distribution</label>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as DatasetOrientation)}
              disabled={loading}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="random">Randomly Distributed</option>
              <option value="sorted">Already Sorted (Ordered)</option>
              <option value="reversed">Reversed Order (Descending)</option>
              <option value="duplicates">Heavy Duplicates (Uniform clusters)</option>
            </select>
          </div>

          {/* Search target input (Only if searching) */}
          {category === 'searching' ? (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Search Target Value</label>
              <input
                type="number"
                value={searchTarget}
                onChange={(e) => setSearchTarget(Number(e.target.value))}
                disabled={loading}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          ) : (
            <div className="hidden md:block" /> // empty column spacer
          )}

          {/* Run Suite Button */}
          <button
            onClick={runBenchmarkSuite}
            disabled={loading}
            className="w-full px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01] transition-all disabled:opacity-50 h-10 md:h-auto"
          >
            {loading ? (
              <>
                <Cpu className="w-4 h-4 animate-spin" /> Compiling Results...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" /> Execute Load Test
              </>
            )}
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4 shadow-sm">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-500">
            <Cpu className="w-8 h-8 animate-spin" />
          </div>
          <div className="text-center">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Executing Background Dry-Runs</h4>
            <p className="text-xs text-slate-400 mt-1">Running algorithms sequentially on the current configuration to collect performance metrics.</p>
          </div>
        </div>
      )}

      {/* Main Results Dashboard */}
      {hasRun && !loading && (
        <div className="space-y-8">
          
          {/* Smart Recommendation Engine Block */}
          <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col md:flex-row gap-5 items-start">
            <div className="p-3 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/10 shrink-0">
              <Award className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase font-mono tracking-wider">SMART DECISION ENGINE</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold uppercase">Size: {size}</span>
              </div>
              <h3 className="text-base md:text-lg font-black text-slate-800 dark:text-slate-100">
                Recommended: <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{bestAlgorithm}</span>
              </h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {getRecommendationExplanation(bestAlgorithm)}
              </p>
            </div>
          </div>

          {/* Leaderboard and Data Table (Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Leaderboard Ranking list (5 Cols) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Performance Ranking</h3>
                <p className="text-[10px] text-slate-400">From highly efficient to least efficient</p>
              </div>

              <div className="space-y-3">
                {results.map((res, i) => (
                  <div 
                    key={res.algorithmName}
                    className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                      i === 0 
                        ? 'bg-emerald-50/40 border-emerald-100/50 dark:bg-emerald-950/10 dark:border-emerald-800/30 text-slate-800 dark:text-white' 
                        : 'bg-slate-50/50 border-slate-100 dark:bg-slate-800/20 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full text-xs font-bold font-mono flex items-center justify-center ${
                        i === 0 ? 'bg-emerald-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-xs font-bold leading-tight">{res.algorithmName}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Complexity: {res.timeComplexity}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">{res.executionTimeMs} ms</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{res.comparisons} comp</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recharts Analytics Charts (7 Cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Execution Time Comparison</h3>
                <p className="text-[10px] text-slate-400">Measured CPU time in milliseconds (lower is better)</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="algorithmName" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, background: '#1e293b', color: '#fff' }} />
                    <Bar dataKey="executionTimeMs" name="Time (ms)" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                      {results.map((entry, index) => {
                        const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#f43f5e'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Green indicates fastest executed algorithm</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  <span>Other bars represent proportional runtime differences</span>
                </div>
              </div>
            </div>

          </div>

          {/* Operational Metrics Chart Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Comparisons Chart */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Comparisons Side-by-Side</h3>
                <p className="text-[10px] text-slate-400">Total logical comparisons performed during dataset execution (lower is better)</p>
              </div>

              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                    <XAxis dataKey="algorithmName" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, background: '#1e293b', color: '#fff' }} />
                    <Bar dataKey="comparisons" name="Comparisons" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                      {results.map((entry, index) => {
                        const colors = ['#8b5cf6', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#f43f5e'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Swaps Chart (Only if category is sorting) */}
            {category === 'sorting' ? (
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Swaps Side-by-Side</h3>
                  <p className="text-[10px] text-slate-400">Total element reorderings/swaps performed (lower is better)</p>
                </div>

                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" opacity={0.1} />
                      <XAxis dataKey="algorithmName" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                      <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                      <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, background: '#1e293b', color: '#fff' }} />
                      <Bar dataKey="swaps" name="Swaps" fill="#f59e0b" radius={[4, 4, 0, 0]}>
                        {results.map((entry, index) => {
                          const colors = ['#f59e0b', '#8b5cf6', '#10b981', '#3b82f6', '#ec4899', '#f43f5e'];
                          return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              // Spacer visual card for searching
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Space Complexity Reference</h3>
                  <p className="text-[10px] text-slate-400">Space limits dictate additional memory allocations during search operations</p>
                </div>

                <div className="space-y-3 pt-4">
                  {results.map((res) => (
                    <div key={res.algorithmName} className="flex items-center justify-between text-xs font-mono py-2 border-b border-slate-50 dark:border-slate-800/50">
                      <span className="text-slate-600 dark:text-slate-400 font-medium">{res.algorithmName}</span>
                      <span className="font-bold text-teal-600 dark:text-teal-400">{res.spaceComplexity}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5 leading-snug">
                  <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>All tested search algorithms operate under static O(1) auxiliary space, yielding zero additional overhead.</span>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {!hasRun && (
        <div className="flex flex-col items-center justify-center py-24 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border border-slate-100 dark:border-slate-800 text-center space-y-4">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-500">
            <Gauge className="w-8 h-8 animate-pulse" />
          </div>
          <div className="max-w-md">
            <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-200">Suite Ready for Execution</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
              Select a dataset size and distribution profile from the controls above, then click "Execute Load Test" to run the complete load sequence.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
