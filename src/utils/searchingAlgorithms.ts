import { SearchingAlgorithmName, AlgorithmComplexity } from '../types';

export const searchingComplexity: Record<SearchingAlgorithmName, AlgorithmComplexity> = {
  'Linear Search': {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
  },
  'Binary Search': {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
  },
  'Jump Search': {
    best: 'O(1)',
    average: 'O(√n)',
    worst: 'O(√n)',
    space: 'O(1)',
  },
  'Interpolation Search': {
    best: 'O(1)',
    average: 'O(log log n)',
    worst: 'O(n)',
    space: 'O(1)',
  },
};

export interface SearchStep {
  currentIndex: number | null;
  low: number | null;
  high: number | null;
  mid: number | null;
  comparisons: number;
  message: string;
  type: 'start' | 'check' | 'range' | 'mid' | 'found' | 'not_found';
}

// 1. Linear Search Generator
export function* linearSearchGenerator(
  arr: number[],
  target: number
): Generator<SearchStep, SearchStep, unknown> {
  let comparisons = 0;
  const n = arr.length;

  yield {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Starting Linear Search for target ${target} in an array of size ${n}.`,
    type: 'start',
  };

  for (let i = 0; i < n; i++) {
    comparisons++;
    yield {
      currentIndex: i,
      low: null,
      high: null,
      mid: null,
      comparisons,
      message: `Checking index ${i} (value: ${arr[i]}). Does it match target ${target}?`,
      type: 'check',
    };

    if (arr[i] === target) {
      return {
        currentIndex: i,
        low: null,
        high: null,
        mid: null,
        comparisons,
        message: `Found target ${target} at index ${i}!`,
        type: 'found',
      };
    }
  }

  return {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Target ${target} was not found in the array. Checked all ${n} elements.`,
    type: 'not_found',
  };
}

