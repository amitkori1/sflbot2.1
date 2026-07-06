const { performance } = require('perf_hooks');

// Mock data: A large object simulating Heroku config vars
const vars = {};
for (let i = 0; i < 10000; i++) {
    vars[`VAR_${i}`] = `VALUE_${i}`;
}
vars['TARGET_VAR'] = 'TARGET_VALUE';

// Mock function representing the original code
function originalLookup(key) {
    for (let vr in vars) {
        if (key == vr) {
            return vars[vr];
        }
    }
    return null;
}

// Mock function representing the optimized code
function optimizedLookup(key) {
    if (vars[key] !== undefined) {
        return vars[key];
    }
    return null;
}

// Warm up
for (let i = 0; i < 1000; i++) {
    originalLookup('TARGET_VAR');
    optimizedLookup('TARGET_VAR');
}

// Measure original
const startOriginal = performance.now();
for (let i = 0; i < 10000; i++) {
    originalLookup('TARGET_VAR');
}
const endOriginal = performance.now();
const timeOriginal = endOriginal - startOriginal;

// Measure optimized
const startOptimized = performance.now();
for (let i = 0; i < 10000; i++) {
    optimizedLookup('TARGET_VAR');
}
const endOptimized = performance.now();
const timeOptimized = endOptimized - startOptimized;

console.log(`Original time: ${timeOriginal.toFixed(2)} ms`);
console.log(`Optimized time: ${timeOptimized.toFixed(2)} ms`);
console.log(`Speedup: ${(timeOriginal / timeOptimized).toFixed(2)}x faster`);
