import { SortingAlgorithmName, AlgorithmComplexity, SortVisualizerStep } from '../types';

export const sortingComplexity: Record<SortingAlgorithmName, AlgorithmComplexity> = {
  'Bubble Sort': {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  'Selection Sort': {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  'Insertion Sort': {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  'Merge Sort': {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
  },
  'Quick Sort': {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
  },
  'Heap Sort': {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
  },
};

// 1. Bubble Sort Generator
export function* bubbleSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      yield {
        array: [...a],
        comparing: [j, j + 1],
        swapping: null,
        active: null,
        message: `Comparing Index ${j} (${a[j]}) & Index ${j + 1} (${a[j + 1]})`,
        comparisons,
        swaps,
      };

      if (a[j] > a[j + 1]) {
        const temp = a[j];
        a[j] = a[j + 1];
        a[j + 1] = temp;
        swaps++;
        yield {
          array: [...a],
          comparing: null,
          swapping: [j, j + 1],
          active: null,
          message: `Swapped Index ${j} and ${j + 1} (${a[j]} ↔ ${a[j + 1]})`,
          comparisons,
          swaps,
        };
      }
    }
  }

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Bubble Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}

// 2. Selection Sort Generator
export function* selectionSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: [i],
      message: `Set initial minimum at Index ${i} (${a[i]})`,
      comparisons,
      swaps,
    };

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      yield {
        array: [...a],
        comparing: [j, minIdx],
        swapping: null,
        active: [i],
        message: `Scan Index ${j} (${a[j]}) and compare with current min (${a[minIdx]})`,
        comparisons,
        swaps,
      };

      if (a[j] < a[minIdx]) {
        minIdx = j;
        yield {
          array: [...a],
          comparing: null,
          swapping: null,
          active: [i, minIdx],
          message: `New minimum found at Index ${minIdx} (${a[minIdx]})`,
          comparisons,
          swaps,
        };
      }
    }

    if (minIdx !== i) {
      const temp = a[i];
      a[i] = a[minIdx];
      a[minIdx] = temp;
      swaps++;
      yield {
        array: [...a],
        comparing: null,
        swapping: [i, minIdx],
        active: null,
        message: `Swap Index ${i} and ${minIdx} (${a[i]} ↔ ${a[minIdx]})`,
        comparisons,
        swaps,
      };
    }
  }

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Selection Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}

// 3. Insertion Sort Generator
export function* insertionSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;

    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: [i],
      message: `Picked key: ${key} at Index ${i}. Ready to insert.`,
      comparisons,
      swaps,
    };

    while (j >= 0) {
      comparisons++;
      yield {
        array: [...a],
        comparing: [j, j + 1],
        swapping: null,
        active: [i],
        message: `Compare key (${key}) with element at Index ${j} (${a[j]})`,
        comparisons,
        swaps,
      };

      if (a[j] > key) {
        a[j + 1] = a[j];
        swaps++;
        yield {
          array: [...a],
          comparing: null,
          swapping: [j, j + 1],
          active: null,
          message: `Shifted element at Index ${j} (${a[j]}) to Index ${j + 1}`,
          comparisons,
          swaps,
        };
        j--;
      } else {
        break;
      }
    }
    a[j + 1] = key;
    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: [j + 1],
      message: `Placed key ${key} at sorted position (Index ${j + 1})`,
      comparisons,
      swaps,
    };
  }

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Insertion Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}

// 4. Merge Sort Generator
export function* mergeSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  let comparisons = 0;
  let swaps = 0;

  // We define a nested generator and delegate to it
  function* mergeSortHelper(
    l: number,
    r: number
  ): Generator<SortVisualizerStep, void, unknown> {
    if (l < r) {
      const m = Math.floor((l + r) / 2);
      yield* mergeSortHelper(l, m);
      yield* mergeSortHelper(m + 1, r);
      yield* merge(l, m, r);
    }
  }

  function* merge(
    l: number,
    m: number,
    r: number
  ): Generator<SortVisualizerStep, void, unknown> {
    const leftArr = a.slice(l, m + 1);
    const rightArr = a.slice(m + 1, r + 1);
    
    let i = 0;
    let j = 0;
    let k = l;

    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: Array.from({ length: r - l + 1 }, (_, index) => l + index),
      message: `Merging segments [${l}...${m}] and [${m + 1}...${r}]`,
      comparisons,
      swaps,
    };

    while (i < leftArr.length && j < rightArr.length) {
      comparisons++;
      yield {
        array: [...a],
        comparing: [l + i, m + 1 + j],
        swapping: null,
        active: [k],
        message: `Compare ${leftArr[i]} and ${rightArr[j]}`,
        comparisons,
        swaps,
      };

      if (leftArr[i] <= rightArr[j]) {
        a[k] = leftArr[i];
        i++;
      } else {
        a[k] = rightArr[j];
        swaps++; // shifting counts as a structural swap metric
        j++;
      }
      
      yield {
        array: [...a],
        comparing: null,
        swapping: [k],
        active: null,
        message: `Placed ${a[k]} at Index ${k}`,
        comparisons,
        swaps,
      };
      k++;
    }

    while (i < leftArr.length) {
      a[k] = leftArr[i];
      yield {
        array: [...a],
        comparing: null,
        swapping: [k],
        active: null,
        message: `Merged remaining left element ${a[k]} at Index ${k}`,
        comparisons,
        swaps,
      };
      i++;
      k++;
    }

    while (j < rightArr.length) {
      a[k] = rightArr[j];
      yield {
        array: [...a],
        comparing: null,
        swapping: [k],
        active: null,
        message: `Merged remaining right element ${a[k]} at Index ${k}`,
        comparisons,
        swaps,
      };
      j++;
      k++;
    }
  }

  // Execute the recursive merge sort helper
  yield* mergeSortHelper(0, a.length - 1);

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Merge Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}

