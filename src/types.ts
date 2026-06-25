export enum AlgorithmType {
  SORTING = 'sorting',
  SEARCHING = 'searching',
}

export type SortingAlgorithmName = 'Bubble Sort' | 'Selection Sort' | 'Insertion Sort' | 'Merge Sort' | 'Quick Sort' | 'Heap Sort';
export type SearchingAlgorithmName = 'Linear Search' | 'Binary Search' | 'Jump Search' | 'Interpolation Search';

export interface AlgorithmComplexity {
  best: string;
  average: string;
  worst: string;
  space: string;
}

export interface SortingMetrics {
  comparisons: number;
  swaps: number;
  executionTimeMs: number;
}

export interface SearchingMetrics {
  comparisons: number;
  executionTimeMs: number;
}

export interface BenchmarkResult {
  algorithmName: string;
  executionTimeMs: number;
  comparisons: number;
  swaps?: number; // only applicable for sorting
  spaceComplexity: string;
  timeComplexity: string;
}

export interface SearchVisualizerStep {
  index: number;
  type: 'check' | 'found' | 'not-found' | 'range' | 'mid';
  message: string;
}

export interface SortVisualizerStep {
  array: number[];
  comparing: number[] | null;
  swapping: number[] | null;
  active: number[] | null;
  message: string;
  comparisons: number;
  swaps: number;
}
