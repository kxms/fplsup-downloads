(() => {
  "use strict";

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const maxCardBytes = 4 * 1024 * 1024;
  const maxManifestBytes = 64 * 1024;

  async function indexArchive(file) {
    const tailStart = Math.max(0, file.size - 65557);
    const tail = new DataView(await file.slice(tailStart).arrayBuffer());
    let end = tail.byteLength - 22;
    for (; end >= 0; end--) {
      if (tail.getUint32(end, true) === 0x06054b50 &&
          end + 22 + tail.getUint16(end + 20, true) === tail.byteLength) break;
    }
    if (end < 0 || tail.getUint16(end + 4, true) || tail.getUint16(end + 6, true)) {
      throw new Error("Expected a single-volume ZIP");
    }
    const count = tail.getUint16(end + 10, true);
    const length = tail.getUint32(end + 12, true);
    const start = tail.getUint32(end + 16, true);
    if (count !== tail.getUint16(end + 8, true) || count > 512 ||
        length > 256 * 1024 || start + length !== tailStart + end) {
      throw new Error("Invalid ZIP directory");
    }
    const buffer = await file.slice(start, start + length).arrayBuffer();
    const directory = new DataView(buffer);
    const entries = new Map();
    let index = 0;
    for (let n = 0; n < count; n++) {
      if (index + 46 > length || directory.getUint32(index, true) !== 0x02014b50) {
        throw new Error("Invalid ZIP record");
      }
      const nameBytes = directory.getUint16(index + 28, true);
      const next = index + 46 + nameBytes + directory.getUint16(index + 30, true) +
        directory.getUint16(index + 32, true);
      if (next > length || directory.getUint16(index + 34, true)) throw new Error("Invalid ZIP record extent");
      const name = decoder.decode(new Uint8Array(buffer, index + 46, nameBytes));
      if (entries.has(name)) throw new Error("Duplicate ZIP member");
      entries.set(name, {
        flags: directory.getUint16(index + 8, true), method: directory.getUint16(index + 10, true),
        compressed: directory.getUint32(index + 20, true), bytes: directory.getUint32(index + 24, true),
        offset: directory.getUint32(index + 42, true),
      });
      index = next;
    }
    if (index !== length) throw new Error("Invalid ZIP directory length");
    return { entries, start };
  }

  async function readMember(file, directory, name, limit) {
    const entry = directory.entries.get(name);
    if (!entry || entry.bytes > limit || entry.compressed > limit + 65536 ||
        (entry.flags & 1) || ![0, 8].includes(entry.method) || entry.offset + 30 > directory.start) {
      throw new Error("Invalid ZIP member");
    }
    const header = new DataView(await file.slice(entry.offset, entry.offset + 30).arrayBuffer());
    if (header.getUint32(0, true) !== 0x04034b50 ||
        header.getUint16(6, true) !== entry.flags || header.getUint16(8, true) !== entry.method) {
      throw new Error("ZIP local header does not match its directory record");
    }
    const start = entry.offset + 30 + header.getUint16(26, true) + header.getUint16(28, true);
    if (start + entry.compressed > directory.start) throw new Error("Invalid ZIP member extent");
    const blob = file.slice(start, start + entry.compressed);
    if (entry.method === 0) {
      if (entry.compressed !== entry.bytes) throw new Error("Invalid uncompressed ZIP member size");
      return new Uint8Array(await blob.arrayBuffer());
    }
    const reader = blob.stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
    const bytes = new Uint8Array(entry.bytes);
    let used = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.byteLength > bytes.byteLength - used) {
        await reader.cancel();
        throw new Error("ZIP member exceeds its expected size");
      }
      bytes.set(value, used);
      used += value.byteLength;
    }
    if (used !== bytes.byteLength) throw new Error("Incomplete ZIP member");
    return bytes;
  }

  async function open(file) {
    const directory = await indexArchive(file);
    const text = decoder.decode(await readMember(file, directory, "packages.js", maxManifestBytes)).trim();
    const prefix = "window.FPL_PACKAGES = ";
    if (!text.startsWith(prefix) || !text.endsWith(";")) throw new Error("Invalid card library manifest");
    const manifest = JSON.parse(text.slice(prefix.length, -1));
    if (manifest === null || typeof manifest !== "object" || Array.isArray(manifest)) {
      throw new Error("Invalid card library manifest");
    }
    const packages = new Map();
    const records = Object.entries(manifest);
    if (records.length === 0 || records.length > 96) throw new Error("Invalid card library size");
    for (const [key, item] of records) {
      if (!/^(both|instant|fast)-(lut|none)-(none|desqueeze(?:-zoom)?(?:-flip)?|zoom(?:-flip)?|flip)(-dev)?$/.test(key) ||
          !item || typeof item.file !== "string" || !/^fplsup-302-[a-z0-9-]+\.zip$/.test(item.file) ||
          !Number.isInteger(item.bytes) || item.bytes <= 0 || item.bytes > maxCardBytes ||
          typeof item.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(item.sha256) ||
          directory.entries.get(`downloads/${item.file}`)?.bytes !== item.bytes) {
        throw new Error("Invalid card library package record");
      }
      packages.set(key, item);
    }
    return {
      packages,
      async card(key) {
        const item = packages.get(key);
        if (!item) throw new Error("The card library does not contain this combination");
        const bytes = await readMember(file, directory, `downloads/${item.file}`, item.bytes);
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
        const sha256 = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
        if (sha256 !== item.sha256) throw new Error("The card ZIP checksum does not match");
        return new Blob([bytes], { type: "application/zip" });
      },
    };
  }

  window.fplCardLibrary = { open };
})();
