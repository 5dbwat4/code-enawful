"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const MARKER = "BEGIN_OF_CUSTOM_CODE";

function findClang() {
  for (const c of ["clang", "clang-17", "clang-16", "clang-18"]) {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore" });
      return c;
    } catch {
      /* try next */
    }
  }
  throw new Error("no clang binary found in PATH");
}

function dumpAstJson(sourceFile) {
  const clang = findClang();
  const tmp = path.join(
    os.tmpdir(),
    `polymerase_${process.pid}_${Date.now()}_${Math.random().toString(16).slice(2)}.ast.json`
  );
  const stdoutFd = fs.openSync(tmp, "w");
  let err = "";
  try {
    const res = execFileSync(
      clang,
      ["-std=gnu11", "-Xclang", "-ast-dump=json", "-fsyntax-only", sourceFile],
      { stdio: ["ignore", stdoutFd, "pipe"], encoding: "utf8" }
    );
    if (res && res.length) err = res; // stderr captures warnings
  } catch (e) {
    if (e.stderr) err = String(e.stderr);
    fs.closeSync(stdoutFd);
    fs.unlinkSync(tmp);
    throw new Error(`clang ast-dump failed for ${sourceFile}:\n${err}`);
  }
  fs.closeSync(stdoutFd);
  const text = fs.readFileSync(tmp, "utf8");
  fs.unlinkSync(tmp);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`failed to parse clang ast-dump=json for ${sourceFile}: ${e.message}\n${text.slice(0, 400)}`);
  }
}

function collectReservedNames(nodes) {
  const reserved = new Set();
  const walk = (n) => {
    if (n && typeof n === "object") {
      if (typeof n.name === "string") reserved.add(n.name);
      if (Array.isArray(n.inner)) n.inner.forEach(walk);
    }
  };
  nodes.forEach(walk);
  return reserved;
}

function findMarker(nodes) {
  return nodes.findIndex(
    (n) => n.kind === "FunctionDecl" && n.name === MARKER
  );
}

// Split a TranslationUnitDecl into { std, ours } by the marker function.
function splitAst(ast) {
  const nodes = ast.inner || [];
  const marker = findMarker(nodes);
  if (marker === -1) {
    throw new Error(
      `marker function "${MARKER}(){}" not found in AST; add it to your source so user code can be separated from std-headers`
    );
  }
  const std = nodes.slice(0, marker);
  const ours = nodes.slice(marker + 1);
  return { std, ours, marker, ast };
}

function loadAst(inputPath) {
  if (inputPath.endsWith(".json")) {
    const ast = JSON.parse(fs.readFileSync(inputPath, "utf8"));
    return { ast, sourceDir: path.dirname(inputPath), fromSource: false };
  }
  const json = dumpAstJson(inputPath);
  return { ast: json, sourceDir: ".", fromSource: true, sourceFile: path.resolve(inputPath) };
}

// Pull the raw `#include ...` lines out of a source file so the emitted
// translation unit stays self-contained.
function extractIncludes(sourceFile) {
  const text = fs.readFileSync(sourceFile, "utf8");
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*#\s*include\b/.test(line)) out.push(line.trim());
  }
  return out.length ? out.join("\n") + "\n" : "";
}

function tmpFile() {
  return path.join(
    os.tmpdir(),
    `polymerase_${process.pid}_${Date.now()}_${Math.random().toString(16).slice(2)}.c`
  );
}

function writeAstToFile(ast, file) {
  fs.writeFileSync(file, JSON.stringify(ast));
  return file;
}

module.exports = {
  MARKER,
  loadAst,
  splitAst,
  collectReservedNames,
  extractIncludes,
  dumpAstJson,
  findMarker,
  tmpFile,
  writeAstToFile,
};