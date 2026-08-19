"use strict";

const { Names } = require("./names");
const { LiteralTable } = require("./literals");
const { OperatorTable } = require("./ops");
const { asmNoise } = require("./asm");
const { collectReservedNames } = require("./ast");
const KINDS = require("./processors/index");

const STATEMENT_KINDS = new Set([
  "CompoundStmt",
  "DeclStmt",
  "ReturnStmt",
  "IfStmt",
  "WhileStmt",
  "ForStmt",
  "DoStmt",
  "SwitchStmt",
  "CaseStmt",
  "DefaultStmt",
  "BreakStmt",
  "ContinueStmt",
  "GotoStmt",
  "LabelStmt",
  "NullStmt",
]);

class CodeGenerator {
  constructor({ stdNodes = [], ourNodes, options = {} } = {}) {
    this.options = { literals: true, asm: false, ternaryHelper: false, ...options };
    this.reserved = collectReservedNames(stdNodes);
    // Identifiers starting with "__" are reserved by the C standard (and clang
    // builtins like __builtin_va_start may appear *after* the marker node).
    for (const name of collectReservedNames(ourNodes)) {
      if (name.startsWith("__")) this.reserved.add(name);
    }
    this.names = new Names({ reserved: Array.from(this.reserved) });
    this.literals = new LiteralTable({ names: this.names, enabled: this.options.literals });
    this.ops = new OperatorTable({ names: this.names });

    // id-based lookup tables built in a prepass over OUR code.
    this.fieldById = new Map(); // FieldDecl id -> { name, isBitfield }
    this.indirectById = new Map(); // IndirectFieldDecl id -> FieldDecl id (anon member)
    this.labelById = new Map(); // LabelDecl id -> name
    this.anonRecords = new Map(); // RecordDecl id -> node (anonymous)
    this.anonEnums = new Map(); // EnumDecl id -> node (anonymous, no tag)
    this.ownedAnonIds = new Set(); // anon RecordDecl ids owned by a TypedefDecl
    this.ownedEnumIds = new Set(); // anon EnumDecl ids owned by a TypedefDecl
    this.origToRenamed = new Map(); // original identifier -> obfuscated name (for VLA bounds in qualType text)
    this.anonVarType = new Map(); // VarDecl/FieldDecl id -> anon RecordDecl id (type is an inline anonymous struct/union)
    this.anonRecordConsumed = new Set(); // anon RecordDecl ids rendered inline by a declarator, not standalone
    this.rootByDeclId = new Map(); // member decl id -> canonical first-decl id
    this._prevEdges = new Map(); // decl id -> earlier (previousDecl) id
    this._prepass(ourNodes);
    this._resolveDeclChains();
    this.ourNodes = ourNodes;
  }