// 2. Binary Search Generator (Requires sorted array)
export function* binarySearchGenerator(
  arr: number[],
  target: number
): Generator<SearchStep, SearchStep, unknown> {
  let comparisons = 0;
  let low = 0;
  let high = arr.length - 1;

  yield {
    currentIndex: null,
    low,
    high,
    mid: null,
    comparisons,
    message: `Starting Binary Search for target ${target}. Search range: [${low} ... ${high}]`,
    type: 'start',
  };

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    yield {
      currentIndex: null,
      low,
      high,
      mid: null,
      comparisons,
      message: `Refined active range to indices ${low} through ${high}.`,
      type: 'range',
    };

    comparisons++;
    yield {
      currentIndex: null,
      low,
      high,
      mid,
      comparisons,
      message: `Calculate mid-point: index ${mid} (value: ${arr[mid]}). Comparing with target ${target}.`,
      type: 'mid',
    };

    if (arr[mid] === target) {
      return {
        currentIndex: mid,
        low,
        high,
        mid,
        comparisons,
        message: `Target ${target} found at mid-point index ${mid}!`,
        type: 'found',
      };
    }

    if (arr[mid] < target) {
      const oldLow = low;
      low = mid + 1;
      yield {
        currentIndex: null,
        low,
        high,
        mid: null,
        comparisons,
        message: `Since arr[mid] (${arr[mid]}) < ${target}, ignore left half. Shift low index from ${oldLow} to ${low}.`,
        type: 'check',
      };
    } else {
      const oldHigh = high;
      high = mid - 1;
      yield {
        currentIndex: null,
        low,
        high,
        mid: null,
        comparisons,
        message: `Since arr[mid] (${arr[mid]}) > ${target}, ignore right half. Shift high index from ${oldHigh} to ${high}.`,
        type: 'check',
      };
    }
  }

  return {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Target ${target} not found. Search boundaries crossed (low > high).`,
    type: 'not_found',
  };
}

// 3. Jump Search Generator (Requires sorted array)
export function* jumpSearchGenerator(
  arr: number[],
  target: number
): Generator<SearchStep, SearchStep, unknown> {
  let comparisons = 0;
  const n = arr.length;
  const step = Math.floor(Math.sqrt(n));
  let prev = 0;
  let current = step;

  yield {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Starting Jump Search for target ${target} with optimal jump step size m = √${n} ≈ ${step}.`,
    type: 'start',
  };

  // Finding the block where element is present (if it is present)
  comparisons++;
  yield {
    currentIndex: Math.min(current, n) - 1,
    low: prev,
    high: Math.min(current, n) - 1,
    mid: null,
    comparisons,
    message: `Checking end of first block: Index ${Math.min(current, n) - 1} (value: ${arr[Math.min(current, n) - 1]}).`,
    type: 'check',
  };

  while (arr[Math.min(current, n) - 1] < target) {
    prev = current;
    current += step;

    if (prev >= n) {
      return {
        currentIndex: null,
        low: null,
        high: null,
        mid: null,
        comparisons,
        message: `Jump step ${prev} is out of bounds. Element is not in array.`,
        type: 'not_found',
      };
    }

    comparisons++;
    yield {
      currentIndex: Math.min(current, n) - 1,
      low: prev,
      high: Math.min(current, n) - 1,
      mid: null,
      comparisons,
      message: `Target is greater than previous block. Jump to end of next block: Index ${Math.min(current, n) - 1} (value: ${arr[Math.min(current, n) - 1]}).`,
      type: 'check',
    };
  }

  yield {
    currentIndex: null,
    low: prev,
    high: Math.min(current, n) - 1,
    mid: null,
    comparisons,
    message: `Found matching block: range [${prev} ... ${Math.min(current, n) - 1}]. Commencing linear search backwards.`,
    type: 'range',
  };

  // Doing a linear search for target in block beginning with prev
  const limit = Math.min(current, n);
  for (let i = prev; i < limit; i++) {
    comparisons++;
    yield {
      currentIndex: i,
      low: prev,
      high: limit - 1,
      mid: null,
      comparisons,
      message: `Linear scanning inside block: Index ${i} (value: ${arr[i]}).`,
      type: 'check',
    };

    if (arr[i] === target) {
      return {
        currentIndex: i,
        low: prev,
        high: limit - 1,
        mid: i,
        comparisons,
        message: `Target ${target} found at index ${i}!`,
        type: 'found',
      };
    }
  }

  return {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Target ${target} not found within the selected block.`,
    type: 'not_found',
  };
}

// 4. Interpolation Search Generator (Requires sorted, ideally uniformly distributed array)
export function* interpolationSearchGenerator(
  arr: number[],
  target: number
): Generator<SearchStep, SearchStep, unknown> {
  let comparisons = 0;
  let low = 0;
  let high = arr.length - 1;

  yield {
    currentIndex: null,
    low,
    high,
    mid: null,
    comparisons,
    message: `Starting Interpolation Search for target ${target}. Range: [${low} ... ${high}]`,
    type: 'start',
  };

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    yield {
      currentIndex: null,
      low,
      high,
      mid: null,
      comparisons,
      message: `Active search boundaries: low = Index ${low} (${arr[low]}), high = Index ${high} (${arr[high]})`,
      type: 'range',
    };

    if (low === high) {
      comparisons++;
      if (arr[low] === target) {
        return {
          currentIndex: low,
          low,
          high,
          mid: low,
          comparisons,
          message: `Single element left. Target found at Index ${low}!`,
          type: 'found',
        };
      }
      break;
    }

    // Probing formula:
    // pos = low + [ (double)(high - low) / (arr[high] - arr[low]) ] * (x - arr[low])
    const rangeDiff = high - low;
    const valueDiff = arr[high] - arr[low];
    const targetDiff = target - arr[low];

    // Avoid division by zero
    if (valueDiff === 0) {
      comparisons++;
      if (arr[low] === target) {
        return {
          currentIndex: low,
          low,
          high,
          mid: low,
          comparisons,
          message: `Range values are uniform. Target matched at Index ${low}!`,
          type: 'found',
        };
      }
      break;
    }

    const pos = low + Math.floor((rangeDiff * targetDiff) / valueDiff);

    // Safety bounds check
    if (pos < low || pos > high) {
      break;
    }

    comparisons++;
    yield {
      currentIndex: null,
      low,
      high,
      mid: pos,
      comparisons,
      message: `Calculated probe Index using formula: low + [((high-low) * (target-arr[low])) / (arr[high]-arr[low])] → pos = ${pos} (value: ${arr[pos]})`,
      type: 'mid',
    };

    if (arr[pos] === target) {
      return {
        currentIndex: pos,
        low,
        high,
        mid: pos,
        comparisons,
        message: `Target found at probed position Index ${pos}!`,
        type: 'found',
      };
    }

    if (arr[pos] < target) {
      const oldLow = low;
      low = pos + 1;
      yield {
        currentIndex: null,
        low,
        high,
        mid: null,
        comparisons,
        message: `Since arr[pos] (${arr[pos]}) < ${target}, target lies in the upper subsegment. Set low = pos + 1 (${low}).`,
        type: 'check',
      };
    } else {
      const oldHigh = high;
      high = pos - 1;
      yield {
        currentIndex: null,
        low,
        high,
        mid: null,
        comparisons,
        message: `Since arr[pos] (${arr[pos]}) > ${target}, target lies in the lower subsegment. Set high = pos - 1 (${high}).`,
        type: 'check',
      };
    }
  }

  return {
    currentIndex: null,
    low: null,
    high: null,
    mid: null,
    comparisons,
    message: `Target ${target} was not found. Probe formula yielded boundaries out of dataset scope or target is out of array's range.`,
    type: 'not_found',
  };
}
