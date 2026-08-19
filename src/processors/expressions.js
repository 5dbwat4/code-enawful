"use strict";

const escapeChar = (code) => {
  const map = {
    0: "\\0",
    7: "\\a",
    8: "\\b",
    9: "\\t",
    10: "\\n",
    11: "\\v",
    12: "\\f",
    13: "\\r",
    39: "\\'",
    34: "\\\"",
    92: "\\\\",
  };
  if (map[code]) return map[code];
  if (code < 32 || code > 126) return "\\" + code.toString(8).padStart(3, "0");
  return String.fromCharCode(code);
};

const DeclRefExpr = (cg, node) => {
  const ref = node.referencedDecl;
  if (!ref) return node.name || "";
  if (ref.name === "main") return "main";
  if (cg.reserved.has(ref.name)) return ref.name;
  if (typeof ref.id === "string" && ref.id !== "") {
    return cg.sym(ref.kind, ref.id, ref.name);
  }
  return cg.reserved.has(ref.name) ? ref.name : cg.names.name(`${ref.kind}:${ref.name}`);
};

const IntegerLiteral = (cg, node) => {
  if (cg.constMode) return typeof node.value === "string" ? node.value : String(node.value);
  return cg.literal(node.value, cg.qualType(node));
};

const CharacterLiteral = (cg, node) => `'${escapeChar(node.value)}'`;

const FloatingLiteral = (cg, node) => String(node.value);

const StringLiteral = (cg, node) => node.value || "\"\"";

const BinaryOperator = (cg, node) => {
  const l = node.inner[0];
  const r = node.inner[1];
  const ltype = cg.qualType(l);
  const rtype = cg.qualType(r);
  const type = cg.qualType(node) || ltype || "int";
  if (node.opcode === "=" && cg.isBitfieldMember(l)) {
    return `(${cg.expr(l)} = ${cg.expr(r)})`;
  }
  return cg.binaryOp(node.opcode, type, ltype, rtype, cg.expr(l), cg.expr(r));
};

const CompoundAssignOperator = (cg, node) =>
  `(${cg.expr(node.inner[0])} ${node.opcode} ${cg.expr(node.inner[1])})`;

const UnaryOperator = (cg, node) => {
  const inner = node.inner[0];
  const operand = cg.expr(inner);
  const op = node.opcode;
  if (op === "++" || op === "--") {
    if (cg.isBitfieldMember(inner)) {
      return node.isPostfix ? `${operand}${op}` : `${op}${operand}`;
    }
    const type = cg.qualType(inner) || "int";
    const h = cg.ops.unary(op, node.isPostfix, type);
    return h.expr(operand);
  }
  return node.isPostfix ? `${operand}${op}` : `${op}${operand}`;
};

const ConditionalOperator = (cg, node) => {
  const c = cg.expr(node.inner[0]);
  const a = cg.expr(node.inner[1]);
  const b = cg.expr(node.inner[2]);
  return `(${c}?${a}:${b})`;
};

const ImplicitCastExpr = (cg, node) => {
  if (node.castKind === "NullToPointer") return "0";
  return cg.expr(node.inner[0]);
};

const CStyleCastExpr = (cg, node) => `(${cg.qualType(node)})${cg.expr(node.inner[0])}`;

const ParenExpr = (cg, node) => `(${cg.expr(node.inner[0])})`;

const CallExpr = (cg, node) => {
  const callee = cg.expr(node.inner[0]);
  const args = node.inner.length > 1 ? node.inner.slice(1).map((a) => cg.expr(a)).join(",") : "";
  return `${callee}(${args})`;
};

const MemberExpr = (cg, node) => {
  // Anonymous struct/union members surface as `x.<anonField>.field` in the
  // AST: climb past the empty-named intermediate member so the emitted form
  // is plain `x.field`.
  let base = node.inner[0];
  while (base && base.kind === "MemberExpr" && base.name === "") {
    base = (base.inner && base.inner[0]) || null;
  }
  const baseText = cg.expr(base);
  const sep = node.isArrow ? "->" : ".";
  const field = cg.fieldName(node.referencedMemberDecl, node.name);
  return `${baseText}${sep}${field}`;
};

const ArraySubscriptExpr = (cg, node) =>
  `${cg.expr(node.inner[0])}[${cg.expr(node.inner[1])}]`;

const InitListExpr = (cg, node) => {
  if (node.inner && node.inner.length) {
    return `{${node.inner.map((e) => cg.expr(e)).join(",")}}`;
  }
  if (Array.isArray(node.array_filler) && node.array_filler.length) {
    const zeroFilled = node.array_filler.every((e) => {
      if (e.kind === "ImplicitValueInitExpr") return true;
      if (e.kind === "IntegerLiteral" && e.value === "0") return true;
      return false;
    });
    if (zeroFilled) return "{0}";
    return `{${node.array_filler.map((e) => (e.kind === "ImplicitValueInitExpr" ? "0" : cg.render(e))).join(",")}}`;
  }
  return "{}";
};

const UnaryExprOrTypeTraitExpr = (cg, node) => {
  // `_Alignof` and GNU `__alignof__(x)` are the same operation; C11's keyword
  // is `_Alignof` (plain `alignof` is C23-only and fails on gnu11).
  const op = node.name === "alignof" || node.name === "__alignof" ? "_Alignof" : node.name;
  if (node.inner && node.inner.length === 1) {
    return `${op}(${cg.expr(node.inner[0])})`;
  }
  return `${op}(${(node.argType && node.argType.qualType) || cg.qualType(node)})`;
};

const PredefinedExpr = (cg, node) => node.name || "__func__";

const StmtExpr = (cg, node) => `(${cg.render(node.inner[0])})`;

const ImplicitValueInitExpr = () => "0";

// `_Generic` pairs a controlling expression against a list of types. clang's
// dump carries only the *selected* association as an expression, so emitting
// that result is the faithful rewrite (types may name user typedefs that are
// renamed elsewhere, which a rebuilt `_Generic(...)` could not reference).
const GenericSelectionExpr = (cg, node) => {
  const assocs = (node.inner || [])
    .slice(1)
    .filter((a) => a && typeof a === "object" && a.associationKind);
  let sel = assocs.find((a) => a.selected);
  if (!sel) sel = assocs.find((a) => a.associationKind === "default") || assocs[0];
  if (!sel) return "";
  const res = (sel.inner || [])[sel.inner.length - 1];
  return res ? cg.expr(res) : "";
};

const ConstantExpr = (cg, node) => (node.inner && node.inner.length ? cg.expr(node.inner[0]) : node.value);

const VAArgExpr = (cg, node) => `va_arg(${cg.expr(node.inner[0])},${cg.qualType(node)})`;

const CompoundLiteralExpr = (cg, node) => `(${cg.qualType(node)})${cg.expr(node.inner[0])}`;

module.exports = {
  DeclRefExpr,
  IntegerLiteral,
  CharacterLiteral,
  FloatingLiteral,
  StringLiteral,
  BinaryOperator,
  CompoundAssignOperator,
  UnaryOperator,
  ConditionalOperator,
  ImplicitCastExpr,
  CStyleCastExpr,
  ParenExpr,
  CallExpr,
  MemberExpr,
  ArraySubscriptExpr,
  InitListExpr,
  UnaryExprOrTypeTraitExpr,
  ConstantExpr,
  VAArgExpr,
  CompoundLiteralExpr,
  PredefinedExpr,
  StmtExpr,
  ImplicitValueInitExpr,
  GenericSelectionExpr,
};