  _prepass(nodes) {
    const walk = (n) => {
      if (!n || typeof n !== "object") return;
      if (n.kind === "LabelStmt" && typeof n.declId === "string") {
        this.labelById.set(n.declId, n.name);
      }
      if (n.kind === "FieldDecl") {
        this.fieldById.set(n.id, { name: n.name, isBitfield: !!n.isBitfield });
      }
      if (n.kind === "RecordDecl" && !n.name) {
        this.anonRecords.set(n.id, n);
      }
      if (n.kind === "EnumDecl" && !n.name) {
        this.anonEnums.set(n.id, n);
      }
      if (n.kind === "RecordDecl") {
        // Anonymous struct/union *members* surface as an IndirectFieldDecl
        // next to the anonymous RecordDecl. Pair them up by field name so
        // member accesses (`s.u`) resolve to the same obfuscated name that
        // the field declaration renders as.
        const anonFields = new Map();
        for (const ch of n.inner || []) {
          if (ch.kind === "RecordDecl" && !ch.name && Array.isArray(ch.inner)) {
            for (const f of ch.inner) {
              if (f.kind === "FieldDecl") anonFields.set(f.name, f.id);
            }
          }
        }
        for (const ch of n.inner || []) {
          if (ch.kind === "IndirectFieldDecl" && anonFields.has(ch.name)) {
            this.indirectById.set(ch.id, anonFields.get(ch.name));
          }
        }
      }
      if ((n.kind === "FunctionDecl" || n.kind === "VarDecl") &&
          typeof n.id === "string" && typeof n.previousDecl === "string") {
        // Prototype+definition (and extern+definition) share one symbol.
        this._prevEdges.set(n.id, n.previousDecl);
      }
      if (n.kind === "TypedefDecl") {
        const findTag = (m, kind) => {
          if (!m || typeof m !== "object") return null;
          if (m.ownedTagDecl && m.ownedTagDecl.kind === kind && !m.ownedTagDecl.name) {
            return m.ownedTagDecl.id;
          }
          const d = m.kind === "RecordType" || m.kind === "EnumType" ? m.decl : null;
          if (d && d.kind === kind && !d.name) return d.id;
          for (const k of Object.keys(m)) {
            if (typeof m[k] === "object") {
              const r = findTag(m[k], kind);
              if (r) return r;
            }
          }
          return null;
        };
        const rec = findTag(n, "RecordDecl");
        if (rec) this.ownedAnonIds.add(rec);
        const en = findTag(n, "EnumDecl");
        if (en) this.ownedEnumIds.add(en);
      }
      if (Array.isArray(n.inner)) {
        this._pairAnonRecords(n.inner);
        n.inner.forEach(walk);
      }
    };
    nodes.forEach(walk);
    this._pairAnonRecords(nodes);
  }

  // Pair anonymous struct/union definitions with the VarDecl/FieldDecl whose
  // type they are (e.g. `struct {...} x;`). The record must then be emitted
  // inline as the declarator's type instead of as a standalone definition.
  _pairAnonRecords(list) {
    let pendingAnon = null;
    for (const item of list || []) {
      if (!item || typeof item !== "object") continue;
      if (item.kind === "RecordDecl" && !item.name) {
        pendingAnon = item;
        continue;
      }
      if (!pendingAnon) continue;
      const isDeclarator = item.kind === "VarDecl" ||
        (item.kind === "FieldDecl" && !item.isBitfield && item.name);
      if (isDeclarator && this.isAnonTagType(this.qualType(item))) {
        this.anonVarType.set(item.id, pendingAnon.id);
        this.anonRecordConsumed.add(pendingAnon.id);
      }
      pendingAnon = null;
    }
  }

  _resolveDeclChains() {
    for (const id of Array.from(this._prevEdges.keys())) {
      let root = id;
      const seen = new Set();
      while (this._prevEdges.has(root) && !seen.has(root)) {
        seen.add(root);
        root = this._prevEdges.get(root);
      }
      this.rootByDeclId.set(id, root);
    }
    this._prevEdges.clear();
  }

  isStmt(kind) {
    return STATEMENT_KINDS.has(kind);
  }

  // Type strings that reference an anonymous struct/union ("struct (unnamed
  // at ...)"), which have no tag to name in an emitted declaration.
  isAnonTagType(q) {
    return (
      typeof q === "string" &&
      /^(struct|union)\s*\(/.test(q) &&
      /anonymous|unnamed/.test(q)
    );
  }

  // The inline definition text for an anonymous RecordDecl: "struct{...}".
  anonTagText(id) {
    const rec = this.anonRecords.get(id);
    if (!rec) return null;
    const fields = (rec.inner || [])
      .filter(
        (f) =>
          !(f.kind === "IndirectFieldDecl") &&
          !(f.kind === "FieldDecl" && !f.name && !f.isBitfield)
      )
      .map((f) => this.render(f))
      .join("");
    return `${rec.tagUsed || "struct"}{${fields}}`;
  }

  // Build a declarator base+tail for an anonymous-record-typed declarator,
  // keeping any pointer/array decorations that trail the type ("struct{...}
  // *", "struct{...} [2]").
  anonDeclParts(q, anonId) {
    const tag = this.anonTagText(anonId);
    if (!tag) return null;
    const m = q.match(/^(struct|union)\s*\([^)]*\)/);
    if (!m) return { base: tag, tail: "" };
    const after = q.slice(m[0].length).trim();
    const b = after.indexOf("[");
    const rest = (b === -1 ? after : after.slice(0, b)).trim();
    const tail = b === -1 ? "" : this._substitute(after.slice(b));
    return { base: rest ? `${tag} ${rest}` : tag, tail };
  }

