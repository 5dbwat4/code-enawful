"use strict";

const CompoundStmt = (cg, node) => {
  const children = node.inner || [];
  const parts = [];
  for (const child of children) {
    const text = cg.isStmt(child.kind) ? cg.render(child) : `${cg.render(child)};`;
    parts.push(text);
    const noise = cg.maybeNoise();
    if (noise) parts.push(noise);
  }
  return `{${parts.join("")}}`;
};

const DeclStmt = (cg, node) => {
  const parts = (node.inner || [])
    .map((d) => {
      const t = cg.render(d).replace(/;+\s*$/, "");
      return t && t.trim() ? t : null;
    })
    .filter(Boolean);
  return parts.length ? `${parts.join(";")};` : ";";
};

const ReturnStmt = (cg, node) =>
  node.inner && node.inner.length ? `return ${cg.expr(node.inner[0])};` : "return;";

const wrapBody = (cg, node) =>
  node.kind === "CompoundStmt" ? cg.render(node) : `{${cg.stmt(node)}}`;

const IfStmt = (cg, node) => {
  const cond = cg.expr(node.inner[0]);
  const then = wrapBody(cg, node.inner[1]);
  const other = node.inner[2];
  const elsePart = other ? `else${wrapBody(cg, other)}` : "";
  return `if(${cond})${then}${elsePart}`;
};

const WhileStmt = (cg, node) => {
  const cond = cg.expr(node.inner[0]);
  return `while(${cond})${wrapBody(cg, node.inner[1])}`;
};

const DoStmt = (cg, node) => {
  const body = wrapBody(cg, node.inner[0]);
  const cond = cg.expr(node.inner[1]);
  return `do${body}while(${cond});`;
};

const hasKind = (n) => n && typeof n.kind === "string";

const ForStmt = (cg, node) => {
  // fixed 5-slot layout: [init, conditionVar, condition, increment, body]
  const init = node.inner[0];
  const cond = node.inner[2];
  const incr = node.inner[3];
  const body = node.inner[4];
  const initText = hasKind(init)
    ? init.kind === "DeclStmt"
      ? cg.forInit(init)
      : cg.expr(init)
    : "";
  const condText = hasKind(cond) ? cg.expr(cond) : "";
  const incrText = hasKind(incr) ? cg.expr(incr) : "";
  return `for(${initText};${condText};${incrText})${wrapBody(cg, body)}`;
};

const SwitchStmt = (cg, node) => {
  const cond = cg.expr(node.inner[0]);
  const body = node.inner[1] ? cg.render(node.inner[1]) : "";
  return `switch(${cond})${body}`;
};

const CaseStmt = (cg, node) => `case ${cg.constExpr(node.inner[0])}: ${node.inner[1] ? cg.stmt(node.inner[1]) : ""}`;

const DefaultStmt = (cg, node) => `default: ${node.inner[0] ? cg.stmt(node.inner[0]) : ""}`;

const BreakStmt = () => "break;";
const ContinueStmt = () => "continue;";
const NullStmt = () => ";";

const GotoStmt = (cg, node) => {
  const target = cg.labelById.get(node.targetLabelDeclId);
  return `goto ${target || node.name};`;
};

const LabelStmt = (cg, node) => `${node.name}: ${cg.stmt(node.inner[0])}`;

module.exports = {
  CompoundStmt,
  DeclStmt,
  ReturnStmt,
  IfStmt,
  WhileStmt,
  DoStmt,
  ForStmt,
  SwitchStmt,
  CaseStmt,
  DefaultStmt,
  BreakStmt,
  ContinueStmt,
  NullStmt,
  GotoStmt,
  LabelStmt,
};