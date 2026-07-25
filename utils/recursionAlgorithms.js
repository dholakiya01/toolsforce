function makeStep(stack, message) {
  return { stack: stack.map((f) => ({ ...f })), message };
}

export const RECURSION_COMPLEXITY = {
  factorial: { time: 'O(n)', space: 'O(n)' },
  fibonacci: { time: 'O(2ⁿ)', space: 'O(n)' },
  sumDigits: { time: 'O(log n)', space: 'O(log n)' },
  power: { time: 'O(n)', space: 'O(n)' },
  gcd: { time: 'O(log(min(a,b)))', space: 'O(log(min(a,b)))' },
};

export function factorialSteps(n) {
  const steps = [];
  const stack = [];
  let counter = 0;

  function call(k) {
    counter += 1;
    const frame = { id: counter, label: `factorial(${k})`, status: 'active' };
    stack.push(frame);
    steps.push(makeStep(stack, `Call factorial(${k})`));

    let result;
    if (k <= 1) {
      result = 1;
      steps.push(makeStep(stack, `Base case reached: factorial(${k}) = 1`));
    } else {
      result = k * call(k - 1);
    }

    frame.status = 'returning';
    frame.result = result;
    steps.push(makeStep(stack, `factorial(${k}) returns ${result}`));
    stack.pop();
    return result;
  }

  const finalResult = call(n);
  steps.push(makeStep([], `Done — factorial(${n}) = ${finalResult}`));
  return steps;
}

export function fibonacciSteps(n) {
  const steps = [];
  const stack = [];
  let counter = 0;

  function call(k) {
    counter += 1;
    const frame = { id: counter, label: `fib(${k})`, status: 'active' };
    stack.push(frame);
    steps.push(makeStep(stack, `Call fib(${k})`));

    let result;
    if (k <= 1) {
      result = k;
      steps.push(makeStep(stack, `Base case: fib(${k}) = ${k}`));
    } else {
      const left = call(k - 1);
      const right = call(k - 2);
      result = left + right;
    }

    frame.status = 'returning';
    frame.result = result;
    steps.push(makeStep(stack, `fib(${k}) returns ${result}`));
    stack.pop();
    return result;
  }

  const finalResult = call(n);
  steps.push(makeStep([], `Done — fib(${n}) = ${finalResult}`));
  return steps;
}

export function sumDigitsSteps(n) {
  const steps = [];
  const stack = [];
  let counter = 0;

  function call(k) {
    counter += 1;
    const frame = { id: counter, label: `sumDigits(${k})`, status: 'active' };
    stack.push(frame);
    steps.push(makeStep(stack, `Call sumDigits(${k})`));

    let result;
    if (k < 10) {
      result = k;
      steps.push(makeStep(stack, `Base case: sumDigits(${k}) = ${k}`));
    } else {
      result = (k % 10) + call(Math.floor(k / 10));
    }

    frame.status = 'returning';
    frame.result = result;
    steps.push(makeStep(stack, `sumDigits(${k}) returns ${result}`));
    stack.pop();
    return result;
  }

  const finalResult = call(Math.abs(n));
  steps.push(makeStep([], `Done — sumDigits(${n}) = ${finalResult}`));
  return steps;
}

export function powerSteps(base, exp) {
  const steps = [];
  const stack = [];
  let counter = 0;

  function call(e) {
    counter += 1;
    const frame = { id: counter, label: `power(${base}, ${e})`, status: 'active' };
    stack.push(frame);
    steps.push(makeStep(stack, `Call power(${base}, ${e})`));

    let result;
    if (e === 0) {
      result = 1;
      steps.push(makeStep(stack, `Base case: power(${base}, 0) = 1`));
    } else {
      result = base * call(e - 1);
    }

    frame.status = 'returning';
    frame.result = result;
    steps.push(makeStep(stack, `power(${base}, ${e}) returns ${result}`));
    stack.pop();
    return result;
  }

  const finalResult = call(exp);
  steps.push(makeStep([], `Done — ${base}^${exp} = ${finalResult}`));
  return steps;
}

export function gcdSteps(a, b) {
  const steps = [];
  const stack = [];
  let counter = 0;

  function call(x, y) {
    counter += 1;
    const frame = { id: counter, label: `gcd(${x}, ${y})`, status: 'active' };
    stack.push(frame);
    steps.push(makeStep(stack, `Call gcd(${x}, ${y})`));

    let result;
    if (y === 0) {
      result = x;
      steps.push(makeStep(stack, `Base case: gcd(${x}, 0) = ${x}`));
    } else {
      result = call(y, x % y);
    }

    frame.status = 'returning';
    frame.result = result;
    steps.push(makeStep(stack, `gcd(${x}, ${y}) returns ${result}`));
    stack.pop();
    return result;
  }

  const finalResult = call(a, b);
  steps.push(makeStep([], `Done — gcd(${a}, ${b}) = ${finalResult}`));
  return steps;
}