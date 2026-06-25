import { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  ShieldAlert, 
  Compass, 
  BookmarkCheck,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { sortingComplexity } from '../utils/sortingAlgorithms';
import { searchingComplexity } from '../utils/searchingAlgorithms';

interface ComplexityRecord {
  name: string;
  category: 'Sorting' | 'Searching';
  best: string;
  average: string;
  worst: string;
  space: string;
  explanation: string;
  optimalWhen: string;
  drawbacks: string;
}

export default function ComplexityReference() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Sorting' | 'Searching'>('All');
  const [expandedAlgo, setExpandedAlgo] = useState<string | null>(null);

  const complexities: ComplexityRecord[] = [
    // Sorting
    {
      name: 'Bubble Sort',
      category: 'Sorting',
      ...sortingComplexity['Bubble Sort'],
      explanation: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted.',
      optimalWhen: 'The array is already sorted or nearly fully sorted (where it achieves O(n) runtime).',
      drawbacks: 'Extremely slow for larger datasets due to its quadratic average/worst time complexity of O(n²).'
    },
    {
      name: 'Selection Sort',
      category: 'Sorting',
      ...sortingComplexity['Selection Sort'],
      explanation: 'Divides the input list into two parts: a sorted sublist at the left and an unsorted sublist at the right. It repeatedly finds the smallest element in the unsorted sublist and swaps it with the leftmost unsorted element.',
      optimalWhen: 'Auxiliary swap operations are extremely expensive. Selection Sort guarantees at most O(n) swaps.',
      drawbacks: 'Has an O(n²) time complexity even under optimal, fully sorted inputs because it always scans the entire remaining unsorted array.'
    },
    {
      name: 'Insertion Sort',
      category: 'Sorting',
      ...sortingComplexity['Insertion Sort'],
      explanation: 'Builds the final sorted array one item at a time by consuming one input element per repetition and growing a sorted list. At each iteration, it removes an element and inserts it into its correct place in the sorted sublist.',
      optimalWhen: 'The dataset is small or already nearly sorted. Often used as the base case for recursive hybrid sorts like Timsort.',
      drawbacks: 'Highly inefficient on large, random, or reversed datasets due to costly array element shifting operations.'
    },
    {
      name: 'Merge Sort',
      category: 'Sorting',
      ...sortingComplexity['Merge Sort'],
      explanation: 'A divide-and-conquer algorithm. It divides the unsorted list into n sublists, each containing one element, then repeatedly merges sublists to produce new sorted sublists until there is only one left.',
      optimalWhen: 'Consistent, guaranteed O(n log n) runtime performance is required under all dataset conditions, or when sorting linked lists.',
      drawbacks: 'Requires O(n) additional memory space to allocate sub-arrays during merges, making it less memory-efficient than in-place sorts.'
    },
    {
      name: 'Quick Sort',
      category: 'Sorting',
      ...sortingComplexity['Quick Sort'],
      explanation: 'A divide-and-conquer algorithm. It works by selecting a "pivot" element from the array and partitioning the other elements into two sub-arrays, according to whether they are less than or greater than the pivot.',
      optimalWhen: 'Sorting large, random datasets in-place where low memory usage and high cache-locality are important.',
      drawbacks: 'Worst-case performance degrades to quadratic O(n²) if the pivot choice repeatedly splits the array extremely unevenly (e.g., on already-sorted lists without randomization).'
    },
    {
      name: 'Heap Sort',
      category: 'Sorting',
      ...sortingComplexity['Heap Sort'],
      explanation: 'An in-place comparison sort that visualizes the elements as a binary heap tree. It builds a max heap from the array, repeatedly extracts the maximum element, and places it at the sorted end of the array.',
      optimalWhen: 'Sorting large datasets in-place with a guaranteed O(n log n) runtime without incurring Merge Sort\'s O(n) auxiliary memory overhead.',
      drawbacks: 'Has poor cache locality compared to Quick Sort because heap heapify operations jump frequently across memory boundaries.'
    },
    // Searching
    {
      name: 'Linear Search',
      category: 'Searching',
      ...searchingComplexity['Linear Search'],
      explanation: 'Sequentially checks each element of the list in order until a match is found or the entire list has been searched.',
      optimalWhen: 'The array is unsorted and extremely small, or when performing single-probes where sorting overhead is unjustified.',
      drawbacks: 'Extremely slow for larger datasets since its time complexity is linear O(n), requiring n operations in the worst case.'
    },
    {
      name: 'Binary Search',
      category: 'Searching',
      ...searchingComplexity['Binary Search'],
      explanation: 'Locates the position of a target value within a sorted array. It compares the target value to the middle element, ignoring half of the search range in each step.',
      optimalWhen: 'The dataset is already sorted and random memory lookups are fast.',
      drawbacks: 'Requires the dataset to be completely sorted beforehand, making single-use binary search on unsorted arrays slower than linear search due to sorting overhead.'
    },
    {
      name: 'Jump Search',
      category: 'Searching',
      ...searchingComplexity['Jump Search'],
      explanation: 'Searches sorted arrays by skipping fixed intervals of size √n to locate the target block, then performs a linear scan backwards in that specific block.',
      optimalWhen: 'The array is sorted, but jumping backward is significantly more expensive than stepping forward (e.g. on mechanical storage disks or single-linked streams).',
      drawbacks: 'Slightly slower than binary search since its average performance is O(√n) rather than logarithmic O(log n).'
    },
    {
      name: 'Interpolation Search',
      category: 'Searching',
      ...searchingComplexity['Interpolation Search'],
      explanation: 'An improved search for sorted, uniformly distributed datasets. It estimates the target\'s location by calculating its relative value positioning (similar to how humans look up names in phonebooks).',
      optimalWhen: 'The dataset is sorted and values are uniformly distributed (e.g., telephone directories or sequential account IDs).',
      drawbacks: 'Can degrade to linear O(n) performance if the dataset values are highly skewed, non-uniform, or exponentially distributed.'
    }
  ];

  // Filter lists
  const filteredComplexities = complexities.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const toggleExpand = (name: string) => {
    if (expandedAlgo === name) {
      setExpandedAlgo(null);
    } else {
      setExpandedAlgo(name);
    }
  };

  const getComplexityBadge = (notation: string) => {
    const low = ['O(1)', 'O(log n)', 'O(log log n)'];
    const mid = ['O(√n)', 'O(n log n)', 'O(log n)'];

    if (low.includes(notation)) {
      return 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/30';
    }
    if (mid.includes(notation) || notation.includes('log')) {
      return 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800/30';
    }
    return 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800/30';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Intro and Filters panel */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" />
            Asymptotic Complexity Cheat Sheet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A comprehensive reference of big-O notations, memory overhead limits, and execution paradigms.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search algorithm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-9 pr-4 py-2 w-48 sm:w-56 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          {/* Filter dropdown */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['All', 'Sorting', 'Searching'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${categoryFilter === cat ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/55 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/60 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-6 w-[20%]">Algorithm</th>
                <th className="py-3 px-4 w-[12%]">Category</th>
                <th className="py-3 px-4 text-center">Best-Case Time</th>
                <th className="py-3 px-4 text-center">Average-Case Time</th>
                <th className="py-3 px-4 text-center">Worst-Case Time</th>
                <th className="py-3 px-4 text-center">Space Complexity</th>
                <th className="py-3 px-6 text-right w-[10%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredComplexities.map((item) => {
                const isExpanded = expandedAlgo === item.name;
                return (
                  <>
                    <tr 
                      key={item.name}
                      onClick={() => toggleExpand(item.name)}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 cursor-pointer transition-colors text-slate-800 dark:text-slate-200"
                    >
                      {/* Name with tag */}
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${item.category === 'Sorting' ? 'bg-blue-500' : 'bg-purple-500'}`} />
                        {item.name}
                      </td>

                      {/* Category tag */}
                      <td className="py-4 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.category === 'Sorting' 
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' 
                            : 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400'
                        }`}>
                          {item.category}
                        </span>
                      </td>

                      {/* Best Case */}
                      <td className="py-4 px-4 text-center">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${getComplexityBadge(item.best)}`}>
                          {item.best}
                        </span>
                      </td>

                      {/* Average Case */}
                      <td className="py-4 px-4 text-center">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${getComplexityBadge(item.average)}`}>
                          {item.average}
                        </span>
                      </td>

                      {/* Worst Case */}
                      <td className="py-4 px-4 text-center">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${getComplexityBadge(item.worst)}`}>
                          {item.worst}
                        </span>
                      </td>

                      {/* Space Complexity */}
                      <td className="py-4 px-4 text-center">
                        <span className="font-mono font-semibold text-teal-600 dark:text-teal-400">
                          {item.space}
                        </span>
                      </td>

                      {/* Expand Action */}
                      <td className="py-4 px-6 text-right">
                        <button className="p-1 rounded bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Educational panel */}
                    {isExpanded && (
                      <tr className="bg-slate-50/50 dark:bg-slate-800/10">
                        <td colSpan={7} className="py-5 px-8 border-t border-slate-100 dark:border-slate-800/40">
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs"
                          >
                            {/* Concept Core */}
                            <div className="space-y-2">
                              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <Compass className="w-4 h-4 text-blue-500" />
                                Operational Concept
                              </h4>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
                                {item.explanation}
                              </p>
                            </div>

                            {/* Ideal Scenarios */}
                            <div className="space-y-2">
                              <h4 className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                <Zap className="w-4 h-4" />
                                Optimal Conditions
                              </h4>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
                                {item.optimalWhen}
                              </p>
                            </div>

                            {/* Vulnerabilities */}
                            <div className="space-y-2">
                              <h4 className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4" />
                                Pitfalls & Drawbacks
                              </h4>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
                                {item.drawbacks}
                              </p>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}

              {filteredComplexities.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No algorithms found matching "{searchQuery}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
