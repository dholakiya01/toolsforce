"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Preset Examples ──────────────────────────────────────────────────────────

const PRESETS = [
    {
        id: "settimeout-basic",
        label: "setTimeout Basics",
        code: `console.log('Start');

setTimeout(function cb() {
  console.log('Timeout callback');
}, 1000);

console.log('End');`,
        steps: [
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "main", label: "main()" },
                explanation: "The script begins. A global execution context 'main()' is pushed onto the Call Stack.",
                log: null,
            },
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "log1", label: "console.log('Start')" },
                explanation: "console.log('Start') is pushed onto the Call Stack and executes immediately.",
                log: "Start",
            },
            {
                line: 1,
                action: "pop",
                target: "callstack",
                item: { id: "log1" },
                explanation: "console.log('Start') finishes and is popped off the Call Stack.",
                log: null,
            },
            {
                line: 3,
                action: "push",
                target: "callstack",
                item: { id: "st1", label: "setTimeout(cb, 1000)" },
                explanation: "setTimeout is called. JavaScript hands the timer off to the Web APIs environment.",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "callstack",
                to: "webapis",
                item: { id: "timer1", label: "Timer (1000ms)" },
                explanation: "setTimeout is popped off the stack. The browser's Web API takes over and starts a 1000ms timer. JavaScript doesn't wait — it moves on immediately.",
                log: null,
            },
            {
                line: 7,
                action: "push",
                target: "callstack",
                item: { id: "log2", label: "console.log('End')" },
                explanation: "console.log('End') is pushed and executes. Notice the timer is still running in Web APIs!",
                log: "End",
            },
            {
                line: 7,
                action: "pop",
                target: "callstack",
                item: { id: "log2" },
                explanation: "console.log('End') is done and popped off.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "main" },
                explanation: "main() is done. The Call Stack is now empty. The event loop is watching…",
                log: null,
            },
            {
                line: null,
                action: "move",
                from: "webapis",
                to: "taskqueue",
                item: { id: "cb1", label: "cb()" },
                explanation: "The 1000ms timer expires! The Web API moves the callback 'cb()' into the Task Queue. The event loop sees the Call Stack is empty.",
                log: null,
            },
            {
                line: 4,
                action: "move",
                from: "taskqueue",
                to: "callstack",
                item: { id: "cb1", label: "cb()" },
                explanation: "The event loop picks 'cb()' from the Task Queue and pushes it onto the Call Stack to execute.",
                log: null,
            },
            {
                line: 5,
                action: "push",
                target: "callstack",
                item: { id: "log3", label: "console.log('Timeout callback')" },
                explanation: "Inside cb(), console.log('Timeout callback') is pushed and executes.",
                log: "Timeout callback",
            },
            {
                line: 5,
                action: "pop",
                target: "callstack",
                item: { id: "log3" },
                explanation: "console.log done, popped off.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "cb1" },
                explanation: "cb() finishes and is popped. The Call Stack is empty again. Execution complete! ✅",
                log: null,
            },
        ],
    },
    {
        id: "promise-basic",
        label: "Promise & .then()",
        code: `console.log('A');

Promise.resolve('data')
  .then(function onFulfilled(val) {
    console.log('B:', val);
  });

console.log('C');`,
        steps: [
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "main", label: "main()" },
                explanation: "Script starts. Global context pushed onto the Call Stack.",
                log: null,
            },
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "logA", label: "console.log('A')" },
                explanation: "console.log('A') is synchronous — it executes immediately.",
                log: "A",
            },
            {
                line: 1,
                action: "pop",
                target: "callstack",
                item: { id: "logA" },
                explanation: "console.log('A') done, popped off.",
                log: null,
            },
            {
                line: 3,
                action: "push",
                target: "callstack",
                item: { id: "pr1", label: "Promise.resolve('data')" },
                explanation: "Promise.resolve() creates an already-resolved Promise. The .then() callback is scheduled as a microtask — not run yet.",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "callstack",
                to: "microtask",
                item: { id: "mt1", label: "onFulfilled('data')" },
                explanation: "Since the Promise is already resolved, the .then() callback goes straight into the Microtask Queue. This has higher priority than the Task Queue.",
                log: null,
            },
            {
                line: 8,
                action: "push",
                target: "callstack",
                item: { id: "logC", label: "console.log('C')" },
                explanation: "JavaScript continues synchronously. console.log('C') runs next — the microtask queue hasn't been processed yet!",
                log: "C",
            },
            {
                line: 8,
                action: "pop",
                target: "callstack",
                item: { id: "logC" },
                explanation: "console.log('C') done.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "main" },
                explanation: "main() finishes. Call Stack is empty. The event loop checks the Microtask Queue first — it finds onFulfilled waiting!",
                log: null,
            },
            {
                line: 4,
                action: "move",
                from: "microtask",
                to: "callstack",
                item: { id: "mt1", label: "onFulfilled('data')" },
                explanation: "The event loop drains the Microtask Queue before touching the Task Queue. onFulfilled is pushed onto the Call Stack.",
                log: null,
            },
            {
                line: 5,
                action: "push",
                target: "callstack",
                item: { id: "logB", label: "console.log('B:', val)" },
                explanation: "Inside onFulfilled, console.log executes with the resolved value.",
                log: "B: data",
            },
            {
                line: 5,
                action: "pop",
                target: "callstack",
                item: { id: "logB" },
                explanation: "console.log done.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "mt1" },
                explanation: "onFulfilled completes. Microtask Queue is now empty. Execution complete! ✅\n\nKey insight: Output order was A → C → B because Promises schedule microtasks, not immediate execution.",
                log: null,
            },
        ],
    },
    {
        id: "mixed",
        label: "setTimeout vs Promise",
        code: `console.log('1: Start');

setTimeout(function taskCb() {
  console.log('4: setTimeout');
}, 0);

Promise.resolve()
  .then(function microCb() {
    console.log('3: Promise');
  });

console.log('2: End');`,
        steps: [
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "main", label: "main()" },
                explanation: "Script starts. This example is the classic interview question: what order do the logs appear?",
                log: null,
            },
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "log1", label: "console.log('1: Start')" },
                explanation: "Synchronous. Runs immediately.",
                log: "1: Start",
            },
            {
                line: 1,
                action: "pop",
                target: "callstack",
                item: { id: "log1" },
                explanation: "Popped off.",
                log: null,
            },
            {
                line: 3,
                action: "push",
                target: "callstack",
                item: { id: "st1", label: "setTimeout(taskCb, 0)" },
                explanation: "setTimeout with 0ms delay — but this does NOT mean 'run immediately'. It means: move to Task Queue after at least 0ms.",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "callstack",
                to: "webapis",
                item: { id: "timer1", label: "Timer (0ms)" },
                explanation: "The Web API picks up the timer. Even at 0ms, the callback must go through the Task Queue.",
                log: null,
            },
            {
                line: 7,
                action: "push",
                target: "callstack",
                item: { id: "pr1", label: "Promise.resolve()" },
                explanation: "Promise.resolve() is called. Its .then() callback will be scheduled as a microtask.",
                log: null,
            },
            {
                line: 7,
                action: "move",
                from: "callstack",
                to: "microtask",
                item: { id: "mt1", label: "microCb()" },
                explanation: "microCb is queued in the Microtask Queue. The timer has probably already expired — but taskCb is in the Task Queue.",
                log: null,
            },
            {
                line: 12,
                action: "push",
                target: "callstack",
                item: { id: "log2", label: "console.log('2: End')" },
                explanation: "Synchronous. Runs now.",
                log: "2: End",
            },
            {
                line: 12,
                action: "pop",
                target: "callstack",
                item: { id: "log2" },
                explanation: "Popped off.",
                log: null,
            },
            {
                line: null,
                action: "move",
                from: "webapis",
                to: "taskqueue",
                item: { id: "tcb1", label: "taskCb()" },
                explanation: "Timer expires. taskCb() moves to the Task Queue. Now we have: Microtask Queue = [microCb], Task Queue = [taskCb].",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "main" },
                explanation: "main() is done. Call Stack empty. Event loop checks Microtask Queue FIRST — it has microCb waiting!",
                log: null,
            },
            {
                line: 8,
                action: "move",
                from: "microtask",
                to: "callstack",
                item: { id: "mt1", label: "microCb()" },
                explanation: "Microtasks take priority over tasks. microCb runs before taskCb, even though setTimeout was registered first.",
                log: null,
            },
            {
                line: 9,
                action: "push",
                target: "callstack",
                item: { id: "log3", label: "console.log('3: Promise')" },
                explanation: "Promise callback runs.",
                log: "3: Promise",
            },
            {
                line: 9,
                action: "pop",
                target: "callstack",
                item: { id: "log3" },
                explanation: "Done.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "mt1" },
                explanation: "microCb done. Microtask Queue is now empty. Event loop can now pick from the Task Queue.",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "taskqueue",
                to: "callstack",
                item: { id: "tcb1", label: "taskCb()" },
                explanation: "Task Queue is processed. taskCb() is pushed onto the Call Stack.",
                log: null,
            },
            {
                line: 4,
                action: "push",
                target: "callstack",
                item: { id: "log4", label: "console.log('4: setTimeout')" },
                explanation: "setTimeout callback runs last.",
                log: "4: setTimeout",
            },
            {
                line: 4,
                action: "pop",
                target: "callstack",
                item: { id: "log4" },
                explanation: "Done.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "tcb1" },
                explanation: "taskCb done. All queues empty.\n\nFinal output: 1 → 2 → 3 → 4\nThis proves: Microtasks always run before Tasks, regardless of registration order. ✅",
                log: null,
            },
        ],
    },
    {
        id: "async-await",
        label: "async / await",
        code: `async function fetchData() {
  console.log('Fetching...');
  const result = await Promise.resolve('response');
  console.log('Got:', result);
}

console.log('Before');
fetchData();
console.log('After');`,
        steps: [
            {
                line: 7,
                action: "push",
                target: "callstack",
                item: { id: "main", label: "main()" },
                explanation: "Script starts. async/await is syntactic sugar over Promises — let's see how it really works.",
                log: null,
            },
            {
                line: 7,
                action: "push",
                target: "callstack",
                item: { id: "logBefore", label: "console.log('Before')" },
                explanation: "Synchronous. Runs immediately.",
                log: "Before",
            },
            {
                line: 7,
                action: "pop",
                target: "callstack",
                item: { id: "logBefore" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: 8,
                action: "push",
                target: "callstack",
                item: { id: "fd1", label: "fetchData()" },
                explanation: "fetchData() is called and pushed. The async function body starts executing synchronously up to the first 'await'.",
                log: null,
            },
            {
                line: 2,
                action: "push",
                target: "callstack",
                item: { id: "logFetch", label: "console.log('Fetching...')" },
                explanation: "Inside fetchData(), this runs synchronously before any await.",
                log: "Fetching...",
            },
            {
                line: 2,
                action: "pop",
                target: "callstack",
                item: { id: "logFetch" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "callstack",
                to: "microtask",
                item: { id: "resume1", label: "resume fetchData()" },
                explanation: "The 'await' keyword is hit. Promise.resolve() is already settled, so the rest of fetchData is scheduled as a microtask. fetchData() is suspended — control returns to the caller.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "fd1" },
                explanation: "fetchData() is paused at the await. It leaves the Call Stack but will resume later via the Microtask Queue.",
                log: null,
            },
            {
                line: 9,
                action: "push",
                target: "callstack",
                item: { id: "logAfter", label: "console.log('After')" },
                explanation: "Back in the caller — execution continues synchronously. 'After' logs before fetchData resumes!",
                log: "After",
            },
            {
                line: 9,
                action: "pop",
                target: "callstack",
                item: { id: "logAfter" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "main" },
                explanation: "main() done. Call Stack empty. Event loop checks Microtask Queue — fetchData's continuation is waiting!",
                log: null,
            },
            {
                line: 3,
                action: "move",
                from: "microtask",
                to: "callstack",
                item: { id: "resume1", label: "resume fetchData()" },
                explanation: "fetchData() resumes from where it awaited. The resolved value 'response' is assigned to 'result'.",
                log: null,
            },
            {
                line: 4,
                action: "push",
                target: "callstack",
                item: { id: "logGot", label: "console.log('Got:', result)" },
                explanation: "Now inside the resumed fetchData, this log runs.",
                log: "Got: response",
            },
            {
                line: 4,
                action: "pop",
                target: "callstack",
                item: { id: "logGot" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "resume1" },
                explanation: "fetchData() completes. Everything done!\n\nKey insight: async/await doesn't block. 'After' always logs before the awaited result. ✅",
                log: null,
            },
        ],
    },
    {
        id: "microtask-chain",
        label: "Microtask Starvation",
        code: `setTimeout(function task() {
  console.log('Task ran');
}, 0);

Promise.resolve()
  .then(function m1() {
    console.log('Microtask 1');
    return Promise.resolve();
  })
  .then(function m2() {
    console.log('Microtask 2');
  });`,
        steps: [
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "main", label: "main()" },
                explanation: "This example shows microtask chaining and why a long microtask chain can 'starve' the Task Queue — a concept called Microtask Starvation.",
                log: null,
            },
            {
                line: 1,
                action: "push",
                target: "callstack",
                item: { id: "st1", label: "setTimeout(task, 0)" },
                explanation: "setTimeout with 0ms. task() will go to the Task Queue.",
                log: null,
            },
            {
                line: 1,
                action: "move",
                from: "callstack",
                to: "webapis",
                item: { id: "timer1", label: "Timer (0ms)" },
                explanation: "Web API takes the timer.",
                log: null,
            },
            {
                line: 5,
                action: "push",
                target: "callstack",
                item: { id: "pr1", label: "Promise.resolve().then(m1)" },
                explanation: "Promise.resolve() creates an already-resolved Promise. m1 is queued as a microtask.",
                log: null,
            },
            {
                line: 5,
                action: "move",
                from: "callstack",
                to: "microtask",
                item: { id: "mt1", label: "m1()" },
                explanation: "m1 enters the Microtask Queue.",
                log: null,
            },
            {
                line: null,
                action: "move",
                from: "webapis",
                to: "taskqueue",
                item: { id: "tcb1", label: "task()" },
                explanation: "Timer expires. task() moves to the Task Queue. Now: Microtask=[m1], Task=[task].",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "main" },
                explanation: "main() done. Call Stack empty. Event loop processes ALL microtasks before any task.",
                log: null,
            },
            {
                line: 6,
                action: "move",
                from: "microtask",
                to: "callstack",
                item: { id: "mt1", label: "m1()" },
                explanation: "m1() runs first. Inside m1, another Promise.resolve() is returned — this schedules m2 as a new microtask.",
                log: null,
            },
            {
                line: 7,
                action: "push",
                target: "callstack",
                item: { id: "logM1", label: "console.log('Microtask 1')" },
                explanation: "m1 logs.",
                log: "Microtask 1",
            },
            {
                line: 7,
                action: "pop",
                target: "callstack",
                item: { id: "logM1" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: null,
                action: "move",
                from: "callstack",
                to: "microtask",
                item: { id: "mt2", label: "m2()" },
                explanation: "m1 returned Promise.resolve(), so m2 is scheduled as a new microtask. The event loop will process this before touching the Task Queue!",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "mt1" },
                explanation: "m1 done. Microtask Queue still has m2. The Task Queue still waits…",
                log: null,
            },
            {
                line: 10,
                action: "move",
                from: "microtask",
                to: "callstack",
                item: { id: "mt2", label: "m2()" },
                explanation: "m2 runs next. Event loop drains ALL microtasks before any task.",
                log: null,
            },
            {
                line: 11,
                action: "push",
                target: "callstack",
                item: { id: "logM2", label: "console.log('Microtask 2')" },
                explanation: "m2 logs.",
                log: "Microtask 2",
            },
            {
                line: 11,
                action: "pop",
                target: "callstack",
                item: { id: "logM2" },
                explanation: "Popped.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "mt2" },
                explanation: "m2 done. Microtask Queue is finally empty. Now the event loop can process the Task Queue.",
                log: null,
            },
            {
                line: null,
                action: "move",
                from: "taskqueue",
                to: "callstack",
                item: { id: "tcb1", label: "task()" },
                explanation: "task() finally runs — after both microtasks completed. If there were infinitely many microtasks chained, task() would never run (starvation)! ⚠️",
                log: null,
            },
            {
                line: 2,
                action: "push",
                target: "callstack",
                item: { id: "logTask", label: "console.log('Task ran')" },
                explanation: "setTimeout callback finally executes.",
                log: "Task ran",
            },
            {
                line: 2,
                action: "pop",
                target: "callstack",
                item: { id: "logTask" },
                explanation: "Done.",
                log: null,
            },
            {
                line: null,
                action: "pop",
                target: "callstack",
                item: { id: "tcb1" },
                explanation: "All done! Order: Microtask 1 → Microtask 2 → Task ran.\n\nThe event loop rule: After every task, drain ALL microtasks before the next task. ✅",
                log: null,
            },
        ],
    },
];

