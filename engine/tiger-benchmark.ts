// Tiger AI Benchmark Adapter - Qodstaks
// Adapted from QOD/v5-benchmark.js

import TigerAICore from './tiger-ai-core';

export async function runTigerBenchmark(models) {
  const tiger = new TigerAICore({});
  return await tiger.benchmark(models);
}

// Example usage (to be replaced by actual test runner or CLI)
if (require.main === module) {
  runTigerBenchmark(['modelA', 'modelB']).then(console.log);
}
