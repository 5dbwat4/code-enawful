"use strict";

const fs = require("fs");
const path = require("path");
const { loadAst, splitAst, extractIncludes } = require("./ast");
const { CodeGenerator } = require("./codegen");

const HELP = `code-polymerase core (revenge edition)

usage:
  polymerase [options] <input.c | input.json> [-o out.c]

reads a C translation unit (or its clang ast-dump=json), rewrites the user
code (everything after the "BEGIN_OF_CUSTOM_CODE(){}" marker) into an
ugly-but-equivalent C program.

options:
  -o, --out <file>      write output to <file> instead of stdout
  --asm                 inject random __asm__("nop") statements
  --no-literals         keep integer literals as-is (no const-array tables)
  --help                show this help
`;

function parseArgv(argv) {
  const opts = { input: null, out: null, asm: false, literals: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-o" || a === "--out") opts.out = argv[++i] || null;
    else if (a === "--asm") opts.asm = true;
    else if (a === "--no-literals") opts.literals = false;
    else if (a === "--help" || a === "-h") {
      process.stdout.write(HELP);
      process.exit(0);
    } else opts.input = a;
  }
  return opts;
}

function main(argv) {
  const opts = parseArgv(argv);
  if (!opts.input) {
    process.stdout.write("error: no input file given\n\n" + HELP);
    process.exit(1);
  }
  const { ast, fromSource, sourceFile } = loadAst(opts.input);
  const { std, ours } = splitAst(ast);

  const gen = new CodeGenerator({
    stdNodes: std,
    ourNodes: ours,
    options: { literals: opts.literals, asm: opts.asm },
  });
  const code = gen.generate();

  const header = fromSource && sourceFile ? extractIncludes(sourceFile) : "";
  const out = header + code;

  if (opts.out) {
    fs.writeFileSync(path.resolve(opts.out), out);
  } else {
    process.stdout.write(out + "\n");
  }
  return out;
}

module.exports = { main, parseArgv };

if (require.main === module) {
  main(process.argv.slice(2));
}