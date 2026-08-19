"use strict";

const functionDecl = (cg, node) => {
  const typeQ = cg.qualType(node);
  const retType = typeQ.split("(")[0].trim() || "int";
  const name = node.name === "main" ? "main" : cg.sym("FunctionDecl", node.id, node.name);
  const params = (node.inner || [])
    .filter((n) => n.kind === "ParmVarDecl")
    .map((p) => cg.render(p))
    .join(",");
  const variadic = !!node.variadic;
  const paramsText = (params ? params + (variadic ? ", ..." : "") : variadic ? "..." : "");
  const bodyNode = (node.inner || []).find((n) => n.kind === "CompoundStmt");
  if (!bodyNode) {
    // Compiler builtins are provided by the toolchain; no need to redeclare.
    if (name.startsWith("__")) return "";
    return `${retType} ${name}(${paramsText});`;
  }
  return `${retType} ${name}(${paramsText})${cg.render(bodyNode)}`;
};

const varDecl = (cg, node) => {
  const p = cg.varDeclParts(node);
  return `${p.storage}${p.base} ${p.name}${p.tail}${p.init}`;
};

const parmVarDecl = (cg, node) => {
  const q = cg.qualType(node);
  const name = cg.sym("ParmVarDecl", node.id, node.name);
  if (q.includes("(*")) return cg._substitute(cg.declarator(q, name));
  if (q.includes("[")) {
    const i = q.indexOf("[");
    const base = q.slice(0, i).trim();
    return `${base} ${name}${cg._substitute(q.slice(i))}`;
  }
  return `${q} ${name}`;
};

const fieldDecl = (cg, node) => {
  const q = cg.qualType(node);
  const name = cg.fieldName(node.id, node.name);
  let width = "";
  if (node.isBitfield) {
    const w = node.inner && node.inner[0] ? cg.constExpr(node.inner[0]) : "1";
    width = `:${w}`;
  }
  const anonId = cg.anonVarType.get(node.id);
  if (anonId) {
    const ap = cg.anonDeclParts(q, anonId);
    if (ap) return `${ap.base} ${name}${ap.tail}${width};`;
  }
  let base = q;
  let tail = "";
  if (q.includes("[") && q.includes("]")) {
    const i = q.indexOf("[");
    base = q.slice(0, i).trim();
    tail = q.slice(i);
  }
  if (base.includes("(*")) return `${cg.declarator(base, name)}${tail}${width};`;
  return `${base} ${name}${tail}${width};`;
};

// Skip entities that are only scaffolding around anonymous members: the
// IndirectFieldDecl accessors and the implicit anonymous-member FieldDecl
// (its type covers the layout that the inline anonymous RecordDecl provides).
const skipMember = (f) =>
  f.kind === "IndirectFieldDecl" ||
  (f.kind === "FieldDecl" && !f.name && !f.isBitfield);

const recordDecl = (cg, node) => {
  const tag = node.tagUsed || "struct";
  const fields = node.inner ? node.inner.filter((f) => !skipMember(f)).map((f) => cg.render(f)).join("") : "";
  if (node.name) {
    return !node.inner || !node.inner.length ? `${tag} ${node.name};` : `${tag} ${node.name}{${fields}};`;
  }
  if (cg.ownedAnonIds.has(node.id)) return "";
  if (cg.anonRecordConsumed.has(node.id)) return "";
  return node.inner && node.inner.length ? `${tag}{${fields}};` : `${tag};`;
};

// "enum A, B;" -> "A,B" (used both bare and inside a typedef).
const enumConsts = (cg, node) => {
  const consts = node.inner || [];
  let running = -1;
  return consts
    .map((c) => {
      const cname = cg.sym("EnumConstantDecl", c.id, c.name);
      const hasExplicit = c.inner && c.inner.length;
      let value;
      if (hasExplicit) {
        value = cg.constExpr(c.inner[0]);
        const num = c.inner[0].value;
        if (/^-?\d+$/.test(String(num))) running = parseInt(num, 10);
      } else {
        running += 1;
        value = running;
      }
      return `${cname} = ${value}`;
    })
    .join(",");
};

const enumDecl = (cg, node) => {
  const consts = node.inner || [];
  if (!consts.length) return `enum ${node.name || ""};`;
  if (cg.ownedEnumIds.has(node.id)) return "";
  const tag = node.name ? ` ${node.name}` : "";
  return `enum${tag}{${enumConsts(cg, node)}};`;
};

const enumConstantDecl = (cg, node) => cg.sym("EnumConstantDecl", node.id, node.name);

const typedefDecl = (cg, node) => {
  const owned = (() => {
    // Find an anonymous tag (struct/union/enum) owned by this typedef.
    const find = (m, kind) => {
      if (!m || typeof m !== "object") return null;
      if (m.ownedTagDecl && m.ownedTagDecl.kind === kind && !m.ownedTagDecl.name) {
        return m.ownedTagDecl.id;
      }
      const d = m.kind === "RecordType" || m.kind === "EnumType" ? m.decl : null;
      if (d && d.kind === kind && !d.name) return d.id;
      for (const k of Object.keys(m)) {
        if (typeof m[k] === "object") {
          const r = find(m[k], kind);
          if (r) return r;
        }
      }
      return null;
    };
    const record = find(node, "RecordDecl");
    if (record) return { kind: "RecordDecl", id: record };
    const en = find(node, "EnumDecl");
    if (en) return { kind: "EnumDecl", id: en };
    return null;
  })();
  if (owned) {
    if (owned.kind === "RecordDecl") {
      const rec = cg.anonRecords.get(owned.id);
      if (rec) {
        const fields = rec.inner
          ? rec.inner.filter((f) => !skipMember(f)).map((f) => cg.render(f)).join("")
          : "";
        return `typedef ${rec.tagUsed || "struct"}{${fields}} ${node.name};`;
      }
    } else {
      const en = cg.anonEnums.get(owned.id);
      if (en) return `typedef enum{${enumConsts(cg, en)}} ${node.name};`;
    }
  }
  return `typedef ${cg.declarator(cg.qualType(node), node.name)};`;
};

const staticAssertDecl = (cg, node) => {
  const inner = node.inner || [];
  const cond = inner[0] ? cg.constExpr(inner[0]) : "0";
  const msg = inner[1] ? cg.expr(inner[1]) : "";
  return `_Static_assert(${cond}${msg ? `,${msg}` : ""})`;
};

module.exports = {
  FunctionDecl: functionDecl,
  VarDecl: varDecl,
  ParmVarDecl: parmVarDecl,
  FieldDecl: fieldDecl,
  RecordDecl: recordDecl,
  TypedefDecl: typedefDecl,
  EnumDecl: enumDecl,
  EnumConstantDecl: enumConstantDecl,
  StaticAssertDecl: staticAssertDecl,
};