// 5. Quick Sort Generator
export function* quickSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  let comparisons = 0;
  let swaps = 0;

  function* quickSortHelper(
    low: number,
    high: number
  ): Generator<SortVisualizerStep, void, unknown> {
    if (low < high) {
      const pi = yield* partition(low, high);
      yield* quickSortHelper(low, pi - 1);
      yield* quickSortHelper(pi + 1, high);
    }
  }

  function* partition(
    low: number,
    high: number
  ): Generator<SortVisualizerStep, number, unknown> {
    const pivot = a[high];
    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: [high],
      message: `Selected pivot: ${pivot} at Index ${high}`,
      comparisons,
      swaps,
    };

    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      yield {
        array: [...a],
        comparing: [j, high],
        swapping: null,
        active: i >= low ? [i, j, high] : [j, high],
        message: `Compare element ${a[j]} at Index ${j} with pivot ${pivot}`,
        comparisons,
        swaps,
      };

      if (a[j] < pivot) {
        i++;
        const temp = a[i];
        a[i] = a[j];
        a[j] = temp;
        swaps++;
        yield {
          array: [...a],
          comparing: null,
          swapping: [i, j],
          active: null,
          message: `Swapped Index ${i} (${a[i]}) & Index ${j} (${a[j]}) as it's smaller than pivot`,
          comparisons,
          swaps,
        };
      }
    }

    const temp = a[i + 1];
    a[i + 1] = a[high];
    a[high] = temp;
    swaps++;
    
    yield {
      array: [...a],
      comparing: null,
      swapping: [i + 1, high],
      active: null,
      message: `Placed pivot ${pivot} at final sorted position at Index ${i + 1}`,
      comparisons,
      swaps,
    };

    return i + 1;
  }

  yield* quickSortHelper(0, a.length - 1);

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Quick Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}

// 6. Heap Sort Generator
export function* heapSortGenerator(
  arr: number[]
): Generator<SortVisualizerStep, SortVisualizerStep, unknown> {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  function* heapify(
    size: number,
    i: number
  ): Generator<SortVisualizerStep, void, unknown> {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    yield {
      array: [...a],
      comparing: null,
      swapping: null,
      active: [i],
      message: `Heapifying subtree rooted at Index ${i} (value: ${a[i]})`,
      comparisons,
      swaps,
    };

    if (l < size) {
      comparisons++;
      if (a[l] > a[largest]) {
        largest = l;
      }
    }

    if (r < size) {
      comparisons++;
      if (a[r] > a[largest]) {
        largest = r;
      }
    }

    if (largest !== i) {
      const temp = a[i];
      a[i] = a[largest];
      a[largest] = temp;
      swaps++;

      yield {
        array: [...a],
        comparing: null,
        swapping: [i, largest],
        active: null,
        message: `Swapped Index ${i} (${a[i]}) and Index ${largest} (${a[largest]}) to restore heap property`,
        comparisons,
        swaps,
      };

      yield* heapify(size, largest);
    }
  }

  // Build heap (rearrange array)
  yield {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Phase 1: Building Max Heap from the array',
    comparisons,
    swaps,
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(n, i);
  }

  yield {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Max Heap constructed. Phase 2: Extracting elements one by one',
    comparisons,
    swaps,
  };

  // One by one extract an element from heap
  for (let i = n - 1; i > 0; i--) {
    // Move current root to end
    const temp = a[0];
    a[0] = a[i];
    a[i] = temp;
    swaps++;

    yield {
      array: [...a],
      comparing: null,
      swapping: [0, i],
      active: null,
      message: `Swapped root ${a[i]} with end node ${a[0]} (placing maximum at sorted Index ${i})`,
      comparisons,
      swaps,
    };

    // call max heapify on the reduced heap
    yield* heapify(i, 0);
  }

  return {
    array: [...a],
    comparing: null,
    swapping: null,
    active: null,
    message: 'Heap Sort complete! Dataset sorted.',
    comparisons,
    swaps,
  };
}
