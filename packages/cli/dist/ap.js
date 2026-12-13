#!/usr/bin/env node
import { createRequire as __apCreateRequire } from 'node:module';
const require = __apCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/identity.js"(exports) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap2 = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
    var isPair2 = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar3 = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq3 = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar3(node) || isCollection(node)) && !!node.anchor;
    exports.ALIAS = ALIAS;
    exports.DOC = DOC;
    exports.MAP = MAP;
    exports.NODE_TYPE = NODE_TYPE;
    exports.PAIR = PAIR;
    exports.SCALAR = SCALAR;
    exports.SEQ = SEQ;
    exports.hasAnchor = hasAnchor;
    exports.isAlias = isAlias;
    exports.isCollection = isCollection;
    exports.isDocument = isDocument;
    exports.isMap = isMap2;
    exports.isNode = isNode;
    exports.isPair = isPair2;
    exports.isScalar = isScalar3;
    exports.isSeq = isSeq3;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/visit.js"(exports) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit2(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit2.BREAK = BREAK;
    visit2.SKIP = SKIP;
    visit2.REMOVE = REMOVE;
    function visit_(key, node, visitor, path) {
      const ctrl = callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visit_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = visit_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = visit_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path) {
      const ctrl = await callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visitAsync_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = await visitAsync_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path) {
      if (typeof visitor === "function")
        return visitor(key, node, path);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path);
      return void 0;
    }
    function replaceNode(key, path, node) {
      const parent = path[path.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports.visit = visit2;
    exports.visitAsync = visitAsync;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/directives.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit2 = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error) {
            onError(String(error));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit2.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports.Directives = Directives;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/anchors.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit2 = require_visit();
    function anchorIsValid(anchor2) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor2)) {
        const sa = JSON.stringify(anchor2);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit2.visit(root, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor2 = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor2);
          return anchor2;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error = new Error("Failed to resolve repeated object (this should not happen)");
              error.source = source;
              throw error;
            }
          }
        },
        sourceObjects
      };
    }
    exports.anchorIsValid = anchorIsValid;
    exports.anchorNames = anchorNames;
    exports.createNodeAnchors = createNodeAnchors;
    exports.findNewAnchor = findNewAnchor;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/applyReviver.js"(exports) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports.applyReviver = applyReviver;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/toJS.js"(exports) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports.toJS = toJS;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Node.js"(exports) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports.NodeBase = NodeBase;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Alias.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var visit2 = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit2.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        if (found && ctx) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const source = this.resolve(ctx.doc, ctx);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor2 = anchors2 && source && anchors2.get(source);
        return anchor2 ? anchor2.count * anchor2.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c = getAliasCount(doc, item, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports.Alias = Alias;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports.Scalar = Scalar;
    exports.isScalarValue = isScalarValue;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/createNode.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports.createNode = createNode;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Collection.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        const k = path[i];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          const [key, ...rest] = path;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        const [key, ...rest] = path;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        const [key, ...rest] = path;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports.Collection = Collection;
    exports.collectionFromPath = collectionFromPath;
    exports.isEmptyPath = isEmptyPath;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyComment.js"(exports) {
    "use strict";
    var stringifyComment = (str3) => str3.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str3, indent, comment) => str3.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str3.endsWith(" ") ? "" : " ") + comment;
    exports.indentComment = indentComment;
    exports.lineComment = lineComment;
    exports.stringifyComment = stringifyComment;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/foldFlowLines.js"(exports) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text.length <= endStep)
        return text;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text[i += 1];
                overflow = true;
              }
              const j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text;
      if (onFold)
        onFold();
      let res = text.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text.length;
        if (fold === 0)
          res = `
${indent}${text.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text[fold]}\\`;
          res += `
${indent}${text.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text[++i];
        } else {
          do {
            ch = text[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text[start];
        }
      }
      return end;
    }
    exports.FOLD_BLOCK = FOLD_BLOCK;
    exports.FOLD_FLOW = FOLD_FLOW;
    exports.FOLD_QUOTED = FOLD_QUOTED;
    exports.foldFlowLines = foldFlowLines;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyString.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str3) => /^(%|---|\.\.\.)/m.test(str3);
    function lineLengthOverLimit(str3, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str3.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str3[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str3 = "";
      let start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
          str3 += json.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str3 += json.slice(start, i);
                const code = json.substr(i + 2, 4);
                switch (code) {
                  case "0000":
                    str3 += "\\0";
                    break;
                  case "0007":
                    str3 += "\\a";
                    break;
                  case "000b":
                    str3 += "\\v";
                    break;
                  case "001b":
                    str3 += "\\e";
                    break;
                  case "0085":
                    str3 += "\\N";
                    break;
                  case "00a0":
                    str3 += "\\_";
                    break;
                  case "2028":
                    str3 += "\\L";
                    break;
                  case "2029":
                    str3 += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str3 += "\\x" + code.substr(2);
                    else
                      str3 += json.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
                i += 1;
              } else {
                str3 += json.slice(start, i) + "\n\n";
                while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
                  str3 += "\n";
                  i += 2;
                }
                str3 += indent;
                if (json[i + 2] === " ")
                  str3 += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str3 = start ? str3 + json.slice(start) : json;
      return implicitKey ? str3 : foldFlowLines.foldFlowLines(str3, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str3 = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test2 = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str3);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test2) || compat?.some(test2))
          return quotedString(value, ctx);
      }
      return implicitKey ? str3 : foldFlowLines.foldFlowLines(str3, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports.stringifyString = stringifyString;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringify.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor2 = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor2 && anchors.anchorIsValid(anchor2)) {
        anchors$1.add(anchor2);
        props.push(`&${anchor2}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str3 = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str3;
      return identity.isScalar(node) || str3[0] === "{" || str3[0] === "[" ? `${props} ${str3}` : `${props}
${ctx.indent}${str3}`;
    }
    exports.createStringifyContext = createStringifyContext;
    exports.stringify = stringify;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyPair.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str3 = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str3.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str3 === "" ? "?" : explicitKey ? `? ${str3}` : str3;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str3 = `? ${str3}`;
        if (keyComment && !keyCommentDone) {
          str3 += stringifyComment.lineComment(str3, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str3;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str3 += stringifyComment.lineComment(str3, ctx.indent, commentString(keyComment));
        str3 = `? ${str3}
${indent}:`;
      } else {
        str3 = `${str3}:`;
        if (keyComment)
          str3 += stringifyComment.lineComment(str3, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str3.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str3 += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str3 += stringifyComment.lineComment(str3, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str3;
    }
    exports.stringifyPair = stringifyPair;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/log.js"(exports) {
    "use strict";
    var node_process = __require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports.debug = debug;
    exports.warn = warn;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (const it of source.items)
          mergeValue(ctx, map, it);
      else if (Array.isArray(source))
        for (const it of source)
          mergeValue(ctx, map, it);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports.addMergeToJSMap = addMergeToJSMap;
    exports.isMergeKey = isMergeKey;
    exports.merge = merge;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports) {
    "use strict";
    var log = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports.addPairToJSMap = addPairToJSMap;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Pair.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports.Pair = Pair;
    exports.createPair = createPair;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyCollection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str4 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str4 += stringifyComment.lineComment(str4, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str4);
      }
      let str3;
      if (lines.length === 0) {
        str3 = flowChars.start + flowChars.end;
      } else {
        str3 = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str3 += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str3 += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str3;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, false);
          if (item.comment)
            comment = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str3 = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str3.includes("\n"));
        if (i < items.length - 1) {
          str3 += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str3.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str3 += ",";
          }
        }
        if (comment)
          str3 += stringifyComment.lineComment(str3, itemIndent, commentString(comment));
        lines.push(str3);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str3 = start;
          for (const line of lines)
            str3 += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str3}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports.stringifyCollection = stringifyCollection;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLMap.js"(exports) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node = it?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports.YAMLMap = YAMLMap;
    exports.findPair = findPair;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/map.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports.map = map;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLSeq.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports.YAMLSeq = YAMLSeq;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/seq.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports.seq = seq;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/string.js"(exports) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str3) => str3,
      stringify(item, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports.string = string;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/null.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports.nullTag = nullTag;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str3) => new Scalar.Scalar(str3[0] === "t" || str3[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports.boolTag = boolTag;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyNumber.js"(exports) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        if (i < 0) {
          i = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports.stringifyNumber = stringifyNumber;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str3) => str3.slice(-3).toLowerCase() === "nan" ? NaN : str3[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str3) => parseFloat(str3),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str3) {
        const node = new Scalar.Scalar(parseFloat(str3));
        const dot = str3.indexOf(".");
        if (dot !== -1 && str3[str3.length - 1] === "0")
          node.minFractionDigits = str3.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str3, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str3) : parseInt(str3.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 2, 8, opt),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports.schema = schema;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/json/schema.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str3) => str3,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str3) => str3 === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str3, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str3) : parseInt(str3, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str3) => parseFloat(str3),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str3, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str3)}`);
        return str3;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports.schema = schema;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports) {
    "use strict";
    var node_buffer = __require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str3 = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str3.length);
          for (let i = 0; i < str3.length; ++i)
            buffer[i] = str3.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str3;
        if (typeof node_buffer.Buffer === "function") {
          str3 = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str3 = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n = Math.ceil(str3.length / lineWidth);
          const lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
            lines[i] = str3.substr(o, lineWidth);
          }
          str3 = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str3 }, ctx, onComment, onChompKeep);
      }
    };
    exports.binary = binary;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports.createPairs = createPairs;
    exports.pairs = pairs;
    exports.resolvePairs = resolvePairs;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        const map = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports.YAMLOMap = YAMLOMap;
    exports.omap = omap;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports.falseTag = falseTag;
    exports.trueTag = trueTag;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str3) => str3.slice(-3).toLowerCase() === "nan" ? NaN : str3[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str3) => parseFloat(str3.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str3) {
        const node = new Scalar.Scalar(parseFloat(str3.replace(/_/g, "")));
        const dot = str3.indexOf(".");
        if (dot !== -1) {
          const f = str3.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str3, offset, radix, { intAsBigInt }) {
      const sign = str3[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str3 = str3.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str3 = `0b${str3}`;
            break;
          case 8:
            str3 = `0o${str3}`;
            break;
          case 16:
            str3 = `0x${str3}`;
            break;
        }
        const n2 = BigInt(str3);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str3, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str3 = value.toString(radix);
        return value < 0 ? "-" + prefix + str3.substr(1) : prefix + str3;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 2, 2, opt),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 1, 8, opt),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str3, _onError, opt) => intResolve(str3, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intBin = intBin;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set2.items.push(Pair.createPair(value, null, ctx));
          }
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports.YAMLSet = YAMLSet;
    exports.set = set;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str3, asBigInt) {
      const sign = str3[0];
      const parts = sign === "-" || sign === "+" ? str3.substring(1) : str3;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str3, _onError, { intAsBigInt }) => parseSexagesimal(str3, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str3) => parseSexagesimal(str3, false),
      stringify: stringifySexagesimal
    };
    var timestamp = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str3) {
        const match = str3.match(timestamp.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports.floatTime = floatTime;
    exports.intTime = intTime;
    exports.timestamp = timestamp;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set = require_set();
    var timestamp = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports.schema = schema;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/tags.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set = require_set();
    var timestamp = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports.coreKnownTags = coreKnownTags;
    exports.getTags = getTags;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/Schema.js"(exports) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports.Schema = Schema;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyDocument.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports.stringifyDocument = stringifyDocument;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/Document.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        if (Collection.isEmptyPath(path)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        if (Collection.isEmptyPath(path))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        if (Collection.isEmptyPath(path))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        if (Collection.isEmptyPath(path)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports.Document = Document;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/errors.js"(exports) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message) {
        super();
        this.name = name;
        this.code = code;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLParseError", pos, code, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLWarning", pos, code, message);
      }
    };
    var prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports.YAMLError = YAMLError;
    exports.YAMLParseError = YAMLParseError;
    exports.YAMLWarning = YAMLWarning;
    exports.prettifyError = prettifyError;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-props.js"(exports) {
    "use strict";
    function resolveProps(tokens2, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor2 = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens2) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor2 || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor2)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor2 = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor2 || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens2[tokens2.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor: anchor2,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports.resolveProps = resolveProps;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-contains-newline.js"(exports) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports.containsNewline = containsNewline;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports.flowIndentCheck = flowIndentCheck;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-map-includes.js"(exports) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports.mapIncludes = mapIncludes;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-map.js"(exports) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep: sep2, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep2?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep2) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep2 ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep2, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports.resolveBlockMap = resolveBlockMap;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-seq.js"(exports) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports.resolveBlockSeq = resolveBlockSeq;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-end.js"(exports) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep2 = "";
        for (const token of end) {
          const { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep2 + cb;
              sep2 = "";
              break;
            }
            case "newline":
              if (comment)
                sep2 += source;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports.resolveEnd = resolveEnd;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap2 = fc.start.source === "{";
      const fcName = isMap2 ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap2 ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep: sep2, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep2?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep2 && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap2 && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap2 && !sep2 && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep2, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep2 ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap2 && !props.found && ctx.options.strict) {
              if (sep2)
                for (const st of sep2) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep2, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap2) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap2 ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports.resolveFlowCollection = resolveFlowCollection;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor: anchor2, newlineAfterProp: nl } = props;
        const lastProp = anchor2 && tagToken ? anchor2.offset > tagToken.offset ? anchor2 : tagToken : anchor2 ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports.composeCollection = composeCollection;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar3, onError) {
      const start = scalar3.offset;
      const header = parseBlockScalarHeader(scalar3, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar3.source ? splitLines(scalar3.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar3.source)
          end2 += scalar3.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar3.indent + header.indent;
      let offset = scalar3.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep2 = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep2 + indent.slice(trimIndent) + content;
          sep2 = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep2 === " ")
            sep2 = "\n";
          else if (!prevMoreIndented && sep2 === "\n")
            sep2 = "\n\n";
          value += sep2 + indent.slice(trimIndent) + content;
          sep2 = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep2 === "\n")
            value += "\n";
          else
            sep2 = "\n";
        } else {
          value += sep2 + content;
          sep2 = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar3.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error = -1;
      for (let i = 1; i < source.length; ++i) {
        const ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error === -1)
            error = offset + i;
        }
      }
      if (error !== -1)
        onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment = "";
      let length = source.length;
      for (let i = 1; i < props.length; ++i) {
        const token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message);
            }
            length += token.source.length;
            comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports.resolveBlockScalar = resolveBlockScalar;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar3, strict, onError) {
      const { offset, type, source, end } = scalar3;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar3, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      const line = /(.*?)\r?\n/sy;
      let match = line.exec(source);
      if (!match)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, "");
      let sep2 = " ";
      let pos = line.lastIndex;
      while (match = line.exec(source)) {
        const lm = match[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep2 === "\n")
            res += sep2;
          else
            sep2 = "\n";
        } else {
          res += sep2 + lm;
          sep2 = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source);
      return res + sep2 + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        const ch = source[i];
        if (ch === "\r" && source[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "\r" && source[i + 1] === "\n") {
            next = source[++i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i + 1, length, onError);
            i += length;
          } else {
            const raw = source.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source[i + 1];
          while (next === " " || next === "	")
            next = source[++i + 1];
          if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
            res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports.resolveFlowScalar = resolveFlowScalar;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar3;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar3 = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar3 = new Scalar.Scalar(value);
      }
      scalar3.range = range;
      scalar3.source = value;
      if (type)
        scalar3.type = type;
      if (tagName)
        scalar3.tag = tagName;
      if (tag.format)
        scalar3.format = tag.format;
      if (comment)
        scalar3.comment = comment;
      return scalar3;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports.composeScalar = composeScalar;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports.emptyScalarPosition = emptyScalarPosition;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-node.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment, anchor: anchor2, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx, token, onError);
          if (anchor2 || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token, tag, onError);
          if (anchor2)
            node.anchor = anchor2.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token, props, onError);
            if (anchor2)
              node.anchor = anchor2.source.substring(1);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
      if (anchor2 && node.anchor === "")
        onError(anchor2, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        if (token.type === "scalar" && token.source === "")
          node.comment = comment;
        else
          node.commentBefore = comment;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node.srcToken = token;
      return node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor: anchor2, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx, token, tag, onError);
      if (anchor2) {
        node.anchor = anchor2.source.substring(1);
        if (node.anchor === "")
          onError(anchor2, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        node.comment = comment;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports.composeEmptyNode = composeEmptyNode;
    exports.composeNode = composeNode;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-doc.js"(exports) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports.composeDoc = composeDoc;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/composer.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source = prelude[i];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens2, forceDoc = false, endOffset = -1) {
        for (const token of tokens2)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error);
            else
              this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports.Composer = Composer;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-scalar.js"(exports) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he = source.indexOf("\n");
          const head = source.substring(0, he);
          const body = source.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      const he = source.indexOf("\n");
      const head = source.substring(0, he);
      const body = source.substring(he + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports.createScalarToken = createScalarToken;
    exports.resolveAsScalar = resolveAsScalar;
    exports.setScalarValue = setScalarValue;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-stringify.js"(exports) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item of token.items)
            res += stringifyItem(item);
          for (const st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep: sep2, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep2)
        for (const st of sep2)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports.stringify = stringify;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-visit.js"(exports) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit2(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit2.BREAK = BREAK;
    visit2.SKIP = SKIP;
    visit2.REMOVE = REMOVE;
    visit2.itemAtPath = (cst, path) => {
      let item = cst;
      for (const [field, index] of path) {
        const tok = item?.[field];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit2.parentCollection = (cst, path) => {
      const parent = visit2.itemAtPath(cst, path.slice(0, -1));
      const field = path[path.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item, visitor) {
      let ctrl = visitor(item, path);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token = item[field];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item, path);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
    }
    exports.visit = visit2;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst.js"(exports) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar3 = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports.createScalarToken = cstScalar.createScalarToken;
    exports.resolveAsScalar = cstScalar.resolveAsScalar;
    exports.setScalarValue = cstScalar.setScalarValue;
    exports.stringify = cstStringify.stringify;
    exports.visit = cstVisit.visit;
    exports.BOM = BOM;
    exports.DOCUMENT = DOCUMENT;
    exports.FLOW_END = FLOW_END;
    exports.SCALAR = SCALAR;
    exports.isCollection = isCollection;
    exports.isScalar = isScalar3;
    exports.prettyToken = prettyToken;
    exports.tokenType = tokenType;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/lexer.js"(exports) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i;
        }
        return n;
      }
      *pushUntil(test2) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test2(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports.Lexer = Lexer;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/line-counter.js"(exports) {
    "use strict";
    var LineCounter2 = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports.LineCounter = LineCounter2;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/parser.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list, type) {
      for (let i = 0; i < list.length; ++i)
        if (list[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list) {
      for (let i = 0; i < list.length; ++i) {
        switch (list[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error) {
        const token = error ?? this.stack.pop();
        if (!token) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top ? top.indent : 0;
          } else if (token.type === "flow-collection" && top.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              const it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token;
              } else {
                Object.assign(it, { key: token, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top.items[top.items.length - 1];
              if (it.value)
                top.items.push({ start: [], value: token });
              else
                it.value = token;
              break;
            }
            case "flow-collection": {
              const it = top.items[top.items.length - 1];
              if (!it || it.value)
                top.items.push({ start: [], key: token, sep: [] });
              else if (it.sep)
                it.value = token;
              else
                Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar3) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep2;
          if (scalar3.end) {
            sep2 = scalar3.end;
            sep2.push(this.sourceToken);
            delete scalar3.end;
          } else
            sep2 = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar3.offset,
            indent: scalar3.indent,
            items: [{ start, key: scalar3, sep: sep2 }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar3);
      }
      *blockScalar(scalar3) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar3.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar3.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              const st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep2 = it.sep;
                  sep2.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep: sep2 }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it.sep)
                this.stack.push(fs);
              else
                Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep2 = fc.end.splice(1, fc.end.length);
            sep2.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep: sep2 }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports.Parser = Parser;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/public-api.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument3(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument3(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports.parse = parse;
    exports.parseAllDocuments = parseAllDocuments;
    exports.parseDocument = parseDocument3;
    exports.stringify = stringify;
  }
});

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/index.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit2 = require_visit();
    exports.Composer = composer.Composer;
    exports.Document = Document.Document;
    exports.Schema = Schema.Schema;
    exports.YAMLError = errors.YAMLError;
    exports.YAMLParseError = errors.YAMLParseError;
    exports.YAMLWarning = errors.YAMLWarning;
    exports.Alias = Alias.Alias;
    exports.isAlias = identity.isAlias;
    exports.isCollection = identity.isCollection;
    exports.isDocument = identity.isDocument;
    exports.isMap = identity.isMap;
    exports.isNode = identity.isNode;
    exports.isPair = identity.isPair;
    exports.isScalar = identity.isScalar;
    exports.isSeq = identity.isSeq;
    exports.Pair = Pair.Pair;
    exports.Scalar = Scalar.Scalar;
    exports.YAMLMap = YAMLMap.YAMLMap;
    exports.YAMLSeq = YAMLSeq.YAMLSeq;
    exports.CST = cst;
    exports.Lexer = lexer.Lexer;
    exports.LineCounter = lineCounter.LineCounter;
    exports.Parser = parser.Parser;
    exports.parse = publicApi.parse;
    exports.parseAllDocuments = publicApi.parseAllDocuments;
    exports.parseDocument = publicApi.parseDocument;
    exports.stringify = publicApi.stringify;
    exports.visit = visit2.visit;
    exports.visitAsync = visit2.visitAsync;
  }
});

// src/cli.ts
import { parseArgs } from "node:util";
import { basename, resolve } from "node:path";
import { readFile as readFile4, writeFile as writeFile3 } from "node:fs/promises";

// ../protocol/src/types.ts
var FORMAT_VERSION = 3;
var TRANSPORTS = ["prefill", "plaintext", "structured", "tool-single", "tool-multi"];
var TOOL_ARG_STREAMING = ["auto", "on", "off"];
var THOUGHT_SIGNATURE_CHANNELS = ["off", "vertex", "aistudio"];
var SIGNATURE_CHANNELS_SINCE = "1.11.0";
var CALLER_SCHEMA_DIRECT_SINCE = "1.11.1";
var BUILD_VAR_TYPES = ["string", "list", "dict"];
var CONTENT_STAGE_REF = "@content";
var STRUCTURE_KINDS = ["reply", "memory", "recap", "impersonate", "synopsis", "options", "status", "storyline", "custom", "annotations", "image", "speech"];
var INLINE_STRUCTURE_KINDS = ["annotations", "speech"];
var isInlineStructure = (s) => INLINE_STRUCTURE_KINDS.includes(s.kind);
var CARD_POSITIONS = ["top", "bottom"];
var USER_INPUT_MODES = ["keep", "truncate", "remove"];
var DEFAULT_SYNOPSIS_HISTORY_TEMPLATE = "{{content}}\n\n[{{time}} \xB7 {{location}}] {{event}}: {{summary}}";
var BINDING_TARGET_TYPES = ["current", "profile", "model"];
var BINDING_TRANSPORT_KEYS = [
  "transport",
  "forceTool",
  "parallelTools",
  "syntheticTurn",
  "sendThoughtSignature",
  "openAiSignatures",
  "streamToolArguments",
  "maxSteps",
  "assumeToolSupport"
];

// ../protocol/src/expr.ts
var ExprError = class extends Error {
  constructor(message, source, pos) {
    super(`${message} at ${pos} in \`${source}\``);
    this.source = source;
    this.pos = pos;
  }
  source;
  pos;
};
var OPS = ["==", "!=", "<=", ">=", "&&", "||", "<", ">", "!", "(", ")", "[", "]", ","];
function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      let s = "";
      while (j < src.length && src[j] !== c) {
        if (src[j] === "\\" && j + 1 < src.length) {
          s += src[j + 1];
          j += 2;
          continue;
        }
        s += src[j++];
      }
      if (j >= src.length) throw new ExprError("Unterminated string", src, i);
      out.push({ k: "str", v: s, pos: i });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(c) || c === "-" && /[0-9]/.test(src[i + 1] ?? "")) {
      const m = /^-?\d+(\.\d+)?/.exec(src.slice(i));
      out.push({ k: "num", v: Number(m[0]), pos: i });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_-]*(\.[A-Za-z_][A-Za-z0-9_-]*)*/.exec(src.slice(i));
      out.push({ k: "id", v: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new ExprError(`Unexpected character '${c}'`, src, i);
    out.push({ k: "op", v: op, pos: i });
    i += op.length;
  }
  out.push({ k: "end", pos: src.length });
  return out;
}
var PRECEDENCE = { "||": 1, "&&": 2, "==": 3, "!=": 3, "<": 4, "<=": 4, ">": 4, ">=": 4, in: 4 };
function parseExpr(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const expectOp = (v) => {
    const t = next();
    if (t.k !== "op" || t.v !== v) throw new ExprError(`Expected '${v}'`, src, t.pos);
  };
  const binOp = (t) => {
    if (t.k === "op" && t.v in PRECEDENCE) return t.v;
    if (t.k === "id" && t.v === "in") return "in";
    return null;
  };
  function primary() {
    const t = next();
    switch (t.k) {
      case "str":
        return { t: "lit", v: t.v };
      case "num":
        return { t: "lit", v: t.v };
      case "id":
        if (t.v === "true") return { t: "lit", v: true };
        if (t.v === "false") return { t: "lit", v: false };
        if (t.v === "null") return { t: "lit", v: null };
        return { t: "var", path: t.v };
      case "op":
        if (t.v === "!") return { t: "not", e: primary() };
        if (t.v === "(") {
          const e2 = expr(0);
          expectOp(")");
          return e2;
        }
        if (t.v === "[") {
          const items = [];
          if (!(peek().k === "op" && peek().v === "]")) {
            do {
              items.push(expr(0));
            } while (peek().k === "op" && peek().v === "," && next());
          }
          expectOp("]");
          return { t: "arr", items };
        }
        throw new ExprError(`Unexpected '${t.v}'`, src, t.pos);
      default:
        throw new ExprError("Unexpected end of expression", src, t.pos);
    }
  }
  function expr(minPrec) {
    let left = primary();
    for (; ; ) {
      const op = binOp(peek());
      if (!op) break;
      const prec = PRECEDENCE[op];
      if (prec < minPrec) break;
      next();
      const right = expr(prec + 1);
      left = { t: "bin", op, l: left, r: right };
    }
    return left;
  }
  const e = expr(0);
  const end = peek();
  if (end.k !== "end") throw new ExprError("Unexpected token", src, end.pos);
  return e;
}
function looseEq(a, b) {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (typeof a === "number" && typeof b === "string") return String(a) === b;
  if (typeof a === "string" && typeof b === "number") return a === String(b);
  return false;
}
function truthy(v) {
  return Array.isArray(v) ? v.length > 0 : Boolean(v);
}
function evaluate(e, resolve2) {
  switch (e.t) {
    case "lit":
      return e.v;
    case "arr":
      return e.items.map((x) => evaluate(x, resolve2));
    case "var":
      return resolve2(e.path);
    case "not":
      return !truthy(evaluate(e.e, resolve2));
    case "bin": {
      if (e.op === "&&") return truthy(evaluate(e.l, resolve2)) && truthy(evaluate(e.r, resolve2));
      if (e.op === "||") return truthy(evaluate(e.l, resolve2)) || truthy(evaluate(e.r, resolve2));
      const l = evaluate(e.l, resolve2);
      const r = evaluate(e.r, resolve2);
      switch (e.op) {
        case "==":
          return looseEq(l, r);
        case "!=":
          return !looseEq(l, r);
        case "in":
          if (Array.isArray(r)) return r.some((x) => looseEq(l, x));
          if (typeof r === "string") return typeof l === "string" && r.includes(l);
          return false;
        default: {
          const a = Number(l ?? 0);
          const b = Number(r ?? 0);
          if (e.op === "<") return a < b;
          if (e.op === "<=") return a <= b;
          if (e.op === ">") return a > b;
          return a >= b;
        }
      }
    }
  }
}
function test(e, resolve2) {
  return e ? truthy(evaluate(e, resolve2)) : true;
}
function variables(e, out = /* @__PURE__ */ new Set()) {
  switch (e.t) {
    case "var":
      out.add(e.path);
      break;
    case "arr":
      e.items.forEach((x) => variables(x, out));
      break;
    case "not":
      variables(e.e, out);
      break;
    case "bin":
      variables(e.l, out);
      variables(e.r, out);
      break;
  }
  return out;
}
function and(...parts) {
  const xs = parts.filter((x) => Boolean(x));
  if (!xs.length) return void 0;
  return xs.reduce((l, r) => ({ t: "bin", op: "&&", l, r }));
}

// ../protocol/src/macros.ts
var MACRO_RE = /\{\{ap::([^{}]*?)\}\}/g;
function expandMacros(text, resolve2, depth = 0) {
  if (depth > 8 || !text.includes("{{ap::")) return text;
  let changed = false;
  const out = text.replace(MACRO_RE, (whole, body) => {
    const value = resolve2(body.split("::").map((s) => s.trim()));
    if (value === void 0) return whole;
    changed = true;
    return value;
  });
  return changed ? expandMacros(out, resolve2, depth + 1) : out;
}
function listMacros(text) {
  return [...text.matchAll(MACRO_RE)].map((m) => m[1].split("::").map((s) => s.trim()));
}
var MACRO_HEADS = {
  name: { min: 1, max: 1 },
  prefix: { min: 1, max: 1 },
  param: { min: 1, max: 1 },
  structure: { min: 1, max: 2 },
  workflow: { min: 1, max: 1 },
  input: { min: 1, max: 1 },
  lang: { min: 0, max: 0 },
  memory: { min: 1, max: 1 },
  recap: { min: 0, max: 0 },
  recent_meta: { min: 0, max: 0 },
  var: { min: 1, max: 2 },
  storyline: { min: 0, max: 1 },
  image: { min: 1, max: 1 },
  speech: { min: 1, max: 1 }
};

// ../protocol/src/media.ts
var MEDIA_SINCE = "1.12.0";
var IMAGE_APIS = ["openai", "gemini", "novelai", "openrouter"];
var IMAGE_PROMPT_TYPES = ["tags", "description", "instruction"];
var defaultImagePromptType = (api) => api === "novelai" ? "tags" : "instruction";
var SPEECH_APIS = ["fish", "elevenlabs", "minimax", "gemini", "openai", "deepseek", "openrouter"];
var IMAGE_OFF = { on: false, auto: false, api: "", prompt: "", style: false, sfw: false, refs: false };
var SPEECH_OFF = { on: false, auto: false, api: "", narrator: false, characters: false };
var imageRefsText = (refs) => (refs ?? []).map((r) => `- ${r.id}: ${r.description}`.trimEnd()).join("\n");
var IMAGE_RATIOS = ["1:1", "3:4", "4:3", "9:16", "16:9"];
var IMAGE_FIELDS = ["prompt", "refs", "ratio", "caption"];
var DEFAULT_SPEECH_TAG = "speech";

// ../protocol/src/structures.ts
var STATUS_FIELDS = ["date", "weekday", "time", "location", "weather"];
var STORYLINE_NAMING_FIELDS = ["name", "previous_main"];
var STRUCTURE_PROPERTIES = {
  reply: [],
  impersonate: [],
  recap: [],
  memory: ["scope", "operation", "key", "content"],
  synopsis: ["time", "location", "event", "summary"],
  options: ["label", "content"],
  status: STATUS_FIELDS,
  storyline: STORYLINE_NAMING_FIELDS,
  custom: [],
  annotations: [],
  image: IMAGE_FIELDS,
  speech: []
};
function structureFieldSchema(decl, expand = (t) => t) {
  const d = (t) => t ? expand(t).trim() || void 0 : void 0;
  const describe = (s, text) => {
    const description = d(text);
    return description ? { ...s, description } : s;
  };
  const sub = (key, s = { type: "string" }) => describe(s, decl.properties?.[key]);
  const withDesc = (s) => describe(s, decl.description);
  switch (decl.kind) {
    case "reply":
    case "impersonate":
      return withDesc({ type: "string" });
    case "recap":
      return withDesc({ type: ["string", "null"] });
    case "memory":
      return withDesc({
        type: "array",
        items: {
          type: "object",
          properties: {
            scope: sub("scope", { type: "string", enum: ["memory", "global_memory"] }),
            operation: sub("operation", { type: "string", enum: ["replace", "delete"] }),
            key: sub("key"),
            content: sub("content", { type: ["string", "null"] })
          },
          required: ["scope", "operation", "key", "content"],
          additionalProperties: false
        }
      });
    case "synopsis":
      return withDesc({
        type: "object",
        properties: { time: sub("time"), location: sub("location"), event: sub("event"), summary: sub("summary") },
        required: ["time", "location", "event", "summary"],
        additionalProperties: false
      });
    case "options":
      return withDesc({
        type: "array",
        items: {
          type: "object",
          properties: { label: sub("label"), content: sub("content") },
          required: ["label", "content"],
          additionalProperties: false
        },
        ...decl.count ? { minItems: decl.count, maxItems: decl.count } : {}
      });
    case "status":
      return withDesc({
        type: "object",
        properties: Object.fromEntries(STATUS_FIELDS.map((k) => [k, sub(k)])),
        required: [...STATUS_FIELDS],
        additionalProperties: false
      });
    case "storyline": {
      const fields = (decl.requested ?? STORYLINE_NAMING_FIELDS).filter((k) => STORYLINE_NAMING_FIELDS.includes(k));
      return withDesc({
        type: "object",
        properties: Object.fromEntries(fields.map((k) => [k, sub(k)])),
        required: fields,
        additionalProperties: false
      });
    }
    case "annotations":
    case "speech":
      return withDesc({ type: "string" });
    case "image": {
      const fields = IMAGE_FIELDS.filter((k) => !decl.requested || decl.requested.includes(k));
      const shapes = {
        prompt: { type: "string" },
        refs: { type: "array", items: { type: "string" } },
        ratio: { type: "string", enum: [...IMAGE_RATIOS] },
        caption: { type: "string" }
      };
      return withDesc({
        type: "array",
        items: {
          type: "object",
          properties: Object.fromEntries(fields.map((k) => [k, sub(k, shapes[k])])),
          required: fields,
          additionalProperties: false
        },
        maxItems: decl.count && decl.count > 0 ? decl.count : 1
      });
    }
    case "custom":
      return decl.shape === "kv" ? withDesc({ type: "object", additionalProperties: { type: "string" } }) : withDesc({ type: "string" });
  }
}
function isStructureOptional(kind) {
  return kind === "memory" || kind === "recap";
}

