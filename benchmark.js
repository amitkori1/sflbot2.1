const fs = require('fs/promises');
const path = require('path');

async function mockAsyncOperation(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runForEach() {
    const start = Date.now();
    const items = [1, 2, 3, 4, 5];
    let completed = 0;

    // Original behavior
    items.forEach(async (item) => {
        await mockAsyncOperation(10);
        completed++;
    });

    const time = Date.now() - start;
    return { time, completed };
}

async function runForOf() {
    const start = Date.now();
    const items = [1, 2, 3, 4, 5];
    let completed = 0;

    // New behavior
    for (const item of items) {
        await mockAsyncOperation(10);
        completed++;
    }

    const time = Date.now() - start;
    return { time, completed };
}

async function main() {
    console.log("Running forEach...");
    const res1 = await runForEach();
    console.log(`forEach completed in ${res1.time}ms. Completed tasks at return: ${res1.completed}`);

    console.log("\nRunning for...of...");
    const res2 = await runForOf();
    console.log(`for...of completed in ${res2.time}ms. Completed tasks at return: ${res2.completed}`);
}

main();
