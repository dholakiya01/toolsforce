const clone = (a) => [...a];
const rangeTo = (i) => Array.from({ length: i }, (_, k) => k);
const fullRange = (n) => Array.from({ length: n }, (_, k) => k);

function step(array, active = [], swapped = [], sorted = [], message = '') {
  return { array: clone(array), active, swapped, sorted, message };
}

// ---------------------------------------------------------------- Sorting --

export function bubbleSort(input) {
  const a = clone(input);
  const n = a.length;
  const steps = [step(a, [], [], [], 'Starting Bubble Sort')];
  const sortedIdx = new Set();

  for (let i = 0; i < n - 1; i += 1) {
    for (let j = 0; j < n - i - 1; j += 1) {
      steps.push(step(a, [j, j + 1], [], [...sortedIdx], `Compare index ${j} (${a[j]}) and ${j + 1} (${a[j + 1]})`));
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push(step(a, [], [j, j + 1], [...sortedIdx], `Swap — ${a[j]} moves before ${a[j + 1]}`));
      }
    }
    sortedIdx.add(n - 1 - i);
  }
  sortedIdx.add(0);
  steps.push(step(a, [], [], fullRange(n), 'Array is sorted!'));
  return steps;
}

export function selectionSort(input) {
  const a = clone(input);
  const n = a.length;
  const steps = [step(a, [], [], [], 'Starting Selection Sort')];

  for (let i = 0; i < n - 1; i += 1) {
    let minIdx = i;
    steps.push(step(a, [i], [], rangeTo(i), `Assume index ${i} (${a[i]}) is the minimum`));
    for (let j = i + 1; j < n; j += 1) {
      steps.push(step(a, [minIdx, j], [], rangeTo(i), `Compare current min (${a[minIdx]}) with index ${j} (${a[j]})`));
      if (a[j] < a[minIdx]) {
        minIdx = j;
        steps.push(step(a, [minIdx], [], rangeTo(i), `New minimum found: ${a[minIdx]}`));
      }
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push(step(a, [], [i, minIdx], rangeTo(i), `Swapped ${a[i]} into position ${i}`));
    }
  }
  steps.push(step(a, [], [], fullRange(n), 'Array is sorted!'));
  return steps;
}

export function insertionSort(input) {
  const a = clone(input);
  const n = a.length;
  const steps = [step(a, [], [], n ? [0] : [], 'Starting Insertion Sort — first element is trivially sorted')];

  for (let i = 1; i < n; i += 1) {
    let j = i;
    steps.push(step(a, [i], [], rangeTo(i), `Consider index ${i} (${a[i]}) for insertion`));
    while (j > 0 && a[j - 1] > a[j]) {
      steps.push(step(a, [j - 1, j], [], rangeTo(i), `${a[j]} < ${a[j - 1]}, shift left`));
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      j -= 1;
      steps.push(step(a, [j], [], rangeTo(i), `Moved to index ${j}`));
    }
  }
  steps.push(step(a, [], [], fullRange(n), 'Array is sorted!'));
  return steps;
}

export function quickSort(input) {
  const a = clone(input);
  const n = a.length;
  const steps = [step(a, [], [], [], 'Starting Quick Sort')];
  const sorted = new Set();

  function partition(low, high) {
    const pivot = a[high];
    steps.push({ ...step(a, [high], [], Array.from(sorted), `Pivot chosen: ${pivot} (index ${high})`), pivot: high });
    let i = low - 1;
    for (let j = low; j < high; j += 1) {
      steps.push({ ...step(a, [j, high], [], Array.from(sorted), `Compare ${a[j]} with pivot ${pivot}`), pivot: high });
      if (a[j] < pivot) {
        i += 1;
        [a[i], a[j]] = [a[j], a[i]];
        steps.push({ ...step(a, [], [i, j], Array.from(sorted), `${a[i]} < pivot, swap into position ${i}`), pivot: high });
      }
    }
    [a[i + 1], a[high]] = [a[high], a[i + 1]];
    steps.push(step(a, [], [i + 1, high], Array.from(sorted), `Pivot placed at index ${i + 1}`));
    sorted.add(i + 1);
    return i + 1;
  }

  function run(low, high) {
    if (low < high) {
      const pi = partition(low, high);
      run(low, pi - 1);
      run(pi + 1, high);
    } else if (low === high) {
      sorted.add(low);
    }
  }

  run(0, n - 1);
  steps.push(step(a, [], [], fullRange(n), 'Array is sorted!'));
  return steps;
}