  // Render any node (statement or expression).
  render(node) {
    if (!node || typeof node.kind !== "string") {
      throw new Error(`cannot render node: ${JSON.stringify(node)}`);
    }
    if (node.kind === "GCCAsmStmt" || node.kind === "MSAsmStmt" || node.kind === "AsmStmt") {
      throw new Error(
        `inline __asm__ statements cannot be reconstructed (clang's ast-dump=json discards the asm template); ` +
          `remove them before obfuscating this file`
      );
    }
    const handler = KINDS[node.kind];
    if (!handler) throw new Error(`Unsupported node kind: ${node.kind}`);
    return handler(this, node);
  }

  // Render an expression (no trailing semicolon).
  expr(node) {
    return this.render(node);
  }

  // Render a statement (adds ";" for bare expression statements).
  stmt(node) {
    const text = this.render(node);
    return this.isStmt(node.kind) ? text : `${text};`;
  }

  qualType(node) {
    return (node && node.type && node.type.qualType) || "";
  }

  sym(kind, id, name) {
    const rootId =
      typeof id === "string" && this.rootByDeclId.has(id)
        ? this.rootByDeclId.get(id)
        : id;
    const out = this.names.name(`${kind}:${rootId ?? ""}:${name}`);
    // Remember the original spelling so VLA bounds (which the AST only keeps
    // as text like "int[n]") can be re-pointed at the obfuscated name.
    if (
      (kind === "VarDecl" || kind === "ParmVarDecl" || kind === "EnumConstantDecl") &&
      typeof name === "string" && name !== ""
    ) {
      this.origToRenamed.set(name, out);
    }
    return out;
  }

  fieldName(id, name) {
    if (typeof id === "string" && id !== "") {
      if (this.indirectById.has(id)) id = this.indirectById.get(id);
      return this.names.name(`FieldDecl:${id}`);
    }
    return this.names.name(`FieldDecl:${name}`);
  }

  // Rewrite plain identifiers inside a type-text fragment (VLA bounds, etc.)
  // to their obfuscated spellings. Non-renamed tokens (keywords, builtin
  // types, operators, literals) are left untouched.
  _substitute(text) {
    if (!text || typeof text !== "string") return text;
    return text.replace(/\b[A-Za-z_][A-Za-z0-9_]*\b/g, (m) =>
      this.origToRenamed.has(m) ? this.origToRenamed.get(m) : m
    );
  }

  literal(value, typeQual) {
    return this.literals.push(value, typeQual);
  }

  // Inline a declarator name into an abstract type string. Handles the common
  // function-pointer case "RET (*)(ARGS)" -> "RET (*NAME)(ARGS)".
  declarator(typeStr, name) {
    if (typeof typeStr === "string" && typeStr.includes("(*")) {
      const i = typeStr.indexOf("(*");
      const j = typeStr.indexOf(")", i);
      if (j !== -1) return typeStr.slice(0, j) + name + typeStr.slice(j);
    }
    return `${typeStr} ${name}`;
  }

  // Integer constants in contexts that require a constant expression
  // (enum values, case labels, file-scope initializers, bit-field widths)
  // must NOT go through the const-array table: an array subscript is not an
  // ICE. unwrapConstant lets processors render those in "raw" mode.
  constExpr(node) {
    this.options[":constDepth"] = (this.options[":constDepth"] || 0) + 1;
    try {
      return this.render(node);
    } finally {
      this.options[":constDepth"] -= 1;
    }
  }

  get constMode() {
    return (this.options[":constDepth"] || 0) > 0;
  }

