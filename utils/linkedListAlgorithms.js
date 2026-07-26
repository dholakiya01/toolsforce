let idCounter = 1000;
const nextId = () => {
  idCounter += 1;
  return idCounter;
};

function snap(list, active, message) {
  return { list: list.map((n) => ({ ...n })), active, message };
}

export function insertAtHead(list, value) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  steps.push(snap(working, [], `Inserting ${value} at the head`));
  working.unshift({ id: nextId(), value });
  steps.push(snap(working, [0], 'New node linked as head — it now points to the old head'));
  return steps;
}

export function insertAtTail(list, value) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  steps.push(snap(working, working.length ? [working.length - 1] : [], `Traversing to the last node to append ${value}`));
  working.push({ id: nextId(), value });
  steps.push(snap(working, [working.length - 1], 'New node appended — previous tail now points to it'));
  return steps;
}

export function insertAtIndex(list, value, index) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  const idx = Math.max(0, Math.min(index, working.length));
  for (let i = 0; i < idx; i += 1) {
    steps.push(snap(working, [i], `Traverse past node ${i} (${working[i]?.value})`));
  }
  working.splice(idx, 0, { id: nextId(), value });
  steps.push(snap(working, [idx], `Inserted ${value} at index ${idx} — pointers relinked`));
  return steps;
}

export function deleteAtHead(list) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  if (!working.length) {
    steps.push(snap(working, [], 'List is empty — nothing to delete'));
    return steps;
  }
  steps.push(snap(working, [0], `Removing head node (${working[0].value})`));
  working.shift();
  steps.push(snap(working, [], 'Head pointer now points to the second node'));
  return steps;
}

export function deleteAtTail(list) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  if (!working.length) {
    steps.push(snap(working, [], 'List is empty — nothing to delete'));
    return steps;
  }
  for (let i = 0; i < working.length - 1; i += 1) {
    steps.push(snap(working, [i], `Traverse to node ${i} (${working[i].value})`));
  }
  steps.push(snap(working, [working.length - 1], `Removing tail node (${working[working.length - 1].value})`));
  working.pop();
  steps.push(snap(working, working.length ? [working.length - 1] : [], 'New tail now points to null'));
  return steps;
}

export function deleteAtIndex(list, index) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  if (!working.length) {
    steps.push(snap(working, [], 'List is empty — nothing to delete'));
    return steps;
  }
  const idx = Math.max(0, Math.min(index, working.length - 1));
  for (let i = 0; i <= idx; i += 1) {
    steps.push(snap(working, [i], `Traverse to node ${i} (${working[i]?.value})`));
  }
  const removedValue = working[idx]?.value;
  working.splice(idx, 1);
  steps.push(snap(working, idx > 0 ? [idx - 1] : [], `Removed ${removedValue} at index ${idx} — pointers relinked`));
  return steps;
}

export function searchList(list, value) {
  const steps = [];
  const working = list.map((n) => ({ ...n }));
  for (let i = 0; i < working.length; i += 1) {
    steps.push({ ...snap(working, [i], `Check node ${i} (${working[i].value})`), found: null });
    if (working[i].value === value) {
      steps.push({ ...snap(working, [i], `Found ${value} at index ${i}!`), found: i });
      return steps;
    }
  }
  steps.push({ ...snap(working, [], `${value} was not found in the list`), found: -1 });
  return steps;
}

export function reverseList(list) {
  const steps = [];
  const arr = list.map((n) => ({ ...n }));
  steps.push(snap(arr, [], 'Starting reversal — walking the list and flipping each pointer'));
  const result = [];
  for (let i = 0; i < arr.length; i += 1) {
    result.unshift(arr[i]);
    steps.push(snap(result, [0], `Reversed through original index ${i} (${arr[i].value})`));
  }
  steps.push(snap(result, [], 'List fully reversed!'));
  return steps;
}