export function mergeSort(input) {
  const a = clone(input);
  const n = a.length;
  const steps = [step(a, [], [], [], 'Starting Merge Sort')];

  function merge(l, m, r) {
    const left = a.slice(l, m + 1);
    const right = a.slice(m + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;
    while (i < left.length && j < right.length) {
      steps.push(step(a, [l + i, m + 1 + j], [], [], `Compare ${left[i]} and ${right[j]}`));
      if (left[i] <= right[j]) {
        a[k] = left[i];
        i += 1;
      } else {
        a[k] = right[j];
        j += 1;
      }
      steps.push(step(a, [k], [], [], `Placed ${a[k]} at index ${k}`));
      k += 1;
    }
    while (i < left.length) {
      a[k] = left[i];
      steps.push(step(a, [k], [], [], `Placed ${a[k]} at index ${k}`));
      i += 1;
      k += 1;
    }
    while (j < right.length) {
      a[k] = right[j];
      steps.push(step(a, [k], [], [], `Placed ${a[k]} at index ${k}`));
      j += 1;
      k += 1;
    }
  }

  function run(l, r) {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    run(l, m);
    run(m + 1, r);
    merge(l, m, r);
  }

  run(0, n - 1);
  steps.push(step(a, [], [], fullRange(n), 'Array is sorted!'));
  return steps;
}

// --------------------------------------------------------------- Searching --

export function linearSearch(input, target) {
  const a = clone(input);
  const steps = [{ ...step(a, [], [], [], `Searching for ${target}`), found: null }];

  for (let i = 0; i < a.length; i += 1) {
    steps.push({ ...step(a, [i], [], [], `Check index ${i} (${a[i]})`), found: null });
    if (a[i] === target) {
      steps.push({ ...step(a, [], [], [], `Found ${target} at index ${i}!`), found: i });
      return steps;
    }
  }
  steps.push({ ...step(a, [], [], [], `${target} was not found`), found: -1 });
  return steps;
}

export function binarySearch(input, target) {
  const a = clone(input).sort((x, y) => x - y);
  const steps = [{ ...step(a, [], [], [], `Array sorted for binary search. Searching for ${target}`), found: null }];
  let lo = 0;
  let hi = a.length - 1;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps.push({ ...step(a, [mid], [], [], `Check middle index ${mid} (${a[mid]})`), found: null });
    if (a[mid] === target) {
      steps.push({ ...step(a, [], [], [], `Found ${target} at index ${mid}!`), found: mid });
      return steps;
    }
    if (a[mid] < target) {
      steps.push({ ...step(a, [], [], [], `${a[mid]} < ${target} — search the right half`), found: null });
      lo = mid + 1;
    } else {
      steps.push({ ...step(a, [], [], [], `${a[mid]} > ${target} — search the left half`), found: null });
      hi = mid - 1;
    }
  }
  steps.push({ ...step(a, [], [], [], `${target} was not found`), found: -1 });
  return steps;
}

// --------------------------------------------------------- Array operations --

export function arrayInsert(input, value, index) {
  const a = clone(input);
  const idx = Math.max(0, Math.min(index, a.length));
  const steps = [step(a, [], [], [], `Inserting ${value} at index ${idx}`)];

  for (let i = a.length; i > idx; i -= 1) {
    a[i] = a[i - 1];
    steps.push(step(a, [i, i - 1], [], [], `Shift ${a[i]} right to index ${i}`));
  }
  a[idx] = value;
  steps.push(step(a, [idx], [], [], `Placed ${value} at index ${idx}`));
  return steps;
}

export function arrayDelete(input, index) {
  const a = clone(input);
  const idx = Math.max(0, Math.min(index, a.length - 1));
  const steps = [step(a, [idx], [], [], `Deleting element at index ${idx} (${a[idx]})`)];

  for (let i = idx; i < a.length - 1; i += 1) {
    a[i] = a[i + 1];
    steps.push(step(a, [i, i + 1], [], [], `Shift ${a[i]} left to index ${i}`));
  }
  a.pop();
  steps.push(step(a, [], [], [], 'Array after deletion'));
  return steps;
}