// ../protocol/src/layout.ts
var STRUCTURE_LAYOUT_SINCE = "1.10.0";
var DEFAULT_ORDER_PREFIX = "{{n}}_";
var STAGE_ORDER_STEP = 100;
var fill = (text, vars) => {
  let out = text;
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{{${k}}}`, String(v));
  return out;
};
function stageOrderKey(workflow, stage) {
  if (typeof stage.order === "number") return stage.order;
  const i = workflow.stages.findIndex((s) => s.id === stage.id);
  return (i >= 0 ? i + 1 : workflow.stages.length + 1) * STAGE_ORDER_STEP;
}
function structureOrderOf(workflow, decl) {
  return workflow.structureOrder?.[decl.id] ?? decl.order ?? { after: workflow.structuresAfter ?? CONTENT_STAGE_REF };
}
function anchorIndex(workflow, stages) {
  if (workflow.structuresAfter) {
    const i = stages.findIndex((s) => s.id === workflow.structuresAfter);
    if (i >= 0) return i;
  }
  for (let i = stages.length - 1; i >= 0; i--) if (stages[i].kind === "content") return i;
  return stages.length - 1;
}
function orderPrefixed(prefix, position, total, base) {
  const digits = String(Math.max(total, 1)).length;
  return fill(prefix, { n: String(position).padStart(digits, "0") }) + base;
}
function turnLayout(workflow, stages, allStructures, tools, stageBase) {
  const structures = allStructures.filter((s) => !isInlineStructure(s));
  const list = stages.map((stage, index) => ({ item: { type: "stage", stage, key: stageOrderKey(workflow, stage) }, rank: 0, index }));
  const anchor2 = anchorIndex(workflow, stages);
  const anchorKey = anchor2 >= 0 ? list[anchor2].item.key : Number.POSITIVE_INFINITY;
  const stageKey = (ref) => {
    if (ref === CONTENT_STAGE_REF) {
      for (let i2 = stages.length - 1; i2 >= 0; i2--) if (stages[i2].kind === "content") return list[i2].item.key;
      return void 0;
    }
    const i = stages.findIndex((s) => s.id === ref);
    return i >= 0 ? list[i].item.key : void 0;
  };
  structures.forEach((structure, index) => {
    const o = structureOrderOf(workflow, structure);
    let key;
    let rank = 1;
    if (typeof o === "number") key = o;
    else if ("before" in o) {
      const k = stageKey(o.before);
      if (k === void 0) key = anchorKey;
      else {
        key = k;
        rank = -1;
      }
    } else key = stageKey(o.after) ?? anchorKey;
    list.push({ item: { type: "structure", structure, key }, rank, index });
  });
  list.sort((a, b) => a.item.key - b.item.key || a.rank - b.rank || a.index - b.index);
  const prefix = tools.orderPrefix || "";
  const total = list.length;
  const items = list.map(({ item }, i) => {
    const base = item.type === "stage" ? stageBase(item.stage) : item.structure.field;
    const name = prefix ? orderPrefixed(prefix, i + 1, total, base) : base;
    return { ...item, position: i + 1, name };
  });
  const stageItem = /* @__PURE__ */ new Map();
  const structureItem = /* @__PURE__ */ new Map();
  for (const it of items) {
    if (it.type === "stage") stageItem.set(it.stage, it);
    else structureItem.set(it.structure.id, it);
  }
  const hosts = /* @__PURE__ */ new Map();
  items.forEach((it, i) => {
    if (it.type !== "structure") return;
    let host;
    for (let j = i - 1; j >= 0 && !host; j--) {
      const x = items[j];
      if (x.type === "stage") host = x.stage;
    }
    for (let j = i + 1; j < items.length && !host; j++) {
      const x = items[j];
      if (x.type === "stage") host = x.stage;
    }
    if (host) hosts.set(it.structure.id, host);
  });
  const carriedBy = (stage) => items.flatMap((it) => it.type === "structure" && hosts.get(it.structure.id) === stage ? [it.structure] : []);
  return {
    items,
    prefixed: Boolean(prefix),
    prefix,
    stageField: (stage) => stageItem.get(stage)?.name ?? stageBase(stage),
    stageBase,
    structureField: (decl) => structureItem.get(decl.id)?.name ?? decl.field,
    hostOf: (decl) => hosts.get(decl.id),
    carriedBy,
    stageParam: (stage, base) => {
      const it = stageItem.get(stage);
      return prefix && it && carriedBy(stage).length ? orderPrefixed(prefix, it.position, total, base) : base;
    }
  };
}
function hostWithin(layout, stages, decl) {
  const at = layout.items.findIndex((it) => it.type === "structure" && it.structure.id === decl.id);
  if (at < 0) return void 0;
  const inSet = (i) => {
    const it = layout.items[i];
    return it.type === "stage" && stages.includes(it.stage) ? it.stage : void 0;
  };
  for (let i = at - 1; i >= 0; i--) {
    const s = inSet(i);
    if (s) return s;
  }
  for (let i = at + 1; i < layout.items.length; i++) {
    const s = inSet(i);
    if (s) return s;
  }
  return void 0;
}
function withFieldName(decl, name) {
  const r = (t) => t.replaceAll("{{field}}", name);
  if (![decl.description, decl.formatPrompt.field, ...Object.values(decl.properties ?? {})].some((t) => t?.includes("{{field}}"))) return decl;
  return {
    ...decl,
    ...decl.description !== void 0 ? { description: r(decl.description) } : {},
    ...decl.properties ? { properties: Object.fromEntries(Object.entries(decl.properties).map(([k, v]) => [k, r(v)])) } : {},
    formatPrompt: { ...decl.formatPrompt, field: r(decl.formatPrompt.field) }
  };
}

// ../protocol/src/workflow.ts
var DEFAULT_TOOLS = {
  turn: { name: "ap_turn", field: "step{{n}}_{{actor}}_{{stage}}", fieldDescription: "{{label}}" },
  submit: { name: "ap_submit_turn", description: "Submit the complete workflow for this turn: every stage in order, then the final content and structures." },
  stage: { name: "ap_stage_{{stage}}", description: "{{label}}", param: { name: "content" }, patchParam: { name: "edits" } },
  patch: {},
  envelope: { thinking: { name: "thinking" }, result: { name: "result" } },
  structurePrefix: "z_",
  results: {
    next: "Recorded. Continue with `{{next}}`.",
    done: "Recorded. The workflow is complete.",
    unknown: "Unknown tool {{name}}.",
    nudge: "Continue the workflow: call `{{next}}` now."
  },
  jsonStringHint: "(JSON object encoded as a string)",
  callerSchemaHint: "After your thinking, output the result as one JSON code block (```json \u2026 ```) that matches this JSON Schema:\n\n```json\n{{schema}}\n```"
};
var same = (s) => s;
function fillTemplate(text, vars) {
  let out = text;
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{{${k}}}`, String(v));
  return out;
}
function activeStages(workflow, resolve2) {
  return workflow.stages.filter((s) => test(s.when, resolve2));
}
function terminalContentIndex(stages) {
  for (let i = stages.length - 1; i >= 0; i--) if (stages[i].kind === "content") return i;
  return -1;
}
function stageVars(stages, stage) {
  return { n: stages.indexOf(stage) + 1, stage: stage.id, actor: stage.actor, label: stage.label };
}
function stageFieldName(stages, stage, tools = DEFAULT_TOOLS) {
  return fillTemplate(stage.field?.name ?? tools.turn.field, stageVars(stages, stage));
}
function stageToolName(stages, stage, tools = DEFAULT_TOOLS) {
  return fillTemplate(stage.tool?.name ?? tools.stage.name, stageVars(stages, stage));
}
function stageParam(stage, tools = DEFAULT_TOOLS) {
  const base = stage.kind === "patch" ? tools.stage.patchParam : tools.stage.param;
  const o = stage.tool?.param;
  const description = o?.description ?? base.description;
  return { name: o?.name ?? base.name, ...description ? { description } : {} };
}
var withDescription = (schema, description) => description ? { ...schema, description } : schema;
function patchSchema(tools = DEFAULT_TOOLS, expand = same, description) {
  const p = tools.patch;
  const d = (t) => t ? expand(t) : void 0;
  return withDescription({
    type: "array",
    items: {
      type: "object",
      properties: { old_string: withDescription({ type: "string" }, d(p.old)), new_string: withDescription({ type: "string" }, d(p.new)) },
      required: ["old_string", "new_string"],
      additionalProperties: false
    }
  }, description ?? d(p.description));
}
function stageSchema(stage, description, tools = DEFAULT_TOOLS, expand = same) {
  return stage.kind === "patch" ? patchSchema(tools, expand, description) : withDescription({ type: "string" }, description);
}
function tool(name, description, parameters) {
  return { type: "function", function: { name, ...description ? { description } : {}, parameters } };
}
function turnArtifacts(tools, workflow, stages, allStructures, expand = same, phase) {
  const structures = allStructures.filter((s) => !isInlineStructure(s));
  const desc = (template, stage) => {
    if (!template) return void 0;
    const t = expand(stage ? fillTemplate(template, stageVars(stages, stage)) : template).trim();
    return t || void 0;
  };
  const layout = phase ? phaseLayout(turnLayout(workflow, stages, structures, tools, (s) => stageFieldName(stages, s, tools)), phase) : turnLayout(workflow, stages, structures, tools, (s) => stageFieldName(stages, s, tools));
  const inPhase = phase ? new Set(phase.stages) : void 0;
  const phaseStructures = phase ? new Set(phase.structures.map((d) => d.id)) : void 0;
  const requested = (it) => {
    if (!inPhase) return true;
    return it.type === "stage" ? inPhase.has(it.stage) : phaseStructures.has(it.structure.id);
  };
  const ownStages = inPhase ? stages.filter((s) => inPhase.has(s)) : stages;
  const fieldOf = (s) => layout.stageField(s);
  const structureFieldOf = (d) => layout.structureField(d);
  const toolOf = (s) => stageToolName(stages, s, tools);
  const paramBaseOf = (s) => stageParam(s, tools).name;
  const paramOf = (s) => layout.stageParam(s, paramBaseOf(s));
  const addStructure = (properties, required, d) => {
    const name = structureFieldOf(d);
    properties[name] = structureFieldSchema(withFieldName(d, name), expand);
    if (!isStructureOptional(d.kind)) required.push(name);
  };
  const turnSchema = () => {
    const properties = {};
    const required = [];
    for (const it of layout.items) {
      if (!requested(it)) continue;
      if (it.type === "structure") {
        addStructure(properties, required, it.structure);
        continue;
      }
      const stage = it.stage;
      properties[it.name] = stageSchema(stage, desc(stage.field?.description ?? tools.turn.fieldDescription, stage), tools, expand);
      if (!stage.optional) required.push(it.name);
    }
    return { type: "object", properties, required, additionalProperties: false };
  };
  const stageTools = () => ownStages.map((stage) => {
    const properties = {};
    const required = [];
    const param = stageParam(stage, tools);
    const carried = layout.carriedBy(stage);
    const own2 = layout.items.find((it) => it.type === "stage" && it.stage === stage);
    const addOwn = () => {
      const name = paramOf(stage);
      properties[name] = stageSchema(stage, desc(param.description, stage), tools, expand);
      required.push(name);
    };
    let ownAdded = false;
    for (const d of carried) {
      const at = layout.items.findIndex((it) => it.type === "structure" && it.structure === d);
      if (!ownAdded && at > own2.position - 1) {
        addOwn();
        ownAdded = true;
      }
      addStructure(properties, required, d);
    }
    if (!ownAdded) addOwn();
    return tool(toolOf(stage), desc(stage.tool?.description ?? tools.stage.description, stage), { type: "object", properties, required, additionalProperties: false });
  });
  const keys = { thinking: tools.envelope.thinking.name, result: tools.envelope.result.name };
  return {
    layout,
    fieldOf,
    stageBaseOf: (s) => layout.stageBase(s),
    structureFieldOf,
    toolOf,
    paramOf,
    paramBaseOf,
    stageOfTool: (name) => stages.find((s) => toolOf(s) === name),
    schema: () => {
      const description = desc(tools.turn.description);
      return { name: tools.turn.name, ...description ? { description } : {}, value: turnSchema() };
    },
    turnSchema,
    submitTool: (parameters) => tool(tools.submit.name, desc(tools.submit.description), parameters ?? turnSchema()),
    stageTools,
    envelope: (caller) => ({
      type: "object",
      properties: {
        [keys.thinking]: withDescription({ type: "string" }, desc(tools.envelope.thinking.description)),
        [keys.result]: withDescription(caller, desc(tools.envelope.result.description) ?? caller.description)
      },
      required: [keys.thinking, keys.result],
      additionalProperties: false
    }),
    envelopeKeys: keys,
    toolNames: () => [tools.submit.name, ...ownStages.map(toolOf)]
  };
}
function phaseLayout(layout, phase) {
  const { stages } = phase;
  const own2 = new Set(phase.structures.map((d) => d.id));
  const carriedBy = (stage) => layout.items.flatMap((it) => it.type === "structure" && own2.has(it.structure.id) && hostWithin(layout, stages, it.structure) === stage ? [it.structure] : []);
  return {
    ...layout,
    hostOf: (decl) => own2.has(decl.id) ? hostWithin(layout, stages, decl) : void 0,
    carriedBy,
    stageParam: (stage, base) => {
      const it = layout.items.find((x) => x.type === "stage" && x.stage === stage);
      return layout.prefixed && it && carriedBy(stage).length ? orderPrefixed(layout.prefix, it.position, layout.items.length, base) : base;
    }
  };
}
function workflowSummary(stages, actorName2, label = (s) => s.label) {
  const parts = stages.map((s) => `${label(s)} (${actorName2(s.actor)})${s.optional ? " [optional]" : ""}`);
  return ["Start", ...parts, "(End)"].join(" -> ");
}

// ../protocol/src/turn.ts
function emptyTurn(stages) {
  return {
    stages: Object.fromEntries(stages.map((s) => [s.id, { status: "pending" }])),
    structures: {},
    current: null,
    content: "",
    contentStarted: false,
    openStructures: [],
    warnings: []
  };
}

