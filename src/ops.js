"use strict";

// Operator helpers. Some operators must be rendered directly because wrapping
// them in a function changes C semantics (short-circuit &&/||, sequencing of
// the comma operator, address-of on function-pointer lvalues, bit-fields).
const DIRECT_BINARY = new Set(["&&", "||", ","]);

class OperatorTable {
  constructor({ names, enabled = true } = {}) {
    this.names = names;
    this.enabled = enabled;
    this.binaryCache = new Map(); // key -> { op, type, ltype, rtype, isAssign, fname }
    this.unaryCache = new Map(); // key -> { op, isPostfix, type, fname }
    this.condCache = new Map(); // type -> fname
  }

  isHairy(ltype) {
    return typeof ltype === "string" && ltype.includes("(");
  }

  // Returns null for "render directly", or { expr(l, r) }.
  binary(opcode, type, ltype, rtype) {
    if (DIRECT_BINARY.has(opcode)) return null;
    const isAssign = opcode === "=";
    if (isAssign && this.isHairy(ltype)) return null;
    const key = `bin:${opcode}:${type}:${ltype}:${rtype}`;
    if (!this.binaryCache.has(key)) {
      this.binaryCache.set(key, {
        op: opcode === "=" ? null : opcode,
        isAssign,
        type: type || "auto",
        ltype: ltype || "auto",
        rtype: rtype || "auto",
        fname: this.names.name(key),
      });
    }
    const { fname, isAssign: assign } = this.binaryCache.get(key);
    return {
      expr: assign
        ? (l, r) => `${fname}(&(${l}),${r})`
        : (l, r) => `${fname}(${l},${r})`,
    };
  }

  // For compound assignments (+= -= ...). opcode already carries "=".
  compound(opcode, l, r) {
    return `(${l} ${opcode} ${r})`;
  }

  // Binary on a bit-field/function-pointer lvalue rendered directly.
  plainAssign(opcode, l, r) {
    return `(${l} ${opcode} ${r})`;
  }

  // Returns null for direct render, else { expr(operand) }.
  unary(opcode, isPostfix, type) {
    const key = `un:${opcode}:${isPostfix}:${type}`;
    if (!this.unaryCache.has(key)) {
      this.unaryCache.set(key, {
        op: opcode,
        isPostfix,
        type: type || "auto",
        fname: this.names.name(key),
      });
    }
    const { fname } = this.unaryCache.get(key);
    return { expr: (operand) => `${fname}(&(${operand}))` };
  }

  conditional(type) {
    const key = `cond:${type}`;
    if (!this.condCache.has(key)) {
      this.condCache.set(key, this.names.name(key));
    }
    return this.condCache.get(key);
  }

  emit() {
    let out = "";
    for (const { op, isAssign, type, ltype, rtype, fname } of this.binaryCache.values()) {
      if (isAssign) {
        out += `static inline ${type} ${fname}(${ltype}* _0x01,${rtype} _0x02){return *_0x01=_0x02;}`;
      } else {
        out += `static inline ${type} ${fname}(${ltype} _0x01,${rtype} _0x02){return _0x01${op}_0x02;}`;
      }
    }
    for (const { op, isPostfix, type, fname } of this.unaryCache.values()) {
      if (isPostfix) {
        out += `static inline ${type} ${fname}(${type}* _0x01){${type} _0x02=*_0x01;(*_0x01)${op};return _0x02;}`;
      } else {
        out += `static inline ${type} ${fname}(${type}* _0x01){return ${op}*_0x01;}`;
      }
    }
    for (const [type, fname] of this.condCache.entries()) {
      out += `static inline ${type} ${fname}(int _0x03,${type} _0x01,${type} _0x02){return _0x03?_0x01:_0x02;}`;
    }
    return out;
  }
}

module.exports = { OperatorTable };