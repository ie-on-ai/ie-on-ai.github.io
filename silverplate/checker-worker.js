// Dedicated classic Web Worker for the in-browser silverplate WebAssembly checker.
// Runs entirely on this origin: no external requests, no eval, no importScripts.
"use strict";

const WASM_URL = "/silverplate/silverplate_web.wasm";
const enc = new TextEncoder();
const dec = new TextDecoder();

let instancePromise = null;

async function loadExports() {
  if (!instancePromise) {
    instancePromise = (async () => {
      const resp = await fetch(WASM_URL);
      if (!resp.ok) {
        throw new Error("failed to load checker module: HTTP " + resp.status);
      }
      if (typeof WebAssembly.instantiateStreaming === "function") {
        try {
          const streamed = await WebAssembly.instantiateStreaming(resp.clone(), {});
          return streamed.instance.exports;
        } catch {
          // Fall back when the server does not send application/wasm.
        }
      }
      const bytes = await resp.arrayBuffer();
      const loaded = await WebAssembly.instantiate(bytes, {});
      return loaded.instance.exports;
    })();
  }
  try {
    return await instancePromise;
  } catch (err) {
    instancePromise = null;
    throw err;
  }
}

function readJson(ex, len) {
  const view = new Uint8Array(ex.memory.buffer, ex.sp_result(), len);
  return JSON.parse(dec.decode(view));
}

function writeUtf8(ex, text) {
  const bytes = enc.encode(String(text));
  const ptr = ex.sp_alloc(bytes.length);
  new Uint8Array(ex.memory.buffer, ptr, bytes.length).set(bytes);
  return { ptr, len: bytes.length };
}

function runCheck(ex, text, rhythm) {
  const buf = writeUtf8(ex, text);
  try {
    const len = rhythm
      ? ex.sp_check_rhythm(buf.ptr, buf.len)
      : ex.sp_check(buf.ptr, buf.len);
    return readJson(ex, len);
  } finally {
    ex.sp_free(buf.ptr, buf.len);
  }
}

function runCompare(ex, before, after, rhythm) {
  const b = writeUtf8(ex, before);
  const a = writeUtf8(ex, after);
  try {
    const len = ex.sp_compare(b.ptr, b.len, a.ptr, a.len, rhythm ? 1 : 0);
    return readJson(ex, len);
  } finally {
    ex.sp_free(a.ptr, a.len);
    ex.sp_free(b.ptr, b.len);
  }
}

self.onmessage = async (event) => {
  const data = event.data || {};
  const id = data.id;
  try {
    const ex = await loadExports();
    let result;
    if (data.kind === "compare") {
      result = runCompare(ex, data.before ?? "", data.after ?? "", Boolean(data.rhythm));
    } else if (data.kind === "check") {
      result = runCheck(ex, data.text ?? "", Boolean(data.rhythm));
    } else {
      result = { error: "unknown request kind" };
    }
    self.postMessage({ id, result });
  } catch (err) {
    self.postMessage({ id, result: { error: String(err && err.message ? err.message : err) } });
  }
};
