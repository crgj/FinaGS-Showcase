// Bounded, content-versioned byte cache. Only complete downloads are retained.
const cache = new Map();
const limit = 48 * 1024 * 1024;
export async function readScene(url, signal, report = () => {}, expectedBytes = 0) {
  signal.throwIfAborted();
  if (cache.has(url)) {
    const data = cache.get(url);
    cache.delete(url); cache.set(url, data);
    report({ phase: "prepare", received: data.byteLength, total: data.byteLength });
    return data;
  }
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error(`Scene HTTP ${response.status}`);
  const total = Number(response.headers.get("content-length")) || expectedBytes;
  let received = 0;
  report({ phase: "read", received, total });
  const chunks = [];
  if (response.body) {
    const reader = response.body.getReader();
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        chunks.push(part.value); received += part.value.byteLength;
        report({ phase: "read", received, total });
      }
    } finally { reader.releaseLock(); }
  } else {
    chunks.push(new Uint8Array(await response.arrayBuffer()));
  }
  const data = await new Blob(chunks).arrayBuffer();
  signal.throwIfAborted();
  if (data.byteLength <= limit) {
    cache.set(url, data);
    let size = [...cache.values()].reduce((sum, item) => sum + item.byteLength, 0);
    for (const [key, item] of cache) {
      if (size <= limit && cache.size <= 3) break;
      cache.delete(key); size -= item.byteLength;
    }
  }
  report({ phase: "prepare", received: data.byteLength, total: data.byteLength });
  return data;
}