// ─── helpers ──────────────────────────────────────────────────────────────────

function applyStep(state, step) {
    let callstack = [...state.callstack];
    let webapis = [...state.webapis];
    let microtask = [...state.microtask];
    let taskqueue = [...state.taskqueue];
    let logs = [...state.logs];

    const getQueue = (name) => {
        if (name === "callstack") return callstack;
        if (name === "webapis") return webapis;
        if (name === "microtask") return microtask;
        if (name === "taskqueue") return taskqueue;
        return [];
    };
    const setQueue = (name, val) => {
        if (name === "callstack") callstack = val;
        if (name === "webapis") webapis = val;
        if (name === "microtask") microtask = val;
        if (name === "taskqueue") taskqueue = val;
    };

    if (step.action === "push") {
        const q = getQueue(step.target);
        setQueue(step.target, [...q, step.item]);
    } else if (step.action === "pop") {
        const q = getQueue(step.target);
        setQueue(step.target, q.filter((x) => x.id !== step.item.id));
    } else if (step.action === "move") {
        const fromQ = getQueue(step.from).filter((x) => x.id !== step.item.id);
        setQueue(step.from, fromQ);
        const toQ = getQueue(step.to);
        setQueue(step.to, [...toQ, step.item]);
    }

    if (step.log) logs = [...logs, step.log];

    return { callstack, webapis, microtask, taskqueue, logs };
}

