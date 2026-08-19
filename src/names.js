"use strict";

class Names {
  constructor({ reserved = [], prefix = "_0x" } = {}) {
    this.reserved = new Set(reserved);
    this.cache = new Map(); // base key -> generated name
    this.used = new Set();
    this.seq = 0;
    this.prefix = prefix;
  }

  _next() {
    for (;;) {
      this.seq += 1;
      const id = this.prefix + this.seq.toString(16).padStart(4, "0");
      if (!this.reserved.has(id) && !this.used.has(id)) {
        this.used.add(id);
        return id;
      }
    }
  }

  // Deterministic: the same base key always yields the same name.
  name(base) {
    if (base == null || base === "" || base === "main") return base;
    if (this.cache.has(base)) return this.cache.get(base);
    const id = this._next();
    this.cache.set(base, id);
    return id;
  }
}

module.exports = { Names };