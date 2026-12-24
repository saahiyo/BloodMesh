// Check every iteration against an independent full-frame squared error calculation.
const assert = require("node:assert/strict");
const w = new WebAssembly.Instance(
  new WebAssembly.Module(require("fs").readFileSync("engine.wasm")),
).exports;
const ptr = w.memory.grow(55) * 65536,
  b = new Int32Array(w.memory.buffer, ptr, 884752);
for (let i = 0; i < 442368; i++) b[i + 16] = ((i % 1152) * 255) / 1152;
function loss() {
  let sum = 0;
  for (let i = 16; i < 442384; i++) sum += (b[i] - b[i + 442368]) ** 2;
  return sum;
}
for (let mode = 0; mode < 4; mode++) {
  b.fill(0, 442384);
  b[10] = mode;
  let prev = loss(),
    seed = 1;
  for (let i = 0; i < 300; i++) {
    seed = w.step(ptr, b.length, seed, 35, 64);
    let next = loss();
    assert(b[9] ? next < prev : next === prev);
    prev = next;
  }
  assert(prev < 1e9);
  console.log("300 iterations passed for mode", mode);
}

// Blood-generated paths are deterministic and stay within their allocated slice.
const start = ptr, capacity = 514 * 400;
function contours(mode, seed, rows, intensity, phase) {
  const length = w.generate(start,capacity,mode,seed,rows,intensity,phase);
  assert.equal(length,rows*(mode===3?3:514));
  return b.slice(0,length);
}
for(let mode=0; mode<4; mode++){
  for(const rows of [36,336]){
    const result=contours(mode,65535,rows,100,4095);
    assert.deepEqual(result,contours(mode,65535,rows,100,4095));
    assert.notDeepEqual(result,contours(mode,0,rows,100,4095));
    assert.ok(result.every(x=>x>=-2048 && x<8192));
  }
}
console.log("Generate checks passed");