const INITIAL_STATE = { callstack: [], webapis: [], microtask: [], taskqueue: [], logs: [] };

// ─── UI pieces ────────────────────────────────────────────────────────────────

const LANE_META = {
    callstack: { label: "Call Stack", color: "accent", tip: "LIFO — last in, first out. Only one frame runs at a time." },
    webapis: { label: "Web APIs", color: "signal", tip: "Browser-provided async capabilities: timers, fetch, DOM events." },
    microtask: { label: "Microtask Queue", color: "success", tip: "Promise callbacks. Drained completely before any Task runs." },
    taskqueue: { label: "Task Queue", color: "ink", tip: "setTimeout, setInterval callbacks. One task per event loop tick." },
};

function QueueItem({ label, color }) {
    const colors = {
        accent: "bg-accent text-white",
        signal: "bg-signal text-ink",
        success: "bg-success text-white",
        ink: "bg-ink text-white",
    };
    return (
        <div className={`px-3 py-1.5 rounded text-xs font-mono font-semibold ${colors[color]} shadow-sm animate-fadeIn`}>
            {label}
        </div>
    );
}

function Lane({ id, items, active }) {
    const meta = LANE_META[id];
    const isCallStack = id === "callstack";
    const borderColors = {
        accent: "border-accent/40",
        signal: "border-signal/40",
        success: "border-success/40",
        ink: "border-line",
    };
    const labelColors = {
        accent: "text-accent",
        signal: "text-signal",
        success: "text-success",
        ink: "text-ink/60",
    };

    return (
        <div className={`flex flex-col rounded-lg border-2 ${active ? borderColors[meta.color] : "border-line"} bg-surface transition-all duration-300 overflow-hidden`}>
            <div className="px-3 py-2 border-b border-line bg-base flex items-center justify-between">
                <span className={`text-xs font-semibold ${labelColors[meta.color]}`}>{meta.label}</span>
                <span className="text-[10px] text-ink/30 font-mono">{items.length}</span>
            </div>
            <div className={`flex p-2 gap-2 min-h-[80px] ${isCallStack ? "flex-col-reverse" : "flex-col"} ${items.length === 0 ? "items-center justify-center" : ""}`}>
                {items.length === 0 ? (
                    <span className="text-[11px] text-ink/25 italic">empty</span>
                ) : (
                    items.map((item, i) => (
                        <QueueItem key={i} label={item.label} color={meta.color} />
                    ))
                )}
            </div>
        </div>
    );
}

