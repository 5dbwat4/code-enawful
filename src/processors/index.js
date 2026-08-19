"use strict";

const expressions = require("./expressions");
const statements = require("./statements");
const declarations = require("./declarations");

module.exports = Object.assign({}, expressions, statements, declarations);