  // Binary operator: returns rendered text.
  binaryOp(opcode, type, ltype, rtype, l, r) {
    if (this.constMode) return `(${l} ${opcode} ${r})`;
    const h = this.ops.binary(opcode, type, ltype, rtype);
    if (!h) return `(${l} ${opcode} ${r})`;
    return h.expr(l, r);
  }

  isBitfieldMember(node) {
    if (node.kind !== "MemberExpr") return false;
    const f = this.fieldById.get(node.referencedMemberDecl);
    return !!(f && f.isBitfield);
  }

  maybeNoise() {
    const n = asmNoise(this.options.asm);
    return n ? `${n};` : "";
  }

  varDeclParts(node) {
    const storage =
      node.storageClass && node.storageClass !== "none" ? `${node.storageClass} ` : "";
    const q = node.type && node.type.qualType ? node.type.qualType : "";
    const name = this.sym("VarDecl", node.id, node.name);

    // `struct {...} x;` — the anonymous definition rides along as the type.
    const anonId = this.anonVarType.get(node.id);
    if (anonId) {
      const ap = this.anonDeclParts(q, anonId);
      if (ap) {
        return {
          storage,
          base: ap.base,
          tail: ap.tail,
          name,
          init: this._init(node, node.storageClass === "static"),
        };
      }
    }

    let base = q;
    let tail = "";
    if (q.includes("[") && q.includes("]")) {
      const i = q.indexOf("[");
      base = q.slice(0, i).trim();
      tail = q.slice(i);
    }
    if (q.includes("(*")) {
      const decl = this._substitute(this.declarator(q, name));
      return { storage, base: decl, tail: "", name: "", init: this._init(node, true) };
    }
    if (tail.includes("[")) tail = this._substitute(tail);
    return { storage, base, tail, name, init: this._init(node, node.storageClass === "static") };
  }

  // Static-storage objects need a constant initializer regardless of scope.
  _init(node, forceConst) {
    if (!node.inner || !node.inner.length) return "";
    const initNode = node.inner[0];
    const mode = forceConst || !this.inFunction ? "const" : "runtime";
    return mode === "const" ? `=${this.constExpr(initNode)}` : `=${this.expr(initNode)}`;
  }

  // Render a DeclStmt without the trailing ";": used inside for(;;) headers.
  forInit(declStmt) {
    const decls = declStmt.inner || [];
    const out = [];
    for (let i = 0; i < decls.length; i++) {
      const d = decls[i];
      if (d.kind !== "VarDecl") {
        out.push(this.render(d));
        continue;
      }
      const p = this.varDeclParts(d);
      out.push(i === 0 ? `${p.storage}${p.base} ${p.name}${p.tail}${p.init}` : `${p.name}${p.tail}${p.init}`);
    }
    return out.join(", ");
  }

  generate() {
    // Order matters: type/typedef/enum/global/prototype declarations must
    // precede the helper preamble (helpers may use user typedefs), and the
    // preamble must precede the function bodies that call it.
    const preDecls = [];
    const funcDefs = [];
    for (const n of this.ourNodes) {
      const isFn = n.kind === "FunctionDecl";
      const hasBody = isFn && (n.inner || []).some((c) => c.kind === "CompoundStmt");
      (isFn && hasBody ? funcDefs : preDecls).push(n);
    }
    const renderTop = (arr) =>
      arr
        .map((n) => {
          this.inFunction = n.kind === "FunctionDecl";
          const text = this.render(n);
          if (!text || !text.trim()) return " ";
          return n.kind === "FunctionDecl"
            ? text
            : text.endsWith(";")
              ? text
              : `${text};`;
        })
        .join("");
    // Render function bodies first so the operator/literal caches fill up.
    const declPart = renderTop(preDecls);
    const funcPart = renderTop(funcDefs);
    const preamble = this.ops.emit() + this.literals.emit();
    return declPart + preamble + funcPart;
  }
}

module.exports = { CodeGenerator, STATEMENT_KINDS };