"use strict";

// Small noise injector; default off for deterministic output.
const asmNoise = (enabled, threshold = 0.5) => {
  if (!enabled) return "";
  return Math.random() < threshold ? "__asm__(\"nop\")" : "";
};

module.exports = { asmNoise };