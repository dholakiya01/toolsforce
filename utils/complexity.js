export const COMPLEXITY = {
  bubble: { name: 'Bubble Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  selection: { name: 'Selection Sort', best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  insertion: { name: 'Insertion Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  quick: { name: 'Quick Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
  merge: { name: 'Merge Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  linear: { name: 'Linear Search', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  binary: { name: 'Binary Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
  insert: { name: 'Array Insert', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  delete: { name: 'Array Delete', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  'stack-push': { name: 'Stack Push', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  'stack-pop': { name: 'Stack Pop', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  'stack-peek': { name: 'Stack Peek', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  'queue-enqueue': { name: 'Queue Enqueue', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  'queue-dequeue': { name: 'Queue Dequeue', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  'queue-peek': { name: 'Queue Peek (Front)', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
};

export const COMPLEXITY_TABLE_ORDER = [
  'bubble', 'selection', 'insertion', 'quick', 'merge',
  'linear', 'binary', 'insert', 'delete',
  'stack-push', 'stack-pop', 'stack-peek',
  'queue-enqueue', 'queue-dequeue', 'queue-peek',
];