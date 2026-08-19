"use strict";

const toHexValue = (value) => {
  let n;
  try {
    n = BigInt(value);
  } catch {
    return String(value);
  }
  let hex = n.toString(16);
  if (n < 0n) {
    hex = "-" + hex.replace("-", "");
    return hex;
  }
  return "0x" + hex.padStart(Math.max(4, hex.length), "0");
};

const toHexIndex = (index) => "0x" + index.toString(16).padStart(4, "0");

// Collects integer literals by type, re-emits them as accesses into const arrays.
class LiteralTable {
  constructor({ names, enabled = true } = {}) {
    this.names = names;
    this.enabled = enabled;
    this.entries = new Map(); // typeQual -> { values: [], type, arrayName }
    this.order = [];
  }

  push(value, typeQual) {
    if (!this.enabled) return value;
    const type = typeQual && typeQual !== "" ? typeQual : "int";
    let entry = this.entries.get(type);
    if (!entry) {
      entry = { values: [], type, arrayName: this.names.name(`lit:${type}`) };
      this.entries.set(type, entry);
      this.order.push(type);
    }
    let idx = entry.values.indexOf(value);
    if (idx === -1) {
      idx = entry.values.length;
      entry.values.push(value);
    }
    return `${entry.arrayName}[${toHexIndex(idx)}]`;
  }

  // Return the const-array declarations, as "const T N[len]={..};"
  emit() {
    if (!this.enabled) return "";
    let out = "";
    for (const type of this.order) {
      const e = this.entries.get(type);
      const len = toHexIndex(Math.max(1, e.values.length));
      const body = e.values.map(toHexValue).join(",");
      out += `const ${e.type} ${e.arrayName}[${len}]={${body}};`;
    }
    return out;
  }
}

module.exports = { LiteralTable, toHexValue, toHexIndex };