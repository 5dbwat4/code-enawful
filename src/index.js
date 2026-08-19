"use strict";

const { CodeGenerator } = require("./codegen");
const { loadAst, splitAst } = require("./ast");
const { Names } = require("./names");

module.exports = {
  CodeGenerator,
  loadAst,
  splitAst,
  Names,
};