function EventLoopArrow() {
    return (
        <div className="flex items-center justify-center py-1">
            <div className="flex items-center gap-1 text-accent/60">
                <div className="w-2 h-2 rounded-full bg-accent/40 animate-pulse" />
                <div className="w-8 h-px bg-accent/30" />
                <span className="text-[10px] font-mono text-accent/50">event loop</span>
                <div className="w-8 h-px bg-accent/30" />
                <div className="w-2 h-2 rounded-full bg-accent/40 animate-pulse" />
            </div>
        </div>
    );
}

function CodePanel({ code, activeLine }) {
    const lines = code.split("\n");
    return (
        <div className="rounded-lg border border-line overflow-hidden">
            <div className="px-3 py-2 bg-ink flex items-center gap-2">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-signal/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-success/70" />
                </div>
                <span className="text-[11px] text-white/40 font-mono ml-1">script.js</span>
            </div>
            <div className="bg-[#1a1e2e] p-3 overflow-x-auto">
                {lines.map((line, i) => {
                    const lineNum = i + 1;
                    const isActive = activeLine === lineNum;
                    return (
                        <div
                            key={i}
                            className={`flex items-start gap-3 px-1 py-0.5 rounded transition-colors ${isActive ? "bg-accent/20" : ""}`}
                        >
                            <span className="text-white/20 text-xs font-mono w-4 shrink-0 text-right select-none pt-px">{lineNum}</span>
                            <span className={`text-xs font-mono whitespace-pre ${isActive ? "text-white" : "text-white/60"}`}>
                                {line || " "}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Main Engine ──────────────────────────────────────────────────────────────

export default function EventLoopVisualizerEngine() {
    const [presetId, setPresetId] = useState(PRESETS[0].id);
    const [stepIdx, setStepIdx] = useState(-1);
    const [state, setState] = useState(INITIAL_STATE);
    const [playing, setPlaying] = useState(false);
    const [speed, setSpeed] = useState(1200);
    const [activeLane, setActiveLane] = useState(null);
    const timerRef = useRef(null);

    const preset = PRESETS.find((p) => p.id === presetId);
    const steps = preset.steps;
    const currentStep = stepIdx >= 0 ? steps[stepIdx] : null;
    const isDone = stepIdx >= steps.length - 1;

    const reset = useCallback(() => {
        setStepIdx(-1);
        setState(INITIAL_STATE);
        setPlaying(false);
        setActiveLane(null);
        clearTimeout(timerRef.current);
    }, []);

    const advance = useCallback(() => {
        setStepIdx((prev) => {
            const next = prev + 1;
            if (next >= steps.length) return prev;
            const step = steps[next];
            setState((s) => applyStep(s, step));
            const lane = step.action === "move" ? step.to : step.target || null;
            setActiveLane(lane);
            return next;
        });
    }, [steps]);

    useEffect(() => {
        if (!playing) return;
        if (isDone) { setPlaying(false); return; }
        timerRef.current = setTimeout(() => { advance(); }, speed);
        return () => clearTimeout(timerRef.current);
    }, [playing, isDone, advance, speed, stepIdx]);

    const handlePreset = (id) => {
        setPresetId(id);
        setStepIdx(-1);
        setState(INITIAL_STATE);
        setPlaying(false);
        setActiveLane(null);
        clearTimeout(timerRef.current);
    };

    const progress = steps.length > 0 ? ((stepIdx + 1) / steps.length) * 100 : 0;

    return (
        <div className="space-y-5">
            {/* Preset picker */}
            <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                    <button
                        key={p.id}
                        onClick={() => handlePreset(p.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all border ${presetId === p.id
                            ? "bg-accent text-white border-accent"
                            : "bg-base text-ink border-line hover:border-accent/40 hover:text-accent"
                            }`}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: code + explanation */}
                <div className="space-y-4">
                    <CodePanel code={preset.code} activeLine={currentStep?.line} />

                    {/* Explanation */}
                    <div className={`rounded-lg border p-4 min-h-[100px] transition-all ${currentStep ? "border-accent/30 bg-accent/5" : "border-line bg-base"}`}>
                        {currentStep ? (
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-accent uppercase tracking-wide">
                                    Step {stepIdx + 1} of {steps.length}
                                </p>
                                <p className="text-sm text-ink leading-relaxed whitespace-pre-line">{currentStep.explanation}</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
                                <span className="text-2xl">🔄</span>
                                <p className="text-sm text-ink/50">Press <strong className="text-ink">Step</strong> or <strong className="text-ink">Auto Play</strong> to start</p>
                            </div>
                        )}
                    </div>

                    {/* Console output */}
                    <div className="rounded-lg border border-line overflow-hidden">
                        <div className="px-3 py-2 bg-ink flex items-center gap-2">
                            <span className="text-[11px] text-white/40 font-mono">console output</span>
                            {state.logs.length > 0 && (
                                <span className="ml-auto text-[10px] font-mono bg-white/10 text-white/50 px-1.5 rounded">
                                    {state.logs.length} log{state.logs.length !== 1 ? "s" : ""}
                                </span>
                            )}
                        </div>
                        <div className="bg-[#111318] p-3 min-h-[60px] font-mono text-xs space-y-1">
                            {state.logs.length === 0 ? (
                                <span className="text-white/20 italic">no output yet</span>
                            ) : (
                                state.logs.map((log, i) => (
                                    <div key={i} className="flex items-start gap-2">
                                        <span className="text-white/30">›</span>
                                        <span className="text-success">{log}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: queues */}
                <div className="space-y-3">
                    {/* Call Stack */}
                    <Lane id="callstack" items={state.callstack} active={activeLane === "callstack"} />

                    <EventLoopArrow />

                    {/* Web APIs */}
                    <Lane id="webapis" items={state.webapis} active={activeLane === "webapis"} />

                    {/* Queues row */}
                    <div className="grid grid-cols-2 gap-3">
                        <Lane id="microtask" items={state.microtask} active={activeLane === "microtask"} />
                        <Lane id="taskqueue" items={state.taskqueue} active={activeLane === "taskqueue"} />
                    </div>

                    {/* Priority note */}
                    <div className="rounded-lg bg-base border border-line p-3 text-[11px] text-ink/60 leading-relaxed">
                        <span className="font-semibold text-ink/80">Priority order:</span>{" "}
                        <span className="text-accent font-semibold">Call Stack</span> →{" "}
                        <span className="text-success font-semibold">Microtask Queue</span> →{" "}
                        <span className="text-ink/60 font-semibold">Task Queue</span>
                        <br />
                        Microtasks are fully drained after every task before the next task runs.
                    </div>
                </div>
            </div>

            {/* Progress bar */}
            <div className="h-1 bg-base rounded-full overflow-hidden">
                <div
                    className="h-full bg-accent transition-all duration-300 rounded-full"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3 flex-wrap">
                <button
                    onClick={advance}
                    disabled={isDone || playing}
                    className="px-4 py-2 bg-accent hover:bg-accent-dark text-white font-semibold text-sm rounded-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    ⏭ Step
                </button>
                <button
                    onClick={() => setPlaying((p) => !p)}
                    disabled={isDone}
                    className={`px-4 py-2 font-semibold text-sm rounded-md transition-all border disabled:opacity-40 disabled:cursor-not-allowed ${playing
                        ? "bg-signal/10 border-signal text-signal hover:bg-signal/20"
                        : "bg-base border-line text-ink hover:border-accent hover:text-accent"
                        }`}
                >
                    {playing ? "⏸ Pause" : "▶ Auto Play"}
                </button>
                <button
                    onClick={reset}
                    className="px-4 py-2 bg-base border border-line text-ink/70 hover:text-ink font-semibold text-sm rounded-md transition-all"
                >
                    ↺ Reset
                </button>

                {/* Speed */}
                <div className="flex items-center gap-2 ml-auto">
                    <span className="text-xs text-ink/50">Speed</span>
                    {[["Slow", 2000], ["Normal", 1200], ["Fast", 500]].map(([label, ms]) => (
                        <button
                            key={ms}
                            onClick={() => setSpeed(ms)}
                            className={`px-2.5 py-1 text-xs rounded border transition-all ${speed === ms ? "bg-accent text-white border-accent" : "bg-base border-line text-ink/60 hover:border-accent/40"
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {isDone && (
                <div className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 flex items-center gap-3">
                    <span className="text-xl">✅</span>
                    <div>
                        <p className="text-sm font-semibold text-success">Execution complete</p>
                        <p className="text-xs text-ink/60 mt-0.5">Reset to run again, or pick another example above.</p>
                    </div>
                </div>
            )}

            {/* Concept legend */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(LANE_META).map(([key, meta]) => {
                    const border = { accent: "border-accent/30", signal: "border-signal/30", success: "border-success/30", ink: "border-line" }[meta.color];
                    const label = { accent: "text-accent", signal: "text-signal", success: "text-success", ink: "text-ink/70" }[meta.color];
                    return (
                        <div key={key} className={`rounded-lg border ${border} p-3 bg-surface`}>
                            <p className={`text-xs font-semibold mb-1 ${label}`}>{meta.label}</p>
                            <p className="text-[11px] text-ink/50 leading-snug">{meta.tip}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}