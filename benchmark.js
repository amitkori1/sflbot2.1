const fs = require('fs');

async function runBench() {
    // create a dummy file
    fs.writeFileSync('dummy.mp4', Buffer.alloc(10 * 1024 * 1024)); // 10MB

    let start = process.hrtime.bigint();
    for (let i = 0; i < 50; i++) {
        fs.readFileSync('dummy.mp4');
    }
    let end = process.hrtime.bigint();
    console.log(`Sync took: ${(end - start) / 1000000n} ms`);

    start = process.hrtime.bigint();
    for (let i = 0; i < 50; i++) {
        await fs.promises.readFile('dummy.mp4');
    }
    end = process.hrtime.bigint();
    console.log(`Async took: ${(end - start) / 1000000n} ms`);

    fs.unlinkSync('dummy.mp4');
}
runBench();
