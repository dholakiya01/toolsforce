let idCounter = 2000;
const nextId = () => {
  idCounter += 1;
  return idCounter;
};

function cloneTree(node) {
  if (!node) return null;
  return { id: node.id, value: node.value, left: cloneTree(node.left), right: cloneTree(node.right) };
}

function snap(root, active, message) {
  return { root: cloneTree(root), active, message };
}

// Returns { steps, root } — insert both narrates the traversal/placement AND
// hands back the new persisted tree, since (unlike sorting) a tree is a
// structure the user keeps building on across multiple operations.
export function insertBST(root, value) {
  const steps = [];
  let working = cloneTree(root);
  steps.push(snap(working, [], `Inserting ${value}`));

  if (!working) {
    working = { id: nextId(), value, left: null, right: null };
    steps.push(snap(working, [working.id], `Tree was empty — ${value} becomes the root`));
    return { steps, root: working };
  }

  let current = working;
  for (;;) {
    steps.push(snap(working, [current.id], `Compare ${value} with ${current.value}`));
    if (value < current.value) {
      if (!current.left) {
        current.left = { id: nextId(), value, left: null, right: null };
        steps.push(snap(working, [current.left.id], `${value} < ${current.value} — insert as left child`));
        break;
      }
      current = current.left;
    } else if (value > current.value) {
      if (!current.right) {
        current.right = { id: nextId(), value, left: null, right: null };
        steps.push(snap(working, [current.right.id], `${value} > ${current.value} — insert as right child`));
        break;
      }
      current = current.right;
    } else {
      steps.push(snap(working, [current.id], `${value} already exists — no duplicate inserted`));
      break;
    }
  }
  return { steps, root: working };
}

export function searchBST(root, value) {
  const steps = [];
  let current = root;
  while (current) {
    steps.push(snap(root, [current.id], `Compare ${value} with ${current.value}`));
    if (value === current.value) {
      steps.push({ ...snap(root, [current.id], `Found ${value}!`), found: current.id });
      return steps;
    }
    current = value < current.value ? current.left : current.right;
  }
  steps.push({ ...snap(root, [], `${value} was not found in the tree`), found: null });
  return steps;
}

export function inorderTraversal(root) {
  const steps = [];
  const visited = [];
  function walk(node) {
    if (!node) return;
    walk(node.left);
    visited.push(node.value);
    steps.push({ ...snap(root, [node.id], `Visit ${node.value} (inorder: left, node, right)`), visited: [...visited] });
    walk(node.right);
  }
  walk(root);
  steps.push({ ...snap(root, [], `Inorder traversal complete: ${visited.join(', ')}`), visited });
  return steps;
}

export function preorderTraversal(root) {
  const steps = [];
  const visited = [];
  function walk(node) {
    if (!node) return;
    visited.push(node.value);
    steps.push({ ...snap(root, [node.id], `Visit ${node.value} (preorder: node, left, right)`), visited: [...visited] });
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  steps.push({ ...snap(root, [], `Preorder traversal complete: ${visited.join(', ')}`), visited });
  return steps;
}

export function postorderTraversal(root) {
  const steps = [];
  const visited = [];
  function walk(node) {
    if (!node) return;
    walk(node.left);
    walk(node.right);
    visited.push(node.value);
    steps.push({ ...snap(root, [node.id], `Visit ${node.value} (postorder: left, right, node)`), visited: [...visited] });
  }
  walk(root);
  steps.push({ ...snap(root, [], `Postorder traversal complete: ${visited.join(', ')}`), visited });
  return steps;
}

export function levelOrderTraversal(root) {
  const steps = [];
  const visited = [];
  if (!root) {
    steps.push({ ...snap(root, [], 'Tree is empty'), visited });
    return steps;
  }
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    visited.push(node.value);
    steps.push({ ...snap(root, [node.id], `Visit ${node.value} (level order)`), visited: [...visited] });
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  steps.push({ ...snap(root, [], `Level-order traversal complete: ${visited.join(', ')}`), visited });
  return steps;
}

// In-order-rank-by-depth layout — a standard trick for drawing a BST without
// overlapping nodes: x = position in an in-order walk, y = depth.
export function layoutTree(root) {
  const positions = new Map();
  let counter = 0;
  function assign(node, depth) {
    if (!node) return;
    assign(node.left, depth + 1);
    positions.set(node.id, { x: counter, y: depth });
    counter += 1;
    assign(node.right, depth + 1);
  }
  assign(root, 0);
  return positions;
}