// ../protocol/src/template.ts
var TEMPLATES_SINCE = "1.9.0";
var TemplateError = class extends Error {
  line;
  constructor(message, line) {
    super(message);
    this.name = "TemplateError";
    this.line = line;
  }
};
var TOKEN_RE = /(<%%|%%>|<%=|<%-|<%_|<%#|<%|%>|-%>|_%>)/;
var CLOSERS = /* @__PURE__ */ new Set(["%>", "-%>", "_%>"]);
function escapeXML(markup) {
  if (markup == void 0) return "";
  return String(markup).replace(/[&<>'"]/g, (c) => ESCAPES[c]);
}
var ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&#34;", "'": "&#39;" };
function tokens(text) {
  return text.split(TOKEN_RE).filter((s) => s !== "");
}
var slurp = (src) => src.replace(/[ \t]*<%_/gm, "<%_").replace(/_%>[ \t]*/gm, "_%>");
function templateSource(src) {
  const matches = tokens(slurp(src));
  let out = "";
  let mode = null;
  let truncate = false;
  let line = 1;
  const addOutput = (text) => {
    if (truncate) {
      text = text.replace(/^(?:\r\n|\r|\n)/, "");
      truncate = false;
    }
    if (text) out += `    ; __append(${JSON.stringify(text)})
`;
  };
  const stripSemi = (s) => s.replace(/;(\s*$)/, "$1");
  matches.forEach((tok, i) => {
    if (tok.startsWith("<%") && !tok.startsWith("<%%")) {
      const closing = matches[i + 2];
      if (!closing || !CLOSERS.has(closing)) throw new TemplateError(`Could not find matching close tag for "${tok}".`, line);
    }
    const newlines = tok.split("\n").length - 1;
    switch (tok) {
      case "<%":
      case "<%_":
        mode = "eval";
        break;
      case "<%=":
        mode = "escaped";
        break;
      case "<%-":
        mode = "raw";
        break;
      case "<%#":
        mode = "comment";
        break;
      case "<%%":
        mode = "literal";
        out += `    ; __append("<%")
`;
        break;
      case "%%>":
        mode = "literal";
        out += `    ; __append("%>")
`;
        break;
      case "%>":
      case "-%>":
      case "_%>":
        if (mode === "literal") addOutput(tok);
        mode = null;
        truncate = tok.startsWith("-") || tok.startsWith("_");
        break;
      default: {
        let code = tok;
        if ((mode === "eval" || mode === "escaped" || mode === "raw") && code.lastIndexOf("//") > code.lastIndexOf("\n")) code += "\n";
        switch (mode) {
          case "eval":
            out += `    ; ${code}
`;
            break;
          case "escaped":
            out += `    ; __append(escapeFn(${stripSemi(code)}))
`;
            break;
          case "raw":
            out += `    ; __append(${stripSemi(code)})
`;
            break;
          case "comment":
            break;
          case "literal":
          case null:
            addOutput(code);
            break;
        }
      }
    }
    if (newlines) {
      line += newlines;
      out += `    ; __line = ${line}
`;
    }
  });
  return [
    "var __line = 1;",
    'var __output = "";',
    "function __append(s) { if (s !== undefined && s !== null) __output += s }",
    "try {",
    "  with (locals || {}) {",
    out,
    "  }",
    "  return __output;",
    "} catch (e) { rethrow(e, __line); }"
  ].join("\n");
}
var include = () => {
  throw new Error("include() is not supported in Advanced Preset templates");
};
var rethrow = (e, line) => {
  throw new TemplateError(e instanceof Error ? `${e.name === "Error" ? "" : `${e.name}: `}${e.message}` : String(e), line);
};
var cache = /* @__PURE__ */ new Map();
var CACHE_LIMIT = 500;
function compileTemplate(src) {
  const hit = cache.get(src);
  if (hit) return hit;
  const body = templateSource(src);
  let fn;
  try {
    fn = new Function("locals, escapeFn, include, rethrow", body);
  } catch (e) {
    throw new TemplateError(`${e instanceof Error ? e.message : String(e)} (while compiling the template)`);
  }
  const render = (data) => fn(data, escapeXML, include, rethrow);
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(src, render);
  return render;
}
function renderTemplate(src, data) {
  return compileTemplate(src)(data);
}
function checkTemplate(src) {
  try {
    compileTemplate(src);
    return null;
  } catch (e) {
    return e instanceof TemplateError ? e : new TemplateError(String(e));
  }
}
function templateLiterals(src) {
  const out = [];
  let mode = null;
  for (const tok of tokens(slurp(src))) {
    if (tok === "<%" || tok === "<%_") mode = "eval";
    else if (tok === "<%=" || tok === "<%-" || tok === "<%#") mode = "raw";
    else if (tok === "<%%" || tok === "%%>") {
      mode = "literal";
      out.push(tok === "<%%" ? "<%" : "%>");
    } else if (CLOSERS.has(tok)) {
      if (mode === "literal") out.push(tok);
      mode = null;
    } else if (mode === null || mode === "literal") out.push(tok);
  }
  return out;
}
function templateCode(src) {
  const out = [];
  let mode = null;
  for (const tok of tokens(slurp(src))) {
    if (tok === "<%" || tok === "<%_" || tok === "<%=" || tok === "<%-") mode = "eval";
    else if (tok === "<%#") mode = "comment";
    else if (tok === "<%%" || tok === "%%>") mode = "literal";
    else if (CLOSERS.has(tok)) mode = null;
    else if (mode === "eval") out.push(tok);
  }
  return out;
}
function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

// ../protocol/src/directives.ts
var DIRECTIVE_RE = /<!--\s*@([a-z][\w-]*)\b([\s\S]*?)-->/g;
var FENCE_RE = /^\s*(```|~~~)/;
function parseAttributes(src) {
  const args = [];
  const attrs = {};
  const re = /([\w:.-]+)(?:\s*=\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^\s"']+)))?/g;
  for (const m of src.matchAll(re)) {
    const value = m[2] ?? m[3] ?? m[4];
    if (value === void 0) args.push(m[1]);
    else attrs[m[1]] = value.replace(/\\(["'\\])/g, "$1");
  }
  return { args, attrs };
}
var COMMENT_OPEN_RE = /<!--[ \t]*#/g;
var COMMENT_SCAN_RE = /<!--|-->/g;
function scanComment(line, from, state) {
  COMMENT_SCAN_RE.lastIndex = from;
  for (let m = COMMENT_SCAN_RE.exec(line); m; m = COMMENT_SCAN_RE.exec(line)) {
    state.depth += m[0] === "<!--" ? 1 : -1;
    if (state.depth === 0) return m.index + m[0].length;
  }
  return -1;
}
function tokenizeDirectives(body, split = [], firstLine = 1, error) {
  const chunks = [{ tokens: [], line: firstLine }];
  const push = (t) => {
    if (t.kind === "text" && !t.text) return;
    const tokens2 = chunks[chunks.length - 1].tokens;
    const last = tokens2[tokens2.length - 1];
    if (t.kind === "text" && last?.kind === "text") last.text += t.text;
    else tokens2.push(t);
  };
  const emit = (line, nl, lineNo, keepNewline = false) => {
    if (!line.includes("<!--")) return push({ kind: "text", text: line + nl });
    const matches = [...line.matchAll(DIRECTIVE_RE)];
    if (!matches.length) return push({ kind: "text", text: line + nl });
    const alone = line.replace(DIRECTIVE_RE, "").trim() === "";
    let pos = 0;
    for (const m of matches) {
      if (m.index > pos) push({ kind: "text", text: line.slice(pos, m.index) });
      const raw = m[2].trim();
      const directive = { name: m[1], ...parseAttributes(raw), raw, line: lineNo, ...alone ? { alone } : {} };
      if (split.includes(directive.name)) chunks.push({ head: directive, tokens: [], line: lineNo });
      else push({ kind: "directive", directive });
      pos = m.index + m[0].length;
    }
    if (!alone) push({ kind: "text", text: line.slice(pos) + nl });
    else if (keepNewline) push({ kind: "text", text: nl });
  };
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  let fenced = false;
  let comment;
  lines.forEach((line, i) => {
    const nl = i < lines.length - 1 ? "\n" : "";
    const lineNo = firstLine + i;
    let pos = 0;
    let blankBefore = true;
    let touched = false;
    if (comment) {
      const end = scanComment(line, 0, comment);
      if (end < 0) return;
      blankBefore = comment.blankBefore;
      comment = void 0;
      touched = true;
      pos = blankBefore ? skipSpace(line, end) : end;
    } else {
      if (FENCE_RE.test(line)) fenced = !fenced;
      if (fenced || !line.includes("<!--")) return push({ kind: "text", text: line + nl });
    }
    let out = "";
    COMMENT_OPEN_RE.lastIndex = pos;
    for (let m = COMMENT_OPEN_RE.exec(line); m; m = COMMENT_OPEN_RE.exec(line)) {
      if (m.index < pos) continue;
      out += line.slice(pos, m.index);
      touched = true;
      const state = { depth: 1, line: lineNo, blankBefore: blankBefore && !out.trim() };
      const end = scanComment(line, m.index + m[0].length, state);
      if (end < 0) {
        comment = state;
        pos = line.length;
        break;
      }
      pos = !out || /\s$/.test(out) ? skipSpace(line, end) : end;
      COMMENT_OPEN_RE.lastIndex = pos;
    }
    if (!touched) return emit(line, nl, lineNo);
    out += line.slice(pos);
    if (comment || !line.slice(pos).trim()) out = out.replace(/[ \t]+$/, "");
    if (comment) {
      if (out.trim()) emit(out, "", lineNo);
      return;
    }
    if (!out.trim()) {
      if (!blankBefore) push({ kind: "text", text: nl });
      return;
    }
    emit(out, nl, lineNo, !blankBefore);
  });
  if (comment) error?.(`unclosed comment <!--# (opened at line ${comment.line})`, comment.line);
  return chunks;
}
function skipSpace(line, from) {
  while (from < line.length && (line[from] === " " || line[from] === "	")) from++;
  return from;
}
var ROLES = ["system", "user", "assistant"];
var STYLES = ["dialogue", "imperative"];
function compileTokens(tokens2, error, onExpr, file) {
  const blocks = [{ pieces: [] }];
  const stack = [];
  const current = () => and(...stack.map((f) => f.negated ? { t: "not", e: f.cond } : f.cond));
  let template;
  const closeTemplate = () => {
    const tpl = template;
    template = void 0;
    const problem = checkTemplate(tpl.text);
    if (problem) error(`template: ${problem.message}`, problem.line !== void 0 ? tpl.line + problem.line - 1 : tpl.open);
    const origin = { ...file ? { file } : {}, line: tpl.line };
    blocks[blocks.length - 1].pieces.push(tpl.when ? { text: tpl.text, when: tpl.when, template: origin } : { text: tpl.text, template: origin });
  };
  for (const token of tokens2) {
    if (template) {
      if (token.kind === "text") template.text += token.text;
      else if (token.directive.name === "end") closeTemplate();
      else error(`@${token.directive.name} cannot be used inside @template (use EJS tags such as <% if (\u2026) { %>)`, token.directive.line);
      continue;
    }
    if (token.kind === "text") {
      const when = current();
      blocks[blocks.length - 1].pieces.push(when ? { text: token.text, when } : { text: token.text });
      continue;
    }
    const d = token.directive;
    switch (d.name) {
      case "as": {
        const role = d.args[0];
        if (!ROLES.includes(role)) error(`@as expects one of ${ROLES.join(" | ")}`, d.line);
        if (stack.length) error("@as cannot be used inside @if / @style", d.line);
        blocks.push({ role: ROLES.includes(role) ? role : void 0, pieces: [] });
        break;
      }
      case "style": {
        const style = d.args[0];
        if (style === "end") {
          stack.pop();
          break;
        }
        if (!style || !STYLES.includes(style)) {
          error(`@style expects dialogue | imperative`, d.line);
          break;
        }
        if (stack.length && stack[stack.length - 1].style) stack.pop();
        stack.push({ cond: parseExpr(`style == "${style}"`), style: true, line: d.line });
        break;
      }
      case "if": {
        try {
          const cond = parseExpr(d.raw);
          onExpr?.(cond, d.line);
          stack.push({ cond, line: d.line });
        } catch (e) {
          error(e.message, d.line);
          stack.push({ cond: { t: "lit", v: false }, line: d.line });
        }
        break;
      }
      case "else": {
        const top = stack[stack.length - 1];
        if (!top || top.negated) error("@else without matching @if", d.line);
        else top.negated = true;
        break;
      }
      case "end":
        if (!stack.length) error("@end without matching @if / @style / @template", d.line);
        stack.pop();
        break;
      case "template":
        if (d.args.length || Object.keys(d.attrs).length) error("@template takes no arguments", d.line);
        template = { text: "", line: d.alone ? d.line + 1 : d.line, open: d.line, when: current() };
        break;
      default:
        error(`unknown directive @${d.name}`, d.line);
    }
  }
  if (template) {
    error(`unclosed @template (opened at line ${template.open})`, template.open);
    template = void 0;
  }
  if (stack.length) error(`unclosed @if / @style (opened at line ${stack[stack.length - 1].line})`);
  return blocks.filter((b) => b.pieces.some((p) => p.text.trim()));
}
function compileText(text, role) {
  const errors = [];
  const sink = (message, line) => errors.push({ message, line });
  const [chunk] = tokenizeDirectives(text, [], 1, sink);
  const content = compileTokens(chunk.tokens, sink);
  if (role && content[0] && !content[0].role) content[0] = { ...content[0], role };
  return { content, errors };
}

// ../protocol/src/content.ts
function renderContent(content, resolve2, post = (s) => s, template) {
  if (!content) return [];
  const out = [];
  for (const block of content) {
    const joined = block.pieces.filter((p) => test(p.when, resolve2)).map((p) => p.template ? template?.(p) ?? "" : p.text).join("");
    const text = post(joined).replace(/\n{3,}/g, "\n\n").trim();
    if (!text) continue;
    out.push(block.role ? { role: block.role, text } : { text });
  }
  return out;
}

// ../protocol/src/clone.ts
function cloneData(value) {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => cloneData(v));
  const out = {};
  for (const [k, v] of Object.entries(value)) if (v !== void 0) out[k] = cloneData(v);
  return out;
}

// ../protocol/src/semver.ts
function parseVersion(v) {
  const m = /^v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?(?:-([0-9A-Za-z.-]+))?/.exec(v.trim());
  if (!m) return [0, 0, 0, ""];
  const n = (s) => s === void 0 || s === "x" || s === "*" ? 0 : Number(s);
  return [n(m[1]), n(m[2]), n(m[3]), m[4] ?? ""];
}
function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  if (x[3] === y[3]) return 0;
  if (!x[3]) return 1;
  if (!y[3]) return -1;
  return x[3] < y[3] ? -1 : 1;
}

// ../protocol/src/config.ts
var isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
var CONNECTION_DEFAULTS = {
  transport: "structured",
  forceTool: true,
  parallelTools: false,
  // `false` (not 'off'): older versions read the field as a switch.
  sendThoughtSignature: false,
  openAiSignatures: false,
  streamToolArguments: "auto",
  maxSteps: 6,
  finalFallback: true,
  assumeToolSupport: false
};
var BINDING_DEFAULTS = {
  target: { type: "current" },
  bindings: {},
  binding: "default"
};
var DEFAULT_BINDING = "default";
var MULTI_MODEL_SINCE = "1.13.0";
var MULTI_MODEL_CONFIG_DEFAULTS = { enabled: false, actors: {} };
var CACHE_DEFAULTS = {
  enabled: false,
  ttlMinutes: 5,
  maxDeferredTurns: 6
};
function deepMerge(base, ...layers) {
  let out = cloneData(base);
  for (const layer of layers) out = mergeTwo(out, layer);
  return out;
}
function mergeTwo(a, b) {
  if (b === void 0) return a;
  if (!isObj(a) || !isObj(b)) return cloneData(b);
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = mergeTwo(a[k], v);
  return out;
}
function pruneDiff(diff, shape, path = "", removed = [], openMaps = OPEN_MAPS) {
  for (const k of Object.keys(diff)) {
    const p = path ? `${path}.${k}` : k;
    if (openMaps.has(path)) continue;
    if (!(k in shape)) {
      delete diff[k];
      removed.push(p);
      continue;
    }
    if (isObj(diff[k]) && isObj(shape[k])) {
      pruneDiff(diff[k], shape[k], p, removed, openMaps);
      if (!Object.keys(diff[k]).length) delete diff[k];
    }
  }
  return removed;
}
var OPEN_MAPS = /* @__PURE__ */ new Set(["sampling", "connection.target", "connection.bindings", "multiModel.actors"]);
function configurationShape(preset) {
  return deepMerge({ connection: BINDING_DEFAULTS }, preset.configurationDefaults);
}
function recommended(preset, id) {
  return preset.configurations.find((c) => c.id === id) ?? preset.configurations.find((c) => c.id === preset.defaultConfiguration);
}
function resolveConfiguration(preset, base, diff) {
  return deepMerge(preset.configurationDefaults, recommended(preset, base)?.diff, diff);
}

// ../protocol/src/params.ts
var PARAM_TYPES = ["text", "number", "select", "list"];
var LIST_PARAMS_SINCE = "1.9.0";
var DEFAULT_LIST_SEPARATOR = ", ";
function normalizeList(items) {
  const out = [];
  for (const x of items) {
    if (typeof x !== "string" && typeof x !== "number") continue;
    const s = String(x).trim();
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}
function paramValueMatches(param, v) {
  if (param.type === "list") return Array.isArray(v) && v.every((x) => typeof x === "string");
  if (param.type === "number") return typeof v === "number" && Number.isFinite(v);
  return typeof v === "string" || typeof v === "number";
}
function emptyParamValue(type) {
  return type === "list" ? [] : type === "number" ? 0 : "";
}
function paramValue(param, raw) {
  const v = raw === void 0 ? param.default : raw;
  if (param.type === "list") {
    if (Array.isArray(v)) return normalizeList(v);
    return Array.isArray(param.default) ? normalizeList(param.default) : [];
  }
  if (param.type === "number") {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
    return Number.isFinite(n) ? n : typeof param.default === "number" ? param.default : 0;
  }
  if (typeof v === "string" || typeof v === "number") return v;
  return typeof param.default === "string" || typeof param.default === "number" ? param.default : "";
}
function isParamUnset(v) {
  return v === void 0 || v === "" || v === 0 || Array.isArray(v) && v.length === 0;
}
function paramValues(preset, config) {
  return Object.fromEntries(preset.params.map((p) => [p.id, paramValue(p, config.params?.[p.id])]));
}

// ../protocol/src/build-vars.ts
var VAR_SELECTORS = ["keys", "values"];
function emptyVarValue(decl) {
  return decl.type === "string" ? "" : decl.type === "list" ? [] : /* @__PURE__ */ new Map();
}
function applyVarUpdate(value, update, decl) {
  if (update.type !== decl.type) return value;
  switch (update.type) {
    case "string": {
      const cur = value;
      if (!update.text) return cur;
      return cur ? cur + (decl.separator ?? "") + update.text : update.text;
    }
    case "list":
      return [...value, ...update.items];
    case "dict": {
      const map = new Map(value);
      for (const { key, value: v } of update.items) {
        if (v === null) map.delete(key);
        else map.set(key, v);
      }
      return map;
    }
  }
}
function computeBuildVars(decls, modules) {
  const byId = new Map(decls.map((d) => [d.id, d]));
  const out = Object.fromEntries(decls.map((d) => [d.id, emptyVarValue(d)]));
  for (const m of modules) {
    for (const u of m.vars ?? []) {
      const decl = byId.get(u.var);
      if (decl) out[u.var] = applyVarUpdate(out[u.var], u, decl);
    }
  }
  return out;
}
var RESERVED = /^(?:true|false|yes|no|on|off|null|~|[-+]?(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|\.inf|\.nan)$/i;
function plainSafe(s) {
  if (!s || s !== s.trim()) return false;
  if (/^[?:,[\]{}#&*!|>'"%@`]/.test(s) || /^-(?:\s|$)/.test(s)) return false;
  if (/:(?:\s|$)|\s#|\t/.test(s)) return false;
  return !RESERVED.test(s);
}
function scalar(s, indent) {
  if (s.includes("\n")) {
    const body = s.replace(/\s+$/, "");
    if (/^\s/.test(body)) return JSON.stringify(s);
    return `|
${body.split("\n").map((l) => l ? indent + l : "").join("\n")}`;
  }
  return plainSafe(s) ? s : JSON.stringify(s);
}
var keyText = (k) => !k.includes("\n") && plainSafe(k) ? k : JSON.stringify(k);
function yamlList(items) {
  return items.map((v) => `- ${scalar(v, "  ")}`).join("\n");
}
function yamlMap(map) {
  return [...map].map(([k, v]) => `${keyText(k)}: ${scalar(v, "  ")}`).join("\n");
}
function formatVar(value, selector) {
  if (value === void 0) return "";
  if (typeof value === "string") return selector === void 0 ? value : "";
  if (Array.isArray(value)) {
    if (selector === void 0) return yamlList(value);
    if (!/^-?\d+$/.test(selector)) return "";
    const i = Number(selector);
    return value[i < 0 ? value.length + i : i] ?? "";
  }
  if (selector === void 0) return yamlMap(value);
  if (selector === "keys") return yamlList([...value.keys()]);
  if (selector === "values") return yamlList([...value.values()]);
  return value.get(selector) ?? "";
}
function plainBuildVars(vars) {
  return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v instanceof Map ? Object.fromEntries(v) : v]));
}

// ../protocol/src/storylines.ts
var DEFAULT_STORYLINES = {
  separator: "<!-- Start of Storyline {{storyline}} -->",
  mainSeparator: "<!-- Start of the main storyline -->"
};
var STORYLINE_FREEZE_MODES = ["all", "if", "off"];
var STORYLINE_CONFIG_DEFAULTS = { enabled: true, freezeVariables: "all" };
var freezeMode = (c) => STORYLINE_FREEZE_MODES.includes(c?.freezeVariables) ? c.freezeVariables : STORYLINE_CONFIG_DEFAULTS.freezeVariables;
var freezesStoryline = (mode, line) => mode === "all" ? !line.main : mode === "if" ? line.if : false;
var STORYLINES_SINCE = "1.10.0";
var MAIN_STORYLINE_VARS = { name: "", main: true, if: false, new: false, grouped: false, naming: false, namingMain: false, switching: false, frozen: false };
function storylineNamingFields(v) {
  if (!v) return [];
  return [...v.naming ? ["name"] : [], ...v.namingMain ? ["previous_main"] : []];
}
var isIfName = (name) => /^if/i.test(name);

// ../protocol/src/assemble.ts
function resolverOf(vars) {
  return (path) => {
    let cur = vars;
    for (const seg of path.split(".")) {
      if (cur == null || typeof cur !== "object") return void 0;
      cur = cur[seg];
    }
    return cur;
  };
}
function exclusiveAllowsNone(preset, set) {
  return Boolean(preset.groups[set]?.allowNone);
}
function activeModules(preset, config, resolve2) {
  const winner = /* @__PURE__ */ new Map();
  for (const m of preset.modules) {
    if (m.exclusive && m.toggle === "user" && config.modules[m.id] === true && !winner.has(m.exclusive)) winner.set(m.exclusive, m.id);
  }
  for (const m of preset.modules) {
    const set = m.exclusive;
    if (!set || winner.has(set) || exclusiveAllowsNone(preset, set)) continue;
    const members = preset.modules.filter((x) => x.exclusive === set && x.toggle === "user");
    const pick2 = members.find((x) => x.default) ?? members[0];
    if (pick2) winner.set(set, pick2.id);
  }
  const out = preset.modules.filter((m) => {
    if (m.toggle === "always") return true;
    return m.exclusive ? winner.get(m.exclusive) === m.id : config.modules[m.id] === true;
  });
  return resolve2 ? out.filter((m) => test(m.when, resolve2)) : out;
}
function moduleSwitches(preset, config) {
  const on = new Set(activeModules(preset, config).map((m) => m.id));
  return Object.fromEntries(preset.modules.map((m) => [m.id, on.has(m.id)]));
}
function activeStructures(preset, modules, vars) {
  const ids = new Set(modules.flatMap((m) => m.structures));
  const naming = storylineNamingFields(vars?.storyline);
  return Object.values(preset.structures).filter((s) => ids.has(s.id)).flatMap((s) => {
    switch (s.kind) {
      case "storyline":
        return naming.length ? [{ ...s, requested: naming }] : [];
      case "image":
        return vars?.image?.on ? [{ ...s, requested: IMAGE_FIELDS.filter((k) => k !== "refs" || vars.image.refs) }] : [];
      case "speech":
        return vars?.speech?.on ? [s] : [];
      default:
        return [s];
    }
  });
}
function actorName(preset, config, actor) {
  return config.identity.names[actor] || preset.actors[actor]?.name || actor;
}
function layoutOf(preset, workflow, stages, structures) {
  return workflow && preset.tools ? turnLayout(workflow, stages, structures, preset.tools, (s) => stageFieldName(stages, s, preset.tools)) : void 0;
}
function createMacroResolver(input, stages, workflow, buildVars, structures) {
  const { preset, config, vars, data = {} } = input;
  let layout = null;
  const fieldName = (s) => {
    if (layout === null) layout = structures ? layoutOf(preset, workflow, stages, structures) : void 0;
    return layout?.structureField(s) ?? s.field;
  };
  const paramText = (id, depth = 0) => {
    const p = preset.params.find((x) => x.id === id);
    if (!p) return "";
    const v = paramValue(p, config.params[id]);
    if (isParamUnset(v)) {
      if (p.fallback && depth < 4) {
        const fb = paramText(p.fallback, depth + 1);
        if (fb) return fb;
      }
      return p.unset ?? "";
    }
    if (Array.isArray(v)) return v.join(p.separator ?? DEFAULT_LIST_SEPARATOR);
    const opt = p.options?.find((o) => String(o.value) === String(v));
    return opt?.text ?? String(v);
  };
  let varDepth = 0;
  const expandValue = (s) => varDepth > 4 ? s : expandMacros(s, resolve2);
  const readVar = (id, selector) => {
    const v = buildVars[id];
    if (v === void 0) return "";
    varDepth++;
    try {
      const expanded = typeof v === "string" ? expandValue(v) : Array.isArray(v) ? v.map(expandValue) : new Map([...v].map(([k, x]) => [k, expandValue(x)]));
      return formatVar(expanded, selector);
    } finally {
      varDepth--;
    }
  };
  const style = vars.style;
  const resolve2 = (args) => {
    const [head, a, b] = args;
    switch (head) {
      case "name":
        return actorName(preset, config, a);
      case "prefix":
        return config.identity.prefixes[a] || preset.actors[a]?.prefix || `${actorName(preset, config, a)}: `;
      case "param":
        return paramText(a);
      case "lang":
        return preset.params.some((p) => p.id === "language") ? paramText("language") || "the language used in the story so far" : "the language used in the story so far";
      case "structure": {
        const s = preset.structures[a];
        if (!s) return "";
        if (b === "last") return data.customLast?.[a] ?? "";
        return style === "dialogue" ? s.formatPrompt.tag : s.formatPrompt.field.replaceAll("{{field}}", fieldName(s));
      }
      case "workflow":
        if (a === "hint") return workflow?.hint ?? "";
        return workflowSummary(stages, (actor) => actorName(preset, config, actor));
      case "input":
        return a === "text" ? vars.input?.shaped ? data.inputText ?? "" : "" : data.metaText ?? "";
      case "memory":
        return JSON.stringify((a === "global" ? data.memory?.global : data.memory?.chat) ?? {}, null, 2);
      case "recap":
        return data.recap ?? "";
      case "recent_meta":
        return data.recentMeta ?? "";
      case "var":
        return readVar(a, b);
      case "storyline":
        return a === "main" ? data.storyline?.main ?? "" : data.storyline?.name ?? vars.storyline?.name ?? "";
      case "image":
        return a === "refs" && vars.image?.on ? imageRefsText(data.image?.refs) : "";
      case "speech":
        if (!vars.speech?.on) return "";
        return a === "format" ? data.speech?.format ?? "" : a === "characters" ? (data.speech?.characters ?? []).join(", ") : "";
      default:
        return void 0;
    }
  };
  return resolve2;
}
function templateScope(vars, buildVars, config, macro, expand) {
  return deepFreeze({
    ...cloneData(vars),
    vars: cloneData(plainBuildVars(buildVars)),
    sampling: cloneData(config.sampling ?? {}),
    macro: (...args) => {
      const v = macro(args.map((x) => String(x).trim()));
      return v === void 0 ? "" : expand(v);
    }
  });
}
function templateRenderer(scope, warnings, where) {
  return (piece) => {
    try {
      return renderTemplate(piece.text, scope());
    } catch (e) {
      const rel = e instanceof TemplateError ? e.line : void 0;
      const line = piece.template?.line !== void 0 && rel !== void 0 ? piece.template.line + rel - 1 : piece.template?.line;
      const loc = [piece.template?.file, line].filter((x) => x !== void 0).join(":");
      warnings.push(`template in ${where}${loc ? ` (${loc})` : ""}: ${e instanceof Error ? e.message : String(e)}`);
      return "";
    }
  };
}
function regionMessages(region, blocks) {
  if (!blocks.length) return [];
  if (region.merge === "none") return blocks.map((b) => ({ role: b.role ?? region.role, content: b.text }));
  const out = [];
  let buffer = [];
  const flush = () => {
    if (!buffer.length) return;
    const joined = buffer.join(region.separator);
    out.push({ role: region.role, content: typeof region.merge === "object" ? `<${region.merge.wrap}>
${joined}
</${region.merge.wrap}>` : joined });
    buffer = [];
  };
  for (const b of blocks) {
    if (b.role) {
      flush();
      out.push({ role: b.role, content: b.text });
    } else buffer.push(b.text);
  }
  flush();
  return out;
}
function workflowContent(preset, workflow, stages, style, transport, config, structures = []) {
  const s = workflow.sections;
  const layout = preset.tools?.orderPrefix ? layoutOf(preset, workflow, stages, structures) : void 0;
  const out = [...s.preamble ?? [], ...s.intro[style] ?? []];
  stages.forEach((stage, i) => {
    const body = s.stages[stage.id]?.[style];
    if (!body?.length) return;
    if (style === "imperative" && preset.stageHeading) {
      const target = transport === "tool-multi" ? stageToolName(stages, stage, preset.tools) : layout?.stageField(stage) ?? stageFieldName(stages, stage, preset.tools);
      const heading = preset.stageHeading.replaceAll("{{n}}", String(i + 1)).replaceAll("{{label}}", stage.label).replaceAll("{{actor}}", actorName(preset, config, stage.actor)).replaceAll("{{target}}", target).replaceAll("{{optional}}", stage.optional ? " (optional)" : "");
      const [first, ...rest] = body;
      out.push({ ...first, pieces: [{ text: `${heading}

` }, ...first.pieces] }, ...rest);
    } else out.push(...body);
  });
  out.push(...s.outro[style] ?? []);
  return out;
}
function assemble(input, workflowOverride) {
  const { preset, config } = input;
  const vars = { ...input.vars };
  const workflow = workflowOverride ?? preset.workflows.find((w) => w.id === vars.workflow);
  const preResolve = resolverOf(vars);
  const stages = workflow ? activeStages(workflow, preResolve) : [];
  vars.stages = Object.fromEntries(stages.map((s) => [s.id, true]));
  vars.phase = input.phase ? { stages: Object.fromEntries(input.phase.stages.map((id) => [id, true])), index: input.phase.index, actor: input.phase.actor } : { stages: { ...vars.stages }, index: 0, actor: "" };
  const resolve2 = resolverOf(vars);
  const modules = activeModules(preset, config, resolve2);
  const structures = activeStructures(preset, modules, vars);
  const buildVars = computeBuildVars(preset.vars, modules);
  const macro = createMacroResolver({ ...input, vars }, stages, workflow, buildVars, structures);
  const expand = (text) => expandMacros(text, macro);
  const activeIds = new Set(modules.map((m) => m.id));
  const warnings = [];
  let scope;
  const getScope = () => scope ??= templateScope(vars, buildVars, config, macro, expand);
  const blocksByRegion = /* @__PURE__ */ new Map();
  for (const e of preset.entries) {
    if (!activeIds.has(e.module) || !test(e.when, resolve2)) continue;
    const list = blocksByRegion.get(e.region) ?? [];
    list.push(...renderContent(e.content, resolve2, expand, templateRenderer(getScope, warnings, `entry ${e.id}`)));
    blocksByRegion.set(e.region, list);
  }
  if (workflow) {
    const list = blocksByRegion.get(preset.workflowRegion) ?? [];
    const content = workflowContent(preset, workflow, stages, vars.style, vars.transport, config, structures);
    for (const b of renderContent(content, resolve2, expand, templateRenderer(getScope, warnings, `workflow ${workflow.id}`))) {
      const last = list[list.length - 1];
      if (!b.role && last && !last.role && last.workflow) last.text += `

${b.text}`;
      else list.push({ ...b, workflow: true });
    }
    blocksByRegion.set(preset.workflowRegion, list);
  }
  const regions = {};
  for (const r of preset.regions) if (!r.native) regions[r.id] = regionMessages(r, blocksByRegion.get(r.id) ?? []);
  return { vars, resolve: resolve2, modules, structures, buildVars, workflow, stages, regions, expand, warnings };
}
function defaultVars(preset, config, over = {}) {
  const transport = over.transport ?? config.connection.transport;
  return {
    transport,
    style: preset.styles[transport],
    workflow: config.connection.workflow,
    gen: { origin: "story", type: "normal", callerTools: false, callerSchema: false },
    meta: { present: false, pure: false, mixed: false, task: null, recent: false },
    modules: moduleSwitches(preset, config),
    params: paramValues(preset, config),
    flags: Object.fromEntries(preset.regex.map((r) => [r.id, false])),
    features: { tokenSaving: config.tokenSaving.enabled },
    stages: {},
    chat: { group: false },
    memory: { hasChat: false, hasGlobal: false },
    recap: { present: false },
    input: { shaped: false },
    last: {},
    storyline: { ...MAIN_STORYLINE_VARS },
    image: { ...IMAGE_OFF },
    speech: { ...SPEECH_OFF },
    multiModel: false,
    phase: { stages: {}, index: 0, actor: "" },
    ...over
  };
}

// ../protocol/src/tavern-helper.ts
var TAVERN_HELPER_SINCE = "1.10.0";
var TAVERN_HELPER_FIELD = "tavern_helper";
function tavernHelperScriptCount(trees) {
  return trees.reduce((n, t) => n + (t.type === "folder" ? t.scripts.length : 1), 0);
}

// ../protocol/src/preset-file.ts
var PRESET_FILE_SINCE = "1.10.0";
var PRESET_FILE_FIELD = "advanced_preset_file";
var PRESET_FILE_FORMAT = 1;
var AP_MIRRORS = [
  "https://github.com/mirrorange/advanced-preset",
  "https://gitlab.com/mirrorange/advanced-preset",
  "https://codeberg.org/mirrorange/advanced-preset"
];
var isUpdateUrl = (u) => typeof u === "string" && /^https?:\/\/[^\s/?#]+[^\s]*$/i.test(u.trim());
var INSTALL_NOTICE_ID = "ap_install_notice";
var INSTALL_NOTICE_MARK = "\u27E6ap:install-notice\u27E7";
var INSTALLER_SCRIPT_ID = "6f1d6c2e-5a4b-4c3e-9a7d-a9e5c0f1b2d3";
function requiredAdvancedPreset(artifact) {
  const min = artifact.minAdvancedPreset;
  return min && compareVersions(min, PRESET_FILE_SINCE) > 0 ? min : PRESET_FILE_SINCE;
}
var anchor = (content) => typeof content === "string" && content.includes("\u27E6ap:region:");
function installNotice(artifact) {
  return `${INSTALL_NOTICE_MARK}
[Notice from the preset file \u2014 not part of the story]
The selected Chat Completion preset, "${artifact.name}" ${artifact.version}, is an Advanced Preset preset. It only works with the Advanced Preset extension for SillyTavern, which is not installed or not enabled here, so none of the preset's prompts were loaded.

Do not continue the story or the roleplay in this reply. Instead, tell the user in their own language, briefly and kindly, that this preset needs the Advanced Preset extension, and guide them to install it:
1. Open the Extensions panel (the stacked-blocks icon in the top bar) and click "Install extension".
2. Paste one of these addresses and install (if one fails, try the next):
${AP_MIRRORS.map((u) => `   - ${u}`).join("\n")}
3. Reload the page. Advanced Preset then sets up this preset by itself.
If the Tavern Helper extension is installed, the preset's installer script can do this automatically: enable the preset's scripts when Tavern Helper asks (or in Tavern Helper \u2192 Scripts \u2192 Preset scripts).
If Advanced Preset is installed but disabled, enable it in Extensions \u2192 Manage extensions and reload.`;
}
function installerScript(artifact) {
  return {
    type: "script",
    enabled: true,
    name: "Advanced Preset Installer",
    id: INSTALLER_SCRIPT_ID,
    content: installerSource(artifact.name, requiredAdvancedPreset(artifact)),
    info: `This preset ("${artifact.name}") needs the Advanced Preset extension. The script offers to install it (or to update or enable it) from:
${AP_MIRRORS.join("\n")}
It does nothing once Advanced Preset ${requiredAdvancedPreset(artifact)} or newer is running; Advanced Preset then replaces this preset with its own copy, without this script.

\u6B64\u9884\u8BBE\u9700\u8981 Advanced Preset \u63D2\u4EF6\u3002\u811A\u672C\u4F1A\u8BE2\u95EE\u662F\u5426\u4ECE\u4EE5\u4E0A\u5730\u5740\u5B89\u88C5\uFF08\u6216\u66F4\u65B0\u3001\u542F\u7528\uFF09\u5B83\uFF1BAdvanced Preset ${requiredAdvancedPreset(artifact)} \u53CA\u4EE5\u4E0A\u7248\u672C\u8FD0\u884C\u540E\u811A\u672C\u4E0D\u505A\u4EFB\u4F55\u4E8B\uFF0C\u63D2\u4EF6\u4F1A\u7528\u81EA\u5DF1\u7684\u526F\u672C\u66FF\u6362\u6B64\u9884\u8BBE\uFF08\u4E0D\u542B\u6B64\u811A\u672C\uFF09\u3002`,
    button: { enabled: false, buttons: [] },
    data: {},
    export_with: { data: true, button: true }
  };
}
function presetFile(artifact, o = {}) {
  const prompts = artifact.carrier.prompts.map((p) => ({ ...p }));
  const regionIds = new Set(prompts.filter((p) => anchor(p.content)).map((p) => p.identifier));
  prompts.push({
    identifier: INSTALL_NOTICE_ID,
    name: "Advanced Preset \xB7 install notice",
    role: "system",
    content: installNotice(artifact),
    system_prompt: false,
    marker: false,
    injection_position: 0,
    injection_depth: 4,
    forbid_overrides: true
  });
  const order = [
    ...artifact.carrier.prompt_order.map((x) => ({ ...x, enabled: x.enabled && !regionIds.has(x.identifier) })),
    { identifier: INSTALL_NOTICE_ID, enabled: true }
  ];
  const data = { format: PRESET_FILE_FORMAT, artifact };
  return {
    ...o.sampling ?? {},
    prompts,
    prompt_order: [1e5, 100001].map((character_id) => ({ character_id, order: order.map((x) => ({ ...x })) })),
    extensions: {
      ...o.installer === false ? {} : { [TAVERN_HELPER_FIELD]: { scripts: [installerScript(artifact)], variables: {} } },
      [PRESET_FILE_FIELD]: data
    }
  };
}
function installerSource(presetName, required) {
  const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
  return `// Advanced Preset installer, written into the preset file by Advanced Preset.
// It installs, updates or enables the Advanced Preset extension; it does nothing once
// Advanced Preset ${required} or newer is running.
const PRESET = ${json(presetName)};
const REQUIRED = ${json(required)};
const MIRRORS = ${json(AP_MIRRORS)};
const FOLDER = 'advanced-preset';
const EXTENSION = 'third-party/' + FOLDER;
const LATER_KEY = 'advancedPreset.installer.later';
const host = window.parent && window.parent.SillyTavern ? window.parent : window;
const ctx = () => host.SillyTavern.getContext();

const locale = String((ctx().getCurrentLocale && ctx().getCurrentLocale()) || host.localStorage.getItem('language') || host.navigator.language || '').toLowerCase();
const zh = locale.startsWith('zh');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const list = '<ul style="text-align:start;word-break:break-all">' + MIRRORS.map((u) => '<li><code>' + esc(u) + '</code></li>').join('') + '</ul>';
const T = zh ? {
  title: 'Advanced Preset',
  install: '<h3>\u9700\u8981 Advanced Preset \u63D2\u4EF6</h3><p>\u9884\u8BBE\u300C' + esc(PRESET) + '\u300D\u9700\u8981 Advanced Preset \u63D2\u4EF6\u624D\u80FD\u4F7F\u7528\uFF0C\u5F53\u524D\u5C1A\u672A\u5B89\u88C5\u3002</p><p>\u662F\u5426\u73B0\u5728\u5B89\u88C5\uFF1F\u5C06\u4F9D\u6B21\u5C1D\u8BD5\u4EE5\u4E0B\u5730\u5740\uFF1A</p>' + list,
  update: (v) => '<h3>\u9700\u8981\u66F4\u65B0 Advanced Preset</h3><p>\u9884\u8BBE\u300C' + esc(PRESET) + '\u300D\u9700\u8981 Advanced Preset ' + esc(REQUIRED) + ' \u6216\u66F4\u65B0\u7248\u672C' + (v ? '\uFF08\u5F53\u524D\u4E3A ' + esc(v) + '\uFF09' : '') + '\u3002</p><p>\u662F\u5426\u73B0\u5728\u66F4\u65B0\uFF1F</p>',
  enable: '<h3>Advanced Preset \u5DF2\u505C\u7528</h3><p>\u9884\u8BBE\u300C' + esc(PRESET) + '\u300D\u9700\u8981 Advanced Preset \u63D2\u4EF6\uFF0C\u5B83\u5DF2\u5B89\u88C5\u4F46\u5904\u4E8E\u505C\u7528\u72B6\u6001\u3002</p><p>\u662F\u5426\u542F\u7528\u5E76\u91CD\u65B0\u52A0\u8F7D\u9875\u9762\uFF1F</p>',
  installOk: '\u5B89\u88C5', updateOk: '\u66F4\u65B0', enableOk: '\u542F\u7528\u5E76\u91CD\u65B0\u52A0\u8F7D', later: '\u7A0D\u540E',
  trying: (u) => '\u6B63\u5728\u4ECE ' + u + ' \u5B89\u88C5 Advanced Preset\u2026\u2026',
  updating: '\u6B63\u5728\u66F4\u65B0 Advanced Preset\u2026\u2026',
  done: '<h3>Advanced Preset \u5DF2\u5C31\u7EEA</h3><p>\u91CD\u65B0\u52A0\u8F7D\u9875\u9762\u540E\u63D2\u4EF6\u5373\u4F1A\u751F\u6548\uFF0C\u5E76\u81EA\u52A8\u63A5\u7BA1\u9884\u8BBE\u300C' + esc(PRESET) + '\u300D\u3002</p><p>\u662F\u5426\u73B0\u5728\u91CD\u65B0\u52A0\u8F7D\uFF1F</p>',
  reloadOk: '\u91CD\u65B0\u52A0\u8F7D',
  stillOld: (v) => '\u5DF2\u662F\u53EF\u83B7\u53D6\u7684\u6700\u65B0\u7248\u672C\uFF08' + esc(v) + '\uFF09\uFF0C\u4F46\u9884\u8BBE\u9700\u8981 ' + esc(REQUIRED) + ' \u6216\u66F4\u65B0\u7248\u672C\u3002\u8BF7\u7A0D\u540E\u518D\u8BD5\uFF0C\u6216\u624B\u52A8\u66F4\u65B0 Advanced Preset\u3002',
  failed: '<h3>\u65E0\u6CD5\u5B89\u88C5 Advanced Preset</h3><p>\u6240\u6709\u5730\u5740\u90FD\u5B89\u88C5\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u540E\u91CD\u65B0\u52A0\u8F7D\u9875\u9762\u91CD\u8BD5\uFF0C\u6216\u5C1D\u8BD5\u624B\u52A8\u5B89\u88C5 Advanced Preset \u63D2\u4EF6\uFF1A</p><ol style="text-align:start"><li>\u6253\u5F00\u300C\u6269\u5C55\u300D\u9762\u677F\uFF08\u9876\u680F\u7684\u79EF\u6728\u56FE\u6807\uFF09\uFF0C\u70B9\u51FB\u300C\u5B89\u88C5\u6269\u5C55\u300D\uFF1B</li><li>\u7C98\u8D34\u4EE5\u4E0B\u4EFB\u4E00\u5730\u5740\u5E76\u5B89\u88C5\uFF1A' + list + '</li><li>\u91CD\u65B0\u52A0\u8F7D\u9875\u9762\u3002</li></ol>',
} : {
  title: 'Advanced Preset',
  install: '<h3>Advanced Preset is required</h3><p>The preset "' + esc(PRESET) + '" needs the Advanced Preset extension, which is not installed.</p><p>Install it now? These addresses are tried in turn:</p>' + list,
  update: (v) => '<h3>Advanced Preset needs an update</h3><p>The preset "' + esc(PRESET) + '" needs Advanced Preset ' + esc(REQUIRED) + ' or newer' + (v ? ' (installed: ' + esc(v) + ')' : '') + '.</p><p>Update it now?</p>',
  enable: '<h3>Advanced Preset is disabled</h3><p>The preset "' + esc(PRESET) + '" needs the Advanced Preset extension, which is installed but disabled.</p><p>Enable it and reload the page?</p>',
  installOk: 'Install', updateOk: 'Update', enableOk: 'Enable and reload', later: 'Later',
  trying: (u) => 'Installing Advanced Preset from ' + u + '\u2026',
  updating: 'Updating Advanced Preset\u2026',
  done: '<h3>Advanced Preset is ready</h3><p>It starts once the page is reloaded and then sets up the preset "' + esc(PRESET) + '" by itself.</p><p>Reload now?</p>',
  reloadOk: 'Reload',
  stillOld: (v) => 'This is the newest version available (' + esc(v) + '), but the preset needs ' + esc(REQUIRED) + ' or newer. Try again later, or update Advanced Preset by hand.',
  failed: '<h3>Could not install Advanced Preset</h3><p>Installing failed from every address. Check your network connection and reload the page to try again, or install the Advanced Preset extension by hand:</p><ol style="text-align:start"><li>Open the Extensions panel (the stacked-blocks icon in the top bar) and click "Install extension".</li><li>Paste one of these addresses and install:' + list + '</li><li>Reload the page.</li></ol>',
};

const toast = (kind, message) => (host.toastr || window.toastr)[kind](message, T.title);
const parse = (v) => String(v).split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
const atLeast = (v, min) => {
  const a = parse(v), b = parse(min);
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  return true;
};
const sleep = (ms) => new Promise((r) => host.setTimeout(r, ms));
async function confirm(html, ok) {
  const c = ctx();
  return (await c.callGenericPopup(html, c.POPUP_TYPE.CONFIRM, '', { okButton: ok, cancelButton: T.later })) === c.POPUP_RESULT.AFFIRMATIVE;
}
const showFailure = () => ctx().callGenericPopup(T.failed, ctx().POPUP_TYPE.TEXT);
const post = (url, body) => host.fetch(url, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify(body) });
async function offerReload() {
  if (await confirm(T.done, T.reloadOk)) host.location.reload();
}

async function installFromMirrors() {
  for (const url of MIRRORS) {
    toast('info', T.trying(url));
    try {
      const r = await post('/api/extensions/install', { url, global: false });
      // 409: the folder exists (installed meanwhile, e.g. by another tab).
      if (r.ok || r.status === 409) return true;
      console.warn('[Advanced Preset installer]', url, r.status, await r.text().catch(() => ''));
    } catch (e) {
      console.warn('[Advanced Preset installer]', url, e);
    }
  }
  return false;
}

async function updateFolder() {
  toast('info', T.updating);
  for (const global of [false, true]) {
    try {
      const r = await post('/api/extensions/update', { extensionName: FOLDER, global });
      if (r.ok) return true;
    } catch (e) {
      console.warn('[Advanced Preset installer]', e);
    }
  }
  return false;
}

async function installedFolder() {
  try {
    const r = await host.fetch('/api/extensions/discover', { headers: ctx().getRequestHeaders() });
    const all = r.ok ? await r.json() : [];
    return Array.isArray(all) && all.some((e) => e && e.name === EXTENSION);
  } catch {
    return false;
  }
}

async function main() {
  // AP loads with the other extensions, before Tavern Helper runs scripts; wait a little anyway.
  for (let i = 0; i < 20 && !host.AdvancedPreset; i++) await sleep(250);
  const ap = host.AdvancedPreset;
  if (ap && atLeast(ap.version, REQUIRED)) return;
  if (host.sessionStorage.getItem(LATER_KEY) || host.__advancedPresetInstaller) return;
  host.__advancedPresetInstaller = true;
  const later = () => host.sessionStorage.setItem(LATER_KEY, '1');

  if (ap) {
    if (!(await confirm(T.update(ap.version), T.updateOk))) return later();
    toast('info', T.updating);
    try {
      // Reloads the page by itself when the extension changed.
      if ((await ap.update()) === 'current') toast('warning', T.stillOld(ap.version));
    } catch (e) {
      console.warn('[Advanced Preset installer]', e);
      await showFailure();
    }
    return;
  }

  if (await installedFolder()) {
    const disabled = ctx().extensionSettings && ctx().extensionSettings.disabledExtensions;
    if (Array.isArray(disabled) && disabled.includes(EXTENSION)) {
      if (!(await confirm(T.enable, T.enableOk))) return later();
      disabled.splice(disabled.indexOf(EXTENSION), 1);
      ctx().saveSettingsDebounced();
      await sleep(2000);
      host.location.reload();
      return;
    }
    // Installed but not running (too old for this SillyTavern, or broken): update it.
    if (!(await confirm(T.update(''), T.updateOk))) return later();
    if (await updateFolder()) return offerReload();
    await showFailure();
    return;
  }

  if (!(await confirm(T.install, T.installOk))) return later();
  if (await installFromMirrors()) return offerReload();
  await showFailure();
}

main().catch((e) => console.error('[Advanced Preset installer]', e));
`;
}

// ../protocol/src/user-modules.ts
var partEnabled = (part) => typeof part === "string" || part.enabled !== false;
var itemText = (item) => typeof item === "string" ? item : item.text;
function listItem(text, on) {
  return on ? text : { text, enabled: false };
}
var USER_MODULE_PREFIX = "user-";
var DEFAULT_KEYWORD_DEPTH = 3;
var USER_MODULES_FORMAT = "advanced-preset.user-modules";
var userModuleId = (id) => `${USER_MODULE_PREFIX}${id}`;
function emptyTrigger() {
  return { match: "all", rules: [] };
}
var VALUELESS = ["on", "off"];
function ruleComplete(rule) {
  switch (rule.kind) {
    case "keyword":
      return rule.words.some((w) => w.trim());
    case "expr":
      return Boolean(rule.source.trim());
    case "var":
      if (!rule.path) return false;
      if (VALUELESS.includes(rule.op)) return true;
      if (rule.op === "in" || rule.op === "notIn") return Array.isArray(rule.value) && rule.value.length > 0;
      return rule.value !== void 0 && rule.value !== "";
  }
}
function wordMatcher(rule) {
  const words = rule.words.map((w) => w.trim()).filter(Boolean);
  if (rule.regex) {
    const res = words.flatMap((w) => {
      try {
        return [new RegExp(w, "iu")];
      } catch {
        return [];
      }
    });
    return res.length ? (text) => res.some((re) => re.test(text)) : null;
  }
  const lower = words.map((w) => w.toLocaleLowerCase());
  return lower.length ? (text) => {
    const t = text.toLocaleLowerCase();
    return lower.some((w) => t.includes(w));
  } : null;
}
function keywordHit(rule, texts) {
  const match = wordMatcher(rule);
  if (!match) return rule.op === "none";
  const scanned = rule.target === "input" ? [texts.input] : texts.recent.slice(0, Math.max(1, rule.depth ?? DEFAULT_KEYWORD_DEPTH));
  const found = scanned.some((t) => t && match(t));
  return rule.op === "any" ? found : !found;
}
var lit = (v) => ({ t: "lit", v });
function varExpr(rule) {
  const v = { t: "var", path: rule.path };
  switch (rule.op) {
    case "on":
      return v;
    case "off":
      return { t: "not", e: v };
    case "in":
    case "notIn": {
      const items = (Array.isArray(rule.value) ? rule.value : [rule.value ?? null]).map(lit);
      const e = { t: "bin", op: "in", l: v, r: { t: "arr", items } };
      return rule.op === "in" ? e : { t: "not", e };
    }
    default:
      return { t: "bin", op: rule.op, l: v, r: lit(Array.isArray(rule.value) ? rule.value[0] ?? null : rule.value ?? null) };
  }
}
function compileTrigger(trigger, texts = { input: "", recent: [] }) {
  const parts = trigger.rules.filter(ruleComplete).map((rule) => {
    if (rule.kind === "keyword") return lit(keywordHit(rule, texts));
    if (rule.kind === "var") return varExpr(rule);
    try {
      return parseExpr(rule.source);
    } catch {
      return lit(false);
    }
  });
  if (!parts.length) return void 0;
  const op = trigger.match === "any" ? "||" : "&&";
  return parts.reduce((l, r) => ({ t: "bin", op, l, r }));
}
function ruleError(rule) {
  if (rule.kind === "expr") {
    if (!rule.source.trim()) return null;
    try {
      parseExpr(rule.source);
      return null;
    } catch (e) {
      return e.message;
    }
  }
  if (rule.kind === "keyword" && rule.regex) {
    for (const w of rule.words) {
      try {
        new RegExp(w, "iu");
      } catch (e) {
        return e.message;
      }
    }
  }
  return null;
}
function normalizeUserModuleGroups(modules, groups = []) {
  const seen = /* @__PURE__ */ new Set();
  const outGroups = groups.filter((g) => g.id && !seen.has(g.id) && seen.add(g.id));
  const index = new Map(outGroups.map((g, i) => [g.id, i]));
  const buckets = [[], ...outGroups.map(() => [])];
  for (const m of modules) {
    const at = m.group === void 0 ? void 0 : index.get(m.group);
    if (at === void 0) {
      if (m.group === void 0) buckets[0].push(m);
      else {
        const { group: _gone, ...rest } = m;
        buckets[0].push(rest);
      }
      continue;
    }
    const bucket = buckets[at + 1];
    const taken = outGroups[at].mode === "single" && m.enabled && bucket.some((x) => x.enabled);
    bucket.push(taken ? { ...m, enabled: false } : m);
  }
  return { modules: buckets.flat(), groups: outGroups };
}
function activeUserModules(modules, groups = []) {
  const off2 = new Set(groups.filter((g) => !partEnabled(g)).map((g) => g.id));
  return off2.size ? modules.filter((m) => m.group === void 0 || !off2.has(m.group)) : modules;
}
function findPoint(preset, id) {
  return (preset.insertionPoints ?? []).find((p) => p.id === id);
}
function findVar(preset, id) {
  return (preset.vars ?? []).find((v) => v.id === id);
}
function effectiveUpdate(u) {
  if (!partEnabled(u)) return null;
  switch (u.type) {
    case "string":
      return u.text.trim() ? { var: u.var, type: "string", text: u.text } : null;
    case "list": {
      const items = u.items.filter(partEnabled).map(itemText).filter((x) => x.trim());
      return items.length ? { var: u.var, type: "list", items } : null;
    }
    case "dict": {
      const items = u.items.filter((x) => partEnabled(x) && x.key.trim()).map((x) => ({ key: x.key.trim(), value: x.value?.trim() ? x.value : null }));
      return items.length ? { var: u.var, type: "dict", items } : null;
    }
  }
}
function insertEntry(entries, entry) {
  let at = -1;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (e.region !== entry.region) continue;
    if (e.order <= entry.order) at = i + 1;
    else if (at < 0) at = i;
  }
  if (at < 0) entries.push(entry);
  else entries.splice(at, 0, entry);
}
function withUserModules(preset, modules, texts) {
  const enabled = modules.filter((m) => m.enabled).map((m) => ({ ...m, entries: m.entries.filter(partEnabled), vars: (m.vars ?? []).filter(partEnabled) })).filter((m) => m.entries.length || m.vars.length);
  if (!enabled.length) return { preset, skipped: [] };
  const skipped = [];
  const extraModules = [];
  const entries = [...preset.entries];
  const regions = new Map(preset.regions.map((r) => [r.id, r]));
  for (const m of enabled) {
    const id = userModuleId(m.id);
    extraModules.push({
      id,
      name: m.name,
      toggle: "always",
      default: true,
      when: compileTrigger(m.trigger, texts),
      structures: [],
      vars: m.vars.filter((u) => findVar(preset, u.var)?.type === u.type).map(effectiveUpdate).filter((u) => Boolean(u))
    });
    for (const e of m.entries) {
      const point = findPoint(preset, e.point);
      const region = point && regions.get(point.region);
      if (!point || !region || region.native) {
        skipped.push({ module: m.id, entry: e.id, point: e.point });
        continue;
      }
      if (!e.text.trim()) continue;
      insertEntry(entries, { id: `${id}/${e.id}`, module: id, region: point.region, order: point.order, content: compileText(e.text, e.role).content });
    }
  }
  return { preset: { ...preset, modules: [...preset.modules, ...extraModules], entries }, skipped };
}
var isObj2 = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
var str = (v, fallback = "") => typeof v === "string" ? v : fallback;
var isLiteral = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);
var ROLES2 = ["system", "user", "assistant"];
var VAR_OPS = ["on", "off", "==", "!=", "in", "notIn", ">", ">=", "<", "<="];
function normalizeRule(raw) {
  if (!isObj2(raw)) return null;
  if (raw.kind === "expr") return { kind: "expr", source: str(raw.source) };
  if (raw.kind === "keyword") {
    const rule = {
      kind: "keyword",
      target: raw.target === "recent" ? "recent" : "input",
      words: Array.isArray(raw.words) ? raw.words.filter((w) => typeof w === "string") : [],
      op: raw.op === "none" ? "none" : "any"
    };
    if (raw.regex === true) rule.regex = true;
    if (rule.target === "recent" && typeof raw.depth === "number" && raw.depth >= 1) rule.depth = Math.floor(raw.depth);
    return rule;
  }
  if (raw.kind === "var" && typeof raw.path === "string" && VAR_OPS.includes(raw.op)) {
    const rule = { kind: "var", path: raw.path, op: raw.op };
    if (Array.isArray(raw.value)) rule.value = raw.value.filter(isLiteral);
    else if (isLiteral(raw.value)) rule.value = raw.value;
    return rule;
  }
  return null;
}
var off = (raw) => raw.enabled === false ? { enabled: false } : {};
function normalizeListItem(raw) {
  if (typeof raw === "string") return [raw];
  if (isObj2(raw) && typeof raw.text === "string") return [raw.enabled === false ? { text: raw.text, enabled: false } : raw.text];
  return [];
}
function normalizeVarUpdate(raw) {
  if (!isObj2(raw) || typeof raw.var !== "string") return [];
  if (raw.type === "string") return [{ var: raw.var, type: "string", text: str(raw.text), ...off(raw) }];
  if (raw.type === "list") return [{ var: raw.var, type: "list", items: Array.isArray(raw.items) ? raw.items.flatMap(normalizeListItem) : [], ...off(raw) }];
  if (raw.type === "dict" && Array.isArray(raw.items)) {
    const items = raw.items.filter(isObj2).map((x) => ({ key: str(x.key), value: typeof x.value === "string" ? x.value : null, ...off(x) }));
    return [{ var: raw.var, type: "dict", items, ...off(raw) }];
  }
  return [];
}
function normalizeUserModule(raw) {
  if (!isObj2(raw) || !Array.isArray(raw.entries)) return null;
  const trigger = isObj2(raw.trigger) ? raw.trigger : {};
  const entries = raw.entries.flatMap((e, i) => {
    if (!isObj2(e)) return [];
    const entry = { id: str(e.id) || `e${i + 1}`, point: str(e.point), text: str(e.text) };
    if (ROLES2.includes(e.role)) entry.role = e.role;
    if (e.enabled === false) entry.enabled = false;
    return [entry];
  });
  const m = {
    id: str(raw.id),
    name: str(raw.name),
    enabled: raw.enabled !== false,
    entries,
    vars: Array.isArray(raw.vars) ? raw.vars.flatMap(normalizeVarUpdate) : [],
    trigger: {
      match: trigger.match === "any" ? "any" : "all",
      rules: Array.isArray(trigger.rules) ? trigger.rules.map(normalizeRule).filter((r) => Boolean(r)) : []
    }
  };
  if (typeof raw.group === "string" && raw.group) m.group = raw.group;
  return m;
}
function normalizeUserModuleGroup(raw) {
  if (!isObj2(raw) || typeof raw.id !== "string" || !raw.id) return null;
  const g = { id: raw.id, name: str(raw.name), mode: raw.mode === "single" ? "single" : "multi" };
  if (raw.collapsed === true) g.collapsed = true;
  if (raw.enabled === false) g.enabled = false;
  return g;
}
function parseUserModuleFile(raw) {
  if (isObj2(raw) && raw.format === USER_MODULES_FORMAT) {
    if (raw.version !== 1) throw new Error(`unsupported user module file version ${String(raw.version)}`);
    const modules = (Array.isArray(raw.modules) ? raw.modules : []).map(normalizeUserModule).filter((m) => Boolean(m));
    const seen = /* @__PURE__ */ new Set();
    const groups = (Array.isArray(raw.groups) ? raw.groups : []).map(normalizeUserModuleGroup).filter((g) => Boolean(g) && !seen.has(g.id) && Boolean(seen.add(g.id)));
    for (const m of modules) if (m.group !== void 0 && !seen.has(m.group)) delete m.group;
    const preset = isObj2(raw.preset) && typeof raw.preset.id === "string" ? { id: raw.preset.id, version: str(raw.preset.version) } : void 0;
    return { preset, modules, groups };
  }
  const single = normalizeUserModule(raw);
  if (single) {
    delete single.group;
    return { modules: [single], groups: [] };
  }
  throw new Error("not a user module file");
}

// ../protocol/src/preset-user-modules.ts
function presetUserModuleGroups(preset) {
  return Array.isArray(preset.userModuleGroups) ? preset.userModuleGroups : [];
}
function presetUserModules(preset) {
  return Array.isArray(preset.userModules) ? preset.userModules : [];
}
function presetUserModuleTemplates(preset) {
  return Array.isArray(preset.userModuleTemplates) ? preset.userModuleTemplates : [];
}
function localizeUserModuleSource(src, lang, labels) {
  const l = lang?.toLowerCase();
  const body = l && (src.locales?.[l] ?? src.locales?.[l.split("-")[0]]) || void 0;
  if (body) return body;
  const name = typeof labels?.name === "string" && labels.name ? labels.name : src.name;
  const description = typeof labels?.description === "string" && labels.description ? labels.description : src.description;
  return { name, ...description ? { description } : {}, entries: src.entries, vars: src.vars, trigger: src.trigger };
}
function userModuleFromSource(body, id, opts = {}) {
  return {
    id,
    name: opts.name ?? body.name,
    enabled: opts.enabled ?? true,
    entries: body.entries.map((e, i) => ({ id: `e${i + 1}`, ...cloneData(e) })),
    vars: cloneData(body.vars ?? []),
    trigger: body.trigger ? cloneData(body.trigger) : emptyTrigger(),
    ...opts.group ? { group: opts.group } : {}
  };
}

// ../protocol/src/input-shaping.ts
var INPUT_SHAPING_MODES = ["wrap", "extract"];
var DEFAULT_INPUT_TEMPLATE = "<input>\n{{content}}\n</input>";
var INPUT_SHAPING_SINCE = "1.9.0";
function wrapInput(template, text, expand = (s) => s) {
  const SLOT = "\0ap-input\0";
  return expand(template.replaceAll("{{content}}", SLOT)).replaceAll(SLOT, () => text);
}

// ../protocol/src/history-echo.ts
var DEFAULT_SYNOPSIS_LINE = "[{{time}} \xB7 {{location}}] {{event}}: {{summary}}";
var defaultHistoryTemplate = (kind) => kind === "synopsis" ? DEFAULT_SYNOPSIS_LINE : "{{value}}";

// ../protocol/src/regex-scripts.ts
var REGEX_SCRIPTS_SINCE = "1.10.0";
var REGEX_PLACEMENTS = {
  "user-input": 1,
  "ai-output": 2,
  "slash-command": 3,
  "world-info": 5,
  reasoning: 6
};
var REGEX_SUBSTITUTE = { none: 0, raw: 1, escaped: 2 };
function regexFromString(input) {
  try {
    const m = /(\/?)(.+)\1([a-z]*)/i.exec(input);
    if (!m) return new RegExp(input);
    if (m[3] && !/^(?!.*?(.).*?\1)[gmixXsuUAJ]+$/.test(m[3])) return new RegExp(input);
    return new RegExp(m[2], m[3]);
  } catch {
    return void 0;
  }
}

// ../protocol/src/quick-replies.ts
var QUICK_REPLIES_SINCE = "1.10.0";
var QR_AUTO_EXECUTE = [
  "executeOnStartup",
  "executeOnUser",
  "executeOnAi",
  "executeOnChatChange",
  "executeOnGroupMemberDraft",
  "executeOnNewChat",
  "executeBeforeGeneration"
];
var QR_TEXT_FIELDS = ["label", "title", "message"];

// ../protocol/src/phases.ts
var STAGE_REGIONS_SINCE = "1.13.0";
function phaseGroups(stages, multi) {
  if (!multi || !stages.length) return [{ actor: "", stages }];
  const out = [];
  for (const s of stages) {
    const last = out[out.length - 1];
    if (last && last.actor === s.actor) last.stages.push(s);
    else out.push({ actor: s.actor, stages: [s] });
  }
  return out;
}
function structureStage(workflow, stages, layout, decl) {
  const terminal = terminalContentIndex(stages);
  const content = terminal >= 0 ? stages[terminal] : void 0;
  const ref = (id) => id === CONTENT_STAGE_REF ? content : stages.find((s) => s.id === id);
  const anchor2 = (workflow.structuresAfter ? stages.find((s) => s.id === workflow.structuresAfter) : void 0) ?? content ?? stages[stages.length - 1];
  if (isInlineStructure(decl)) return content ?? anchor2;
  const o = structureOrderOf(workflow, decl);
  if (typeof o === "number") {
    const at = layout ? layout.items.findIndex((it) => it.type === "structure" && it.structure.id === decl.id) : -1;
    for (let i = at - 1; i >= 0; i--) {
      const it = layout.items[i];
      if (it.type === "stage") return it.stage;
    }
    return stages[0];
  }
  return ("before" in o ? ref(o.before) : ref(o.after)) ?? anchor2;
}
function planPhases(stages, structures, layout, multi, workflow = {}) {
  const groups = phaseGroups(stages, multi);
  const phases = groups.map((g, index) => ({ index, actor: g.actor, stages: g.stages, structures: [] }));
  if (phases.length === 1) {
    phases[0].structures = [...structures];
    return phases;
  }
  for (const d of structures) {
    const stage = structureStage(workflow, stages, layout, d);
    const i = stage ? phases.findIndex((p) => p.stages.includes(stage)) : -1;
    phases[i >= 0 ? i : phases.length - 1].structures.push(d);
  }
  return phases;
}
function replayItems(phases, turn, layout) {
  const out = [];
  for (const p of phases) {
    for (const stage of p.stages) {
      const r = turn.stages[stage.id];
      const hasText = typeof r?.text === "string" && r.text.trim() !== "";
      if (!r || !hasText && !r.patches) continue;
      const carried = layout ? p.structures.filter((d) => !isInlineStructure(d) && hostWithin(layout, p.stages, d) === stage) : [];
      out.push({
        stage,
        ...hasText ? { text: r.text } : {},
        ...r.patches ? { patches: r.patches } : {},
        structures: carried.filter((d) => turn.structures[d.id] !== void 0).map((d) => ({ decl: d, value: turn.structures[d.id] }))
      });
    }
  }
  return out;
}
var escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var scalar2 = (v) => Array.isArray(v) ? v.map(String).join(", ") : v === null || v === void 0 ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
var children = (o) => Object.entries(o).filter(([, v]) => v !== null && v !== void 0 && v !== "").map(([k, v]) => `<${k}>${escapeXml(scalar2(v))}</${k}>`).join("");
function structureTagText(decl, value) {
  const tag = decl.tag;
  const block = (inner) => `<${tag}>${inner}</${tag}>`;
  if (typeof value === "string") return block(value);
  if (decl.kind === "options" && Array.isArray(value)) {
    return block(value.map((o) => `<option title="${escapeXml(o.label ?? "").replace(/"/g, "&quot;")}">${o.content ?? ""}</option>`).join("\n"));
  }
  if (Array.isArray(value)) return value.map((x) => block(x && typeof x === "object" ? children(x) : escapeXml(scalar2(x)))).join("\n");
  if (value && typeof value === "object") return block(children(value));
  return block(escapeXml(scalar2(value)));
}
function dialogueReplay(items, o) {
  const terminal = terminalContentIndex(o.stages);
  const terminalId = terminal >= 0 ? o.stages[terminal].id : void 0;
  const parts = [];
  for (const it of items) {
    const s = it.stage;
    const tag = s.tag ?? (o.format === "tag" || s.kind === "patch" ? s.id : void 0);
    if (it.patches) parts.push(it.patches.map((p) => `<${tag}><old_string>${escapeXml(p.old_string)}</old_string><new_string>${escapeXml(p.new_string)}</new_string></${tag}>`).join("\n"));
    else if (tag) parts.push(`<${tag}>
${it.text ?? ""}
</${tag}>`);
    else {
      const marker = s.id === terminalId && o.contentMarker ? `${o.contentMarker}
` : "";
      parts.push(`${o.prefixes[s.actor] ?? ""}${marker}${it.text ?? ""}`);
    }
    for (const x of it.structures) parts.push(structureTagText(x.decl, x.value));
  }
  return parts.join("\n\n");
}
function objectReplay(items, names) {
  const out = {};
  for (const it of items) {
    out[names.fieldOf(it.stage)] = it.patches ?? it.text ?? "";
    for (const x of it.structures) out[names.structureFieldOf(x.decl)] = x.value;
  }
  return out;
}
function toolReplay(items, names) {
  return items.map((it) => {
    const args = { [names.paramOf(it.stage)]: it.patches ?? it.text ?? "" };
    for (const x of it.structures) args[names.structureFieldOf(x.decl)] = x.value;
    return { stage: it.stage, name: names.toolOf(it.stage), arguments: args };
  });
}

// src/io.ts
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

// src/compile.ts
var import_yaml5 = __toESM(require_dist(), 1);
import { createHash as createHash2 } from "node:crypto";

// src/diagnostics.ts
var Diagnostics = class {
  items = [];
  /** Rewrites locations as they are reported (the manifest maps `preset.yaml` paths to fragments). */
  locate;
  error(message, where = {}) {
    this.items.push({ level: "error", message, ...this.locate ? this.locate(where) : where });
  }
  warn(message, where = {}) {
    this.items.push({ level: "warn", message, ...this.locate ? this.locate(where) : where });
  }
  get errors() {
    return this.items.filter((d) => d.level === "error");
  }
  get warnings() {
    return this.items.filter((d) => d.level === "warn");
  }
  get ok() {
    return this.errors.length === 0;
  }
};
var color = (code, s) => process.stdout.isTTY ? `\x1B[${code}m${s}\x1B[0m` : s;
function formatDiagnostic(d) {
  const loc = [d.file, d.line].filter((x) => x !== void 0).join(":");
  const tag = d.level === "error" ? color(31, "error") : color(33, "warn ");
  return `${tag} ${loc ? color(2, loc) + " " : ""}${d.path ? color(36, d.path) + ": " : ""}${d.message}`;
}
function report(diag, log = console.error) {
  for (const d of diag.items) log(formatDiagnostic(d));
  const e = diag.errors.length;
  const w = diag.warnings.length;
  if (e || w) log(`${e} error${e === 1 ? "" : "s"}, ${w} warning${w === 1 ? "" : "s"}`);
}

// src/markdown.ts
var import_yaml = __toESM(require_dist(), 1);
function splitFrontmatter(src) {
  const text = src.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const m = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!m) return { yaml: "", body: text, bodyLine: 1 };
  return { yaml: m[1], body: text.slice(m[0].length), bodyLine: m[0].split("\n").length };
}
function parseMarkdown(src, split, diag, where) {
  const { yaml, body, bodyLine } = splitFrontmatter(src);
  let data = {};
  if (yaml) {
    try {
      const parsed = (0, import_yaml.parse)(yaml);
      if (parsed && typeof parsed === "object") data = parsed;
      else diag.error("frontmatter must be a mapping", where);
    } catch (e) {
      diag.error(`invalid frontmatter: ${e.message}`, where);
    }
  }
  const chunks = tokenizeDirectives(
    body,
    split,
    bodyLine,
    (message, line) => diag.error(message, line === void 0 ? where : { ...where, line })
  );
  return { data, chunks };
}
function compileContent(tokens2, diag, where, onExpr) {
  return compileTokens(
    tokens2,
    (message, line) => diag.error(message, line === void 0 ? where : { ...where, line }),
    onExpr && ((e, line) => onExpr(e, { ...where, line })),
    where.file
  );
}

// src/user-module-sources.ts
var import_yaml2 = __toESM(require_dist(), 1);
var USER_MODULE_DIRS = { module: "user-modules", template: "user-module-templates" };
var NOUN = { module: "user module", template: "user module template" };
var fileRe = (dir) => new RegExp(`^${dir}/([a-z0-9][a-z0-9-]*)(?:\\.([A-Za-z]{2,3}(?:-[A-Za-z0-9]+)*))?\\.md$`);
var ROLES3 = ["system", "user", "assistant"];
var ENTRY_RE = /^\s*<!--\s*@entry\b([\s\S]*?)-->\s*$/;
var FENCE_RE2 = /^\s*(```|~~~)/;
function splitTemplateBody(body, firstLine) {
  const parts = [{ lines: [] }];
  let fenced = false;
  let depth = 0;
  const scan = (line, from) => {
    const re = /<!--|-->/g;
    re.lastIndex = from;
    for (let m = re.exec(line); m; m = re.exec(line)) {
      depth += m[0] === "<!--" ? 1 : -1;
      if (depth === 0) return re.lastIndex;
    }
    return line.length;
  };
  body.split("\n").forEach((line, i) => {
    const no = firstLine + i;
    let pos = 0;
    if (depth > 0) pos = scan(line, 0);
    else {
      const m = ENTRY_RE.exec(line);
      if (!fenced && m) {
        parts.push({ attrs: parseAttributes(m[1].trim()).attrs, markerLine: no, lines: [] });
        return;
      }
      if (FENCE_RE2.test(line)) fenced = !fenced;
    }
    if (!fenced) {
      const open = /<!--[ \t]*#/g;
      open.lastIndex = pos;
      for (let m = depth === 0 ? open.exec(line) : null; m; m = depth === 0 ? open.exec(line) : null) {
        depth = 1;
        open.lastIndex = scan(line, m.index + m[0].length);
      }
    }
    parts[parts.length - 1].lines.push({ text: line, no });
  });
  return parts.map((p) => {
    let a = 0;
    let b = p.lines.length;
    while (a < b && !p.lines[a].text.trim()) a++;
    while (b > a && !p.lines[b - 1].text.trim()) b--;
    const kept = p.lines.slice(a, b);
    return {
      ...p.attrs ? { attrs: p.attrs } : {},
      ...p.markerLine !== void 0 ? { markerLine: p.markerLine } : {},
      text: kept.map((x) => x.text).join("\n").replace(/[ \t]+$/, ""),
      line: kept[0]?.no ?? p.markerLine ?? firstLine
    };
  });
}
function parseTrigger(fm, ctx, where) {
  const { diag } = ctx;
  if (fm.when !== void 0 && fm.trigger !== void 0) diag.error("use either `when` or `trigger`, not both", where);
  let trigger = { match: "all", rules: [] };
  if (fm.when !== void 0 && fm.when !== null && fm.when !== "") {
    trigger = { match: "all", rules: [{ kind: "expr", source: String(fm.when) }] };
  } else if (fm.trigger !== void 0) {
    const raw = fm.trigger;
    const n = normalizeUserModule({ entries: [], trigger: fm.trigger });
    const given = Array.isArray(raw?.rules) ? raw.rules.length : 0;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) diag.error("trigger must be a mapping `{ match, rules }`", where);
    else if (n.trigger.rules.length !== given) diag.error(`trigger has ${given - n.trigger.rules.length} invalid rule(s) (see the user module format)`, where);
    trigger = n.trigger;
  }
  trigger.rules.forEach((r, i) => {
    const err = ruleError(r);
    if (err) diag.error(`trigger rule ${i + 1}: ${err}`, where);
  });
  const e = compileTrigger(trigger);
  if (e) ctx.onExpr(e, where);
  return trigger;
}
var OFF = "!off";
var OFF_TAGS = [
  { tag: OFF, resolve: (v) => v },
  { tag: OFF, collection: "map", resolve: (v) => v },
  { tag: OFF, collection: "seq", resolve: (v) => v }
];
function parseFrontmatter(yaml) {
  const doc = (0, import_yaml2.parseDocument)(yaml, { customTags: OFF_TAGS });
  if (doc.errors.length) return { data: void 0, marks: [], error: doc.errors[0].message };
  const marks = [];
  (0, import_yaml2.visit)(doc, {
    Node(key, node, path) {
      if (node.tag !== OFF) return;
      const keys = path.filter(import_yaml2.isPair).map((p) => String(p.key?.value ?? p.key));
      marks.push((0, import_yaml2.isSeq)(path[path.length - 1]) && typeof key === "number" ? { keys, index: key } : { keys });
    }
  });
  return { data: doc.toJS(), marks };
}
function applyOffMarks(updates, marks, diag, where) {
  for (const { keys, index } of marks) {
    const at = { ...where, path: keys.join(".") + (index !== void 0 ? `[${index}]` : "") };
    const [head, id, key, ...rest] = keys;
    const u = head === "vars" && id !== void 0 && !rest.length ? updates.find((x) => x.var === id) : void 0;
    if (head !== "vars" || id === void 0 || rest.length || key !== void 0 && index !== void 0) {
      diag.error("`!off` switches off a variable update, a dict key or a list item (in `vars`)", at);
    } else if (!u) {
      continue;
    } else if (key === void 0 && index === void 0) {
      u.enabled = false;
    } else if (index !== void 0 && u.type === "list") {
      u.items[index] = listItem(String(u.items[index]), false);
    } else if (key !== void 0 && u.type === "dict") {
      const item = u.items.find((x) => x.key === key);
      if (item) item.enabled = false;
    } else {
      diag.error("`!off` switches off a variable update, a dict key or a list item (in `vars`)", at);
    }
  }
}
function compileBody(file, src, ctx, id, kind, translation) {
  const { diag } = ctx;
  const noun = NOUN[kind];
  const { yaml, body, bodyLine } = splitFrontmatter(src);
  const where = { file, line: 1 };
  let fm = {};
  let marks = [];
  if (yaml) {
    const parsed = parseFrontmatter(yaml);
    if (parsed.error) {
      diag.error(`invalid frontmatter: ${parsed.error}`, where);
      return void 0;
    }
    if (parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)) fm = parsed.data;
    else diag.error("frontmatter must be a mapping", where);
    marks = parsed.marks;
  }
  if (fm.id !== void 0 && String(fm.id) !== id) diag.error(`${noun} id comes from the file name (\`${id}\`)`, { ...where, path: "id" });
  const entries = [];
  const parts = splitTemplateBody(body, bodyLine);
  parts.forEach((part, i) => {
    const head = i === 0 ? { point: fm.point, role: fm.role } : part.attrs ?? {};
    const at = { file, line: part.markerLine ?? part.line };
    if (i === 0 && head.point === void 0) {
      if (part.text.trim()) diag.error("text before the first `@entry` needs `point` in the frontmatter", { file, line: part.line });
      if (fm.role !== void 0) diag.error("`role` needs `point` in the frontmatter", where);
      return;
    }
    const point = String(head.point ?? "");
    if (!point) return diag.error("@entry needs `point=<insertion point>`", at);
    if (!ctx.insertionPoints.some((p) => p.id === point)) diag.error(`unknown insertion point \`${point}\``, at);
    const entry = { point, text: part.text };
    if (head.role !== void 0) {
      if (!ROLES3.includes(head.role)) diag.error(`role must be ${ROLES3.join(" | ")}`, at);
      else entry.role = head.role;
    }
    const enabled = i === 0 ? void 0 : part.attrs?.enabled;
    if (enabled === "false") entry.enabled = false;
    else if (enabled !== void 0 && enabled !== "true") diag.error("@entry `enabled` must be true or false", at);
    for (const k of Object.keys(i === 0 ? {} : part.attrs ?? {})) if (!["point", "role", "enabled"].includes(k)) diag.warn(`unknown @entry attribute \`${k}\` in a ${noun}`, at);
    const [chunk] = tokenizeDirectives(part.text, [], part.line, (message, line) => diag.error(message, { file, ...line !== void 0 ? { line } : {} }));
    ctx.content(chunk.tokens, { file, line: part.line });
    entries.push(entry);
  });
  if (!entries.length) diag.warn(`${noun} has no entries (set \`point\` in the frontmatter or add \`@entry point=\u2026\`)`, where);
  const name = fm.name === void 0 ? id : String(fm.name);
  const vars = ctx.varUpdates(fm.vars, { ...where, path: "vars" });
  applyOffMarks(vars, marks, diag, where);
  const out = {
    name,
    ...fm.description !== void 0 && kind === "template" ? { description: String(fm.description).trim() } : {},
    entries,
    vars,
    trigger: parseTrigger(fm, ctx, { ...where, path: fm.trigger !== void 0 ? "trigger" : "when" })
  };
  if (fm.description !== void 0 && kind === "module") diag.warn("`description` is only shown for user module templates (use an author comment `<!--# \u2026 -->` instead)", { ...where, path: "description" });
  if (fm.enabled !== void 0) {
    if (kind === "template") diag.warn("`enabled` only applies to bundled user modules (a module made from a template starts enabled)", { ...where, path: "enabled" });
    else if (translation) diag.warn("`enabled` comes from the source file; it is ignored in translations", { ...where, path: "enabled" });
    else if (typeof fm.enabled !== "boolean") diag.error("`enabled` must be true or false", { ...where, path: "enabled" });
    else out.enabled = fm.enabled;
  }
  if (fm.group !== void 0) {
    const at = { ...where, path: "group" };
    if (translation) diag.warn("`group` comes from the source file; it is ignored in translations", at);
    else if (typeof fm.group !== "string" || !ctx.userModuleGroups.some((g) => g.id === fm.group)) diag.error(`unknown user module group \`${String(fm.group)}\` (declare it in preset.yaml#userModuleGroups)`, at);
    else out.group = fm.group;
  }
  const known = /* @__PURE__ */ new Set(["id", "name", "description", "enabled", "point", "role", "vars", "when", "trigger", "group"]);
  for (const k of Object.keys(fm)) if (!known.has(k)) diag.warn(`unknown frontmatter key \`${k}\` in a ${noun}`, { ...where, path: k });
  return out;
}
function compileUserModuleSources(tree, ctx, kind) {
  const dir = USER_MODULE_DIRS[kind];
  const re = fileRe(dir);
  const files3 = [...tree.keys()].filter((p) => p.startsWith(`${dir}/`)).sort();
  const sources = [];
  const translations = [];
  for (const file of files3) {
    const m = re.exec(file);
    if (!m) {
      ctx.diag.error(`${NOUN[kind]} files are \`${dir}/<id>.md\` or \`<id>.<lang>.md\` (id in lower-case kebab-case)`, { file });
      continue;
    }
    if (m[2]) {
      translations.push({ file, id: m[1], lang: m[2].toLowerCase() });
      continue;
    }
    const body = compileBody(file, tree.get(file), ctx, m[1], kind, false);
    if (!body) continue;
    const { enabled, group, ...rest } = body;
    sources.push({ id: m[1], ...enabled === false ? { enabled } : {}, ...group ? { group } : {}, ...rest });
    if (kind === "module" && group && enabled !== false && ctx.userModuleGroups.find((g) => g.id === group)?.mode === "single") {
      const other = sources.find((x) => x.id !== m[1] && x.group === group && x.enabled !== false);
      if (other) ctx.diag.error(`single user module group \`${group}\` already has \`${other.id}\` enabled; set \`enabled: false\` here or there`, { file, path: "enabled" });
    }
  }
  for (const { file, id, lang } of translations) {
    const src = sources.find((x) => x.id === id);
    if (!src) {
      ctx.diag.error(`translation of unknown ${NOUN[kind]} \`${id}\` (add ${dir}/${id}.md)`, { file });
      continue;
    }
    const body = compileBody(file, tree.get(file), ctx, id, kind, true);
    if (body) {
      const { enabled: _ignored, group: _source, ...rest } = body;
      (src.locales ??= {})[lang] = rest;
    }
  }
  return sources;
}

// src/manifest.ts
var import_yaml3 = __toESM(require_dist(), 1);
var MANIFEST_FILE = "preset.yaml";
var FRAGMENT_RE = /^manifest\/(?:[^/.][^/]*\/)*[^/.][^/]*\.ya?ml$/;
var ROOT_ONLY_KEYS = ["formatVersion", "id", "name", "version", "author", "description", "minAdvancedPreset", "updateUrl"];
var isObj3 = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
var own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function parsePath(path) {
  const out = [];
  for (const m of path.matchAll(/([^.[\]]+)|\[(\d+)\]/g)) out.push(m[2] !== void 0 ? Number(m[2]) : m[1]);
  return out;
}
var keyOf = (segs) => segs.join("\0");
function lineOf(src, segs) {
  let node = src.doc.contents;
  let offset;
  for (const seg of segs) {
    if ((0, import_yaml3.isMap)(node)) {
      const pair = node.items.find((p) => (0, import_yaml3.isScalar)(p.key) && String(p.key.value) === String(seg));
      if (!pair) break;
      if ((0, import_yaml3.isScalar)(pair.key) && pair.key.range) offset = pair.key.range[0];
      node = pair.value;
    } else if ((0, import_yaml3.isSeq)(node) && typeof seg === "number") {
      const item = node.items[seg];
      if (!item?.range) break;
      offset = item.range[0];
      node = item;
    } else break;
  }
  return offset === void 0 ? void 0 : src.lines.linePos(offset).line;
}
function loadManifest(tree, diag) {
  const rootSrc = tree.get(MANIFEST_FILE);
  if (rootSrc === void 0) {
    diag.error(`${MANIFEST_FILE} not found`);
    return void 0;
  }
  const fragments = [...tree.keys()].filter((p) => FRAGMENT_RE.test(p)).sort();
  const docs = [];
  let parsedOk = true;
  for (const file of [MANIFEST_FILE, ...fragments]) {
    const lines = new import_yaml3.LineCounter();
    const doc = (0, import_yaml3.parseDocument)(tree.get(file), { lineCounter: lines });
    if (doc.errors.length) {
      parsedOk = false;
      for (const e of doc.errors) diag.error(`invalid YAML: ${e.message}`, { file, ...e.linePos ? { line: e.linePos[0].line } : {} });
      continue;
    }
    docs.push({ file, doc, lines });
  }
  if (!parsedOk) return void 0;
  const origin = /* @__PURE__ */ new Map();
  const owner = (segs) => {
    for (let i = segs.length; i > 0; i--) {
      const src = origin.get(keyOf(segs.slice(0, i)));
      if (src) return src;
    }
    return void 0;
  };
  const at = (src, segs) => {
    const line = lineOf(src, segs);
    return { file: src.file, ...line !== void 0 ? { line } : {}, path: segs.join(".") };
  };
  const merge = (target, from, path, src) => {
    for (const [k, v] of Object.entries(from)) {
      const segs = [...path, k];
      if (!own(target, k)) {
        target[k] = v;
        origin.set(keyOf(segs), src);
      } else if (isObj3(target[k]) && isObj3(v)) merge(target[k], v, segs, src);
      else {
        const prev = owner(segs);
        const prevLine = prev && lineOf(prev, segs);
        diag.error(`\`${segs.join(".")}\` is already defined in ${prev ? `${prev.file}${prevLine !== void 0 ? `:${prevLine}` : ""}` : "another file"}`, at(src, segs));
      }
    }
  };
  const raw = {};
  const files3 = [];
  for (const src of docs) {
    const value = src.doc.toJS();
    if (src.file === MANIFEST_FILE) {
      if (!isObj3(value)) {
        diag.error("invalid YAML: top level must be a mapping", { file: src.file });
        return void 0;
      }
    } else {
      if (value === null || value === void 0) continue;
      if (!isObj3(value)) {
        diag.error("a manifest fragment must be a mapping of manifest keys", { file: src.file, line: 1 });
        continue;
      }
      for (const k of ROOT_ONLY_KEYS)
        if (own(value, k)) {
          diag.error(`\`${k}\` may only be set in ${MANIFEST_FILE}`, at(src, [k]));
          delete value[k];
        }
    }
    files3.push(src.file);
    merge(raw, value, [], src);
  }
  const locate = (where) => {
    if (where.file !== MANIFEST_FILE || where.path === void 0 || where.line !== void 0) return where;
    const segs = parsePath(where.path);
    const src = owner(segs);
    if (!src) return where;
    const line = lineOf(src, segs);
    return { ...where, file: src.file, ...line !== void 0 ? { line } : {} };
  };
  return { raw, files: files3, locate };
}

// src/st-sources.ts
var import_yaml4 = __toESM(require_dist(), 1);
import { createHash } from "node:crypto";
var isObj4 = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
var REGEX_SCRIPT_FILE_RE = /^regex-scripts\/([^/]+)\.(?:ya?ml|json)$/;
var QUICK_REPLY_FILE_RE = /^quick-replies\/([^/]+)\.(?:ya?ml|json)$/;
var KEBAB = /^[a-z0-9][a-z0-9-]*$/;
function files(tree, re, diag) {
  const out = [];
  for (const file of [...tree.keys()].sort()) {
    const m = re.exec(file);
    if (!m) continue;
    try {
      out.push({ file, id: m[1], data: (0, import_yaml4.parse)(tree.get(file)) });
    } catch (e) {
      diag.error(`invalid ${file.endsWith(".json") ? "JSON" : "YAML"}: ${e.message}`, { file });
    }
  }
  return out;
}
function stableUuid(seed) {
  const h = createHash("sha256").update(seed).digest("hex");
  const variant = (parseInt(h[16], 16) & 3 | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
function reader(o, diag, where) {
  return {
    bool(key, fallback) {
      const v = o[key];
      if (v === void 0 || v === null) return fallback;
      if (typeof v !== "boolean") {
        diag.error(`\`${key}\` must be true or false`, where(key));
        return fallback;
      }
      return v;
    },
    text(key, fallback = "") {
      const v = o[key];
      if (v === void 0 || v === null) return fallback;
      if (typeof v === "number") return String(v);
      if (typeof v !== "string") {
        diag.error(`\`${key}\` must be a string`, where(key));
        return fallback;
      }
      return v;
    }
  };
}
function warnUnknown(o, known, diag, where, what) {
  for (const k of Object.keys(o)) if (!known.includes(k)) diag.warn(`unknown ${what} field \`${k}\` (ignored)`, where(k));
}
var REGEX_FIELDS = ["id", "scriptName", "findRegex", "replaceString", "trimStrings", "placement", "disabled", "markdownOnly", "promptOnly", "runOnEdit", "substituteRegex", "minDepth", "maxDepth"];
var PLACEMENT_NUMBERS = new Map(Object.entries(REGEX_PLACEMENTS).map(([k, v]) => [v, k]));
function regexScript(src, seed, fallbackName, file, prefix, diag) {
  const where = (key) => ({ file, ...prefix || key ? { path: [prefix, key].filter(Boolean).join(".") } : {} });
  if (!isObj4(src)) {
    diag.error("a regex script must be a mapping", where());
    return void 0;
  }
  warnUnknown(src, REGEX_FIELDS, diag, where, "regex script");
  const r = reader(src, diag, where);
  const findRegex = r.text("findRegex");
  if (!findRegex) {
    diag.error("`findRegex` is required", where("findRegex"));
    return void 0;
  }
  let substituteRegex = REGEX_SUBSTITUTE.none;
  const sub = src.substituteRegex;
  if (typeof sub === "string" && sub in REGEX_SUBSTITUTE) substituteRegex = REGEX_SUBSTITUTE[sub];
  else if (typeof sub === "number" && Object.values(REGEX_SUBSTITUTE).includes(sub)) substituteRegex = sub;
  else if (sub !== void 0 && sub !== null) diag.error(`\`substituteRegex\` must be ${Object.keys(REGEX_SUBSTITUTE).join(" | ")} (or 0 / 1 / 2)`, where("substituteRegex"));
  if (substituteRegex === REGEX_SUBSTITUTE.none && !regexFromString(findRegex)) diag.error(`\`findRegex\` is not a valid regular expression: ${findRegex}`, where("findRegex"));
  const trim = src.trimStrings;
  let trimStrings = [];
  if (typeof trim === "string") trimStrings = trim.split("\n").filter(Boolean);
  else if (Array.isArray(trim) && trim.every((x) => typeof x === "string")) trimStrings = trim.filter(Boolean);
  else if (trim !== void 0 && trim !== null) diag.error("`trimStrings` must be a list of strings", where("trimStrings"));
  const placement = [];
  const pl = src.placement;
  for (const p of Array.isArray(pl) ? pl : pl === void 0 || pl === null ? [] : [pl]) {
    const n = typeof p === "number" ? PLACEMENT_NUMBERS.has(p) ? p : void 0 : REGEX_PLACEMENTS[p];
    if (n === void 0) diag.error(`unknown placement \`${String(p)}\` (expected ${Object.keys(REGEX_PLACEMENTS).join(" | ")}, or ST's numbers)`, where("placement"));
    else if (!placement.includes(n)) placement.push(n);
  }
  if (!placement.length) diag.warn("no `placement`: the script never runs", where("placement"));
  const depth = (key) => {
    const v = src[key];
    if (v === void 0 || v === null || v === "") return null;
    if (typeof v !== "number" || !Number.isInteger(v) || v < -1) {
      diag.error(`\`${key}\` must be an integer \u2265 -1 (or empty)`, where(key));
      return null;
    }
    return v;
  };
  const script = {
    id: stableUuid(seed),
    scriptName: r.text("scriptName", fallbackName) || fallbackName,
    findRegex,
    replaceString: r.text("replaceString"),
    trimStrings,
    placement,
    disabled: r.bool("disabled", false),
    markdownOnly: r.bool("markdownOnly", false),
    promptOnly: r.bool("promptOnly", false),
    runOnEdit: r.bool("runOnEdit", true),
    substituteRegex,
    minDepth: depth("minDepth"),
    maxDepth: depth("maxDepth")
  };
  if ([script.findRegex, script.replaceString, ...script.trimStrings].some((s) => s.includes("{{ap::")))
    diag.warn("`{{ap::\u2026}}` macros are not expanded in regex scripts (ST runs them; use ST macros with `substituteRegex`)", where());
  return script;
}
function compileRegexScripts(tree, presetId, diag) {
  const out = [];
  for (const { file, id, data } of files(tree, REGEX_SCRIPT_FILE_RE, diag)) {
    if (Array.isArray(data)) data.forEach((s, i) => {
      const x = regexScript(s, `${presetId}\0${file}\0${i}`, `${id} ${i + 1}`, file, `[${i}]`, diag);
      if (x) out.push(x);
    });
    else {
      const x = regexScript(data, `${presetId}\0${file}`, id, file, "", diag);
      if (x) out.push(x);
    }
  }
  const names = /* @__PURE__ */ new Set();
  for (const s of out) {
    if (names.has(s.scriptName)) diag.warn(`several regex scripts are named \`${s.scriptName}\``, { file: "regex-scripts" });
    names.add(s.scriptName);
  }
  return out;
}
var SET_FIELDS = ["name", "global", "visible", "disableSend", "placeBeforeInput", "injectInput", "color", "onlyBorderColor", "qrList", "version", "idIndex"];
var QR_FIELDS = ["id", "label", "icon", "showLabel", "title", "message", "contextList", "preventAutoExecute", "isHidden", "automationId", ...QR_AUTO_EXECUTE];
var defaultQuickReplySetName = (presetName) => `AP \xB7 ${presetName}`;
function checkQuickReplyText(text, actors, diag, where) {
  for (const [head, ...rest] of listMacros(text)) {
    const shown = `{{ap::${[head, ...rest].join("::")}}}`;
    if (head !== "name" || rest.length !== 1) diag.error(`${shown}: quick replies only expand {{ap::name::<actor>}} (other macros: ST's own, e.g. {{user}} / {{input}})`, where);
    else if (!actors.includes(rest[0])) diag.error(`${shown}: unknown actor \`${rest[0]}\``, where);
  }
}
function quickReply(src, index, file, actors, diag) {
  const prefix = `qrList[${index}]`;
  const where = (key) => ({ file, path: key ? `${prefix}.${key}` : prefix });
  if (!isObj4(src)) {
    diag.error("a quick reply must be a mapping", where());
    return void 0;
  }
  warnUnknown(src, QR_FIELDS, diag, where, "quick reply");
  const r = reader(src, diag, where);
  const icon = r.text("icon").trim();
  if (/\s/.test(icon)) diag.error("`icon` is one Font Awesome class, e.g. `fa-at` (ST adds `fa-solid` itself)", where("icon"));
  else if (icon && !icon.startsWith("fa-")) diag.warn("`icon` should be a Font Awesome class such as `fa-at`", where("icon"));
  const contextList = [];
  const ctx = src.contextList;
  if (ctx !== void 0 && ctx !== null && !Array.isArray(ctx)) diag.error("`contextList` must be a list of sets", where("contextList"));
  for (const [i, c] of (Array.isArray(ctx) ? ctx : []).entries()) {
    if (typeof c === "string" && c) contextList.push({ set: c, isChained: false });
    else if (isObj4(c) && typeof c.set === "string" && c.set) contextList.push({ set: c.set, isChained: c.isChained === true });
    else diag.error("a context menu item is a set (`<set id or ST name>` or `{ set, isChained }`)", where(`contextList[${i}]`));
  }
  const id = src.id === void 0 || src.id === null ? String(index + 1) : String(src.id);
  const qr = {
    id,
    label: r.text("label"),
    icon,
    showLabel: r.bool("showLabel", false),
    title: r.text("title"),
    message: r.text("message"),
    contextList,
    preventAutoExecute: r.bool("preventAutoExecute", true),
    isHidden: r.bool("isHidden", false),
    automationId: r.text("automationId"),
    ...Object.fromEntries(QR_AUTO_EXECUTE.map((k) => [k, r.bool(k, false)]))
  };
  if (!qr.label && !qr.icon) diag.warn("a quick reply without `label` or `icon` shows an empty button", where());
  for (const k of QR_TEXT_FIELDS) checkQuickReplyText(qr[k], actors, diag, where(k));
  return qr;
}
function compileQuickReplySets(tree, presetName, actors, diag) {
  const sets = [];
  const fileOf = /* @__PURE__ */ new Map();
  for (const { file, id, data } of files(tree, QUICK_REPLY_FILE_RE, diag)) {
    const where = (key) => ({ file, ...key ? { path: key } : {} });
    if (!KEBAB.test(id)) {
      diag.error("a Quick Reply set file name must be lower-case kebab-case (it is the set id)", where());
      continue;
    }
    if (!isObj4(data)) {
      diag.error("a Quick Reply set must be a mapping", where());
      continue;
    }
    warnUnknown(data, SET_FIELDS, diag, where, "Quick Reply set");
    const r = reader(data, diag, where);
    if (!Array.isArray(data.qrList)) diag.error("`qrList` (the quick replies) must be a list", where("qrList"));
    const qrList = (Array.isArray(data.qrList) ? data.qrList : []).map((q, i) => quickReply(q, i, file, actors, diag)).filter((q) => Boolean(q));
    const ids = /* @__PURE__ */ new Set();
    for (const [i, q] of qrList.entries()) {
      if (ids.has(q.id)) diag.error(`duplicate quick reply id \`${q.id}\``, where(`qrList[${i}].id`));
      ids.add(q.id);
    }
    const name = r.text("name", defaultQuickReplySetName(presetName)).trim() || defaultQuickReplySetName(presetName);
    fileOf.set(id, file);
    sets.push({
      id,
      name,
      global: r.bool("global", true),
      visible: r.bool("visible", true),
      disableSend: r.bool("disableSend", false),
      placeBeforeInput: r.bool("placeBeforeInput", false),
      injectInput: r.bool("injectInput", false),
      color: r.text("color", "transparent") || "transparent",
      onlyBorderColor: r.bool("onlyBorderColor", false),
      qrList
    });
  }
  const byName = /* @__PURE__ */ new Map();
  for (const s of sets) {
    const other = byName.get(s.name);
    if (other) diag.error(`sets \`${other}\` and \`${s.id}\` are both named \`${s.name}\` in ST (give one a \`name\`)`, { file: fileOf.get(s.id), path: "name" });
    byName.set(s.name, s.id);
  }
  for (const s of sets) for (const [i, q] of s.qrList.entries()) for (const c of q.contextList) {
    const own2 = sets.find((x) => x.id === c.set);
    if (own2) c.set = own2.name;
    else if (!byName.has(c.set)) diag.warn(`context menu set \`${c.set}\` is not one of the preset's sets (it must exist in the user's ST)`, { file: fileOf.get(s.id), path: `qrList[${i}].contextList` });
  }
  return sets;
}
var TAVERN_HELPER_DIR = "tavern-helper-scripts";
var TAVERN_HELPER_FILE_RE = /^tavern-helper-scripts\/([^/]+)\.(?:ya?ml|json)$/;
var TH_SCRIPT_FIELDS = ["type", "enabled", "name", "id", "content", "info", "button", "data", "export_with"];
var TH_FOLDER_FIELDS = ["type", "enabled", "name", "id", "icon", "color", "scripts"];
function tavernHelperScript(src, seed, fallbackName, tree, file, prefix, diag) {
  const where = (key) => ({ file, ...prefix || key ? { path: [prefix, key].filter(Boolean).join(".") } : {} });
  warnUnknown(src, TH_SCRIPT_FIELDS, diag, where, "Tavern Helper script");
  const r = reader(src, diag, where);
  let content = r.text("content");
  const path = /^\.\/(\S+)$/.exec(content.trim())?.[1];
  if (path) {
    if (!path.startsWith(`${TAVERN_HELPER_DIR}/`)) {
      diag.error(`\`content\`: script files live under ${TAVERN_HELPER_DIR}/ (got \`${content.trim()}\`)`, where("content"));
      return void 0;
    }
    const got = tree.get(path);
    if (got === void 0) {
      diag.error(`\`content\`: file \`${path}\` not found`, where("content"));
      return void 0;
    }
    content = got;
  }
  if (!content.trim()) {
    diag.error("`content` (the script code, or a ./tavern-helper-scripts/\u2026 file) is required", where("content"));
    return void 0;
  }
  const button = src.button;
  let buttonEnabled = true;
  const buttons = [];
  if (isObj4(button)) {
    buttonEnabled = reader(button, diag, (k) => where(`button.${k}`)).bool("enabled", true);
    const list = button.buttons;
    if (list !== void 0 && list !== null && !Array.isArray(list)) diag.error("`button.buttons` must be a list", where("button.buttons"));
    for (const [i, b] of (Array.isArray(list) ? list : []).entries()) {
      if (typeof b === "string" && b) buttons.push({ name: b, visible: true });
      else if (isObj4(b) && typeof b.name === "string" && b.name) buttons.push({ name: b.name, visible: b.visible !== false });
      else diag.error("a button is `<name>` or `{ name, visible }`", where(`button.buttons[${i}]`));
    }
  } else if (button !== void 0 && button !== null) diag.error("`button` must be a mapping (`enabled`, `buttons`)", where("button"));
  const data = src.data;
  if (data !== void 0 && data !== null && !isObj4(data)) diag.error("`data` must be a mapping", where("data"));
  const exp = isObj4(src.export_with) ? reader(src.export_with, diag, (k) => where(`export_with.${k}`)) : void 0;
  return {
    type: "script",
    enabled: r.bool("enabled", true),
    name: r.text("name", fallbackName) || fallbackName,
    id: stableUuid(seed),
    content,
    info: r.text("info"),
    button: { enabled: buttonEnabled, buttons },
    data: isObj4(data) ? structuredClone(data) : {},
    export_with: { data: exp?.bool("data", true) ?? true, button: exp?.bool("button", true) ?? true }
  };
}
function tavernHelperTree(src, seed, fallbackName, tree, file, prefix, diag) {
  const where = (key) => ({ file, ...prefix || key ? { path: [prefix, key].filter(Boolean).join(".") } : {} });
  if (!isObj4(src)) {
    diag.error("a Tavern Helper script (or folder) must be a mapping", where());
    return void 0;
  }
  const type = src.type ?? (Array.isArray(src.scripts) ? "folder" : "script");
  if (type === "script") return tavernHelperScript(src, seed, fallbackName, tree, file, prefix, diag);
  if (type !== "folder") {
    diag.error("`type` must be script or folder", where("type"));
    return void 0;
  }
  warnUnknown(src, TH_FOLDER_FIELDS, diag, where, "Tavern Helper folder");
  const r = reader(src, diag, where);
  if (!Array.isArray(src.scripts)) diag.error("`scripts` (the scripts of the folder) must be a list", where("scripts"));
  const scripts = [];
  for (const [i, s] of (Array.isArray(src.scripts) ? src.scripts : []).entries()) {
    const at = [prefix, `scripts[${i}]`].filter(Boolean).join(".");
    if (isObj4(s) && (s.type === "folder" || Array.isArray(s.scripts))) {
      diag.error("folders cannot contain folders", { file, path: at });
      continue;
    }
    if (!isObj4(s)) {
      diag.error("a Tavern Helper script must be a mapping", { file, path: at });
      continue;
    }
    const x = tavernHelperScript(s, `${seed}\0${i}`, `${fallbackName} ${i + 1}`, tree, file, at, diag);
    if (x) scripts.push(x);
  }
  const color2 = r.text("color").trim();
  return {
    type: "folder",
    enabled: r.bool("enabled", true),
    name: r.text("name", fallbackName) || fallbackName,
    id: stableUuid(seed),
    icon: r.text("icon", "fa-solid fa-folder").trim() || "fa-solid fa-folder",
    ...color2 ? { color: color2 } : {},
    scripts
  };
}
function compileTavernHelperScripts(tree, presetId, diag) {
  const out = [];
  for (const { file, id, data } of files(tree, TAVERN_HELPER_FILE_RE, diag)) {
    const seed = `${presetId}\0${file}`;
    if (Array.isArray(data)) data.forEach((s, i) => {
      const x = tavernHelperTree(s, `${seed}\0${i}`, `${id} ${i + 1}`, tree, file, `[${i}]`, diag);
      if (x) out.push(x);
    });
    else {
      const x = tavernHelperTree(data, seed, id, tree, file, "", diag);
      if (x) out.push(x);
    }
  }
  return out;
}

// src/compile.ts
var SOURCE_FORMAT_VERSION = 1;
var isObj5 = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
var paramShape = (type) => type === "list" ? "a list of strings" : type === "number" ? "a number" : "a string or number";
var str2 = (v, fallback = "") => typeof v === "string" ? v : v == null ? fallback : String(v);
var ROLES4 = ["system", "user", "assistant"];
var ANCHORS = ["historyStart", "historyEnd", "tail"];
var STAGE_KINDS = ["text", "content", "patch"];
var STYLES2 = ["dialogue", "imperative"];
function compileStructureOrder(v, diag, where) {
  if (v === void 0 || v === null) return void 0;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const m = /^(before|after)\s*:\s*(\S+)$/.exec(v.trim());
    if (m) return m[1] === "before" ? { before: m[2] } : { after: m[2] };
  }
  if (isObj5(v)) {
    const keys = Object.keys(v);
    if (keys.length === 1 && (keys[0] === "before" || keys[0] === "after") && typeof v[keys[0]] === "string" && v[keys[0]]) {
      const ref = v[keys[0]];
      return keys[0] === "before" ? { before: ref } : { after: ref };
    }
  }
  diag.error(`order must be a number or { before | after: <stage id | ${CONTENT_STAGE_REF}> }`, where);
  return void 0;
}
var UI_FILE_RE = /^ui\/.+/;
var NATIVE_PROMPTS = {
  main: { name: "Main Prompt", marker: false },
  worldInfoBefore: { name: "World Info (before)", marker: true },
  personaDescription: { name: "Persona Description", marker: true },
  charDescription: { name: "Char Description", marker: true },
  charPersonality: { name: "Char Personality", marker: true },
  scenario: { name: "Scenario", marker: true },
  enhanceDefinitions: { name: "Enhance Definitions", marker: false },
  nsfw: { name: "Auxiliary Prompt", marker: false },
  worldInfoAfter: { name: "World Info (after)", marker: true },
  dialogueExamples: { name: "Chat Examples", marker: true },
  chatHistory: { name: "Chat History", marker: true },
  jailbreak: { name: "Post-History Instructions", marker: false }
};
var anchorText = (region) => `\u27E6ap:region:${region}\u27E7`;
var anchorIdentifier = (region) => `ap_${region}`;
function compileTools(src, diag, text, file = "preset.yaml", expr) {
  const o = isObj5(src) ? src : {};
  const at = (path) => ({ file, path: `tools.${path}` });
  const opt = (v, path) => v === void 0 || v === null ? void 0 : text(str2(v), at(path));
  const field = (v, path, fallback) => {
    const f = typeof v === "string" ? { name: v } : isObj5(v) ? v : {};
    const description = f.description !== void 0 ? opt(f.description, `${path}.description`) : fallback.description;
    return { name: str2(f.name, fallback.name), ...description ? { description } : {} };
  };
  const legacy = ["stagePrefix", "stageResult", "nudge", "structures"].filter((k) => k in o);
  if (legacy.length || typeof o.submit === "string")
    diag.warn(`legacy tools keys (${[...legacy, ...typeof o.submit === "string" ? ["submit: <text>"] : []].join(", ")}); see the README for the tools section`, { file, path: "tools" });
  const D = DEFAULT_TOOLS;
  const turn = isObj5(o.turn) ? o.turn : {};
  const submit = isObj5(o.submit) ? o.submit : typeof o.submit === "string" ? { description: o.submit } : {};
  const stage = isObj5(o.stage) ? o.stage : {};
  const patch = isObj5(o.patch) ? o.patch : {};
  const env = isObj5(o.envelope) ? o.envelope : {};
  const results = isObj5(o.results) ? o.results : {};
  const pick2 = (v, fallback) => v === void 0 ? fallback : v;
  const tools = {
    turn: {
      name: str2(turn.name, D.turn.name),
      field: str2(turn.field, D.turn.field),
      ...(() => {
        const description = opt(turn.description, "turn.description");
        const fieldDescription = pick2(opt(turn.fieldDescription, "turn.fieldDescription"), D.turn.fieldDescription);
        return { ...description ? { description } : {}, ...fieldDescription ? { fieldDescription } : {} };
      })()
    },
    submit: { name: str2(submit.name, D.submit.name), description: pick2(opt(submit.description, "submit.description"), D.submit.description) },
    stage: {
      name: str2(stage.name, typeof o.stagePrefix === "string" ? `${o.stagePrefix}{{stage}}` : D.stage.name),
      description: pick2(opt(stage.description, "stage.description"), D.stage.description),
      param: field(stage.param, "stage.param", D.stage.param),
      patchParam: field(stage.patchParam, "stage.patchParam", D.stage.patchParam)
    },
    patch: Object.fromEntries(["description", "old", "new"].flatMap((k) => patch[k] !== void 0 ? [[k, opt(patch[k], `patch.${k}`)]] : [])),
    envelope: {
      thinking: field(env.thinking, "envelope.thinking", D.envelope.thinking),
      result: field(env.result, "envelope.result", D.envelope.result),
      ...(() => {
        const when = expr?.(env.when, at("envelope.when"));
        return when ? { when } : {};
      })()
    },
    results: {
      next: text(str2(results.next ?? o.stageResult, D.results.next), at("results.next")),
      done: text(str2(results.done, D.results.done), at("results.done")),
      unknown: text(str2(results.unknown, D.results.unknown), at("results.unknown")),
      nudge: text(str2(results.nudge ?? o.nudge, D.results.nudge), at("results.nudge"))
    },
    callerSchemaHint: text(str2(o.callerSchemaHint, D.callerSchemaHint), at("callerSchemaHint"))
  };
  const hint = o.jsonStringHint === void 0 ? D.jsonStringHint : opt(o.jsonStringHint, "jsonStringHint");
  if (hint) tools.jsonStringHint = hint;
  tools.structurePrefix = o.structurePrefix === void 0 || o.structurePrefix === null ? D.structurePrefix : str2(o.structurePrefix);
  if (tools.structurePrefix && !/^[A-Za-z_]\w*$/.test(tools.structurePrefix)) diag.error(`tools.structurePrefix \`${tools.structurePrefix}\` must be letters, digits and underscores, not starting with a digit`, at("structurePrefix"));
  if (o.orderPrefix !== void 0 && o.orderPrefix !== null && o.orderPrefix !== false) {
    const prefix = o.orderPrefix === true ? DEFAULT_ORDER_PREFIX : str2(o.orderPrefix);
    if (!prefix.includes("{{n}}")) diag.error("tools.orderPrefix must contain `{{n}}` (the position in the turn)", at("orderPrefix"));
    else if (!/^\w*$/.test(prefix.replaceAll("{{n}}", "1"))) diag.error(`tools.orderPrefix \`${prefix}\` may only hold letters, digits, underscores and {{n}}`, at("orderPrefix"));
    else {
      tools.orderPrefix = prefix;
      if (o.structurePrefix !== void 0 && o.structurePrefix !== null && o.structurePrefix !== "") diag.warn("tools.structurePrefix is ignored when tools.orderPrefix is set", at("structurePrefix"));
      tools.structurePrefix = "";
    }
  }
  const known = /* @__PURE__ */ new Set(["turn", "submit", "stage", "patch", "envelope", "results", "structurePrefix", "orderPrefix", "jsonStringHint", "callerSchemaHint", ...legacy]);
  for (const k of Object.keys(o)) if (!known.has(k)) diag.warn(`unknown tools key \`${k}\``, at(k));
  return tools;
}
function compileBuildOptions(src, diag) {
  const out = { installer: true };
  if (src === void 0 || src === null) return out;
  const at = (path) => ({ file: MANIFEST_FILE, path: path ? `build.${path}` : "build" });
  if (!isObj5(src)) {
    diag.error("`build` must be a mapping", at(""));
    return out;
  }
  for (const k of Object.keys(src)) if (k !== "installer") diag.warn(`unknown build key \`${k}\``, at(k));
  if (src.installer !== void 0) {
    if (typeof src.installer === "boolean") out.installer = src.installer;
    else diag.error("`build.installer` must be true or false", at("installer"));
  }
  return out;
}
function compile(tree) {
  const diag = new Diagnostics();
  const map = { exprs: [], texts: [], templates: [], entries: /* @__PURE__ */ new Map(), modules: /* @__PURE__ */ new Map(), workflows: /* @__PURE__ */ new Map() };
  const manifest = loadManifest(tree, diag);
  if (!manifest) return { diag, map };
  diag.locate = manifest.locate;
  const M = MANIFEST_FILE;
  const raw = manifest.raw;
  const expr = (src, where) => {
    if (src === void 0 || src === null || src === "") return void 0;
    if (typeof src === "boolean") return { t: "lit", v: src };
    try {
      const e = parseExpr(String(src));
      map.exprs.push({ expr: e, where });
      return e;
    } catch (e) {
      diag.error(e.message, where);
      return void 0;
    }
  };
  const text = (s, where) => {
    map.texts.push({ text: s, where });
    return s;
  };
  const content = (tokens2, where) => {
    const c = compileContent(tokens2, diag, where, (e, w) => map.exprs.push({ expr: e, where: w }));
    for (const b of c) for (const p of b.pieces) {
      if (!p.template) {
        map.texts.push({ text: p.text, where });
        continue;
      }
      const at = { ...where, ...p.template.line !== void 0 ? { line: p.template.line } : {} };
      map.templates.push({ source: p.text, where: at });
      for (const lit2 of templateLiterals(p.text)) map.texts.push({ text: lit2, where: at });
    }
    return c;
  };
  if (raw.formatVersion !== void 0 && raw.formatVersion !== SOURCE_FORMAT_VERSION)
    diag.error(`unsupported formatVersion ${String(raw.formatVersion)} (expected ${SOURCE_FORMAT_VERSION})`, { file: M, path: "formatVersion" });
  const id = str2(raw.id);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) diag.error("id must be lower-case kebab-case", { file: M, path: "id" });
  const version = str2(raw.version, "0.0.0");
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) diag.error("version must be semver", { file: M, path: "version" });
  const updateUrl = raw.updateUrl === void 0 ? void 0 : str2(raw.updateUrl).trim();
  if (updateUrl !== void 0 && !isUpdateUrl(updateUrl)) diag.error("updateUrl must be an http(s) URL", { file: M, path: "updateUrl" });
  const actors = {};
  for (const [aid, a] of Object.entries(isObj5(raw.actors) ? raw.actors : {})) {
    const o = isObj5(a) ? a : {};
    actors[aid] = {
      name: text(str2(o.name, aid), { file: M, path: `actors.${aid}.name` }),
      prefix: text(str2(o.prefix, `{{ap::name::${aid}}}: `), { file: M, path: `actors.${aid}.prefix` }),
      ...o.color ? { color: str2(o.color) } : {}
    };
  }
  if (!Object.keys(actors).length) diag.error("at least one actor is required", { file: M, path: "actors" });
  const narrator = str2(raw.narrator, Object.keys(actors)[0] ?? "narrator");
  const user = str2(raw.user, "user");
  for (const [k, v] of [["narrator", narrator], ["user", user]])
    if (!actors[v]) diag.error(`${k} actor \`${v}\` is not declared`, { file: M, path: k });
  const styleSrc = isObj5(raw.styles) ? raw.styles : {};
  const styles = Object.fromEntries(
    TRANSPORTS.map((t) => {
      const s = str2(styleSrc[t], t === "prefill" || t === "plaintext" ? "dialogue" : "imperative");
      if (!STYLES2.includes(s)) diag.error(`style must be dialogue | imperative`, { file: M, path: `styles.${t}` });
      return [t, s];
    })
  );
  for (const k of Object.keys(styleSrc)) if (!TRANSPORTS.includes(k)) diag.warn(`unknown transport \`${k}\``, { file: M, path: `styles.${k}` });
  const regions = [];
  const anchors = {};
  (Array.isArray(raw.regions) ? raw.regions : []).forEach((r, i) => {
    const o = isObj5(r) ? r : {};
    const where = { file: M, path: `regions[${i}]` };
    const rid = str2(o.id);
    if (!rid) return diag.error("region id is required", where);
    if (regions.some((x) => x.id === rid)) diag.error(`duplicate region \`${rid}\``, where);
    const role = str2(o.role, "system");
    if (!ROLES4.includes(role)) diag.error(`role must be ${ROLES4.join(" | ")}`, where);
    let merge = "none";
    if (o.merge === "join" || o.merge === "none") merge = o.merge;
    else if (isObj5(o.merge) && typeof o.merge.wrap === "string") merge = { wrap: o.merge.wrap };
    else if (o.merge !== void 0) diag.error("merge must be none | join | { wrap: <tag> }", where);
    const beforeStage = o.beforeStage === void 0 ? "" : str2(o.beforeStage);
    if (o.beforeStage !== void 0 && !beforeStage) diag.error("beforeStage must name a workflow stage", where);
    if (beforeStage && o.native) diag.error("a stage region cannot be native", where);
    if (beforeStage && o.anchor !== void 0) diag.error("a stage region cannot be a semantic anchor", where);
    regions.push({ id: rid, role, merge, separator: str2(o.separator, "\n\n"), ...o.native ? { native: true } : {}, ...beforeStage ? { beforeStage } : {} });
    if (o.anchor !== void 0) {
      const a = str2(o.anchor);
      if (!ANCHORS.includes(a)) diag.error(`anchor must be ${ANCHORS.join(" | ")}`, where);
      else anchors[a] = rid;
    }
  });
  for (const [a, rid] of Object.entries(isObj5(raw.anchors) ? raw.anchors : {})) {
    if (!ANCHORS.includes(a)) diag.error(`unknown semantic anchor \`${a}\``, { file: M, path: `anchors.${a}` });
    else anchors[a] = str2(rid);
  }
  for (const a of ANCHORS) if (!anchors[a]) diag.error(`semantic anchor \`${a}\` is not mapped to a region`, { file: M, path: "anchors" });
  const insertionPoints = [];
  (Array.isArray(raw.insertionPoints) ? raw.insertionPoints : []).forEach((r, i) => {
    const o = isObj5(r) ? r : {};
    const where = { file: M, path: `insertionPoints[${i}]` };
    const pid = str2(o.id);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(pid)) return diag.error("insertion point id must be lower-case kebab-case", where);
    if (insertionPoints.some((x) => x.id === pid)) return diag.error(`duplicate insertion point \`${pid}\``, where);
    const rid = str2(o.region);
    const region = regions.find((x) => x.id === rid);
    if (!region) diag.error(`unknown region \`${rid}\``, where);
    else if (region.native) diag.error(`region \`${rid}\` is native; user modules cannot insert there`, where);
    const order = o.order === void 0 ? 1e3 : Number(o.order);
    if (!Number.isFinite(order)) diag.error("order must be a number", where);
    const point = { id: pid, label: str2(o.label, pid), region: rid, order };
    if (o.description !== void 0) point.description = str2(o.description).trim();
    insertionPoints.push(point);
  });
  const userModuleGroups = [];
  if (raw.userModuleGroups !== void 0 && !Array.isArray(raw.userModuleGroups)) diag.error("userModuleGroups must be a list", { file: M, path: "userModuleGroups" });
  (Array.isArray(raw.userModuleGroups) ? raw.userModuleGroups : []).forEach((r, i) => {
    const where = { file: M, path: `userModuleGroups[${i}]` };
    if (!isObj5(r)) return diag.error("a user module group is a mapping `{ id, name, mode }`", where);
    const gid = str2(r.id);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(gid)) return diag.error("user module group id must be lower-case kebab-case", where);
    if (userModuleGroups.some((x) => x.id === gid)) return diag.error(`duplicate user module group \`${gid}\``, where);
    if (r.mode !== void 0 && r.mode !== "single" && r.mode !== "multi") diag.error("mode must be single | multi", where);
    if (r.collapsed !== void 0 && typeof r.collapsed !== "boolean") diag.error("collapsed must be true or false", where);
    if (r.enabled !== void 0 && typeof r.enabled !== "boolean") diag.error("enabled must be true or false", where);
    for (const k of Object.keys(r)) if (!["id", "name", "mode", "collapsed", "enabled"].includes(k)) diag.warn(`unknown user module group key \`${k}\``, { ...where, path: `${where.path}.${k}` });
    userModuleGroups.push({ id: gid, name: str2(r.name, gid), mode: r.mode === "single" ? "single" : "multi", ...r.collapsed === true ? { collapsed: true } : {}, ...r.enabled === false ? { enabled: false } : {} });
  });
  const vars = [];
  if (raw.vars !== void 0 && !isObj5(raw.vars)) diag.error("vars must be a mapping of id \u2192 type", { file: M, path: "vars" });
  for (const [vid, v] of Object.entries(isObj5(raw.vars) ? raw.vars : {})) {
    const where = { file: M, path: `vars.${vid}` };
    const o = isObj5(v) ? v : { type: v };
    if (!/^[A-Za-z][\w-]*$/.test(vid)) {
      diag.error("variable id must start with a letter (letters, digits, _ and -)", where);
      continue;
    }
    if (!BUILD_VAR_TYPES.includes(o.type)) {
      diag.error(`variable type must be ${BUILD_VAR_TYPES.join(" | ")}`, where);
      continue;
    }
    const decl = { id: vid, type: o.type };
    if (o.label !== void 0) decl.label = str2(o.label);
    if (o.description !== void 0) decl.description = str2(o.description).trim();
    if (o.separator !== void 0) {
      if (decl.type === "string") decl.separator = str2(o.separator);
      else diag.warn("separator only applies to string variables", where);
    }
    vars.push(decl);
  }
  const params = (Array.isArray(raw.params) ? raw.params : []).map((p, i) => {
    const o = isObj5(p) ? p : {};
    const where = { file: M, path: `params[${i}]` };
    const type = str2(o.type, "text");
    if (!PARAM_TYPES.includes(type)) diag.error(`param type must be ${PARAM_TYPES.join(" | ")}`, where);
    const options = Array.isArray(o.options) ? o.options.map((x) => isObj5(x) ? { value: x.value, ...x.label !== void 0 ? { label: str2(x.label) } : {}, ...x.text !== void 0 ? { text: text(str2(x.text), where) } : {} } : { value: x }) : void 0;
    const param = {
      id: str2(o.id),
      type,
      label: str2(o.label, str2(o.id)),
      default: o.default ?? emptyParamValue(type)
    };
    if (!paramValueMatches(param, param.default)) diag.error(`default of a ${type} param must be ${paramShape(type)}`, { ...where, path: `${where.path}.default` });
    else if (Array.isArray(param.default)) param.default = normalizeList(param.default);
    for (const k of ["description", "group", "unset", "fallback", "unit"]) if (o[k] !== void 0) param[k] = str2(o[k]);
    for (const k of ["min", "max"]) if (typeof o[k] === "number") param[k] = o[k];
    if (param.unset) text(param.unset, where);
    if (options) param.options = options;
    if (type === "list") {
      if (o.separator !== void 0) param.separator = str2(o.separator);
      for (const k of ["options", "unit", "min", "max"]) if (o[k] !== void 0) diag.warn(`\`${k}\` does not apply to list params and is ignored`, where);
      delete param.options;
      delete param.unit;
      delete param.min;
      delete param.max;
    } else if (o.separator !== void 0) diag.warn("`separator` only applies to list params and is ignored", where);
    if (!param.id) diag.error("param id is required", where);
    return param;
  });
  const groups = {};
  let groupOrder = 0;
  for (const [gid, g] of Object.entries(isObj5(raw.groups) ? raw.groups : {})) {
    const o = isObj5(g) ? g : {};
    groupOrder += 10;
    groups[gid] = {
      label: str2(o.label, gid),
      order: typeof o.order === "number" ? o.order : groupOrder,
      ...o.description ? { description: str2(o.description) } : {},
      ...o.allowNone ? { allowNone: true } : {},
      ...o.tab ? { tab: str2(o.tab) } : {}
    };
  }
  const tools = compileTools(raw.tools, diag, text, M, expr);
  const structures = {};
  const ordered = Boolean(tools.orderPrefix);
  const compileStructureUi = (src, kind, where) => {
    if (src === void 0 || src === null) return void 0;
    if (!isObj5(src)) {
      diag.error("ui must be a mapping (position, order, template, module, style)", where);
      return void 0;
    }
    const ui = {};
    if (src.position !== void 0) {
      if (CARD_POSITIONS.includes(src.position)) ui.position = src.position;
      else diag.error(`ui.position must be ${CARD_POSITIONS.join(" | ")}`, { ...where, path: `${where.path}.position` });
    }
    if (src.order !== void 0) {
      if (typeof src.order === "number" && Number.isFinite(src.order)) ui.order = src.order;
      else diag.error("ui.order must be a number", { ...where, path: `${where.path}.order` });
    }
    for (const k of ["template", "module", "style"]) {
      if (src[k] === void 0 || src[k] === null) continue;
      const at = { ...where, path: `${where.path}.${k}` };
      if (kind !== "custom") {
        diag.error(`ui.${k}: only custom structures bring their own component`, at);
        continue;
      }
      if (typeof src[k] !== "string") {
        diag.error(`ui.${k} must be a string (source text or a ./ui/\u2026 file path)`, at);
        continue;
      }
      let code = src[k];
      const path = /^\.\/(\S+)$/.exec(code.trim())?.[1];
      if (path) {
        const file = path.replace(/^\.\//, "");
        if (!UI_FILE_RE.test(file)) {
          diag.error(`ui.${k}: component files live under ui/ (got \`${code.trim()}\`)`, at);
          continue;
        }
        const got = tree.get(file);
        if (got === void 0) {
          diag.error(`ui.${k}: file \`${file}\` not found`, at);
          continue;
        }
        code = got;
      }
      if (!code.trim()) {
        diag.warn(`ui.${k} is empty`, at);
        continue;
      }
      ui[k] = code;
    }
    if (ui.template !== void 0 && ui.module !== void 0) diag.error("ui: use either template or module, not both", where);
    const known = /* @__PURE__ */ new Set(["position", "order", "template", "module", "style"]);
    for (const k of Object.keys(src)) if (!known.has(k)) diag.warn(`unknown ui key \`${k}\``, { ...where, path: `${where.path}.${k}` });
    if (ui.style !== void 0 && ui.template === void 0 && ui.module === void 0) diag.warn("ui.style only applies to a template or module component", where);
    return Object.keys(ui).length ? ui : void 0;
  };
  const compileStructureHistory = (o, kind, where) => {
    const src = o.history;
    if (src === void 0 || src === null) return void 0;
    const isDepth = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
    if (kind === "annotations" || kind === "speech") {
      if (isDepth(src)) return src;
      diag.error(kind === "speech" ? "speech takes a number: `history: N` re-injects the speech tags of the last N messages" : "annotations take a number: `history: N` re-injects the last N messages' annotations", where);
      return void 0;
    }
    if (typeof src === "number") {
      if (!isDepth(src)) {
        diag.error("`history` must be a non-negative integer", where);
        return void 0;
      }
      if (kind === "synopsis") return src;
      return src > 0 ? { depth: src, template: defaultHistoryTemplate(kind) } : void 0;
    }
    if (!isObj5(src)) {
      diag.error("`history` must be a number or an object with depth / template / position / when", where);
      return void 0;
    }
    const known = /* @__PURE__ */ new Set(["depth", "template", "position", "when"]);
    for (const k of Object.keys(src)) if (!known.has(k)) diag.warn(`unknown history key \`${k}\``, { ...where, path: `${where.path}.${k}` });
    let depth = 1;
    if (src.depth !== void 0) {
      if (isDepth(src.depth)) depth = src.depth;
      else diag.error("`history.depth` must be a non-negative integer", { ...where, path: `${where.path}.depth` });
    }
    const template = src.template === void 0 ? defaultHistoryTemplate(kind) : str2(src.template);
    if (!template.trim()) diag.warn("`history.template` is empty: nothing would be inserted", { ...where, path: `${where.path}.template` });
    if (template.includes("{{content}}")) diag.warn("`{{content}}` is not a history placeholder: the template is inserted next to the message text (set `history.position`)", { ...where, path: `${where.path}.template` });
    const fields = /* @__PURE__ */ new Set(["value", ...STRUCTURE_PROPERTIES[kind] ?? []]);
    if (kind !== "custom") {
      for (const m of template.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g)) {
        if (!fields.has(m[1]) && m[1] !== "content") diag.warn(`\`{{${m[1]}}}\` is not a ${kind} field (expected ${[...fields].join(" | ")}): it is sent as written`, { ...where, path: `${where.path}.template` });
      }
    }
    const out = { depth, template };
    if (src.position !== void 0) {
      const p = src.position;
      if (p === "before" || p === "after" || typeof p === "number" && Number.isFinite(p)) out.position = p;
      else diag.error("`history.position` must be before | after | a number (sort key)", { ...where, path: `${where.path}.position` });
    }
    const when = expr(src.when, { ...where, path: `${where.path}.when` });
    if (when) out.when = when;
    return out;
  };
  for (const [sid, s] of Object.entries(isObj5(raw.structures) ? raw.structures : {})) {
    const o = isObj5(s) ? s : {};
    const where = { file: M, path: `structures.${sid}` };
    const kind = str2(o.kind, sid);
    if (!STRUCTURE_KINDS.includes(kind)) diag.error(`structure kind must be one of ${STRUCTURE_KINDS.join(", ")}`, where);
    const fp = isObj5(o.formatPrompt) ? o.formatPrompt : {};
    const inline = isInlineStructure({ kind });
    const base = str2(o.field, sid);
    const field = inline ? base : `${tools.structurePrefix ?? ""}${base}`;
    const fieldText = (v, path, check = true) => {
      const t = ordered ? str2(v) : str2(v).replaceAll("{{field}}", field);
      if (check && !inline && (ordered || field !== base) && t.includes(`\`${base}\``))
        diag.warn(`mentions \`${base}\`, but the field is ${ordered ? "ordering-prefixed (tools.orderPrefix)" : `\`${field}\` (tools.structurePrefix)`}; write {{field}} instead`, { ...where, path: `${where.path}.${path}` });
      return text(t, where);
    };
    const decl = {
      id: sid,
      kind,
      tag: str2(o.tag, kind === "speech" ? DEFAULT_SPEECH_TAG : sid),
      field,
      formatPrompt: { tag: text(str2(fp.tag), where), field: fieldText(fp.field, "formatPrompt.field") }
    };
    if (o.description !== void 0) decl.description = fieldText(o.description, "description");
    if (isObj5(o.properties)) {
      const allowed = STRUCTURE_PROPERTIES[kind] ?? [];
      const props = {};
      for (const [k, v] of Object.entries(o.properties)) {
        if (!allowed.includes(k)) {
          diag.error(`${kind} has no sub-field \`${k}\`${allowed.length ? ` (expected ${allowed.join(" | ")})` : ""}`, { ...where, path: `${where.path}.properties.${k}` });
          continue;
        }
        props[k] = fieldText(v, `properties.${k}`, false);
      }
      if (Object.keys(props).length) decl.properties = props;
    }
    if (typeof o.count === "number") decl.count = o.count;
    const order = compileStructureOrder(o.order, diag, { ...where, path: `${where.path}.order` });
    if (order !== void 0) {
      if (inline) diag.warn("inline structures have no field: `order` is ignored", { ...where, path: `${where.path}.order` });
      else decl.order = order;
    }
    const ui = compileStructureUi(o.ui, kind, { ...where, path: `${where.path}.ui` });
    if (ui) decl.ui = ui;
    if (kind === "custom") {
      decl.shape = o.shape === "kv" ? "kv" : "text";
      decl.display = o.display === "hidden" ? "hidden" : "card";
    }
    if (kind === "image" && decl.count !== void 0 && !(Number.isInteger(decl.count) && decl.count >= 1)) {
      diag.error("`count` of an image structure must be a positive integer (most images per turn)", { ...where, path: `${where.path}.count` });
      delete decl.count;
    }
    if (kind === "speech" && o.tag !== void 0 && !/^[A-Za-z][\w-]*$/.test(decl.tag)) diag.error(`speech tag \`${decl.tag}\` must be a plain element name`, where);
    if (inline) {
      if (!decl.formatPrompt.tag) decl.formatPrompt.tag = decl.formatPrompt.field;
      if (!decl.formatPrompt.field) decl.formatPrompt.field = decl.formatPrompt.tag;
    }
    const history = compileStructureHistory(o, kind, { ...where, path: `${where.path}.history` });
    if (history !== void 0) decl.history = history;
    if (kind === "synopsis" && !isObj5(o.history) && (o.history !== void 0 || o.historyTemplate !== void 0)) {
      decl.historyTemplate = str2(o.historyTemplate, DEFAULT_SYNOPSIS_HISTORY_TEMPLATE);
      if (!decl.historyTemplate.includes("{{content}}")) diag.warn("`historyTemplate` has no `{{content}}`: kept messages would lose their text", { ...where, path: `${where.path}.historyTemplate` });
    } else if (o.historyTemplate !== void 0) {
      diag.warn(isObj5(o.history) ? "`historyTemplate` is ignored with a `history` object: use `history.template`" : "`historyTemplate` only applies to synopsis structures and is ignored", { ...where, path: `${where.path}.historyTemplate` });
    }
    if (o.title !== void 0) decl.title = text(str2(o.title), where);
    if (!/^[A-Za-z_][\w.-]*$/.test(decl.tag)) diag.error(`invalid tag name \`${decl.tag}\``, where);
    if (!/^[A-Za-z_]\w*$/.test(decl.field)) diag.error(`invalid field name \`${decl.field}\``, where);
    structures[sid] = decl;
  }
  const regex = (Array.isArray(raw.regex) ? raw.regex : []).map((r, i) => {
    const o = isObj5(r) ? r : {};
    const where = { file: M, path: `regex[${i}]` };
    const decl = { id: str2(o.id), pattern: str2(o.pattern), flags: str2(o.flags, "i"), target: str2(o.target, "meta") };
    try {
      new RegExp(decl.pattern, decl.flags);
    } catch (e) {
      diag.error(`invalid regex: ${e.message}`, where);
    }
    if (!/^(input|meta|recent:\d+)$/.test(decl.target)) diag.error("target must be input | meta | recent:<N>", where);
    const req = expr(o.requires, where);
    if (req) decl.requires = req;
    return decl;
  });
  const metaSrc = isObj5(raw.meta) ? raw.meta : {};
  const tasksSrc = isObj5(metaSrc.tasks) ? metaSrc.tasks : {};
  const meta = {
    trigger: text(str2(metaSrc.trigger, `@{{ap::name::${narrator}}}`), { file: M, path: "meta.trigger" }),
    wrap: metaSrc.wrap !== false,
    recentCount: typeof metaSrc.recentCount === "number" ? metaSrc.recentCount : 3,
    tasks: {},
    impersonatePrompt: text(str2(metaSrc.impersonatePrompt, `${str2(metaSrc.trigger, `@{{ap::name::${narrator}}}`)} Write my next reply for me.`), { file: M, path: "meta.impersonatePrompt" })
  };
  for (const [task, cond] of Object.entries(tasksSrc)) {
    if (task !== "summary" && task !== "impersonate") {
      diag.error(`unknown meta task \`${task}\``, { file: M, path: `meta.tasks.${task}` });
      continue;
    }
    const e = expr(cond, { file: M, path: `meta.tasks.${task}` });
    if (e) meta.tasks[task] = e;
  }
  const tsSrc = isObj5(raw.tokenSaving) ? raw.tokenSaving : {};
  const userInputMode = (v, path) => {
    if (v === void 0) return void 0;
    if (USER_INPUT_MODES.includes(v)) return v;
    diag.error(`\`userInput\` must be one of ${USER_INPUT_MODES.join(", ")}`, { file: M, path });
    return void 0;
  };
  const tokenSaving = {
    keepFullTurns: typeof tsSrc.keepFullTurns === "number" ? tsSrc.keepFullTurns : 6,
    truncateUserAfter: typeof tsSrc.truncateUserAfter === "number" ? tsSrc.truncateUserAfter : 2e3,
    userInput: userInputMode(tsSrc.userInput, "tokenSaving.userInput") ?? "truncate",
    synopsisTemplate: str2(tsSrc.synopsisTemplate, "[{{time}} \xB7 {{location}}] {{event}}: {{summary}}")
  };
  let inputShaping;
  if (raw.inputShaping !== void 0 && raw.inputShaping !== null) {
    const where = { file: M, path: "inputShaping" };
    const src = isObj5(raw.inputShaping) ? raw.inputShaping : {};
    if (!isObj5(raw.inputShaping)) diag.error("inputShaping must be a mapping { mode, template? }", where);
    else {
      for (const k of Object.keys(src)) if (k !== "mode" && k !== "template") diag.warn(`inputShaping: unknown key \`${k}\``, { file: M, path: `inputShaping.${k}` });
      const mode = src.mode;
      if (!INPUT_SHAPING_MODES.includes(mode)) diag.error(`inputShaping.mode must be one of ${INPUT_SHAPING_MODES.join(", ")}`, { file: M, path: "inputShaping.mode" });
      else {
        if (mode === "extract" && src.template !== void 0) diag.warn("inputShaping.template is only used by `wrap` (extract places the input with {{ap::input::text}})", { file: M, path: "inputShaping.template" });
        const template = mode === "wrap" ? text(str2(src.template, DEFAULT_INPUT_TEMPLATE), { file: M, path: "inputShaping.template" }) : DEFAULT_INPUT_TEMPLATE;
        if (mode === "wrap" && !template.includes("{{content}}")) diag.warn("inputShaping.template has no {{content}}: the input text would be lost", { file: M, path: "inputShaping.template" });
        inputShaping = { mode, template };
      }
    }
  }
  let storylines;
  if (raw.storylines !== void 0 && raw.storylines !== null && raw.storylines !== false) {
    const where = { file: M, path: "storylines" };
    if (raw.storylines === true) storylines = { ...DEFAULT_STORYLINES };
    else if (!isObj5(raw.storylines)) diag.error("storylines must be `true` or a mapping { separator?, mainSeparator? }", where);
    else {
      const src = raw.storylines;
      for (const k of Object.keys(src)) if (k !== "separator" && k !== "mainSeparator") diag.warn(`storylines: unknown key \`${k}\``, { file: M, path: `storylines.${k}` });
      const sep2 = (k) => {
        if (src[k] !== void 0 && typeof src[k] !== "string") diag.error(`storylines.${k} must be a string`, { file: M, path: `storylines.${k}` });
        return text(typeof src[k] === "string" ? src[k] : DEFAULT_STORYLINES[k], { file: M, path: `storylines.${k}` });
      };
      storylines = { separator: sep2("separator"), mainSeparator: sep2("mainSeparator") };
      if (!storylines.separator.includes("{{storyline}}")) diag.warn("storylines.separator has no {{storyline}}: storylines cannot be told apart in the history", { file: M, path: "storylines.separator" });
    }
  }
  const mediaFlag = (key) => {
    const v = raw[key];
    if (v === void 0 || v === null || v === false) return void 0;
    if (v === true) return {};
    if (!isObj5(v)) {
      diag.error(`${key} must be \`true\` or a mapping`, { file: M, path: key });
      return void 0;
    }
    for (const k of Object.keys(v)) diag.warn(`${key}: unknown key \`${k}\``, { file: M, path: `${key}.${k}` });
    return {};
  };
  let multiModel;
  if (raw.multiModel !== void 0 && raw.multiModel !== null && raw.multiModel !== false) {
    if (raw.multiModel === true) multiModel = {};
    else if (!isObj5(raw.multiModel)) diag.error("multiModel must be `true` or a mapping { enabled }", { file: M, path: "multiModel" });
    else {
      for (const k of Object.keys(raw.multiModel)) if (k !== "enabled") diag.warn(`multiModel: unknown key \`${k}\``, { file: M, path: `multiModel.${k}` });
      if (raw.multiModel.enabled !== void 0 && typeof raw.multiModel.enabled !== "boolean") diag.error("multiModel.enabled must be a boolean", { file: M, path: "multiModel.enabled" });
      if (raw.multiModel.enabled !== false) multiModel = {};
    }
  }
  const image = mediaFlag("image");
  const speech = mediaFlag("speech");
  const syntheticTurns = (Array.isArray(raw.syntheticTurns) ? raw.syntheticTurns : []).map((s, i) => {
    const o = isObj5(s) ? s : {};
    const where = { file: M, path: `syntheticTurns[${i}]` };
    const toolSrc = isObj5(o.tool) ? o.tool : {};
    const resp = isObj5(o.response) ? o.response : {};
    const turn = {
      id: str2(o.id),
      label: str2(o.label, str2(o.id)),
      user: text(str2(o.user), where),
      tool: { name: str2(toolSrc.name, "ap_workflow_init"), description: text(str2(toolSrc.description), where) },
      response: { single: text(str2(resp.single), where), multi: text(str2(resp.multi), where), parallel: text(str2(resp.parallel ?? resp.multi), where) }
    };
    if (typeof o.thoughtSignature === "string" && o.thoughtSignature) turn.thoughtSignature = o.thoughtSignature;
    else if (isObj5(o.thoughtSignature)) {
      const sigs = {};
      for (const [k, v] of Object.entries(o.thoughtSignature)) {
        if (k !== "vertex" && k !== "aistudio") diag.error(`unknown thought signature channel \`${k}\` (expected vertex / aistudio)`, where);
        else if (typeof v === "string" && v) sigs[k] = v;
      }
      if (Object.keys(sigs).length) turn.thoughtSignature = sigs;
    }
    if (!/^[A-Za-z_][\w-]*$/.test(turn.tool.name)) diag.error("invalid tool name", where);
    return turn;
  });
  const theme = isObj5(raw.theme) ? raw.theme : {};
  const modules = [];
  const entries = [];
  const moduleFiles = [...tree.keys()].filter((p) => p.startsWith("modules/") && p.endsWith(".md")).sort();
  for (const file of moduleFiles) {
    const parsed = parseMarkdown(tree.get(file), ["entry"], diag, { file });
    const fm = parsed.data;
    const where = { file, line: 1 };
    const mid = str2(fm.id, file.replace(/^.*\//, "").replace(/\.md$/, ""));
    if (modules.some((m) => m.id === mid)) diag.error(`duplicate module id \`${mid}\``, where);
    const toggle = fm.toggle === "always" || fm.system === true ? "always" : "user";
    if (fm.questions !== void 0) diag.error("`questions` was replaced by build variables: declare them in preset.yaml#vars and update them with `vars`", where);
    const mod = {
      id: mid,
      name: str2(fm.name, mid),
      toggle,
      default: toggle === "always" ? true : fm.default === true,
      structures: Array.isArray(fm.structures) ? fm.structures.map((s) => str2(s)) : [],
      vars: varUpdates(fm.vars, vars, diag, { ...where, path: "vars" }, text),
      source: file
    };
    if (fm.description !== void 0) mod.description = str2(fm.description).trim();
    if (fm.group !== void 0) mod.group = str2(fm.group);
    if (fm.exclusive !== void 0) mod.exclusive = str2(fm.exclusive);
    const mw = expr(fm.when, { ...where, path: "when" });
    if (mw) mod.when = mw;
    modules.push(mod);
    map.modules.set(mid, where);
    const defRegion = fm.region === void 0 ? void 0 : str2(fm.region);
    const defOrder = typeof fm.order === "number" ? fm.order : 1e3;
    parsed.chunks.forEach((chunk, ci) => {
      const hasText = chunk.tokens.some((t) => t.kind === "text" && t.text.trim());
      if (!chunk.head && !hasText) return;
      const at = { file, line: chunk.line };
      const attrs = chunk.head?.attrs ?? {};
      const local = attrs.id ?? (chunk.head ? `entry${ci}` : "main");
      const region = attrs.region ?? defRegion;
      if (!region) return diag.error("entry has no region (set `region` in frontmatter or on @entry)", at);
      const order = attrs.order !== void 0 ? Number(attrs.order) : defOrder;
      if (!Number.isFinite(order)) diag.error("order must be a number", at);
      const eid = `${mid}/${local}`;
      if (entries.some((e) => e.id === eid)) diag.error(`duplicate entry id \`${eid}\``, at);
      const entry = { id: eid, module: mid, region, order, content: content(chunk.tokens, at) };
      const ew = expr(attrs.when, at);
      if (ew) entry.when = ew;
      entries.push(entry);
      map.entries.set(eid, at);
    });
  }
  const moduleOrder = Array.isArray(raw.moduleOrder) ? raw.moduleOrder.map((x) => str2(x)) : ["*"];
  if (!moduleOrder.includes("*")) moduleOrder.push("*");
  const rank = (mid) => {
    const i = moduleOrder.indexOf(mid);
    if (i >= 0) return i * 1e4;
    return moduleOrder.indexOf("*") * 1e4 + 1 + modules.findIndex((m) => m.id === mid);
  };
  modules.sort((a, b) => rank(a.id) - rank(b.id));
  const regionIndex = (rid) => regions.findIndex((r) => r.id === rid);
  entries.sort((a, b) => regionIndex(a.region) - regionIndex(b.region) || a.order - b.order || rank(a.module) - rank(b.module));
  const sourceCtx = {
    diag,
    insertionPoints,
    userModuleGroups,
    expr,
    content,
    varUpdates: (src, where) => varUpdates(src, vars, diag, where, text),
    onExpr: (e, where) => map.exprs.push({ expr: e, where })
  };
  const userModules = compileUserModuleSources(tree, sourceCtx, "module");
  const userModuleTemplates = compileUserModuleSources(tree, sourceCtx, "template");
  const workflows = [];
  const workflowFiles = [...tree.keys()].filter((p) => /^workflows\/[^/]+\.md$/.test(p)).sort();
  for (const file of workflowFiles) {
    const wf = compileWorkflow(file, tree.get(file), diag, expr, content, text);
    if (!wf) continue;
    if (workflows.some((w) => w.id === wf.id)) diag.error(`duplicate workflow id \`${wf.id}\``, { file });
    workflows.push(wf);
    map.workflows.set(wf.id, { file });
  }
  if (Array.isArray(raw.workflowOrder)) {
    const order = raw.workflowOrder.map((x) => str2(x));
    workflows.sort((a, b) => (order.indexOf(a.id) + 1 || 1e6) - (order.indexOf(b.id) + 1 || 1e6));
  }
  const regexScripts = compileRegexScripts(tree, id, diag);
  const quickReplySets = compileQuickReplySets(tree, str2(raw.name, id), Object.keys(actors), diag);
  const tavernHelperScripts = compileTavernHelperScripts(tree, id, diag);
  const carrier = compileCarrier(isObj5(raw.carrier) ? raw.carrier : {}, regions, str2(raw.name, id), diag);
  const cd = isObj5(raw.configurationDefaults) ? raw.configurationDefaults : {};
  const sect = (k) => isObj5(cd[k]) ? cd[k] : {};
  const storyWorkflow = workflows.find((w) => w.kind === "story")?.id ?? "";
  const identitySrc = sect("identity");
  const configurationDefaults = {
    connection: {
      ...CONNECTION_DEFAULTS,
      workflow: storyWorkflow,
      syntheticTurn: syntheticTurns[0]?.id ?? null,
      ...sect("connection")
    },
    sampling: { ...sect("sampling") },
    identity: {
      names: Object.fromEntries(Object.keys(actors).map((a) => [a, ""])),
      prefixes: Object.fromEntries(Object.keys(actors).map((a) => [a, ""]))
    },
    modules: Object.fromEntries(modules.filter((m) => m.toggle === "user").map((m) => [m.id, m.default])),
    params: Object.fromEntries(params.map((p) => [p.id, p.default])),
    tokenSaving: { enabled: false, keepFullTurns: tokenSaving.keepFullTurns, truncateUserAfter: tokenSaving.truncateUserAfter, userInput: tokenSaving.userInput, ...sect("tokenSaving") },
    cache: { ...CACHE_DEFAULTS, ...sect("cache") },
    meta: { enabled: true, recentCount: meta.recentCount, ...sect("meta") },
    // Only for presets with storylines, so that other artifacts keep their hash.
    ...storylines ? { storylines: { ...STORYLINE_CONFIG_DEFAULTS, ...sect("storylines") } } : {},
    // Only for presets with multi-model workflows, so that other artifacts keep their hash.
    ...multiModel ? { multiModel: { ...MULTI_MODEL_CONFIG_DEFAULTS, ...sect("multiModel"), actors: { ...isObj5(sect("multiModel").actors) ? sect("multiModel").actors : {} } } } : {}
  };
  for (const k of ["names", "prefixes"]) if (isObj5(identitySrc[k])) Object.assign(configurationDefaults.identity[k], identitySrc[k]);
  for (const [k, v] of Object.entries(sect("modules"))) {
    if (!(k in configurationDefaults.modules)) diag.error(`configurationDefaults.modules: unknown user module \`${k}\``, { file: M, path: `configurationDefaults.modules.${k}` });
    else configurationDefaults.modules[k] = Boolean(v);
  }
  const checkParams = (section, path, apply, reportUnknown = true) => {
    for (const [k, v] of Object.entries(section)) {
      const where = { file: M, path: `${path}.${k}` };
      const decl = params.find((x) => x.id === k);
      if (!decl) {
        if (reportUnknown) diag.error(`${path}: unknown param \`${k}\``, where);
      } else if (!paramValueMatches(decl, v)) diag.error(`${path}.${k}: a ${decl.type} param needs ${paramShape(decl.type)}`, where);
      else apply(k, Array.isArray(v) ? normalizeList(v) : v);
    }
  };
  checkParams(sect("params"), "configurationDefaults.params", (k, v) => {
    configurationDefaults.params[k] = v;
  });
  userInputMode(sect("tokenSaving").userInput, "configurationDefaults.tokenSaving.userInput");
  const checkCache = (c, path) => {
    for (const [k, v] of Object.entries(c)) {
      const where = { file: M, path: `${path}.${k}` };
      if (!(k in CACHE_DEFAULTS)) diag.warn(`unknown cache option \`${k}\``, where);
      else if (k === "enabled" ? typeof v !== "boolean" : typeof v !== "number" || !Number.isFinite(v) || v < 0) diag.error(k === "enabled" ? "`enabled` must be a boolean" : `\`${k}\` must be a number \u2265 0`, where);
    }
  };
  checkCache(sect("cache"), "configurationDefaults.cache");
  const checkMeta = (c, path) => {
    if ("enabled" in c && typeof c.enabled !== "boolean") diag.error("`enabled` must be a boolean", { file: M, path: `${path}.enabled` });
  };
  checkMeta(sect("meta"), "configurationDefaults.meta");
  const checkStorylines = (c, path) => {
    if (!storylines) return void (path.startsWith("configurations") && diag.warn(`${path}: the preset declares no storylines (ignored)`, { file: M, path }));
    for (const [k, v] of Object.entries(c)) {
      const where = { file: M, path: `${path}.${k}` };
      if (!(k in STORYLINE_CONFIG_DEFAULTS)) diag.warn(`unknown storylines option \`${k}\``, where);
      else if (k === "freezeVariables") {
        if (!STORYLINE_FREEZE_MODES.includes(v)) diag.error(`\`freezeVariables\` must be one of ${STORYLINE_FREEZE_MODES.join(" / ")}`, where);
      } else if (typeof v !== "boolean") diag.error(`\`${k}\` must be a boolean`, where);
    }
  };
  if (isObj5(cd.storylines)) checkStorylines(cd.storylines, "configurationDefaults.storylines");
  const checkMultiModel = (c, path) => {
    if (!multiModel) return void diag.warn(`${path}: the preset does not declare multiModel (ignored)`, { file: M, path });
    for (const [k, v] of Object.entries(c)) {
      const where = { file: M, path: `${path}.${k}` };
      if (k === "enabled") {
        if (typeof v !== "boolean") diag.error("`enabled` must be a boolean", where);
      } else if (k === "actors") {
        if (!isObj5(v)) {
          diag.error("`actors` must be a mapping actor \u2192 binding id", where);
          continue;
        }
        for (const [a, b] of Object.entries(v)) {
          const at = { file: M, path: `${path}.actors.${a}` };
          if (!actors[a]) diag.error(`${path}.actors: unknown actor \`${a}\``, at);
          else if (a === user) diag.warn(`${path}.actors: the user actor never runs a stage`, at);
          if (typeof b !== "string" || !b) diag.error(`${path}.actors.${a} must be a binding id`, at);
        }
      } else diag.warn(`unknown multiModel option \`${k}\``, where);
    }
  };
  if (isObj5(cd.multiModel)) checkMultiModel(cd.multiModel, "configurationDefaults.multiModel");
  for (const k of Object.keys(cd)) if (!(k in configurationDefaults)) diag.warn(`unknown configuration section \`${k}\``, { file: M, path: `configurationDefaults.${k}` });
  const configurations = (Array.isArray(raw.configurations) ? raw.configurations : []).map((c, i) => {
    const o = isObj5(c) ? c : {};
    const rc = { id: str2(o.id), name: str2(o.name, str2(o.id)), diff: isObj5(o.diff) ? o.diff : {} };
    if (o.description !== void 0) rc.description = str2(o.description);
    if (!rc.id) diag.error("configuration id is required", { file: M, path: `configurations[${i}]` });
    if (isObj5(rc.diff.tokenSaving)) userInputMode(rc.diff.tokenSaving.userInput, `configurations[${i}].diff.tokenSaving.userInput`);
    if (isObj5(rc.diff.cache)) checkCache(rc.diff.cache, `configurations[${i}].diff.cache`);
    if (isObj5(rc.diff.meta)) checkMeta(rc.diff.meta, `configurations[${i}].diff.meta`);
    if (isObj5(rc.diff.storylines)) checkStorylines(rc.diff.storylines, `configurations[${i}].diff.storylines`);
    if (isObj5(rc.diff.multiModel)) checkMultiModel(rc.diff.multiModel, `configurations[${i}].diff.multiModel`);
    if (isObj5(rc.diff.params)) checkParams(rc.diff.params, `configurations[${i}].diff.params`, (k, v) => {
      rc.diff.params[k] = v;
    }, false);
    return rc;
  });
  if (!configurations.length) configurations.push({ id: "default", name: "Default", diff: {} });
  const defaultConfiguration = str2(raw.defaultConfiguration, configurations[0].id);
  const migrations = (Array.isArray(raw.migrations) ? raw.migrations : []).map((m, i) => {
    const o = isObj5(m) ? m : {};
    const rename2 = isObj5(o.rename) ? o.rename : {};
    const known = {
      modules: new Set(modules.map((x) => x.id)),
      params: new Set(params.map((x) => x.id)),
      insertionPoints: new Set(insertionPoints.map((x) => x.id)),
      vars: new Set(vars.map((x) => x.id))
    };
    for (const section of Object.keys(rename2)) {
      const where = { file: M, path: `migrations[${i}].rename.${section}` };
      if (!(section in known)) {
        diag.warn(`unknown rename section \`${section}\``, where);
        continue;
      }
      for (const [from, to] of Object.entries(isObj5(rename2[section]) ? rename2[section] : {}))
        if (!known[section].has(String(to))) diag.warn(`\`${from}\` is renamed to \`${String(to)}\`, which this version does not declare`, where);
    }
    return { from: str2(o.from), rename: rename2 };
  });
  const locales = {};
  for (const [file, src] of tree) {
    const m = /^locales\/([\w-]+)\.ya?ml$/.exec(file);
    if (!m) continue;
    try {
      const parsed = (0, import_yaml5.parse)(src);
      if (isObj5(parsed)) locales[m[1].toLowerCase()] = parsed;
      else diag.error("locale file must be a mapping", { file });
    } catch (e) {
      diag.error(`invalid YAML: ${e.message}`, { file });
    }
  }
  const preset = {
    formatVersion: FORMAT_VERSION,
    id,
    name: str2(raw.name, id),
    version,
    ...raw.author !== void 0 ? { author: str2(raw.author) } : {},
    ...raw.description !== void 0 ? { description: str2(raw.description).trim() } : {},
    ...raw.minAdvancedPreset !== void 0 ? { minAdvancedPreset: str2(raw.minAdvancedPreset) } : {},
    ...updateUrl && isUpdateUrl(updateUrl) ? { updateUrl } : {},
    hash: "",
    actors,
    narrator,
    user,
    styles,
    plaintextFormat: raw.plaintextFormat === "tag" ? "tag" : "prefix",
    contentMarker: str2(raw.contentMarker, "<START_OF_CONTENT>"),
    prefillGuide: text(str2(raw.prefillGuide), { file: M, path: "prefillGuide" }),
    historyItemTemplate: str2(raw.historyItemTemplate, "{{prefix}}{{content}}"),
    stageHeading: text(str2(raw.stageHeading, "### Step {{n}}: {{label}} ({{actor}})"), { file: M, path: "stageHeading" }),
    stop: Array.isArray(raw.stop) ? raw.stop.map((s) => str2(s)) : [],
    regions,
    anchors,
    workflowRegion: str2(raw.workflowRegion, anchors.tail ?? ""),
    ...inputShaping ? { inputShaping } : {},
    ...storylines ? { storylines } : {},
    ...multiModel ? { multiModel } : {},
    ...image ? { image } : {},
    ...speech ? { speech } : {},
    params,
    groups,
    modules,
    entries,
    insertionPoints,
    userModules,
    userModuleTemplates,
    // Only when present, so that other artifacts keep their hash.
    ...userModuleGroups.length ? { userModuleGroups } : {},
    vars,
    workflows,
    structures,
    regex,
    // Only when present, so that other artifacts keep their hash.
    ...regexScripts.length ? { regexScripts } : {},
    ...quickReplySets.length ? { quickReplySets } : {},
    ...tavernHelperScripts.length ? { tavernHelperScripts } : {},
    meta,
    tokenSaving,
    syntheticTurns,
    tools,
    theme,
    carrier,
    configurationDefaults,
    configurations,
    defaultConfiguration,
    migrations,
    moduleOrder,
    locales
  };
  preset.hash = hashPreset(preset);
  return { preset, build: compileBuildOptions(raw.build, diag), diag, map, manifestFiles: manifest.files };
}
var isScalar2 = (v) => ["string", "number", "boolean"].includes(typeof v);
function varUpdates(src, decls, diag, where, text) {
  if (src === void 0) return [];
  if (!isObj5(src)) {
    diag.error("vars must be a mapping of variable id \u2192 value", where);
    return [];
  }
  const out = [];
  for (const [id, v] of Object.entries(src)) {
    const at = { ...where, path: `vars.${id}` };
    const decl = decls.find((d) => d.id === id);
    if (!decl) {
      diag.error(`unknown variable \`${id}\` (declare it in preset.yaml#vars)`, at);
      continue;
    }
    const scalarText = (x, w) => text(String(x), w);
    switch (decl.type) {
      case "string":
        if (!isScalar2(v)) diag.error(`\`${id}\` is a string variable: expected text`, at);
        else out.push({ var: id, type: "string", text: scalarText(v, at) });
        break;
      case "list": {
        const items = Array.isArray(v) ? v : [v];
        if (!items.every(isScalar2)) {
          diag.error(`\`${id}\` is a list variable: expected an item or a list of plain items`, at);
          break;
        }
        out.push({ var: id, type: "list", items: items.map((x, i) => scalarText(x, { ...at, path: `vars.${id}[${i}]` })) });
        break;
      }
      case "dict": {
        if (!isObj5(v)) {
          diag.error(`\`${id}\` is a dict variable: expected a mapping`, at);
          break;
        }
        const bad = Object.entries(v).filter(([, x]) => x !== null && !isScalar2(x)).map(([k]) => k);
        if (bad.length) {
          diag.error(`\`${id}\` is a dict variable: values must be plain (${bad.join(", ")})`, at);
          break;
        }
        out.push({ var: id, type: "dict", items: Object.entries(v).map(([key, x]) => ({ key, value: x === null ? null : scalarText(x, { ...at, path: `vars.${id}.${key}` }) })) });
        break;
      }
    }
  }
  return out;
}
function compileWorkflow(file, src, diag, expr, content, text) {
  const parsed = parseMarkdown(src, ["section"], diag, { file });
  const fm = parsed.data;
  const id = str2(fm.id, file.replace(/^.*\//, "").replace(/\.md$/, ""));
  const kind = fm.kind === "task" ? "task" : "story";
  const stages = [];
  (Array.isArray(fm.stages) ? fm.stages : []).forEach((s, i) => {
    const o = isObj5(s) ? s : {};
    const where = { file, path: `stages[${i}]` };
    const stage = { id: str2(o.id), actor: str2(o.actor), kind: str2(o.kind, "text"), label: str2(o.label, str2(o.id)) };
    if (!/^[a-z][\w-]*$/i.test(stage.id)) diag.error("stage id is required (letters, digits, _ and -)", where);
    if (stages.some((x) => x.id === stage.id)) diag.error(`duplicate stage \`${stage.id}\``, where);
    if (!STAGE_KINDS.includes(stage.kind)) diag.error(`stage kind must be ${STAGE_KINDS.join(" | ")}`, where);
    if (o.optional) stage.optional = true;
    if (o.tag !== void 0) stage.tag = str2(o.tag);
    if (o.field !== void 0) {
      const f = isObj5(o.field) ? o.field : { description: o.field };
      const out = {};
      if (f.name !== void 0) out.name = str2(f.name);
      if (f.description !== void 0) out.description = text(str2(f.description), where);
      stage.field = out;
    }
    if (o.tool !== void 0) {
      const t = isObj5(o.tool) ? o.tool : { description: o.tool };
      const out = {};
      if (t.name !== void 0) out.name = str2(t.name);
      if (t.description !== void 0) out.description = text(str2(t.description), where);
      if (t.param !== void 0) {
        const p = isObj5(t.param) ? t.param : { name: t.param };
        out.param = {};
        if (p.name !== void 0) out.param.name = str2(p.name);
        if (p.description !== void 0) out.param.description = text(str2(p.description), where);
      }
      stage.tool = out;
    }
    if (o.order !== void 0) {
      if (typeof o.order === "number" && Number.isFinite(o.order)) stage.order = o.order;
      else diag.error("stage order must be a number", { ...where, path: `${where.path}.order` });
    }
    if (o.executor !== void 0 && o.executor !== "default") diag.error("only `executor: default` is supported in v1", where);
    const w = expr(o.when, where);
    if (w) stage.when = w;
    stages.push(stage);
  });
  if (!stages.length) diag.error("workflow has no stages", { file });
  if (kind === "story" && !stages.some((s) => s.kind === "content")) diag.error("story workflows need a `content` stage", { file });
  const sections = { intro: {}, outro: {}, stages: {} };
  const seen = /* @__PURE__ */ new Set();
  for (const chunk of parsed.chunks) {
    const at = { file, line: chunk.line };
    if (!chunk.head) {
      if (chunk.tokens.some((t) => t.kind === "text" && t.text.trim())) diag.warn("text before the first @section is ignored", at);
      continue;
    }
    const name = chunk.head.args[0] ?? "";
    const styleAttr = chunk.head.attrs.style;
    const targetStyles = styleAttr ? [styleAttr] : STYLES2;
    if (styleAttr && !STYLES2.includes(styleAttr)) {
      diag.error("style must be dialogue | imperative", at);
      continue;
    }
    const body = content(chunk.tokens, at);
    if (name === "preamble") {
      if (styleAttr) diag.warn("preamble is shared by both styles; `style` ignored", at);
      if (sections.preamble) diag.error("duplicate preamble section", at);
      sections.preamble = body;
      continue;
    }
    let slot;
    if (name === "intro") slot = sections.intro;
    else if (name === "outro") slot = sections.outro;
    else if (name.startsWith("stage:")) {
      const sid = name.slice(6);
      if (!stages.some((s) => s.id === sid)) {
        diag.error(`section for unknown stage \`${sid}\``, at);
        continue;
      }
      slot = sections.stages[sid] ??= {};
    } else {
      diag.error(`unknown section \`${name}\` (expected preamble | intro | outro | stage:<id>)`, at);
      continue;
    }
    for (const st of targetStyles) {
      const key = `${name}@${st}`;
      if (seen.has(key)) diag.error(`duplicate section \`${name}\` for style ${st}`, at);
      seen.add(key);
      slot[st] = body;
    }
  }
  const wf = { id, name: str2(fm.name, id), kind, stages, sections };
  if (fm.description !== void 0) wf.description = str2(fm.description).trim();
  if (fm.hint !== void 0) wf.hint = str2(fm.hint).trim();
  let prevKey = Number.NEGATIVE_INFINITY;
  stages.forEach((s, i) => {
    const key = typeof s.order === "number" ? s.order : (i + 1) * 100;
    if (key <= prevKey) diag.error(`stage ${s.id}: order ${key} must be greater than the previous stage's (${prevKey}); stages keep their declared order`, { file, path: `stages[${i}].order` });
    prevKey = key;
  });
  const after = isObj5(fm.structures) ? fm.structures.after : void 0;
  if (after !== void 0) {
    wf.structuresAfter = str2(after);
    if (!stages.some((s) => s.id === wf.structuresAfter)) diag.error(`structures.after: unknown stage \`${wf.structuresAfter}\``, { file });
  }
  const orderSrc = isObj5(fm.structures) ? fm.structures.order : void 0;
  if (orderSrc !== void 0) {
    if (!isObj5(orderSrc)) diag.error("structures.order must map structure ids to positions", { file, path: "structures.order" });
    else {
      const out = {};
      for (const [sid, v] of Object.entries(orderSrc)) {
        const where = { file, path: `structures.order.${sid}` };
        const o = compileStructureOrder(v, diag, where);
        if (o === void 0) continue;
        const ref = typeof o === "number" ? void 0 : "before" in o ? o.before : o.after;
        if (ref !== void 0 && ref !== CONTENT_STAGE_REF && !stages.some((s) => s.id === ref)) {
          diag.error(`unknown stage \`${ref}\` (expected a stage of this workflow or ${CONTENT_STAGE_REF})`, where);
          continue;
        }
        if (ref === CONTENT_STAGE_REF && !stages.some((s) => s.kind === "content")) diag.warn(`${CONTENT_STAGE_REF}: this workflow has no content stage`, where);
        out[sid] = o;
      }
      if (Object.keys(out).length) wf.structureOrder = out;
    }
  }
  for (const k of Object.keys(isObj5(fm.structures) ? fm.structures : {})) if (k !== "after" && k !== "order") diag.warn(`unknown structures key \`${k}\` (expected after | order)`, { file, path: `structures.${k}` });
  return wf;
}
function compileCarrier(src, regions, presetName, diag) {
  const M = "preset.yaml";
  const label = str2(src.label, presetName);
  const overrides = isObj5(src.prompts) ? src.prompts : {};
  const prompts = [];
  const prompt_order = [];
  const order = Array.isArray(src.order) ? src.order : [];
  const add = (identifier, enabled, where) => {
    const region = regions.find((r) => r.id === identifier);
    let p;
    if (region?.beforeStage) {
      return diag.error(`carrier.order: \`${identifier}\` is a stage region (beforeStage), it has no anchor`, where);
    } else if (region && !region.native) {
      p = { identifier: anchorIdentifier(region.id), name: `${label} \xB7 ${region.id}`, role: region.role, content: anchorText(region.id), system_prompt: false, marker: false, injection_position: 0, injection_depth: 4, forbid_overrides: true };
    } else if (NATIVE_PROMPTS[identifier]) {
      const n = NATIVE_PROMPTS[identifier];
      p = n.marker ? { identifier, name: n.name, system_prompt: true, marker: true } : { identifier, name: n.name, system_prompt: true, role: "system", content: "", marker: false };
    } else if (isObj5(overrides[identifier])) {
      p = { identifier, name: identifier, role: "system", content: "", system_prompt: false, marker: false, injection_position: 0, injection_depth: 4 };
    } else {
      return diag.error(`carrier.order: \`${identifier}\` is neither a region, an ST prompt nor declared in carrier.prompts`, where);
    }
    if (isObj5(overrides[identifier])) Object.assign(p, overrides[identifier]);
    if (prompts.some((x) => x.identifier === p.identifier)) return diag.error(`carrier.order: duplicate \`${identifier}\``, where);
    prompts.push(p);
    prompt_order.push({ identifier: p.identifier, enabled });
  };
  order.forEach((item, i) => {
    const where = { file: M, path: `carrier.order[${i}]` };
    if (typeof item === "string") add(item, true, where);
    else if (isObj5(item) && Object.keys(item).length === 1) {
      const [k, v] = Object.entries(item)[0];
      add(k, v !== false, where);
    } else diag.error("carrier.order items are `id` or `{ id: false }`", where);
  });
  for (const r of regions) if (!r.native && !r.beforeStage && !prompt_order.some((o) => o.identifier === anchorIdentifier(r.id))) diag.error(`region \`${r.id}\` has no anchor in carrier.order`, { file: M, path: "carrier.order" });
  if (!prompt_order.some((o) => o.identifier === "chatHistory")) diag.error("carrier.order must contain chatHistory", { file: M, path: "carrier.order" });
  return { prompts, prompt_order };
}
function canonicalJson(v) {
  if (Array.isArray(v)) return `[${v.map(canonicalJson).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v).sort().filter((k) => v[k] !== void 0).map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(",")}}`;
  return JSON.stringify(v);
}
function hashPreset(p) {
  return createHash2("sha256").update(canonicalJson({ ...p, hash: void 0 })).digest("hex").slice(0, 16);
}

// src/validate.ts
var FIXED_VARS = {
  transport: TRANSPORTS,
  style: ["dialogue", "imperative"],
  workflow: null,
  "gen.origin": ["story", "task"],
  "gen.type": ["normal", "continue", "swipe", "regenerate", "quiet", "impersonate", "script"],
  "gen.callerTools": null,
  "gen.callerSchema": null,
  "meta.present": null,
  "meta.pure": null,
  "meta.mixed": null,
  "meta.task": ["summary", "impersonate"],
  "meta.recent": null,
  "features.tokenSaving": null,
  "chat.group": null,
  "memory.hasChat": null,
  "memory.hasGlobal": null,
  "recap.present": null,
  "input.shaped": null,
  "storyline.name": null,
  "storyline.main": null,
  "storyline.if": null,
  "storyline.new": null,
  "storyline.grouped": null,
  "storyline.naming": null,
  "storyline.namingMain": null,
  "storyline.switching": null,
  "storyline.frozen": null,
  "image.on": null,
  "image.auto": null,
  "image.api": IMAGE_APIS,
  "image.prompt": IMAGE_PROMPT_TYPES,
  "image.style": null,
  "image.sfw": null,
  "image.refs": null,
  "speech.on": null,
  "speech.auto": null,
  "speech.api": SPEECH_APIS,
  "speech.narrator": null,
  "speech.characters": null,
  multiModel: null,
  "phase.index": null,
  "phase.actor": null
};
function validate(p, map, diag) {
  const M = "preset.yaml";
  const moduleIds = new Set(p.modules.map((m) => m.id));
  const paramIds = new Set(p.params.map((x) => x.id));
  const flagIds = new Set(p.regex.map((r) => r.id));
  const regionIds = new Set(p.regions.map((r) => r.id));
  const workflowIds = new Set(p.workflows.map((w) => w.id));
  const stageIds = new Set(p.workflows.flatMap((w) => w.stages.map((s) => s.id)));
  const varDecls = new Map(p.vars.map((v) => [v.id, v]));
  const checkVar = (path, where) => {
    if (path in FIXED_VARS) return;
    const [root, ...rest] = path.split(".");
    const key = rest.join(".");
    if (root === "phase" && rest[0] === "stages") {
      const id = rest.slice(1).join(".");
      if (!stageIds.has(id)) diag.error(`unknown stage \`${id}\` in condition`, where);
      return;
    }
    if (root === "last") {
      const decl = p.structures[key];
      if (!decl) return diag.error(`unknown structure \`${key}\` in condition`, where);
      if (decl.kind !== "custom" && decl.kind !== "status") diag.error(`\`last.${key}\`: only custom and status structures keep a last value`, where);
      return;
    }
    const known = root === "modules" ? moduleIds : root === "params" ? paramIds : root === "flags" ? flagIds : root === "stages" ? stageIds : void 0;
    if (!known) return diag.error(`unknown variable \`${path}\``, where);
    if (!known.has(key)) diag.error(`unknown ${root.slice(0, -1)} \`${key}\` in condition`, where);
  };
  const literalsFor = (e) => e.t === "lit" && typeof e.v === "string" ? [e.v] : e.t === "arr" ? e.items.flatMap(literalsFor) : [];
  const checkLiterals = (e, where) => {
    if (e.t === "not") return checkLiterals(e.e, where);
    if (e.t !== "bin") return;
    if (["==", "!=", "in"].includes(e.op) && e.l.t === "var") {
      const allowed = e.l.path === "workflow" ? [...workflowIds] : FIXED_VARS[e.l.path];
      if (allowed) {
        for (const v of literalsFor(e.r)) if (!allowed.includes(v)) diag.error(`\`${e.l.path}\` is never ${JSON.stringify(v)} (expected ${allowed.join(" | ")})`, where);
      }
    }
    checkLiterals(e.l, where);
    checkLiterals(e.r, where);
  };
  let storylineUses = 0;
  const mediaUses = { image: 0, speech: 0 };
  for (const { expr, where } of map.exprs) {
    for (const v of variables(expr)) {
      checkVar(v, where);
      if (v.startsWith("storyline.")) storylineUses++;
      if (v.startsWith("image.")) mediaUses.image++;
      if (v.startsWith("speech.")) mediaUses.speech++;
    }
    checkLiterals(expr, where);
  }
  const dictKeys = (id) => new Set(p.modules.flatMap((m) => m.vars.flatMap((u) => u.var === id && u.type === "dict" ? u.items.map((x) => x.key) : [])));
  for (const decl of p.vars) {
    if (decl.type !== "dict") continue;
    const setters = /* @__PURE__ */ new Map();
    for (const m of p.modules) for (const u of m.vars) if (u.var === decl.id && u.type === "dict") {
      for (const x of u.items) if (x.value !== null) setters.set(x.key, [...setters.get(x.key) ?? [], m.id]);
    }
    const exclusiveOf = (id) => p.modules.find((m) => m.id === id)?.exclusive;
    for (const [key, ids] of setters) {
      const clash = ids.some((x, i) => ids.slice(i + 1).some((y) => !exclusiveOf(x) || exclusiveOf(x) !== exclusiveOf(y)));
      if (clash) diag.warn(`variable ${decl.id}: key \`${key}\` is set by ${ids.join(", ")} (the later module wins)`, map.modules.get(ids[ids.length - 1]) ?? {});
    }
    for (const reserved of VAR_SELECTORS) if (setters.has(reserved)) diag.warn(`variable ${decl.id}: key \`${reserved}\` cannot be read alone ({{ap::var::${decl.id}::${reserved}}} lists all ${reserved})`, { file: M, path: `vars.${decl.id}` });
  }
  const usedVars = /* @__PURE__ */ new Set();
  const structureIds = new Set(Object.keys(p.structures));
  let inputTextUses = 0;
  for (const { text, where } of map.texts) {
    for (const args of listMacros(text)) {
      const [head, ...rest] = args;
      const spec = MACRO_HEADS[head];
      const shown = `{{ap::${args.join("::")}}}`;
      if (!spec) {
        diag.error(`unknown macro ${shown}`, where);
        continue;
      }
      if (rest.length < spec.min || rest.length > spec.max) {
        diag.error(`${shown}: expected ${spec.min === spec.max ? spec.min : `${spec.min}\u2013${spec.max}`} argument(s)`, where);
        continue;
      }
      const a = rest[0];
      const bad = (what) => diag.error(`${shown}: ${what}`, where);
      switch (head) {
        case "name":
        case "prefix":
          if (!p.actors[a]) bad(`unknown actor \`${a}\``);
          break;
        case "param":
          if (!paramIds.has(a)) bad(`unknown param \`${a}\``);
          break;
        case "structure":
          if (!structureIds.has(a)) bad(`unknown structure \`${a}\``);
          else if (rest[1] !== void 0 && (rest[1] !== "last" || !["custom", "status"].includes(p.structures[a].kind))) bad("only custom and status structures support `::last`");
          break;
        case "workflow":
          if (a !== "summary" && a !== "hint") bad("expected summary | hint");
          break;
        case "input":
          if (a !== "meta" && a !== "text") bad("expected meta | text");
          else if (a === "text") inputTextUses++;
          break;
        case "memory":
          if (a !== "chat" && a !== "global") bad("expected chat | global");
          break;
        case "storyline":
          storylineUses++;
          if (a !== void 0 && a !== "main") bad("expected no argument (current storyline) or `main`");
          break;
        case "image":
          mediaUses.image++;
          if (a !== "refs") bad("expected refs");
          break;
        case "speech":
          mediaUses.speech++;
          if (a !== "format" && a !== "characters") bad("expected format | characters");
          break;
        case "var": {
          const decl = varDecls.get(a);
          const sel = rest[1];
          usedVars.add(a);
          if (!decl) bad(`unknown variable \`${a}\``);
          else if (sel === void 0) break;
          else if (decl.type === "string") bad("string variables take no selector");
          else if (decl.type === "list" && !/^-?\d+$/.test(sel)) bad("list variables take an index");
          else if (decl.type === "dict" && !VAR_SELECTORS.includes(sel) && !dictKeys(a).has(sel)) diag.warn(`${shown}: no module sets key \`${sel}\``, where);
          break;
        }
      }
    }
  }
  if (map.templates.length && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, TEMPLATES_SINCE) < 0))
    diag.warn(`templates need Advanced Preset ${TEMPLATES_SINCE}: set minAdvancedPreset to ${TEMPLATES_SINCE} or later (older versions send the template source as text)`, { file: M, path: "minAdvancedPreset" });
  const refSets = { vars: new Set(varDecls.keys()), params: paramIds, modules: moduleIds, flags: flagIds, stages: stageIds };
  const REF_RE = /(?<![\w$.])(vars|params|modules|flags|stages)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*(['"`])([^'"`]+)\3\s*\])/g;
  for (const { source, where } of map.templates) {
    const code = templateCode(source).join("\n");
    if (/\bmacro\(\s*(['"`])input\1\s*,\s*(['"`])text\2/.test(code)) inputTextUses++;
    if (/(?<![\w$.])storyline\s*\.|\bmacro\(\s*(['"`])storyline\1/.test(code)) storylineUses++;
    if (/(?<![\w$.])image\s*\.|\bmacro\(\s*(['"`])image\1/.test(code)) mediaUses.image++;
    if (/(?<![\w$.])speech\s*\.|\bmacro\(\s*(['"`])speech\1/.test(code)) mediaUses.speech++;
    let staticVarReads = 0;
    for (const m of code.matchAll(REF_RE)) {
      const [, root, dotted, , quoted] = m;
      const key = dotted ?? quoted;
      if (root === "vars") {
        staticVarReads++;
        usedVars.add(key);
      }
      if (key in Object.prototype) continue;
      if (!refSets[root].has(key)) diag.warn(`template reads unknown ${root === "vars" ? "variable" : root.slice(0, -1)} \`${key}\``, where);
    }
    const wholeVarUses = [...code.matchAll(/(?<![\w$.])vars(?![\w$])/g)].length;
    if (wholeVarUses > staticVarReads) for (const id of varDecls.keys()) usedVars.add(id);
  }
  const shaping = p.inputShaping;
  if (!shaping && inputTextUses) diag.warn("{{ap::input::text}} is always empty: the preset declares no inputShaping", { file: M, path: "inputShaping" });
  if (shaping?.mode === "extract" && !inputTextUses) diag.warn("inputShaping extracts the input from the history but no prompt uses {{ap::input::text}}: the input would not be sent", { file: M, path: "inputShaping.mode" });
  if (shaping && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, INPUT_SHAPING_SINCE) < 0))
    diag.warn(`input shaping needs Advanced Preset ${INPUT_SHAPING_SINCE}: set minAdvancedPreset to ${INPUT_SHAPING_SINCE} or later (older versions leave the input in the history)`, { file: M, path: "minAdvancedPreset" });
  if (!p.storylines && storylineUses) diag.warn("storyline variables and {{ap::storyline}} always describe the main storyline: the preset declares no storylines", { file: M, path: "storylines" });
  const namingStructures = Object.values(p.structures).filter((s) => s.kind === "storyline");
  if (!p.storylines && namingStructures.length) diag.warn(`structure ${namingStructures[0].id}: storyline structures are only requested when a storyline is named, and the preset declares no storylines`, { file: M, path: `structures.${namingStructures[0].id}` });
  if (namingStructures.length > 1) diag.warn(`structures ${namingStructures.map((s) => s.id).join(", ")}: only one storyline structure is read (${namingStructures[0].id})`, { file: M, path: `structures.${namingStructures[1].id}` });
  if (p.storylines && !namingStructures.some((s) => p.modules.some((m) => m.structures.includes(s.id))))
    diag.warn("no module requests a storyline structure: storylines started with #? / #!? (and an unnamed main storyline replaced with #!) get generic names", { file: M, path: "storylines" });
  if (p.multiModel && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, MULTI_MODEL_SINCE) < 0))
    diag.warn(`multiModel needs Advanced Preset ${MULTI_MODEL_SINCE}: set minAdvancedPreset to ${MULTI_MODEL_SINCE} or later (older versions run every stage in one request)`, { file: M, path: "minAdvancedPreset" });
  if (p.storylines && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, STORYLINES_SINCE) < 0))
    diag.warn(`storylines need Advanced Preset ${STORYLINES_SINCE}: set minAdvancedPreset to ${STORYLINES_SINCE} or later (older versions send the #tags as text and keep the history in order)`, { file: M, path: "minAdvancedPreset" });
  for (const key of ["image", "speech"]) {
    const decls = Object.values(p.structures).filter((s) => s.kind === key);
    const what = key === "image" ? "image generation" : "speech synthesis";
    if (!p[key] && mediaUses[key]) diag.warn(`${key}.* variables and {{ap::${key}::\u2026}} are always off / empty: the preset does not declare ${key} (${what})`, { file: M, path: key });
    if (!p[key] && decls.length) diag.warn(`structure ${decls[0].id}: ${key} structures are never requested, the preset does not declare ${key}`, { file: M, path: `structures.${decls[0].id}` });
    if (p[key] && !decls.some((s) => p.modules.some((m) => m.structures.includes(s.id))))
      diag.warn(`the preset declares ${key} but no module requests a${key === "image" ? "n image" : " speech"} structure: nothing is ${key === "image" ? "generated" : "marked for synthesis"}`, { file: M, path: key });
    if (p[key] && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, MEDIA_SINCE) < 0))
      diag.warn(`${what} needs Advanced Preset ${MEDIA_SINCE}: set minAdvancedPreset to ${MEDIA_SINCE} or later (older versions ignore it)`, { file: M, path: "minAdvancedPreset" });
  }
  const speechDecl = Object.values(p.structures).find((s) => s.kind === "speech");
  const tagClash = speechDecl && Object.values(p.structures).find((s) => s !== speechDecl && !isInlineStructure(s) && s.tag === speechDecl.tag);
  if (speechDecl && tagClash) diag.error(`structures ${speechDecl.id} and ${tagClash.id} share tag \`${speechDecl.tag}\``, { file: M, path: `structures.${speechDecl.id}.tag` });
  const below = (since) => !p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, since) < 0;
  if (p.regexScripts?.length && below(REGEX_SCRIPTS_SINCE))
    diag.warn(`regex scripts need Advanced Preset ${REGEX_SCRIPTS_SINCE}: set minAdvancedPreset to ${REGEX_SCRIPTS_SINCE} or later (older versions leave them out of the Carrier)`, { file: M, path: "minAdvancedPreset" });
  if (p.quickReplySets?.length && below(QUICK_REPLIES_SINCE))
    diag.warn(`Quick Reply sets need Advanced Preset ${QUICK_REPLIES_SINCE}: set minAdvancedPreset to ${QUICK_REPLIES_SINCE} or later (older versions do not install them)`, { file: M, path: "minAdvancedPreset" });
  if (p.syntheticTurns.some((t) => typeof t.thoughtSignature === "object") && below(SIGNATURE_CHANNELS_SINCE))
    diag.warn(`thought signatures by channel need Advanced Preset ${SIGNATURE_CHANNELS_SINCE}: set minAdvancedPreset to ${SIGNATURE_CHANNELS_SINCE} or later (older versions send a broken signature)`, { file: M, path: "syntheticTurns" });
  if (p.tools.envelope.when && below(CALLER_SCHEMA_DIRECT_SINCE))
    diag.warn(`tools.envelope.when needs Advanced Preset ${CALLER_SCHEMA_DIRECT_SINCE}: set minAdvancedPreset to ${CALLER_SCHEMA_DIRECT_SINCE} or later (older versions always use the envelope)`, { file: M, path: "tools.envelope.when" });
  if (p.tavernHelperScripts?.length && below(TAVERN_HELPER_SINCE))
    diag.warn(`Tavern Helper scripts need Advanced Preset ${TAVERN_HELPER_SINCE}: set minAdvancedPreset to ${TAVERN_HELPER_SINCE} or later (older versions leave them out of the Carrier)`, { file: M, path: "minAdvancedPreset" });
  for (const [a, rid] of Object.entries(p.anchors)) if (!regionIds.has(rid)) diag.error(`anchor ${a} \u2192 unknown region \`${rid}\``, { file: M, path: "anchors" });
  if (!regionIds.has(p.workflowRegion)) diag.error(`unknown region \`${p.workflowRegion}\``, { file: M, path: "workflowRegion" });
  for (const v of p.vars) if (!usedVars.has(v.id)) diag.warn(`variable ${v.id} is never read ({{ap::var::${v.id}}})`, { file: M, path: `vars.${v.id}` });
  for (const e of p.entries) {
    const where = map.entries.get(e.id) ?? {};
    const region = p.regions.find((r) => r.id === e.region);
    if (!region) diag.error(`entry ${e.id}: unknown region \`${e.region}\``, where);
    else if (region.native) diag.error(`entry ${e.id}: region \`${e.region}\` is native (ST owns it)`, where);
  }
  for (const r of p.regions) {
    if (r.native && p.workflowRegion === r.id) diag.error("workflowRegion cannot be a native region", { file: M, path: "workflowRegion" });
    if (r.beforeStage) {
      if (!stageIds.has(r.beforeStage)) diag.error(`region \`${r.id}\`: beforeStage \`${r.beforeStage}\` is not a stage of any workflow`, { file: M, path: "regions" });
      if (p.workflowRegion === r.id) diag.error("workflowRegion cannot be a stage region", { file: M, path: "workflowRegion" });
      if (Object.values(p.anchors).includes(r.id)) diag.error(`region \`${r.id}\`: a stage region cannot be a semantic anchor`, { file: M, path: "anchors" });
      if (below(STAGE_REGIONS_SINCE)) diag.warn(`stage regions need Advanced Preset ${STAGE_REGIONS_SINCE}: set minAdvancedPreset to ${STAGE_REGIONS_SINCE} or later (older versions drop their content)`, { file: M, path: "minAdvancedPreset" });
    }
    if (!r.native && !p.entries.some((e) => e.region === r.id) && r.id !== p.workflowRegion) diag.warn(`region \`${r.id}\` receives no entries`, { file: M, path: "regions" });
  }
  const exclusive = /* @__PURE__ */ new Map();
  for (const m of p.modules) {
    const where = map.modules.get(m.id) ?? {};
    if (m.group && !p.groups[m.group]) diag.warn(`module ${m.id}: group \`${m.group}\` is not declared in groups`, where);
    if (m.exclusive) {
      if (!p.groups[m.exclusive]) diag.warn(`module ${m.id}: exclusive group \`${m.exclusive}\` is not declared in groups`, where);
      exclusive.set(m.exclusive, [...exclusive.get(m.exclusive) ?? [], m.id]);
      if (m.toggle === "always") diag.error(`module ${m.id}: always-on modules cannot be exclusive`, where);
    }
    for (const s of m.structures) if (!structureIds.has(s)) diag.error(`module ${m.id}: unknown structure \`${s}\``, where);
    if (m.toggle === "user" && !m.group) diag.warn(`module ${m.id}: user module without a group is shown under "Other"`, where);
  }
  const defaults = p.configurationDefaults.modules;
  for (const [g, ids] of exclusive) {
    const on = ids.filter((id) => defaults[id]);
    if (on.length > 1) diag.warn(`exclusive group \`${g}\`: several modules enabled by default (${on.join(", ")}); the first in moduleOrder wins`, { file: M, path: "configurationDefaults.modules" });
    if (!on.length && !p.groups[g]?.allowNone) diag.warn(`exclusive group \`${g}\` has no default and does not allow none; its first module is used`, { file: M, path: "groups" });
  }
  for (const [g, decl] of Object.entries(p.groups)) {
    if (decl.allowNone && !exclusive.has(g)) diag.warn(`group \`${g}\`: allowNone only applies to an exclusive set (modules with \`exclusive: ${g}\`)`, { file: M, path: `groups.${g}` });
  }
  for (const id of p.moduleOrder) if (id !== "*" && !moduleIds.has(id)) diag.warn(`moduleOrder: unknown module \`${id}\``, { file: M, path: "moduleOrder" });
  for (const x of p.params) {
    const where = { file: M, path: `params.${x.id}` };
    if (x.fallback && !paramIds.has(x.fallback)) diag.error(`fallback param \`${x.fallback}\` does not exist`, where);
    else if (x.fallback && x.type === "list" !== (p.params.find((y) => y.id === x.fallback)?.type === "list")) diag.warn(`fallback param \`${x.fallback}\`: a list param and a scalar param should not fall back to each other`, where);
    if (x.type === "select" && !x.options?.length) diag.error("select params need options", where);
    if (x.group && !p.groups[x.group]) diag.warn(`group \`${x.group}\` is not declared`, where);
  }
  if (p.params.some((x) => x.type === "list") && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, LIST_PARAMS_SINCE) < 0))
    diag.warn(`list params need Advanced Preset ${LIST_PARAMS_SINCE}: set minAdvancedPreset to ${LIST_PARAMS_SINCE} or later (older versions cannot edit them)`, { file: M, path: "minAdvancedPreset" });
  const byKind = /* @__PURE__ */ new Map();
  for (const s of Object.values(p.structures)) if (s.kind !== "custom") byKind.set(s.kind, [...byKind.get(s.kind) ?? [], s.id]);
  for (const [k, ids] of byKind) if (ids.length > 1) diag.error(`only one structure of kind ${k} is allowed (${ids.join(", ")})`, { file: M, path: "structures" });
  const fields = /* @__PURE__ */ new Map();
  for (const s of Object.values(p.structures)) {
    if (isInlineStructure(s)) continue;
    if (fields.has(s.field)) diag.error(`structures ${fields.get(s.field)} and ${s.id} share field \`${s.field}\``, { file: M, path: "structures" });
    fields.set(s.field, s.id);
  }
  const TOOL_NAME = /^[A-Za-z0-9_-]{1,64}$/;
  const FIELD_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
  const T = { file: M, path: "tools" };
  if (!TOOL_NAME.test(p.tools.turn.name)) diag.error(`tools.turn.name \`${p.tools.turn.name}\` must match ${TOOL_NAME}`, T);
  if (!TOOL_NAME.test(p.tools.submit.name)) diag.error(`tools.submit.name \`${p.tools.submit.name}\` must match ${TOOL_NAME}`, T);
  const env = p.tools.envelope;
  for (const f of [env.thinking, env.result]) if (!FIELD_NAME.test(f.name)) diag.error(`envelope field \`${f.name}\` must match ${FIELD_NAME}`, T);
  if (env.thinking.name === env.result.name) diag.error("envelope thinking and result fields must differ", T);
  const synthetic = new Set(p.syntheticTurns.map((t) => t.tool.name));
  if (synthetic.has(p.tools.submit.name)) diag.error(`tools.submit.name \`${p.tools.submit.name}\` is also a synthetic turn tool`, T);
  const PREFIXED_FIELD_NAME = /^[A-Za-z0-9_]{1,64}$/;
  function checkNames(w, where) {
    const structs = Object.values(p.structures);
    const a = turnArtifacts(p.tools, w, w.stages, structs);
    const L = a.layout;
    const fieldRe = L.prefixed ? PREFIXED_FIELD_NAME : FIELD_NAME;
    const seenFields = /* @__PURE__ */ new Map();
    for (const it of L.items) {
      const label = it.type === "stage" ? `stage ${it.stage.id}` : `structure ${it.structure.id}`;
      const at = `workflow ${w.id}: ${label}`;
      if (it.type === "stage" && !fieldRe.test(it.name)) diag.error(`${at}: field name \`${it.name}\` must match ${fieldRe}`, where);
      if (it.type === "structure" && L.prefixed && !fieldRe.test(it.name)) diag.error(`${at}: field name \`${it.name}\` must match ${fieldRe}`, where);
      const prev = seenFields.get(it.name);
      if (prev) {
        const mixed = prev.startsWith("structure") !== (it.type === "structure");
        const stageLabel = it.type === "stage" ? label : prev;
        diag.error(mixed ? `workflow ${w.id}: ${stageLabel}: field \`${it.name}\` collides with a structure field` : `${at}: field \`${it.name}\` is also used by ${prev}`, where);
      }
      seenFields.set(it.name, label);
    }
    const seenTools = /* @__PURE__ */ new Map();
    for (const s of w.stages) {
      const tool2 = a.toolOf(s);
      const param = a.paramOf(s);
      const at = `workflow ${w.id}: stage ${s.id}`;
      if (!TOOL_NAME.test(tool2)) diag.error(`${at}: tool name \`${tool2}\` must match ${TOOL_NAME}`, where);
      if (seenTools.has(tool2)) diag.error(`${at}: tool \`${tool2}\` is also used by stage ${seenTools.get(tool2)}`, where);
      if (tool2 === p.tools.submit.name || synthetic.has(tool2)) diag.error(`${at}: tool \`${tool2}\` collides with the submit / synthetic turn tool`, where);
      seenTools.set(tool2, s.id);
      if (!fieldRe.test(param)) diag.error(`${at}: tool parameter \`${param}\` must match ${fieldRe}`, where);
      if (L.carriedBy(s).some((d) => a.structureFieldOf(d) === param)) diag.error(`${at}: tool parameter \`${param}\` collides with a structure field`, where);
    }
    checkOrder(w, a, where);
  }
  function checkOrder(w, a, where) {
    const hint = "APIs that generate fields alphabetically (Gemini) would write them out of order";
    const L = a.layout;
    if (L.prefixed) {
      const names = L.items.map((it) => it.name);
      for (let i = 1; i < names.length; i++)
        if (names[i] <= names[i - 1]) {
          diag.warn(`workflow ${w.id}: field \`${names[i]}\` sorts before \`${names[i - 1]}\`; ${hint} (check tools.orderPrefix)`, where);
          break;
        }
      return;
    }
    const stageItems = L.items.flatMap((it, i) => it.type === "stage" ? [{ name: it.name, i }] : []);
    for (let k = 1; k < stageItems.length; k++) {
      if (stageItems[k].name < stageItems[k - 1].name) {
        diag.warn(`workflow ${w.id}: stage field \`${stageItems[k].name}\` sorts before \`${stageItems[k - 1].name}\`; ${hint}`, where);
        break;
      }
    }
    const explicit = (id) => w.structureOrder?.[id] !== void 0 || p.structures[id]?.order !== void 0;
    let warned = false;
    L.items.forEach((it, i) => {
      if (warned || it.type !== "structure") return;
      const before = stageItems.filter((x) => x.i < i).map((x) => x.name).sort().at(-1);
      if (before !== void 0 && it.name < before) {
        warned = true;
        return diag.warn(`workflow ${w.id}: structure field \`${it.name}\` sorts before stage field \`${before}\`; ${hint} (set tools.structurePrefix or tools.orderPrefix)`, where);
      }
      const after = explicit(it.structure.id) ? stageItems.filter((x) => x.i > i).map((x) => x.name).sort()[0] : void 0;
      if (after !== void 0 && it.name > after) {
        warned = true;
        return diag.warn(`workflow ${w.id}: structure field \`${it.name}\` sorts after stage field \`${after}\`; ${hint} (set tools.orderPrefix)`, where);
      }
    });
    for (const s of w.stages) {
      const param = a.paramOf(s);
      const own2 = L.items.findIndex((it) => it.type === "stage" && it.stage === s);
      for (const d of L.carriedBy(s)) {
        const name = a.structureFieldOf(d);
        const at = L.items.findIndex((it) => it.type === "structure" && it.structure === d);
        if (at > own2 ? name < param : name > param) {
          diag.warn(`workflow ${w.id}: structure field \`${name}\` sorts ${at > own2 ? "before" : "after"} \`${param}\` of tool \`${a.toolOf(s)}\`; ${hint} (set tools.structurePrefix or tools.orderPrefix)`, where);
          return;
        }
      }
    }
  }
  for (const s of Object.values(p.structures)) {
    const o = s.order;
    const ref = o === void 0 || typeof o === "number" ? void 0 : "before" in o ? o.before : o.after;
    if (ref !== void 0 && ref !== CONTENT_STAGE_REF && !stageIds.has(ref)) diag.warn(`structure ${s.id}: order refers to unknown stage \`${ref}\` (no workflow declares it)`, { file: M, path: `structures.${s.id}.order` });
  }
  for (const s of Object.values(p.structures)) {
    const err = s.ui?.template !== void 0 ? checkTemplate(s.ui.template) : null;
    if (err) diag.error(`structure ${s.id}: ui.template: ${err.message}${err.line ? ` (template line ${err.line})` : ""}`, { file: M, path: `structures.${s.id}.ui.template` });
    if (s.ui?.module !== void 0 && !/\bexport\b/.test(s.ui.module)) diag.warn(`structure ${s.id}: ui.module exports nothing (expected \`export function mount(root, context)\`)`, { file: M, path: `structures.${s.id}.ui.module` });
  }
  for (const w of p.workflows) {
    for (const sid of Object.keys(w.structureOrder ?? {})) {
      const where = map.workflows.get(w.id) ?? {};
      if (!structureIds.has(sid)) diag.warn(`workflow ${w.id}: structures.order: unknown structure \`${sid}\``, where);
      else if (isInlineStructure(p.structures[sid])) diag.warn(`workflow ${w.id}: structures.order: ${sid} is inline and has no field`, where);
    }
  }
  const layoutFeatures = [
    p.tools.orderPrefix ? "tools.orderPrefix" : "",
    p.workflows.some((w) => w.stages.some((s) => s.order !== void 0)) ? "stage order" : "",
    p.workflows.some((w) => w.structureOrder) || Object.values(p.structures).some((s) => s.order !== void 0) ? "structure order" : "",
    Object.values(p.structures).some((s) => s.kind === "status") ? "status structures" : "",
    Object.values(p.structures).some((s) => s.ui) ? "structure ui" : "",
    Object.values(p.structures).some((s) => s.history !== void 0 && typeof s.history === "object") ? "structure history" : ""
  ].filter(Boolean);
  if (layoutFeatures.length && (!p.minAdvancedPreset || compareVersions(p.minAdvancedPreset, STRUCTURE_LAYOUT_SINCE) < 0))
    diag.warn(`${layoutFeatures.join(", ")} need Advanced Preset ${STRUCTURE_LAYOUT_SINCE}: set minAdvancedPreset to ${STRUCTURE_LAYOUT_SINCE} or later`, { file: M, path: "minAdvancedPreset" });
  const usedStyles = new Set(Object.values(p.styles));
  for (const w of p.workflows) {
    const where = map.workflows.get(w.id) ?? {};
    for (const s of w.stages) {
      if (!p.actors[s.actor]) diag.error(`workflow ${w.id}: stage ${s.id} has unknown actor \`${s.actor}\``, where);
      for (const st of usedStyles) if (!w.sections.stages[s.id]?.[st]) diag.warn(`workflow ${w.id}: stage ${s.id} has no ${st} section`, where);
    }
    checkNames(w, where);
  }
  if (!p.workflows.some((w) => w.kind === "task")) diag.warn("no task workflow: meta replies and script calls fall back to the main workflow", { file: M });
  const c = p.configurationDefaults.connection;
  const checkConnection = (conn, path) => {
    if (conn.transport !== void 0 && !TRANSPORTS.includes(conn.transport)) diag.error(`unknown transport \`${conn.transport}\``, { file: M, path });
    if (conn.streamToolArguments !== void 0 && !TOOL_ARG_STREAMING.includes(conn.streamToolArguments)) diag.error(`unknown streamToolArguments \`${conn.streamToolArguments}\` (expected ${TOOL_ARG_STREAMING.join(" / ")})`, { file: M, path });
    if (conn.openAiSignatures !== void 0 && typeof conn.openAiSignatures !== "boolean") diag.error("openAiSignatures must be true or false", { file: M, path });
    if (conn.assumeToolSupport !== void 0 && typeof conn.assumeToolSupport !== "boolean") diag.error("assumeToolSupport must be true or false", { file: M, path });
    const sig = conn.sendThoughtSignature;
    if (sig !== void 0 && typeof sig !== "boolean" && !THOUGHT_SIGNATURE_CHANNELS.includes(sig)) diag.error(`unknown sendThoughtSignature \`${sig}\` (expected ${THOUGHT_SIGNATURE_CHANNELS.join(" / ")})`, { file: M, path });
    if (typeof sig === "string" && below(SIGNATURE_CHANNELS_SINCE))
      diag.warn(`thought signature channels need Advanced Preset ${SIGNATURE_CHANNELS_SINCE}: set minAdvancedPreset to ${SIGNATURE_CHANNELS_SINCE} or later, or use true / false (older versions read any value as the on / off switch)`, { file: M, path });
    if (conn.workflow !== void 0) {
      const wf = p.workflows.find((w) => w.id === conn.workflow);
      if (!wf) diag.error(`unknown workflow \`${conn.workflow}\``, { file: M, path });
      else if (wf.kind !== "story") diag.error(`workflow \`${conn.workflow}\` is a task workflow`, { file: M, path });
    }
    if (conn.syntheticTurn && !p.syntheticTurns.some((s) => s.id === conn.syntheticTurn)) diag.error(`unknown synthetic turn \`${conn.syntheticTurn}\``, { file: M, path });
    if (conn.target !== void 0) checkTarget(conn.target, `${path}.target`);
    if (conn.bindings !== void 0) {
      if (!conn.bindings || typeof conn.bindings !== "object" || Array.isArray(conn.bindings)) diag.error("bindings must be a mapping id \u2192 binding", { file: M, path: `${path}.bindings` });
      else for (const [id, b] of Object.entries(conn.bindings)) {
        const at = `${path}.bindings.${id}`;
        if (id === DEFAULT_BINDING) diag.error(`binding id \`${DEFAULT_BINDING}\` is the connection itself: set its fields on the connection`, { file: M, path: at });
        if (!b || typeof b !== "object") {
          diag.error("a binding must be a mapping { name, target, transport, \u2026 }", { file: M, path: at });
          continue;
        }
        if (b.name !== void 0 && typeof b.name !== "string") diag.error("binding name must be a string", { file: M, path: at });
        if (b.target === void 0) diag.error("binding has no target", { file: M, path: at });
        else checkTarget(b.target, `${at}.target`);
        const { target: _t, name: _n, ...transport } = b;
        checkConnection(transport, at);
        for (const k of Object.keys(transport)) if (!BINDING_TRANSPORT_KEYS.includes(k)) diag.warn(`unknown binding option \`${k}\``, { file: M, path: at });
      }
    }
  };
  const checkTarget = (target, path) => {
    const x = target;
    if (!x || typeof x !== "object" || !BINDING_TARGET_TYPES.includes(x.type)) diag.error(`target must be { type: ${BINDING_TARGET_TYPES.join(" | ")} }`, { file: M, path });
    else if (x.type === "profile" && typeof x.profile !== "string") diag.error("a profile target needs `profile` (a SillyTavern connection profile id)", { file: M, path });
    else if (x.type === "model" && (typeof x.model !== "string" || !x.model.trim())) diag.error("a model target needs `model` (a model name)", { file: M, path });
    else if (x.type === "profile") diag.warn("profile targets name a connection profile of one SillyTavern install: other users will not have it", { file: M, path });
  };
  const checkBindingRefs = (full, path) => {
    const ids = /* @__PURE__ */ new Set([DEFAULT_BINDING, ...Object.keys(full.connection.bindings ?? {})]);
    const sel = full.connection.binding;
    if (sel !== void 0 && !ids.has(sel)) diag.error(`binding \`${sel}\` does not exist`, { file: M, path: `${path}.connection.binding` });
    for (const [a, id] of Object.entries(full.multiModel?.actors ?? {})) if (!ids.has(id)) diag.error(`actor ${a}: binding \`${id}\` does not exist`, { file: M, path: `${path}.multiModel.actors.${a}` });
  };
  checkConnection(c, "configurationDefaults.connection");
  checkBindingRefs(p.configurationDefaults, "configurationDefaults");
  for (const rc of p.configurations) {
    const path = `configurations.${rc.id}`;
    const diff = structuredClone(rc.diff);
    for (const removed of pruneDiff(diff, configurationShape(p))) diag.error(`unknown configuration key \`${removed}\``, { file: M, path });
    checkConnection(rc.diff.connection ?? {}, `${path}.connection`);
    const full = deepMerge(p.configurationDefaults, rc.diff);
    checkBindingRefs(full, path);
    for (const [g, ids] of exclusive) if (ids.filter((id) => full.modules[id]).length > 1) diag.warn(`${rc.id}: exclusive group \`${g}\` has several modules enabled`, { file: M, path });
  }
  if (new Set(p.configurations.map((x) => x.id)).size !== p.configurations.length) diag.error("duplicate configuration ids", { file: M, path: "configurations" });
  if (!p.configurations.some((x) => x.id === p.defaultConfiguration)) diag.error(`defaultConfiguration \`${p.defaultConfiguration}\` is not a configuration`, { file: M, path: "defaultConfiguration" });
  for (const m of p.migrations) if (!/^(<=?|>=?|=)?\s*\d+(\.\d+){0,2}/.test(m.from)) diag.error(`migration range \`${m.from}\` is not a semver range`, { file: M, path: "migrations" });
  for (const [lang, table] of Object.entries(p.locales)) {
    const file = `locales/${lang}.yaml`;
    for (const k of ["name", "description"])
      if (table[k] !== void 0 && typeof table[k] !== "string") diag.warn(`${k} must be a string`, { file, path: k });
    const known = {
      modules: moduleIds,
      params: paramIds,
      groups: new Set(Object.keys(p.groups)),
      workflows: workflowIds,
      configurations: new Set(p.configurations.map((x) => x.id)),
      structures: structureIds,
      insertionPoints: new Set(p.insertionPoints.map((x) => x.id)),
      userModules: new Set((p.userModules ?? []).map((x) => x.id)),
      userModuleGroups: new Set((p.userModuleGroups ?? []).map((x) => x.id)),
      userModuleTemplates: new Set((p.userModuleTemplates ?? []).map((x) => x.id)),
      vars: new Set(varDecls.keys()),
      quickReplySets: new Set((p.quickReplySets ?? []).map((x) => x.id))
    };
    for (const [section, ids] of Object.entries(known)) {
      const t = table[section];
      if (t && typeof t === "object") {
        for (const k of Object.keys(t)) if (!ids.has(k)) diag.warn(`${section}.${k} does not exist`, { file });
      }
    }
    for (const [sid, tr] of Object.entries(table.quickReplySets ?? {})) {
      const set = p.quickReplySets?.find((x) => x.id === sid);
      if (!set || !tr || typeof tr !== "object") continue;
      for (const [qid, q] of Object.entries(tr.qrList ?? {})) {
        if (!set.qrList.some((x) => x.id === qid)) {
          diag.warn(`quickReplySets.${sid}.qrList.${qid} does not exist`, { file });
          continue;
        }
        for (const k of QR_TEXT_FIELDS) {
          const v = q?.[k];
          if (typeof v === "string") checkQuickReplyText(v, Object.keys(p.actors), diag, { file, path: `quickReplySets.${sid}.qrList.${qid}.${k}` });
        }
      }
    }
    for (const [wid, w] of Object.entries(table.workflows ?? {})) {
      const wf = p.workflows.find((x) => x.id === wid);
      for (const sid of Object.keys(w?.stages ?? {})) if (wf && !wf.stages.some((s) => s.id === sid)) diag.warn(`workflows.${wid}.stages.${sid} does not exist`, { file });
    }
  }
}

// src/io.ts
var SOURCE_RE = /^(preset\.ya?ml|modules\/.+\.md|workflows\/[^/]+\.md|user-modules\/[^/]+\.md|user-module-templates\/[^/]+\.md|regex-scripts\/[^/]+\.(?:ya?ml|json)|quick-replies\/[^/]+\.(?:ya?ml|json)|tavern-helper-scripts\/.+|locales\/[^/]+\.ya?ml)$/;
function isSourcePath(rel) {
  const p = rel.split(sep).join("/");
  return SOURCE_RE.test(p) || FRAGMENT_RE.test(p) || UI_FILE_RE.test(p);
}
async function walk(dir, root, out) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    if (ent.name.startsWith(".") || ent.name === "node_modules" || ent.name === "dist") continue;
    const abs = join(dir, ent.name);
    if (ent.isDirectory()) await walk(abs, root, out);
    else {
      const rel = relative(root, abs).split(sep).join("/");
      if (isSourcePath(rel)) out.set(rel === "preset.yml" ? "preset.yaml" : rel, await readFile(abs, "utf8"));
    }
  }
}
async function readTree(root) {
  const tree = /* @__PURE__ */ new Map();
  await walk(root, root, tree);
  return tree;
}
async function buildDir(root) {
  const result = compile(await readTree(root));
  if (result.preset) validate(result.preset, result.map, result.diag);
  return result;
}
async function writePresetFile(preset, outDir, o = {}) {
  await mkdir(outDir, { recursive: true });
  const file = join(outDir, `${preset.id}.apreset.json`);
  const sampling = resolveConfiguration(preset, preset.defaultConfiguration, void 0).sampling;
  await writeFile(file, JSON.stringify(presetFile(preset, { installer: o.installer, sampling }), null, 2) + "\n");
  return file;
}

// src/preview.ts
function bindingTransport(config, actor) {
  const id = config.multiModel?.actors?.[actor];
  const b = id && id !== "default" ? config.connection.bindings?.[id] : void 0;
  return b?.transport ?? config.connection.transport;
}
function previewStoryline(preset, config, o) {
  if (!preset.storylines) return { ...MAIN_STORYLINE_VARS };
  const ifNew = /^if\?$/i.test(o.storyline ?? "");
  const naming = o.storyline === "?" || ifNew;
  const name = naming ? "" : o.storyline ?? "";
  const switching = Boolean(o.storylineSwitch);
  if (!o.storyline && !switching) return { ...MAIN_STORYLINE_VARS, new: Boolean(o.storylineNew), grouped: Boolean(o.storylineGrouped) };
  const line = { main: switching, if: !switching && (ifNew || isIfName(name)) };
  return {
    name,
    ...line,
    new: naming || Boolean(o.storylineNew),
    grouped: true,
    naming,
    namingMain: switching && Boolean(o.storylineNamingMain),
    switching,
    // The configuration's freeze mode (I-163); storylines switched off: nothing is frozen.
    frozen: config.storylines?.enabled !== false && freezesStoryline(freezeMode(config.storylines), line)
  };
}
var PREVIEW_IMAGE_REFS = [{ id: "ref1", description: "(reference image 1)" }, { id: "ref2", description: "(reference image 2)" }];
var PREVIEW_SPEECH_FORMAT = "(speech format notes of the API)";
var PREVIEW_SPEECH_CHARACTERS = ["(character 1)", "(character 2)"];
function previewMedia(preset, o) {
  const i = preset.image && o.image ? o.image : void 0;
  const s = preset.speech && o.speech ? o.speech : void 0;
  const refs = i?.refs && i.api !== "novelai" ? PREVIEW_IMAGE_REFS : [];
  const characters = s?.characters ? PREVIEW_SPEECH_CHARACTERS : [];
  return {
    image: i ? { on: true, auto: Boolean(i.auto), api: i.api, prompt: i.prompt ?? defaultImagePromptType(i.api), style: Boolean(i.style), sfw: Boolean(i.sfw), refs: refs.length > 0 } : { ...IMAGE_OFF },
    speech: s ? { on: true, auto: Boolean(s.auto), api: s.api, narrator: Boolean(s.narrator), characters: characters.length > 0 } : { ...SPEECH_OFF },
    data: { image: { refs }, speech: { format: s ? PREVIEW_SPEECH_FORMAT : "", characters } }
  };
}
function pick(all, ids, noun) {
  const unknown = ids.filter((id) => id !== "all" && id !== "none" && !all.some((t) => t.id === id));
  if (unknown.length) return `unknown ${noun} ${unknown.join(", ")} (have: ${all.map((t) => t.id).join(", ") || "none"})`;
  if (ids.includes("none")) return [];
  return ids.includes("all") ? all : ids.map((id) => all.find((t) => t.id === id));
}
function templateModules(preset, ids, lang) {
  const picked = pick(presetUserModuleTemplates(preset), ids, "user module template");
  if (typeof picked === "string") return picked;
  const labels = (id) => lang ? preset.locales[lang.toLowerCase()]?.userModuleTemplates?.[id] : void 0;
  return picked.map((t) => userModuleFromSource(localizeUserModuleSource(t, lang, labels(t.id)), `tpl-${t.id}`));
}
function bundledModules(preset, ids, lang) {
  const all = presetUserModules(preset);
  const picked = ids ? pick(all, ids, "bundled user module") : all.filter((m) => m.enabled !== false);
  if (typeof picked === "string") return picked;
  const labels = (id) => lang ? preset.locales[lang.toLowerCase()]?.userModules?.[id] : void 0;
  const modules = picked.map((m) => userModuleFromSource(localizeUserModuleSource(m, lang, labels(m.id)), m.id, { group: m.group }));
  const groups = presetUserModuleGroups(preset);
  return activeUserModules(normalizeUserModuleGroups(modules, groups).modules, groups);
}
function parseParamArg(preset, arg) {
  const eq = arg.indexOf("=");
  if (eq <= 0) return `--param expects id=value, got \`${arg}\``;
  const id = arg.slice(0, eq).trim();
  const raw = arg.slice(eq + 1);
  const decl = preset.params.find((p) => p.id === id);
  if (!decl) return `unknown param \`${id}\` (have: ${preset.params.map((p) => p.id).join(", ") || "none"})`;
  if (decl.type === "number") {
    const n = Number(raw);
    return raw.trim() !== "" && Number.isFinite(n) ? { id, value: n } : `--param ${id}: expected a number, got \`${raw}\``;
  }
  if (decl.type !== "list") return { id, value: raw };
  if (raw.trim().startsWith("[")) {
    try {
      const v = JSON.parse(raw);
      if (Array.isArray(v) && v.every((x) => typeof x === "string")) return { id, value: normalizeList(v) };
    } catch {
    }
    return `--param ${id}: expected a JSON array of strings, got \`${raw}\``;
  }
  return { id, value: normalizeList(raw.split(",")) };
}
function preview(source, o) {
  const { preset, skipped } = o.userModules ? withUserModules(source, o.userModules) : { preset: source, skipped: [] };
  const config = resolveConfiguration(preset, o.config ?? preset.defaultConfiguration, {
    connection: { ...o.transport ? { transport: o.transport } : {}, ...o.workflow ? { workflow: o.workflow } : {} },
    modules: o.modules,
    params: o.params
  });
  if (!TRANSPORTS.includes(config.connection.transport)) throw new Error(`unknown transport ${config.connection.transport}`);
  const pure = o.meta === "pure";
  const media = pure ? previewMedia(preset, {}) : previewMedia(preset, o);
  const vars = defaultVars(preset, config, {
    meta: { present: Boolean(o.meta), pure, mixed: o.meta === "mixed", task: null, recent: false },
    gen: { origin: pure ? "task" : "story", type: "normal", callerTools: false, callerSchema: false },
    input: { shaped: Boolean(preset.inputShaping) && o.input !== void 0 },
    storyline: previewStoryline(preset, config, o),
    image: media.image,
    speech: media.speech
  });
  const workflow = pure ? preset.workflows.find((w) => w.kind === "task") : void 0;
  if (workflow) vars.workflow = workflow.id;
  const data = { metaText: o.meta ? "(meta text)" : "", inputText: o.input ?? "", storyline: { name: vars.storyline.name, main: "" }, ...media.data };
  const multi = (o.multiModel || o.phase !== void 0) && !pure;
  if (multi && !preset.multiModel) throw new Error("--multi-model / --phase: the preset does not declare multiModel");
  let phaseOf;
  if (multi) {
    vars.multiModel = true;
    const wf0 = preset.workflows.find((w) => w.id === vars.workflow);
    const groups = wf0 ? phaseGroups(activeStages(wf0, resolverOf(vars)), true) : [];
    const index = o.phase ?? 0;
    if (!Number.isInteger(index) || index < 0 || index >= groups.length) throw new Error(`--phase: expected 0\u2013${Math.max(0, groups.length - 1)} (${groups.length} phases)`);
    const g = groups[index];
    phaseOf = { index, actor: g.actor, stages: g.stages.map((s) => s.id) };
    const t = bindingTransport(config, g.actor);
    vars.transport = t;
    vars.style = preset.styles[t];
  }
  const a = assemble({ preset, config, vars, data, ...phaseOf ? { phase: phaseOf } : {} }, workflow);
  const shaping = preset.inputShaping;
  const historyInput = o.input === void 0 ? void 0 : !shaping ? o.input : shaping.mode === "wrap" ? wrapInput(shaping.template, o.input, a.expand) : null;
  const transport = vars.transport;
  const wf = a.workflow;
  const artifacts = {};
  let fields = [];
  let phaseInfo;
  let only;
  if (wf && phaseOf) {
    const layout = layoutOf(preset, wf, a.stages, a.structures);
    const phases = planPhases(a.stages, a.structures, layout, true, wf);
    const phase = phases[phaseOf.index];
    only = { stages: phase.stages, structures: phase.structures };
    const done = emptyTurn(a.stages);
    for (const p of phases.slice(0, phase.index)) {
      for (const s of p.stages) done.stages[s.id] = s.kind === "patch" ? { patches: [{ old_string: `(old text, ${s.id})`, new_string: `(new text, ${s.id})` }], status: "done" } : { text: `(output of ${s.id})`, status: "done" };
      for (const d of p.structures) done.structures[d.id] = `(${d.id})`;
    }
    const items = replayItems(phases.slice(0, phase.index), done, layout);
    const full = turnArtifacts(preset.tools, wf, a.stages, a.structures, a.expand);
    let replay;
    if (items.length) {
      if (transport === "prefill" || transport === "plaintext") {
        const prefixes = Object.fromEntries(Object.keys(preset.actors).map((id) => [id, a.expand(config.identity.prefixes[id] || preset.actors[id].prefix || `${actorName(preset, config, id)}: `)]));
        replay = dialogueReplay(items, { prefixes, format: transport === "prefill" ? "prefix" : preset.plaintextFormat, contentMarker: preset.contentMarker, stages: a.stages });
      } else if (transport === "structured") replay = objectReplay(items, full);
      else {
        const art = turnArtifacts(preset.tools, wf, a.stages, a.structures, a.expand, { stages: items.map((i) => i.stage), structures: items.flatMap((i) => i.structures.map((x) => x.decl)) });
        replay = toolReplay(items, art).map((c) => ({ name: c.name, arguments: c.arguments }));
      }
    }
    phaseInfo = { index: phase.index, count: phases.length, actor: phase.actor, stages: phase.stages.map((s) => s.id), structures: phase.structures.map((s) => s.id), ...replay !== void 0 ? { replay } : {} };
  }
  if (wf) {
    const t = turnArtifacts(preset.tools, wf, a.stages, a.structures, a.expand, only);
    const synthetic = preset.syntheticTurns.find((s) => s.id === config.connection.syntheticTurn);
    const init2 = synthetic && transport.startsWith("tool-") ? [{ type: "function", function: { name: synthetic.tool.name, description: a.expand(synthetic.tool.description), parameters: { type: "object", properties: {} } } }] : [];
    if (transport === "structured" || transport.startsWith("tool-")) fields = t.layout.items.map((it) => `${it.name}${it.type === "structure" ? ` (${it.structure.id})` : ""}`);
    if (transport === "structured") artifacts.schema = t.schema();
    if (transport === "tool-single") artifacts.tools = [...init2, t.submitTool()];
    if (transport === "tool-multi") artifacts.tools = [...init2, ...t.stageTools()];
  }
  if (o.json) return JSON.stringify({ ...phaseInfo ? { phase: phaseInfo } : {}, ...historyInput !== void 0 ? { historyInput } : {}, vars: a.vars, buildVars: plainBuildVars(a.buildVars), ...skipped.length ? { skipped } : {}, ...a.warnings.length ? { warnings: a.warnings } : {}, modules: a.modules.map((m) => m.id), structures: a.structures.map((s) => s.id), stages: a.stages, regions: a.regions, ...artifacts }, null, 2);
  const lines = [];
  const rule = (title) => lines.push("", `\u2501\u2501 ${title} ${"\u2501".repeat(Math.max(4, 60 - title.length))}`);
  lines.push(`${preset.name} ${preset.version} \xB7 ${transport} (${vars.style}) \xB7 workflow ${wf?.id ?? "\u2014"} \xB7 config ${o.config ?? preset.defaultConfiguration}`);
  if (phaseInfo) lines.push(`multi-model phase ${phaseInfo.index}/${phaseInfo.count - 1}: ${phaseInfo.actor} \xB7 stages ${phaseInfo.stages.join(", ")}${phaseInfo.structures.length ? ` \xB7 structures ${phaseInfo.structures.join(", ")}` : ""}`);
  lines.push(`modules: ${a.modules.map((m) => m.id).join(", ")}`);
  for (const x of skipped) lines.push(`skipped: user module ${x.module} entry ${x.entry} (unknown insertion point \`${x.point}\`)`);
  for (const w of a.warnings) lines.push(`warning: ${w}`);
  const size = (v) => typeof v === "string" ? `${v.length} chars` : `${Array.isArray(v) ? v.length : v.size} items`;
  if (preset.vars.length) lines.push(`vars: ${Object.entries(a.buildVars).map(([k, v]) => `${k} (${size(v)})`).join(", ")}`);
  lines.push(`structures: ${a.structures.map((s) => s.id).join(", ") || "\u2014"}`);
  if (preset.storylines) {
    const v = vars.storyline;
    const flags = [v.if ? "if-line" : "", v.new ? "new" : "", v.grouped ? "grouped" : "", v.switching ? "switching" : "", v.naming ? "AI names it" : "", v.namingMain ? "AI names the previous main" : "", v.frozen ? "variables frozen" : ""].filter(Boolean);
    lines.push(`storyline: ${v.main ? `main${v.name ? ` ${v.name}` : ""}` : v.name || "?"}${flags.map((f) => ` (${f})`).join("")}`);
  } else if (o.storyline) lines.push("storyline: main (the preset declares no storylines)");
  if (preset.image || o.image) {
    const v = vars.image;
    lines.push(`image: ${!preset.image ? "off (the preset declares no image)" : v.on ? [v.api, v.prompt, v.auto ? "auto" : "", v.style ? "style" : "", v.sfw ? "sfw" : "", v.refs ? "refs" : ""].filter(Boolean).join(" \xB7 ") : pure && o.image ? "off (task turn)" : "off"}`);
  }
  if (preset.speech || o.speech) {
    const v = vars.speech;
    lines.push(`speech: ${!preset.speech ? "off (the preset declares no speech)" : v.on ? [v.api, v.auto ? "auto" : "", v.narrator ? "narrator" : "", v.characters ? "characters" : ""].filter(Boolean).join(" \xB7 ") : pure && o.speech ? "off (task turn)" : "off"}`);
  }
  if (shaping) lines.push(`input shaping: ${shaping.mode}${o.input === void 0 ? " (not shaped: no --input)" : ""}`);
  if (wf) lines.push(`stages: ${workflowSummary(a.stages, (x) => actorName(preset, config, x))}`);
  if (fields.length) lines.push(`fields: ${fields.join(" \u2192 ")}`);
  for (const r of preset.regions) {
    if (r.native) {
      rule(`${r.id} (native)`);
      continue;
    }
    if (r.beforeStage && phaseOf && !phaseOf.stages.includes(r.beforeStage)) {
      rule(`${r.id} (before stage ${r.beforeStage}, not in this phase's request)`);
      continue;
    }
    const msgs = a.regions[r.id] ?? [];
    rule(`${r.id}${r.beforeStage ? ` (before stage ${r.beforeStage}, request tail)` : ""}${msgs.length ? "" : " (empty)"}`);
    for (const m of msgs) lines.push(`[${m.role}]`, m.content, "");
    if (r.id === preset.anchors.historyStart && historyInput !== void 0) {
      rule("chat history (ST) \xB7 last user message");
      lines.push(historyInput === null ? "(extracted: placed by {{ap::input::text}})" : historyInput, "");
    }
  }
  if (phaseInfo?.replay !== void 0) {
    rule(`earlier phases replayed (${transport}, placeholder text)`);
    lines.push(typeof phaseInfo.replay === "string" ? phaseInfo.replay : JSON.stringify(phaseInfo.replay, null, 2));
  }
  for (const [k, v] of Object.entries(artifacts)) {
    rule(k);
    lines.push(JSON.stringify(v, null, 2));
  }
  return lines.join("\n");
}

// src/dev.ts
import { createServer } from "node:http";
import { watch } from "node:fs";
import { relative as relative2 } from "node:path";
async function dev(o) {
  let artifact;
  let state = { builtAt: 0, ok: false, errors: [], warnings: [] };
  const rebuild = async () => {
    const t0 = Date.now();
    const { preset, build, diag } = await buildDir(o.root);
    const fmt = (d) => formatDiagnostic(d).replace(/\x1b\[\d+m/g, "");
    state = { builtAt: Date.now(), ok: diag.ok, errors: diag.errors.map(fmt), warnings: diag.warnings.map(fmt) };
    report(diag);
    if (preset && diag.ok) {
      artifact = preset;
      await writePresetFile(preset, o.outDir, { installer: o.installer ?? build?.installer ?? true });
      console.log(`\u2713 ${preset.id} ${preset.version} #${preset.hash} (${Date.now() - t0} ms)`);
    } else console.log("\u2717 build failed; serving the last good artifact");
  };
  await rebuild();
  let timer;
  watch(o.root, { recursive: true }, (_event, file) => {
    if (!file || !isSourcePath(relative2(o.root, `${o.root}/${file}`))) return;
    clearTimeout(timer);
    timer = setTimeout(() => void rebuild(), 120);
  });
  const send = (res, status, body) => {
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-private-network": "true",
      "access-control-allow-headers": "*"
    });
    res.end(JSON.stringify(body));
  };
  createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    if (req.method === "OPTIONS") return send(res, 204, null);
    if (url.pathname === "/") return send(res, 200, { id: artifact?.id, name: artifact?.name, version: artifact?.version, hash: artifact?.hash, ...state });
    if (url.pathname === "/preset") return artifact ? send(res, 200, artifact) : send(res, 503, { error: "no successful build yet" });
    send(res, 404, { error: "not found" });
  }).listen(o.port, o.host, () => console.log(`ap dev \u2192 http://${o.host === "0.0.0.0" ? "localhost" : o.host}:${o.port}  (paste this URL into Advanced Preset \u2192 Debug)`));
}

// src/init.ts
import { cp, mkdir as mkdir2, readdir as readdir2, readFile as readFile2, rename, stat, writeFile as writeFile2 } from "node:fs/promises";
import { join as join2 } from "node:path";
import { fileURLToPath } from "node:url";
var CLI_VERSION = true ? "1.13.0" : "0.0.0-dev";
var TEMPLATE = fileURLToPath(new URL("../template", import.meta.url));
async function* files2(dir) {
  for (const ent of await readdir2(dir, { withFileTypes: true })) {
    const p = join2(dir, ent.name);
    if (ent.isDirectory()) yield* files2(p);
    else yield p;
  }
}
async function init(o) {
  const exists = await stat(join2(o.dir, "preset.yaml")).then(() => true, () => false);
  if (exists) throw new Error(`${o.dir} already contains a preset.yaml`);
  await mkdir2(o.dir, { recursive: true });
  await cp(TEMPLATE, o.dir, { recursive: true });
  for await (const f of files2(o.dir)) {
    if (!/\.(ya?ml|md|json)$|gitignore$/.test(f)) continue;
    const src = await readFile2(f, "utf8");
    const out = src.replaceAll("__PRESET_ID__", o.id).replaceAll("__PRESET_NAME__", o.name).replaceAll("__AUTHOR__", o.author).replaceAll("__CLI_VERSION__", CLI_VERSION);
    if (out !== src) await writeFile2(f, out);
  }
  const gi = join2(o.dir, "gitignore");
  if (await stat(gi).then(() => true, () => false)) await rename(gi, join2(o.dir, ".gitignore"));
}

// src/skills.ts
var import_yaml6 = __toESM(require_dist(), 1);
import { cp as cp2, mkdir as mkdir3, readdir as readdir3, readFile as readFile3, rm, stat as stat2 } from "node:fs/promises";
import { join as join3, relative as relative3 } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
var SKILLS_SOURCE = fileURLToPath2(new URL("../template/.agents/skills", import.meta.url));
var DEFAULT_TARGET = ".agents/skills";
var isDir = (p) => stat2(p).then((s) => s.isDirectory(), () => false);
function parseSkillFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return {};
  const data = (0, import_yaml6.parse)(m[1]);
  return {
    name: typeof data?.name === "string" ? data.name : void 0,
    description: typeof data?.description === "string" ? data.description : void 0
  };
}
async function listSkills(source = SKILLS_SOURCE) {
  const out = [];
  for (const ent of (await readdir3(source, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!ent.isDirectory()) continue;
    const dir = join3(source, ent.name);
    const text = await readFile3(join3(dir, "SKILL.md"), "utf8").catch(() => null);
    if (text === null) continue;
    const fm = parseSkillFrontmatter(text);
    out.push({ name: fm.name ?? ent.name, description: fm.description ?? "", dir });
  }
  return out;
}
async function snapshot(dir) {
  const out = /* @__PURE__ */ new Map();
  async function walk2(d) {
    for (const ent of await readdir3(d, { withFileTypes: true })) {
      const p = join3(d, ent.name);
      if (ent.isDirectory()) await walk2(p);
      else out.set(relative3(dir, p).split("\\").join("/"), await readFile3(p));
    }
  }
  await walk2(dir);
  return out;
}
async function sameTree(a, b) {
  const [x, y] = await Promise.all([snapshot(a), snapshot(b)]);
  if (x.size !== y.size) return false;
  for (const [k, v] of x) {
    const w = y.get(k);
    if (!w || !v.equals(w)) return false;
  }
  return true;
}
async function installSkills(target, source = SKILLS_SOURCE) {
  await mkdir3(target, { recursive: true });
  const results = [];
  for (const skill of await listSkills(source)) {
    const name = skill.dir.split(/[\\/]/).pop();
    const dest = join3(target, name);
    let status = "installed";
    if (await isDir(dest)) {
      if (await sameTree(skill.dir, dest)) {
        results.push({ name, status: "up to date" });
        continue;
      }
      status = "updated";
      await rm(dest, { recursive: true, force: true });
    }
    await cp2(skill.dir, dest, { recursive: true });
    results.push({ name, status });
  }
  return results;
}

// src/cli.ts
var VERSION = true ? "1.13.0" : "0.0.0-dev";
var HELP = `ap ${VERSION} \u2014 Advanced Preset toolchain

Usage
  ap build   [dir] [--out dist] [--strict] [--installer | --no-installer]
                                             compile sources to the preset file dist/<id>.apreset.json
  ap check   [dir] [--strict]                validate only
  ap dev     [dir] [--port 4747] [--host 127.0.0.1] [--out dist] [--installer | --no-installer]
                                             rebuild on change and serve the artifact
  ap preview [dir] [--transport t] [--workflow w] [--config c] [--meta pure|mixed]
                   [--enable a,b] [--disable c] [--param id=value \u2026] [--input text]
                   [--storyline name|?] [--storyline-new] [--storyline-grouped]
                   [--storyline-switch] [--storyline-naming-main] [--multi-model] [--phase n]
                   [--image openai|gemini|novelai] [--image-prompt tags|description|instruction]
                   [--image-auto] [--image-style] [--image-sfw] [--image-refs]
                   [--speech fish|elevenlabs|minimax|gemini|openai|deepseek]
                   [--speech-auto] [--speech-narrator] [--speech-characters]
                   [--user-modules file]
                   [--bundled-modules a,b|all|none] [--user-module-templates a,b|all]
                   [--lang zh-cn] [--json] [--out file]
  ap init    <dir> [--id x] [--name "My Preset"] [--author me]
                                             scaffold a new preset repository
  ap skills  list                            list the bundled Agent Skills
  ap skills  install [dir] [--target .agents/skills]
                                             install / update the Agent Skills in a preset repo

--strict treats warnings as errors.
--no-installer leaves the Tavern Helper installer script out of the preset file (default:
preset.yaml#build.installer, else included).`;
async function main(argv) {
  const [command, ...rest] = argv;
  const { values, positionals } = parseArgs({
    args: rest,
    allowPositionals: true,
    options: {
      out: { type: "string" },
      strict: { type: "boolean" },
      port: { type: "string" },
      host: { type: "string" },
      transport: { type: "string" },
      workflow: { type: "string" },
      config: { type: "string" },
      meta: { type: "string" },
      enable: { type: "string" },
      disable: { type: "string" },
      json: { type: "boolean" },
      param: { type: "string", multiple: true },
      input: { type: "string" },
      storyline: { type: "string" },
      "storyline-new": { type: "boolean" },
      "storyline-grouped": { type: "boolean" },
      "storyline-switch": { type: "boolean" },
      "storyline-naming-main": { type: "boolean" },
      "multi-model": { type: "boolean" },
      phase: { type: "string" },
      image: { type: "string" },
      "image-prompt": { type: "string" },
      "image-auto": { type: "boolean" },
      "image-style": { type: "boolean" },
      "image-sfw": { type: "boolean" },
      "image-refs": { type: "boolean" },
      speech: { type: "string" },
      "speech-auto": { type: "boolean" },
      "speech-narrator": { type: "boolean" },
      "speech-characters": { type: "boolean" },
      "user-modules": { type: "string" },
      "bundled-modules": { type: "string" },
      "user-module-templates": { type: "string" },
      lang: { type: "string" },
      id: { type: "string" },
      name: { type: "string" },
      author: { type: "string" },
      target: { type: "string" },
      installer: { type: "boolean" },
      "no-installer": { type: "boolean" }
    }
  });
  if (values.installer && values["no-installer"]) {
    console.error("--installer and --no-installer exclude each other");
    return 1;
  }
  const installerFlag = values.installer ? true : values["no-installer"] ? false : void 0;
  const dir = resolve(positionals[0] ?? ".");
  switch (command) {
    case "build":
    case "check": {
      const { preset, build, diag, manifestFiles = [] } = await buildDir(dir);
      report(diag);
      const failed = !diag.ok || values.strict && diag.warnings.length > 0;
      if (failed || !preset) return 1;
      if (command === "check") {
        console.log(`\u2713 ${preset.id} ${preset.version}: ${preset.modules.length} modules, ${preset.entries.length} entries, ${preset.workflows.length} workflows${manifestFiles.length > 1 ? `, ${manifestFiles.length - 1} manifest fragments` : ""}${preset.userModules.length ? `, ${preset.userModules.length} user modules` : ""}${preset.userModuleGroups?.length ? `, ${preset.userModuleGroups.length} user module groups` : ""}${preset.userModuleTemplates.length ? `, ${preset.userModuleTemplates.length} user module templates` : ""}${preset.regexScripts?.length ? `, ${preset.regexScripts.length} regex scripts` : ""}${preset.quickReplySets?.length ? `, ${preset.quickReplySets.length} Quick Reply sets (${preset.quickReplySets.reduce((n, s) => n + s.qrList.length, 0)} replies)` : ""}${preset.tavernHelperScripts?.length ? `, ${tavernHelperScriptCount(preset.tavernHelperScripts)} Tavern Helper scripts` : ""}`);
        return 0;
      }
      const installer = installerFlag ?? build?.installer ?? true;
      const file = await writePresetFile(preset, resolve(dir, values.out ?? "dist"), { installer });
      console.log(`\u2713 ${file} #${preset.hash}${installer ? " (with installer)" : ""}`);
      return 0;
    }
    case "dev":
      await dev({ root: dir, outDir: resolve(dir, values.out ?? "dist"), port: Number(values.port ?? 4747), host: values.host ?? "127.0.0.1", installer: installerFlag });
      return new Promise(() => {
      });
    case "preview": {
      const { preset, diag, manifestFiles = [] } = await buildDir(dir);
      if (!preset || !diag.ok) {
        report(diag);
        return 1;
      }
      const toggles = {};
      for (const id of values.enable?.split(",").filter(Boolean) ?? []) toggles[id.trim()] = true;
      for (const id of values.disable?.split(",").filter(Boolean) ?? []) toggles[id.trim()] = false;
      const params = {};
      for (const arg of values.param ?? []) {
        const parsed = parseParamArg(preset, arg);
        if (typeof parsed === "string") {
          console.error(parsed);
          return 1;
        }
        params[parsed.id] = parsed.value;
      }
      const meta = values.meta === "pure" || values.meta === "mixed" ? values.meta : void 0;
      if (values.image !== void 0 && !IMAGE_APIS.includes(values.image)) {
        console.error(`--image: expected ${IMAGE_APIS.join(" | ")}`);
        return 1;
      }
      if (values["image-prompt"] !== void 0 && !IMAGE_PROMPT_TYPES.includes(values["image-prompt"])) {
        console.error(`--image-prompt: expected ${IMAGE_PROMPT_TYPES.join(" | ")}`);
        return 1;
      }
      if (values.speech !== void 0 && !SPEECH_APIS.includes(values.speech)) {
        console.error(`--speech: expected ${SPEECH_APIS.join(" | ")}`);
        return 1;
      }
      const image = values.image ? { api: values.image, prompt: values["image-prompt"], auto: Boolean(values["image-auto"]), style: Boolean(values["image-style"]), sfw: Boolean(values["image-sfw"]), refs: Boolean(values["image-refs"]) } : void 0;
      const speech = values.speech ? { api: values.speech, auto: Boolean(values["speech-auto"]), narrator: Boolean(values["speech-narrator"]), characters: Boolean(values["speech-characters"]) } : void 0;
      const ids = (v) => v.split(",").map((x) => x.trim()).filter(Boolean);
      const bundled = bundledModules(preset, values["bundled-modules"] !== void 0 ? ids(values["bundled-modules"]) : void 0, values.lang);
      if (typeof bundled === "string") {
        console.error(bundled);
        return 1;
      }
      const userModules = [...bundled];
      if (values["user-modules"]) {
        const file = parseUserModuleFile(JSON.parse(await readFile4(values["user-modules"], "utf8")));
        userModules.push(...activeUserModules(normalizeUserModuleGroups(file.modules, file.groups).modules, file.groups));
      }
      if (values["user-module-templates"]) {
        const picked = templateModules(preset, ids(values["user-module-templates"]), values.lang);
        if (typeof picked === "string") {
          console.error(picked);
          return 1;
        }
        userModules.push(...picked);
      }
      const out = preview(preset, { transport: values.transport, workflow: values.workflow, config: values.config, meta, modules: toggles, params, input: values.input, storyline: values.storyline, storylineNew: values["storyline-new"], storylineGrouped: values["storyline-grouped"], storylineSwitch: values["storyline-switch"], storylineNamingMain: values["storyline-naming-main"], image, speech, userModules, json: values.json, multiModel: values["multi-model"], ...values.phase !== void 0 ? { phase: Number(values.phase) } : {} });
      if (values.out) await writeFile3(values.out, out);
      else console.log(out);
      return 0;
    }
    case "init": {
      if (!positionals[0]) {
        console.error("usage: ap init <dir>");
        return 1;
      }
      const id = values.id ?? basename(dir).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
      await init({ dir, id, name: values.name ?? id, author: values.author ?? "" });
      console.log(`\u2713 created ${dir}
  cd ${positionals[0]} && npm install && npm run dev
  Agent Skills: .agents/skills (see AGENTS.md)`);
      return 0;
    }
    case "skills": {
      const sub = positionals[0];
      if (sub === "list") {
        for (const s of await listSkills()) console.log(`${s.name}
  ${s.description}
`);
        return 0;
      }
      if (sub === "install") {
        const root = resolve(positionals[1] ?? ".");
        const target = resolve(root, values.target ?? DEFAULT_TARGET);
        const results = await installSkills(target);
        const width = Math.max(...results.map((r) => r.name.length));
        for (const r of results) console.log(`  ${r.name.padEnd(width)}  ${r.status}`);
        console.log(`\u2713 ${results.length} skills in ${target}`);
        return 0;
      }
      console.error("usage: ap skills list | ap skills install [dir] [--target .agents/skills]");
      return 1;
    }
    case "--version":
    case "-v":
      console.log(VERSION);
      return 0;
    default:
      console.log(HELP);
      return command && command !== "help" && command !== "--help" && command !== "-h" ? 1 : 0;
  }
}
main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
);
