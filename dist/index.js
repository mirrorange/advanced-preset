// src/st/host.ts
var e = () => globalThis.SillyTavern.getContext(), t = () => typeof globalThis.__TAURITAVERN__ == "object" && globalThis.__TAURITAVERN__ !== null, n = {}, r = (e) => new URL(e, import.meta.url).href;
async function i() {
	try {
		n = await import(
			/* @vite-ignore */
			r("../../../../openai.js")
);
	} catch (e) {
		console.warn("[AP] openai.js not importable, using built-in stream extraction", e);
	}
}
function a() {
	let t = e().chatCompletionSettings ?? {}, n = String(t.chat_completion_source ?? ""), r = String(n === "custom" ? t.custom_url ?? "" : t.reverse_proxy ?? "");
	return [
		n,
		o(t),
		r
	].join("|");
}
function o(e, t = !1) {
	let r = String(e.chat_completion_source ?? ""), i = "";
	try {
		i = String((t ? n.getChatCompletionModel?.(e) : n.getChatCompletionModel?.()) ?? "");
	} catch {
		i = "";
	}
	if (!i) {
		let t = {
			makersuite: "google_model",
			mistralai: "mistralai_model"
		}[r] ?? `${r}_model`;
		i = String(e[t] ?? "");
	}
	return i;
}
var s = [
	"",
	"merge_tools",
	"semi_tools",
	"strict_tools"
];
function c(t = !1, n) {
	let r = e(), i = r.chatCompletionSettings ?? {}, a = n ? {
		...i,
		chat_completion_source: n.source,
		custom_prompt_post_processing: n.postProcessing
	} : i;
	if (r.mainApi !== "openai") return { reason: "mainApi" };
	let c = String(a.custom_prompt_post_processing ?? "");
	return s.includes(c) ? t || r.isToolCallingSupported({
		...a,
		function_calling: !0
	}, n?.model) ? null : a.function_calling ? {
		reason: "model",
		source: String(a.chat_completion_source ?? ""),
		model: n?.model ?? o(a)
	} : { reason: "functionCalling" } : {
		reason: "postProcessing",
		label: function(e) {
			return typeof document > "u" ? e : Array.from(document.querySelectorAll("#custom_prompt_post_processing option")).find((t) => t.value === e)?.textContent?.trim() || e;
		}(c)
	};
}
function l() {
	let t = e();
	if ((t.extensionSettings?.disabledExtensions)?.includes("connection-manager")) return [];
	let n = t.extensionSettings?.connectionManager?.profiles;
	return Array.isArray(n) ? n.filter((e) => !!e && typeof e.id == "string") : [];
}
function u(t) {
	let n = e().CONNECT_API_MAP;
	if (n && typeof n == "object") {
		let e = n[t.toLowerCase()];
		return e && e.selected === "openai" && e.source ? e.source : null;
	}
	return {
		oai: "openai",
		google: "makersuite"
	}[t] ?? t;
}
var d = (e) => n.proxies?.find((t) => t.name === e);
async function f(e, t, r) {
	let i = n.createGenerationParameters;
	return i ? (await i(e, t, r, [])).generate_data : null;
}
function p() {
	let e = /\/scripts\/extensions\/(.+?)\/dist\//.exec(new URL(import.meta.url).pathname);
	return e ? decodeURIComponent(e[1]) : "third-party/advanced-preset";
}
var m = () => r("../");
function h(e) {
	return {
		chatCompletionSource: String(e.chat_completion_source ?? ""),
		model: e.model ?? null,
		customApiFormat: e.custom_api_format ?? null,
		opencodeApiFormat: e.opencode_api_format ?? null
	};
}
function g(e, t, r) {
	let i = typeof r == "string" ? { chatCompletionSource: r } : r;
	if (n.getStreamingReply) return n.getStreamingReply(e, t, {
		...i,
		overrideShowThoughts: !0
	});
	switch (_(i)) {
		case "claude": return t.reasoning += e?.delta?.thinking ?? "", e?.delta?.text ?? "";
		case "gemini": {
			let n = e?.candidates?.[0]?.content?.parts ?? [];
			return t.reasoning += n.filter((e) => e.thought).map((e) => e.text).join(""), n.filter((e) => !e.thought).map((e) => e.text ?? "").join("");
		}
		case "cohere": return e?.delta?.message?.content?.text ?? "";
		default: {
			let n = e?.choices?.[0]?.delta;
			return t.reasoning += n?.reasoning_content ?? n?.reasoning ?? "", n?.content ?? e?.choices?.[0]?.message?.content ?? "";
		}
	}
}
function _(e) {
	let { chatCompletionSource: t, customApiFormat: n, opencodeApiFormat: r } = e;
	switch (t) {
		case "claude":
		case "aws_bedrock": return "claude";
		case "makersuite": return "gemini";
		case "vertexai": return String(e.model ?? "").trim().toLowerCase().startsWith("claude-") ? "claude" : "gemini";
		case "cohere": return "cohere";
		case "custom": return n === "claude_messages" ? "claude" : n === "gemini_generate_content" ? "gemini" : "openai";
		case "opencode": return r === "claude_messages" ? "claude" : r === "gemini" ? "gemini" : "openai";
		default: return "openai";
	}
}
var v = [
	["claude", {
		type: "content_block_delta",
		index: 0,
		delta: {
			type: "text_delta",
			text: ""
		}
	}],
	["gemini", { candidates: [{
		index: 0,
		content: {
			role: "model",
			parts: [{ text: "" }]
		}
	}] }],
	["cohere", {
		type: "content-delta",
		index: 0,
		delta: { message: { content: { text: "" } } }
	}],
	["openai", { choices: [{
		index: 0,
		delta: { content: "" }
	}] }]
];
function y(e) {
	let t = _(e), r = n.getStreamingReply;
	if (!r) return t;
	let i = (t) => {
		try {
			return r(t, {
				reasoning: "",
				images: [],
				signature: "",
				toolSignatures: {}
			}, {
				...e,
				overrideShowThoughts: !1
			}) === "";
		} catch {
			return !1;
		}
	};
	return [t, ...v.map(([e]) => e).filter((e) => e !== t)].find((e) => i(v.find(([t]) => t === e)[1])) ?? t;
}
var b = () => globalThis.quickReplyApi ?? void 0, x = (e) => e.replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]);
async function S(t, n, r) {
	let i = e();
	if (i.callGenericPopup && i.POPUP_TYPE && i.POPUP_RESULT) return await i.callGenericPopup(t, i.POPUP_TYPE.CONFIRM, "", {
		okButton: n,
		cancelButton: r,
		allowVerticalScrolling: !0
	}) === i.POPUP_RESULT.AFFIRMATIVE;
	let a = document.createElement("div");
	return typeof t == "string" ? a.innerHTML = t : a.append(t.cloneNode(!0)), window.confirm(a.innerText || a.textContent || "");
}
async function C(t, n, r, i) {
	let a = e();
	if (a.callGenericPopup && a.POPUP_TYPE?.INPUT !== void 0) {
		let e = await a.callGenericPopup(t, a.POPUP_TYPE.INPUT, n, {
			okButton: r,
			cancelButton: i
		});
		return typeof e == "string" ? e : null;
	}
	let o = document.createElement("div");
	return o.innerHTML = t, window.prompt(o.innerText || o.textContent || "", n);
}
function w(e, t, n) {
	let r = globalThis.toastr;
	r?.[e] ? r[e](t, n) : console[e === "error" ? "error" : "log"](`[AP] ${n ?? ""} ${t}`);
}
var T = (...e) => globalThis.fetch(...e), ee = (e) => {
	T = e;
};
// node_modules/.pnpm/@vue+shared@3.5.48/node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function te(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var E = {}, ne = [], re = () => {}, ie = () => !1, ae = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), oe = (e) => e.startsWith("onUpdate:"), D = Object.assign, se = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, ce = Object.prototype.hasOwnProperty, O = (e, t) => ce.call(e, t), k = Array.isArray, le = (e) => ye(e) === "[object Map]", ue = (e) => ye(e) === "[object Set]", de = (e) => ye(e) === "[object Date]", fe = (e) => ye(e) === "[object RegExp]", pe = (e) => typeof e == "function", me = (e) => typeof e == "string", he = (e) => typeof e == "symbol", ge = (e) => typeof e == "object" && !!e, _e = (e) => (ge(e) || pe(e)) && pe(e.then) && pe(e.catch), ve = Object.prototype.toString, ye = (e) => ve.call(e), be = (e) => ye(e).slice(8, -1), xe = (e) => ye(e) === "[object Object]", Se = (e) => me(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ce = /* @__PURE__ */ te(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), we = 1e4, Te = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > we && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, Ee = /-\w/g, et = /* @__PURE__ */ Te((e) => e.replace(Ee, (e) => e.slice(1).toUpperCase())), tt = /\B([A-Z])/g, nt = /* @__PURE__ */ Te((e) => e.replace(tt, "-$1").toLowerCase()), rt = /* @__PURE__ */ Te((e) => e.charAt(0).toUpperCase() + e.slice(1)), it = /* @__PURE__ */ Te((e) => e ? `on${rt(e)}` : ""), at = (e, t) => !Object.is(e, t), ot = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, st = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ct = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, lt = (e) => {
	let t = me(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, ut, dt = () => ut ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function ft(e) {
	if (k(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = me(r) ? gt(r) : ft(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (me(e) || ge(e)) return e;
}
var pt = /;(?![^(]*\))/g, mt = /:([^]+)/, ht = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function gt(e) {
	let t = {};
	return e.replace(ht, (e) => e.startsWith("/*") ? "" : e).split(pt).forEach((e) => {
		if (e) {
			let n = e.split(mt);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function A(e) {
	let t = "";
	if (me(e)) t = e;
	else if (k(e)) for (let n = 0; n < e.length; n++) {
		let r = A(e[n]);
		r && (t += r + " ");
	}
	else if (ge(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var _t = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", vt = /* @__PURE__ */ te(_t);
_t + "";
function yt(e) {
	return !!e || e === "";
}
function bt(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = wt(e[i], t[i], n);
	return r;
}
function xt(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && wt(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function St(e, t, n) {
	let r = le(e), i = le(t);
	if (r || i || (r = ue(e), i = ue(t), r || i)) return r && i ? xt(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = O(e, r), a = O(t, r);
		if (i && !a || !i && a || !wt(e[r], t[r], n)) return !1;
	}
	return Et(e) === Et(t);
}
function Ct(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function wt(e, t, n) {
	if (e === t) return !0;
	let r = de(e), i = de(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = he(e), i = he(t), r || i ? e === t : (r = k(e), i = k(t), r || i ? r && i ? Ct(e, t, n, bt) : !1 : (r = ge(e), i = ge(t), r || i ? !r || !i ? !1 : Ct(e, t, n, St) : String(e) === String(t))));
}
function Tt(e, t) {
	return e.findIndex((e) => wt(e, t));
}
function Et(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ye(e) : String(e);
}
var en = (e) => !!(e && e.__v_isRef === !0), j = (e) => me(e) ? e : e == null ? "" : k(e) || ge(e) && (e.toString === ve || !pe(e.toString)) ? en(e) ? j(e.value) : JSON.stringify(e, tn, 2) : String(e), tn = (e, t) => en(t) ? tn(e, t.value) : le(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[nn(t, r) + " =>"] = n, e), {}) } : ue(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => nn(e)) } : he(t) ? nn(t) : ge(t) && !k(t) && !xe(t) ? String(t) : t, nn = (e, t = "") => he(e) ? `Symbol(${e.description ?? t})` : e, rn, an = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && rn && (rn.active ? (this.parent = rn, this.index = (rn.scopes || (rn.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = rn;
			try {
				return rn = this, e();
			} finally {
				rn = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = rn, rn = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (rn === this) rn = this.prevScope;
			else {
				let e = rn;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function on() {
	return rn;
}
function sn(e, t = !1) {
	rn && (rn.active ? rn.cleanups.push(e) : e());
}
var cn, ln = /* @__PURE__ */ new WeakSet(), un = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, rn && (rn.active ? rn.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, ln.has(this) && (ln.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || mn(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, er(this), _n(this);
		let e = cn, t = Cn;
		cn = this, Cn = !0;
		try {
			return this.fn();
		} finally {
			vn(this), cn = e, Cn = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) xn(e);
			this.deps = this.depsTail = void 0, er(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? ln.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		yn(this) && this.run();
	}
	get dirty() {
		return yn(this);
	}
}, dn = 0, fn, pn;
function mn(e, t = !1) {
	e.flags |= 8, t ? (e.next = pn, pn = e) : (e.next = fn, fn = e);
}
function hn() {
	dn++;
}
function gn() {
	if (--dn > 0) return;
	if (pn) {
		let e = pn;
		for (pn = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; fn;) {
		let t = fn;
		for (fn = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function _n(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function vn(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), xn(r), Sn(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function yn(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (bn(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function bn(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === tr) || (e.globalVersion = tr, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !yn(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = cn, r = Cn;
	cn = e, Cn = !0;
	try {
		_n(e);
		let n = e.fn(e._value);
		(t.version === 0 || at(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		cn = n, Cn = r, vn(e), e.flags &= -3;
	}
}
function xn(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) xn(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Sn(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Cn = !0, wn = [];
function Tn() {
	wn.push(Cn), Cn = !1;
}
function En() {
	let e = wn.pop();
	Cn = e === void 0 || e;
}
function er(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = cn;
		cn = void 0;
		try {
			t();
		} finally {
			cn = e;
		}
	}
}
var tr = 0, nr = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, rr = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!cn || !Cn || cn === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== cn) t = this.activeLink = new nr(cn, this), cn.deps ? (t.prevDep = cn.depsTail, cn.depsTail.nextDep = t, cn.depsTail = t) : cn.deps = cn.depsTail = t, ir(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = cn.depsTail, t.nextDep = void 0, cn.depsTail.nextDep = t, cn.depsTail = t, cn.deps === t && (cn.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, tr++, this.notify(e);
	}
	notify(e) {
		hn();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			gn();
		}
	}
};
function ir(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) ir(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var ar = /* @__PURE__ */ new WeakMap(), or = /* @__PURE__ */ Symbol(""), sr = /* @__PURE__ */ Symbol(""), cr = /* @__PURE__ */ Symbol("");
function lr(e, t, n) {
	if (Cn && cn) {
		let t = ar.get(e);
		t || ar.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new rr()), r.map = t, r.key = n), r.track();
	}
}
function ur(e, t, n, r, i, a) {
	let o = ar.get(e);
	if (!o) {
		tr++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (hn(), t === "clear") o.forEach(s);
	else {
		let i = k(e), a = i && Se(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === cr || !he(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(cr)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(or)), le(e) && s(o.get(sr)));
				break;
			case "delete":
				i || (s(o.get(or)), le(e) && s(o.get(sr)));
				break;
			case "set": le(e) && s(o.get(or));
		}
	}
	gn();
}
function dr(e) {
	let t = /* @__PURE__ */ Ei(e);
	return t === e || (lr(t, "iterate", cr), /* @__PURE__ */ wi(e)) ? t : /* @__PURE__ */ Ci(e) ? /* @__PURE__ */ Si(e) ? t.map((e) => na(ta(e))) : t.map(na) : t.map(ta);
}
function fr(e) {
	return lr(e = /* @__PURE__ */ Ei(e), "iterate", cr), e;
}
var pr = (e) => na(ta(e));
function mr(e) {
	return /* @__PURE__ */ Ci(e) ? /* @__PURE__ */ Si(e) ? pr : na : ta;
}
var hr = {
	__proto__: null,
	[Symbol.iterator]() {
		return gr(this, Symbol.iterator, mr(this));
	},
	concat(...e) {
		return dr(this).concat(...e.map((e) => k(e) ? dr(e) : e));
	},
	entries() {
		let e = mr(this);
		return gr(this, "entries", (t) => (t[1] = e(t[1]), t));
	},
	every(e, t) {
		return yr(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return yr(this, "filter", e, t, (e) => e.map(mr(this)), arguments);
	},
	find(e, t) {
		return yr(this, "find", e, t, (e) => mr(this)(e), arguments);
	},
	findIndex(e, t) {
		return yr(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return yr(this, "findLast", e, t, (e) => mr(this)(e), arguments);
	},
	findLastIndex(e, t) {
		return yr(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return yr(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return xr(this, "includes", e);
	},
	indexOf(...e) {
		return xr(this, "indexOf", e);
	},
	join(e) {
		return dr(this).join(e);
	},
	lastIndexOf(...e) {
		return xr(this, "lastIndexOf", e);
	},
	map(e, t) {
		return yr(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Sr(this, "pop");
	},
	push(...e) {
		return Sr(this, "push", e);
	},
	reduce(e, ...t) {
		return br(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return br(this, "reduceRight", e, t);
	},
	shift() {
		return Sr(this, "shift");
	},
	some(e, t) {
		return yr(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Sr(this, "splice", e);
	},
	toReversed() {
		return dr(this).toReversed();
	},
	toSorted(e) {
		return dr(this).toSorted(e);
	},
	toSpliced(...e) {
		return dr(this).toSpliced(...e);
	},
	unshift(...e) {
		return Sr(this, "unshift", e);
	},
	values() {
		return gr(this, "values", mr(this));
	}
};
function gr(e, t, n) {
	let r = fr(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ wi(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => _r(a.next(), n), i !== vr[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => _r(a._next(), n);
	}
	return a;
}
function _r(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var vr = Array.prototype;
function yr(e, t, n, r, i, a) {
	let o = fr(e), s = o !== e && !/* @__PURE__ */ wi(e), c = o[t];
	if (c !== vr[t]) {
		let t = c.apply(e, a);
		return s ? ta(t) : t;
	}
	let l = n;
	if (o !== e) {
		if (s) {
			let t = mr(e);
			l = function(r, i) {
				return n.call(this, t(r), i, e);
			};
		} else n.length > 2 && (l = function(t, r) {
			return n.call(this, t, r, e);
		});
	}
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function br(e, t, n, r) {
	let i = fr(e), a = i !== e && !/* @__PURE__ */ wi(e), o = n, s = !1;
	if (i !== e) {
		if (a) {
			let t = mr(e);
			s = r.length === 0, o = function(r, i, a) {
				return s && (s = !1, r = t(r)), n.call(this, r, t(i), a, e);
			};
		} else n.length > 3 && (o = function(t, r, i) {
			return n.call(this, t, r, i, e);
		});
	}
	let c = i[t](o, ...r);
	return s ? mr(e)(c) : c;
}
function xr(e, t, n) {
	let r = /* @__PURE__ */ Ei(e);
	lr(r, "iterate", cr);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Ti(n[0]) ? (n[0] = /* @__PURE__ */ Ei(n[0]), r[t](...n)) : i;
}
function Sr(e, t, n = []) {
	Tn(), hn();
	let r = (/* @__PURE__ */ Ei(e))[t].apply(e, n);
	return gn(), En(), r;
}
var Cr = /* @__PURE__ */ te("__proto__,__v_isRef,__isVue"), wr = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(he));
function Tr(e) {
	he(e) || (e = String(e));
	let t = /* @__PURE__ */ Ei(this);
	return lr(t, "has", e), t.hasOwnProperty(e);
}
var Er = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? _i : gi : i ? hi : mi).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = k(e);
		if (!r) {
			let e;
			if (a && (e = hr[t])) return e;
			if (t === "hasOwnProperty") return Tr;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ ra(e) ? e : n);
		if ((he(t) ? wr.has(t) : Cr(t)) || (r || lr(e, "get", t), i)) return o;
		if (/* @__PURE__ */ ra(o)) {
			let e = a && Se(t) ? o : o.value;
			return r && ge(e) ? /* @__PURE__ */ bi(e) : e;
		}
		return ge(o) ? r ? /* @__PURE__ */ bi(o) : /* @__PURE__ */ yi(o) : o;
	}
}, ei = class extends Er {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = k(e) && Se(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Ci(i);
			if (!/* @__PURE__ */ wi(n) && !/* @__PURE__ */ Ci(n) && (i = /* @__PURE__ */ Ei(i), n = /* @__PURE__ */ Ei(n)), !a && /* @__PURE__ */ ra(i) && !/* @__PURE__ */ ra(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : O(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ ra(e) ? e : r);
		return e === /* @__PURE__ */ Ei(r) && s && (o ? at(n, i) && ur(e, "set", t, n, i) : ur(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = O(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && ur(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return he(t) && wr.has(t) || lr(e, "has", t), n;
	}
	ownKeys(e) {
		return lr(e, "iterate", k(e) ? "length" : or), Reflect.ownKeys(e);
	}
}, ti = class extends Er {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, ni = /* @__PURE__ */ new ei(), ri = /* @__PURE__ */ new ti(), ii = /* @__PURE__ */ new ei(!0), ai = (e) => e, oi = (e) => Reflect.getPrototypeOf(e);
function si(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ Ei(i), o = le(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? ai : t ? na : ta;
		return !t && lr(a, "iterate", c ? sr : or), D(Object.create(l), { next() {
			let { value: e, done: t } = l.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [u(e[0]), u(e[1])] : u(e),
				done: t
			};
		} });
	};
}
function ci(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function li(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ Ei(r), a = /* @__PURE__ */ Ei(n);
			e || (at(n, a) && lr(i, "get", n), lr(i, "get", a));
			let { has: o } = oi(i), s = t ? ai : e ? na : ta;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && lr(/* @__PURE__ */ Ei(t), "iterate", or), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ Ei(n), i = /* @__PURE__ */ Ei(t);
			return e || (at(t, i) && lr(r, "has", t), lr(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ Ei(a), s = t ? ai : e ? na : ta;
			return !e && lr(o, "iterate", or), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return D(n, e ? {
		add: ci("add"),
		set: ci("set"),
		delete: ci("delete"),
		clear: ci("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ Ei(this), r = oi(n), i = /* @__PURE__ */ Ei(e), a = !t && !/* @__PURE__ */ wi(e) && !/* @__PURE__ */ Ci(e) ? i : e;
			return r.has.call(n, a) || at(e, a) && r.has.call(n, e) || at(i, a) && r.has.call(n, i) || (n.add(a), ur(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ wi(n) || /* @__PURE__ */ Ci(n) || (n = /* @__PURE__ */ Ei(n));
			let r = /* @__PURE__ */ Ei(this), { has: i, get: a } = oi(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ Ei(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? at(n, s) && ur(r, "set", e, n, s) : ur(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ Ei(this), { has: n, get: r } = oi(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ Ei(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && ur(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ Ei(this), t = e.size !== 0, n = e.clear();
			return t && ur(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = si(r, e, t);
	}), n;
}
function ui(e, t) {
	let n = li(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(O(n, i) && i in r ? n : r, i, a);
}
var di = { get: /* @__PURE__ */ ui(!1, !1) }, fi = { get: /* @__PURE__ */ ui(!1, !0) }, pi = { get: /* @__PURE__ */ ui(!0, !1) }, mi = /* @__PURE__ */ new WeakMap(), hi = /* @__PURE__ */ new WeakMap(), gi = /* @__PURE__ */ new WeakMap(), _i = /* @__PURE__ */ new WeakMap();
function vi(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function yi(e) {
	return /* @__PURE__ */ Ci(e) ? e : xi(e, !1, ni, di, mi);
}
// @__NO_SIDE_EFFECTS__
function bi(e) {
	return xi(e, !0, ri, pi, gi);
}
function xi(e, t, n, r, i) {
	if (!ge(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = vi(be(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Si(e) {
	return /* @__PURE__ */ Ci(e) ? /* @__PURE__ */ Si(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ci(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function wi(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ti(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Ei(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ Ei(t) : e;
}
function ea(e) {
	return !O(e, "__v_skip") && Object.isExtensible(e) && st(e, "__v_skip", !0), e;
}
var ta = (e) => ge(e) ? /* @__PURE__ */ yi(e) : e, na = (e) => ge(e) ? /* @__PURE__ */ bi(e) : e;
// @__NO_SIDE_EFFECTS__
function ra(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function M(e) {
	return function(e, t) {
		return /* @__PURE__ */ ra(e) ? e : new ia(e, t);
	}(e, !1);
}
var ia = class {
	constructor(e, t) {
		this.dep = new rr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ Ei(e), this._value = t ? e : ta(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ wi(e) || /* @__PURE__ */ Ci(e);
		e = n ? e : /* @__PURE__ */ Ei(e), at(e, t) && (this._rawValue = e, this._value = n ? e : ta(e), this.dep.trigger());
	}
};
function N(e) {
	return /* @__PURE__ */ ra(e) ? e.value : e;
}
var aa = {
	get: (e, t, n) => t === "__v_raw" ? e : N(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ ra(i) && !/* @__PURE__ */ ra(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function oa(e) {
	return /* @__PURE__ */ Si(e) ? e : new Proxy(e, aa);
}
var sa = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new rr(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
}, ca = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new rr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = tr - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && cn !== this) return mn(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return bn(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function la(e, t, n = !1) {
	let r, i;
	return pe(e) ? r = e : (r = e.get, i = e.set), new ca(r, i, n);
}
var ua = {}, da = /* @__PURE__ */ new WeakMap(), fa = void 0;
function pa(e, t = !1, n = fa) {
	if (n) {
		let t = da.get(n);
		t || da.set(n, t = []), t.push(e);
	}
}
function ma(e, t, n = E) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c, onStop: l } = n, u = (e) => i ? e : /* @__PURE__ */ wi(e) || i === !1 || i === 0 ? ha(e, 1) : ha(e), d, f, p, m, h = !1, g = !1;
	if (/* @__PURE__ */ ra(e) ? (f = () => e.value, h = /* @__PURE__ */ wi(e)) : /* @__PURE__ */ Si(e) ? (f = () => u(e), h = !0) : k(e) ? (g = !0, h = e.some((e) => /* @__PURE__ */ Si(e) || /* @__PURE__ */ wi(e)), f = () => e.map((e) => {
		if (/* @__PURE__ */ ra(e)) return e.value;
		if (/* @__PURE__ */ Si(e)) return u(e);
		if (pe(e)) return c ? c(e, 2) : e();
	})) : f = pe(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (p) {
			Tn();
			try {
				p();
			} finally {
				En();
			}
		}
		let t = fa;
		fa = d;
		try {
			return c ? c(e, 3, [m]) : e(m);
		} finally {
			fa = t;
		}
	} : re, t && i) {
		let e = f, t = i === !0 ? 1e400 : i;
		f = () => ha(e(), g ? t + 1 : t);
	}
	let _ = on(), v = () => {
		d.stop(), _ && _.active && se(_.effects, d);
	}, y = !1;
	if (a && t) {
		let e = t;
		t = (...t) => {
			y = !0;
			try {
				return e(...t);
			} finally {
				v();
			}
		};
	}
	let b = g ? Array(e.length).fill(ua) : ua, x = (e) => {
		if (!y && d.flags & 1 && (d.dirty || e)) {
			if (t) {
				let n = d.run();
				if (e || i || h || (g ? n.some((e, t) => at(e, b[t])) : at(n, b))) {
					let e = fa;
					Tn();
					try {
						p && p(), fa = d;
						let e = [
							n,
							b === ua ? void 0 : g && b[0] === ua ? [] : b,
							m
						];
						b = n, c ? c(t, 3, e) : t(...e);
					} finally {
						fa = e, En();
					}
				}
			} else d.run();
		}
	};
	return s && s(x), d = new un(f), d.scheduler = o ? () => o(x, !1) : x, m = (e) => pa(e, !1, d), p = d.onStop = () => {
		let e = da.get(d);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			da.delete(d);
		}
	}, l && (d.onStop = () => {
		p(), l();
	}), t ? r ? x(!0) : b = d.run() : o ? o(x.bind(null, !0), !0) : d.run(), v.pause = d.pause.bind(d), v.resume = d.resume.bind(d), v.stop = v, v;
}
function ha(e, t = 1e400, n) {
	if (t <= 0 || !ge(e) || e.__v_skip || ((n ||= /* @__PURE__ */ new Map()).get(e) || 0) >= t) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ ra(e)) ha(e.value, t, n);
	else if (k(e)) {
		if (/* @__PURE__ */ Si(e) && !/* @__PURE__ */ Ci(e) && !/* @__PURE__ */ wi(e)) {
			let r = /* @__PURE__ */ Ei(e);
			lr(r, "iterate", cr);
			for (let e = 0; e < r.length; e++) {
				let i = r[e];
				ha(/* @__PURE__ */ ra(i) ? i : ta(i), t, n);
			}
		} else for (let r = 0; r < e.length; r++) ha(e[r], t, n);
	} else if (ue(e) || le(e)) e.forEach((e) => {
		ha(e, t, n);
	});
	else if (xe(e)) {
		for (let r in e) ha(e[r], t, n);
		let r = /* @__PURE__ */ Ei(e);
		for (let i of Object.getOwnPropertySymbols(r)) Object.prototype.propertyIsEnumerable.call(r, i) && ha(e[i], t, n);
	}
	return e;
}
// node_modules/.pnpm/@vue+runtime-core@3.5.48/node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function ga(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		va(e, t, n);
	}
}
function _a(e, t, n, r) {
	if (pe(e)) {
		let i = ga(e, t, n, r);
		return i && _e(i) && i.catch((e) => {
			va(e, t, n, void 0, !0);
		}), i;
	}
	if (k(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(_a(e[a], t, n, r));
		return i;
	}
}
function va(e, t, n, r = !0, i = !1) {
	let a = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = t && t.appContext.config || E;
	if (t) {
		let r = t.parent, a = t.proxy, s = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t && !r.isUnmounted && (!i || r.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, a, s) === !1) return;
			}
			r = r.parent;
		}
		if (o) {
			Tn(), ga(o, null, 10, [
				e,
				a,
				s
			]), En();
			return;
		}
	}
	ya(e, n, a, r, s);
}
function ya(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var ba = [], xa = -1, Sa = [], Ca = null, wa = 0, Ta = /* @__PURE__ */ Promise.resolve(), Ea = null;
function eo(e) {
	let t = Ea || Ta;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function to(e) {
	let t = xa + 1, n = ba.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = ba[r], a = lo(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function no(e) {
	if (!(e.flags & 1)) {
		let t = lo(e), n = ba[ba.length - 1];
		!n || !(e.flags & 2) && t >= lo(n) ? ba.push(e) : ba.splice(to(t), 0, e), e.flags |= 1, ro();
	}
}
function ro() {
	Ea ||= Ta.then(uo);
}
function io(e) {
	if (!k(e)) Ca && e.id === -1 ? Ca.splice(wa + 1, 0, e) : e.flags & 1 || (Sa.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) Sa.push(e[t]);
	ro();
}
function ao(e, t, n, r = xa + 1) {
	for (; r < ba.length; r++) {
		let n = ba[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			ba.splice(r, 1), r = e ? r - 1 : xa, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function oo(e, t, n = 0) {
	if (Sa.length) {
		let e = Sa, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < Sa.length; i++) {
				let a = Sa[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? Sa[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => lo(e) - lo(t));
		if (Sa.length = r, Ca) {
			for (let e = 0; e < i.length; e++) Ca.push(i[e]);
			return;
		}
		for (Ca = i, wa = 0; wa < Ca.length; wa++) {
			let e = Ca[wa];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		Ca = null, wa = 0;
	}
}
var so = !1;
function co(e, t) {
	if (so) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(Sa);
	e(), so = !0;
	try {
		ao(void 0, t), oo(void 0, n, t);
	} finally {
		so = !1;
	}
}
var lo = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function uo(e) {
	try {
		for (xa = 0; xa < ba.length; xa++) {
			let e = ba[xa];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), ga(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; xa < ba.length; xa++) {
			let e = ba[xa];
			e && (e.flags &= -2);
		}
		xa = -1, ba.length = 0, oo(e), Ea = null, (ba.length || Sa.length) && uo(e);
	}
}
var fo = null, po = null;
function mo(e) {
	let t = fo;
	return fo = e, po = e && e.type.__scopeId || null, t;
}
function P(e, t = fo, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && du(-1);
		let i = mo(t), a = su.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = su.length; e > a; e--) lu();
			mo(i), r._d && du(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function F(e, t) {
	if (fo === null) return e;
	let n = md(fo), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let i = t[e], a = i[0], o = i[1], s = i[2], c = i[3] === void 0 ? E : i[3];
		a && (pe(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && ha(o), r.push({
			dir: a,
			instance: n,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function ho(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		o ? c.oldValue = o[s].value : r === "mounted" && c.oldValue !== void 0 && (c = D({}, c, { oldValue: void 0 }));
		let l = c.dir[r];
		l && (Tn(), _a(l, n, 8, [
			e.el,
			c,
			i,
			t
		]), En());
	}
}
function go(e, t, n = !1) {
	let r = td();
	if (r || gc) {
		let i = gc ? gc._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && pe(t) ? t.call(r && r.proxy) : t;
	}
}
var _o = /* @__PURE__ */ Symbol.for("v-scx"), vo = () => go(_o);
function yo(e, t) {
	return xo(e, null, t);
}
function bo(e, t, n) {
	return xo(e, t, n);
}
function xo(e, t, n = E) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = D({}, n), c = t && r || !t && a !== "post", l;
	if (sd) {
		if (a === "sync") {
			let e = vo();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = re, e.resume = re, e.pause = re, e;
		}
	}
	let u = ed, d;
	if (u && on() !== u.scope) {
		if (u.scope.active) {
			let e = u.scope.run(() => new an());
			e.run(() => sn(() => Promise.resolve().then(() => {
				u = null, d && (d.i = null);
			}))), s.onStop = () => e.stop();
		} else u = null;
	}
	s.call = (e, t, n) => _a(e, u, t, n);
	let f = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, bl(e, u && u.suspense);
	} : a !== "sync" && (f = !0, s.scheduler = (e, t) => {
		t ? e() : no(e);
	}), s.augmentJob = (e) => {
		d = e, t && (e.flags |= 4), f && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let p = ma(e, t, s);
	return sd && (l ? l.push(p) : c && p()), p;
}
var So = /* @__PURE__ */ Symbol("_vte"), Co = (e) => e.__isTeleport, wo = /* @__PURE__ */ Symbol("_leaveCb"), To = /* @__PURE__ */ Symbol("_enterCb");
function Eo() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Cs(() => {
		e.isMounted = !0;
	}), Ts(() => {
		e.isUnmounting = !0;
	}), e;
}
var es = [Function, Array], ts = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: es,
	onEnter: es,
	onAfterEnter: es,
	onEnterCancelled: es,
	onBeforeLeave: es,
	onLeave: es,
	onAfterLeave: es,
	onLeaveCancelled: es,
	onBeforeAppear: es,
	onAppear: es,
	onAfterAppear: es,
	onAppearCancelled: es
};
function ns(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== au) {
			t = n;
			break;
		}
	}
	return t;
}
var rs = {
	name: "BaseTransition",
	props: ts,
	setup(e, { slots: t }) {
		let n = td(), r = Eo();
		return () => {
			let i = t.default && ls(t.default(), !0), a = i && i.length ? ns(i) : n.subTree ? W() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ Ei(e), { mode: s } = o;
			if (r.isLeaving) return os(a);
			let c = ss(a);
			if (!c) return os(a);
			let l = as(c, o, r, n);
			c.type !== au && cs(c, l);
			let u = n.subTree && ss(n.subTree);
			if (u && u.type !== au && !mu(u, c) && us(n.subTree)) {
				let e = as(u, o, r, n);
				if (cs(u, e), s === "out-in" && c.type !== au) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, no(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, os(a);
				s === "in-out" && c.type !== au ? e.delayLeave = (t, n, i) => {
					let a = is(r, u);
					a[String(u.key)] = u, t[wo] = () => {
						n(), t[wo] = void 0, delete l.delayedLeave, delete e.delayLeave, u = void 0;
					}, l.delayedLeave = () => {
						i(), delete l.delayedLeave, delete e.delayLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function is(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function as(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: d, onLeave: f, onAfterLeave: p, onLeaveCancelled: m, onBeforeAppear: h, onAppear: g, onAfterAppear: _, onAppearCancelled: v } = t, y = String(e.key), b = is(n, e), x = (e, t) => {
		e && _a(e, r, 9, t);
	}, S = (e, t) => {
		let n = t[1];
		x(e, t), k(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, C = {
		mode: a,
		persisted: o,
		beforeEnter(t) {
			let r = s;
			if (!n.isMounted) {
				if (i) r = h || s;
				else return;
			}
			t[wo] && t[wo](!0);
			let a = b[y];
			if (a && mu(e, a)) {
				let e = a.el[wo];
				if (!e) {
					let t = us(a);
					e = t && t.el[wo];
				}
				e && e();
			}
			x(r, [t]);
		},
		enter(e) {
			if (e[wo]) {
				C.delayedLeave && C.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = g || c, r = _ || l, a = v || u;
				else return;
			}
			let o = !1;
			e[To] = (t) => {
				o || (o = !0, x(t ? a : r, [e]), C.delayedLeave && C.delayedLeave(), e[To] = void 0);
			};
			let s = e[To].bind(null, !1);
			t ? S(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[To] && t[To](!0), n.isUnmounting) return r();
			x(d, [t]);
			let a = !1;
			t[wo] = (n) => {
				a || (a = !0, r(), x(n ? m : p, [t]), t[wo] = void 0, b[i] === e && delete b[i]);
			};
			let o = t[wo].bind(null, !1);
			b[i] = e, f ? S(f, [t, o]) : o();
		},
		clone(e) {
			let i = as(e, t, n, r);
			return i.afterLeave = () => {
				C.afterLeave && C.afterLeave();
			}, i.delayLeave = (e, t, n) => {
				C.delayLeave ? C.delayLeave(e, t, n) : n();
			}, i.delayedLeave = () => {
				C.delayedLeave && C.delayedLeave();
			}, i;
		}
	};
	return C;
}
function os(e) {
	if (gs(e)) return e = _u(e), e.children = null, e;
}
function ss(e) {
	if (!gs(e)) return Co(e.type) && e.children ? ns(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && pe(n.default)) return n.default();
	}
}
function cs(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		cs(Co(n.type) && ss(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && cs(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === R && k(e.children)) {
		let n = Cc(e.children, !1);
		n && cs(n, t);
	}
}
function ls(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === R ? (o.patchFlag & 128 && i++, r = r.concat(ls(o.children, t, s))) : (t || o.type !== au) && r.push(s == null ? o : _u(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function us(e) {
	if (e.component) return us(e.component.subTree);
	if (e.type === R) {
		let t = k(e.children) && Cc(e.children, !1);
		return t ? us(t) : void 0;
	}
	if (e.type !== au) return e;
}
// @__NO_SIDE_EFFECTS__
function I(e, t) {
	return pe(e) ? /* @__PURE__ */ D({ name: e.name }, t, { setup: e }) : e;
}
function ds(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var fs = /* @__PURE__ */ new WeakMap();
function ps(e, t, n, r, i = !1) {
	if (k(e)) {
		e.forEach((e, a) => ps(e, t && (k(t) ? t[a] : t), n, r, i));
		return;
	}
	if (hs(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && ps(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? md(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === E ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ Ei(d), p = d === E ? ie : (e) => !ds(u, e) && O(f, e), m = (e, t) => !(t && ds(u, t));
	if (l != null && l !== c) {
		if (ms(t), me(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ ra(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (pe(c)) ga(c, s, 12, [o, u]);
	else {
		let t = me(c), r = /* @__PURE__ */ ra(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? p(c) ? d[c] : u[c] : m(c) || !e.k ? c.value : u[e.k];
					if (i) k(n) && se(n, a);
					else if (k(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], p(c) && (d[c] = u[c]);
					else {
						let t = [a];
						m(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, p(c) && (d[c] = o)) : r && (m(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), fs.delete(e);
				};
				t.id = -1, fs.set(e, t), bl(t, n);
			} else ms(e), s();
		}
	}
}
function ms(e) {
	let t = fs.get(e);
	t && (t.flags |= 8, fs.delete(e));
}
dt().requestIdleCallback, dt().cancelIdleCallback;
var hs = (e) => !!e.type.__asyncLoader, gs = (e) => e.type.__isKeepAlive, _s = {
	name: "KeepAlive",
	__isKeepAlive: !0,
	props: {
		include: [
			String,
			RegExp,
			Array
		],
		exclude: [
			String,
			RegExp,
			Array
		],
		max: [String, Number]
	},
	setup(e, { slots: t }) {
		let n = td(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), bl(() => {
				a.isDeactivated = !1, a.a && ot(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && Cu(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = i.get(e.key == null ? e.type : e.key);
			if (!t || t.component !== e.component) return !1;
			let n = e.component;
			return eu(n.m), eu(n.a), l(e, f, null, 1, s), bl(() => {
				n.da && ot(n.da);
				let t = e.props && e.props.onVnodeUnmounted;
				t && Cu(t, n.parent, e), n.isDeactivated = !0;
			}, s), !0;
		};
		function p(e) {
			ys(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = hd(hs(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !mu(t, o)) ? p(t) : o && (o.key == null ? o.type : o.key) === e && (ys(o), t && ys(t)), i.delete(e), a.delete(e);
		}
		bo(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => vs(e, t)), t && m((e) => !vs(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			if (g != null) {
				if (nu(n.subTree.type)) {
					let e = () => {
						let e = bs(n.subTree);
						e.component && i.set(g, e);
					};
					n.subTree.suspense.pendingBranch ? bl(e, n.subTree.suspense) : e();
				} else i.set(g, bs(n.subTree));
			}
		};
		return Cs(_), ws(_), Ts(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = bs(t);
				if (e.type === i.type && e.key === i.key) {
					ys(i);
					let e = i.component.da;
					e && bl(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!pu(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = bs(r);
			if (s.type === au) return o = null, s;
			let c = s.type, l = hd(hs(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !vs(u, l)) || d && l && vs(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = _u(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && cs(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, nu(r.type) ? r : s;
		};
	}
};
function vs(e, t) {
	return k(e) ? e.some((e) => vs(e, t)) : me(e) ? e.split(",").includes(t) : fe(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function ys(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function bs(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function xs(e, t, n = ed, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Tn();
			let i = id(n), a = _a(t, n, e, r);
			return i(), En(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var Ss = (e) => (t, n = ed) => {
	sd && e !== "sp" || xs(e, (...e) => t(...e), n);
}, Cs = Ss("m"), ws = Ss("u"), Ts = Ss("bum"), Es = "components", ec = /* @__PURE__ */ Symbol.for("v-ndc");
function tc(e) {
	return me(e) ? nc(Es, e, !1) || e : e || ec;
}
function nc(e, t, n = !0, r = !1) {
	let i = fo || ed;
	if (i) {
		let n = i.type;
		if (e === Es) {
			let e = hd(n, !1);
			if (e && (e === t || e === et(t) || e === rt(et(t)))) return n;
		}
		let a = rc(i[e] || n[e], t) || rc(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function rc(e, t) {
	return e && (e[t] || e[et(t)] || e[rt(et(t))]);
}
function L(e, t, n, r) {
	let i, a = n && n[r], o = k(e);
	if (o || me(e)) {
		let n = o && /* @__PURE__ */ Si(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ wi(e), s = /* @__PURE__ */ Ci(e), e = fr(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? na(ta(e[n])) : ta(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (ge(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
function ic(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (k(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function ac(e, t, n, r, i, a) {
	if (n ??= {}, fo.ce || fo.parent && hs(fo.parent) && fo.parent.ce) {
		let e = a != null && n.key == null ? D({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), z(), V(R, null, [U("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = su.length, c;
	z();
	try {
		let i = o && oc(o(n)), s = n.key || a || i && i.key;
		c = V(R, { key: (s && !he(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = su.length; e > s; e--) lu();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function oc(e) {
	return e.some((e) => !pu(e) || !(e.type === au || e.type === R && !oc(e.children))) ? e : null;
}
var sc = (e) => e ? od(e) ? md(e) : sc(e.parent) : null, cc = /* @__PURE__ */ D(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => sc(e.parent),
	$root: (e) => sc(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => e.type,
	$forceUpdate: (e) => e.f ||= () => {
		no(e.update);
	},
	$nextTick: (e) => e.n ||= eo.bind(e.proxy),
	$watch: (e) => re
}), lc = (e, t) => e !== E && !e.__isScriptSetup && O(e, t), uc = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: r, data: i, props: a, accessCache: o, type: s, appContext: c } = e;
		if (t[0] !== "$") {
			let e = o[t];
			if (e !== void 0) switch (e) {
				case 1: return r[t];
				case 2: return i[t];
				case 4: return n[t];
				case 3: return a[t];
			}
			else if (lc(r, t)) return o[t] = 1, r[t];
			else if (O(a, t)) return o[t] = 3, a[t];
			else if (n !== E && O(n, t)) return o[t] = 4, n[t];
			else o[t] = 0;
		}
		let l = cc[t], u, d;
		if (l) return t === "$attrs" && lr(e.attrs, "get", ""), l(e);
		if ((u = s.__cssModules) && (u = u[t])) return u;
		if (n !== E && O(n, t)) return o[t] = 4, n[t];
		if (d = c.config.globalProperties, O(d, t)) return d[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return lc(i, t) ? (i[t] = n, !0) : O(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || lc(t, s) || O(a, s) || O(r, s) || O(cc, s) || O(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? O(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function dc(e) {
	return k(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function fc(e, t) {
	return !e || !t ? e || t : k(e) && k(t) ? e.concat(t) : D({}, dc(e), dc(t));
}
function pc() {
	return {
		app: null,
		config: {
			isNativeTag: ie,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var mc = 0;
function hc(e, t) {
	return function(n, r = null) {
		pe(n) || (n = D({}, n)), r != null && !ge(r) && (r = null);
		let i = pc(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: mc++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: _d,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && pe(e.install) ? (a.add(e), e.install(c, ...t)) : pe(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || U(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, md(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (_a(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = gc;
				gc = c;
				try {
					return e();
				} finally {
					gc = t;
				}
			}
		};
		return c;
	};
}
var gc = null;
function _c(e, t, n = E) {
	let r = td(), i = et(t), a = nt(t), o = vc(e, i), s = function(e) {
		return new sa(e);
	}((o, s) => {
		let c, l = E, u;
		return function(e, t) {
			return xo(e, null, { flush: "sync" });
		}(() => {
			let t = e[i];
			at(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!at(o, c) && !(l !== E && at(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), at(e, l) && (at(e, o) && !at(o, u) || f && l !== E && !at(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || E : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var vc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${et(t)}Modifiers`] || e[`${nt(t)}Modifiers`];
function yc(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || E, i = n, a = t.startsWith("update:"), o = a && vc(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => me(e) ? e.trim() : e)), o.number && (i = i.map(ct)));
	let s, c = r[s = it(t)] || r[s = it(et(t))];
	!c && a && (c = r[s = it(nt(t))]), c && _a(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, _a(l, e, 6, i);
	}
}
function bc(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (k(a) ? a.forEach((e) => o[e] = null) : D(o, a), ge(e) && r.set(e, o), o) : (ge(e) && r.set(e, null), null);
}
function xc(e, t) {
	return !e || !ae(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), O(e, t[0].toLowerCase() + t.slice(1)) || O(e, nt(t)) || O(e, t));
}
function Sc(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = mo(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = yu(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = yu(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : wc(s);
		}
	} catch (t) {
		su.length = 0, va(t, e, 1), _ = U(au);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(oe) && (v = Tc(v, a)), y = _u(y, v, !1, !0));
	}
	return n.dirs && (y = _u(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && cs(Co(y.type) && ss(y) || y, n.transition), _ = y, mo(g), _;
}
function Cc(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (pu(r)) {
			if (r.type !== au || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var wc = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || ae(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Tc = (e, t) => {
	let n = {};
	for (let r in e) oe(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function Ec(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? el(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (tl(o, r, n) && !xc(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || el(r, o, l) : !!o;
	return !1;
}
function el(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!O(e, a) || tl(t, e, a) && !xc(n, a)) return !0;
	}
	return !1;
}
function tl(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && ge(r) && ge(i) ? !wt(r, i) : r !== i;
}
function nl({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var rl = {}, il = () => Object.create(rl), al = (e) => Object.getPrototypeOf(e) === rl;
function ol(e, t, n, r = !1) {
	let i = {}, a = il();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), cl(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ function(e) {
		return xi(e, !1, ii, fi, hi);
	}(i) : e.type.props ? i : a, e.attrs = a;
}
function sl(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ Ei(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (xc(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (O(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = et(o);
						i[t] = ll(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		cl(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (O(t, a) || (r = nt(a)) !== a && O(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = ll(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && O(t, e) || (delete a[e], l = !0);
	}
	l && ur(e.attrs, "set", "");
}
function cl(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (Ce(c)) continue;
		let l = t[c], u;
		i && O(i, u = et(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : xc(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ Ei(n), r = s || E;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = ll(i, t, s, r[s], e, !O(r, s));
		}
	}
	return o;
}
function ll(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = O(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && pe(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = id(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === nt(n)) && (r = !0));
	}
	return r;
}
function ul(e, t, n = !1) {
	let r = t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [];
	if (!a) return ge(e) && r.set(e, ne), ne;
	if (k(a)) for (let e = 0; e < a.length; e++) {
		let t = et(a[e]);
		dl(t) && (o[t] = E);
	}
	else if (a) for (let e in a) {
		let t = et(e);
		if (dl(t)) {
			let n = a[e], r = o[t] = k(n) || pe(n) ? { type: n } : D({}, n), i = r.type, c = !1, l = !0;
			if (k(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = pe(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = pe(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || O(r, "default")) && s.push(t);
		}
	}
	let c = [o, s];
	return ge(e) && r.set(e, c), c;
}
function dl(e) {
	return e[0] !== "$" && !Ce(e);
}
var fl = (e) => e === "_" || e === "_ctx" || e === "$stable", pl = (e) => k(e) ? e.map(yu) : [yu(e)], ml = (e, t, n) => {
	if (t._n) return t;
	let r = P((...e) => pl(t(...e)), n);
	return r._c = !1, r;
}, hl = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (fl(n)) continue;
		let i = e[n];
		if (pe(i)) t[n] = ml(n, i, r);
		else if (i != null) {
			let e = pl(i);
			t[n] = () => e;
		}
	}
}, gl = (e, t) => {
	let n = pl(t);
	e.slots.default = () => n;
}, _l = (e, t, n) => {
	for (let r in t) (n || !fl(r)) && (e[r] = t[r]);
}, vl = (e, t, n) => {
	let r = e.slots = il();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (_l(r, t, n), n && st(r, "_", e, !0)) : hl(t, r);
	} else t && gl(e, t);
}, yl = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = E;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : _l(i, t, n) : (a = !t.$stable, hl(t, i)), o = t;
	} else t && (gl(e, t), o = { default: 1 });
	if (a) for (let e in i) !fl(e) && o[e] == null && delete i[e];
}, bl = function(e, t) {
	t && t.pendingBranch ? k(e) ? t.effects.push(...e) : t.effects.push(e) : io(e);
};
function xl(e, t) {
	let n = dt();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = re, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !mu(e, t) && (r = ge(e), de(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === ne && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case iu:
				g(e, t, n, r);
				break;
			case au:
				_(e, t, n, r);
				break;
			case ou:
				e ?? v(t, n, r, o);
				break;
			case R:
				ie(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? x(e, t, n, r, i, a, o, s, c) : d & 6 ? ae(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, ve);
		}
		u != null && i ? ps(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && ps(e.ref, null, a, e, !0);
	}, g = (e, t, n, i) => {
		if (e == null) r(t.el = s(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && l(n, t.children);
		}
	}, _ = (e, t, n, i) => {
		e == null ? r(t.el = c(t.children || ""), n, i) : t.el = e.el;
	}, v = (e, t, n, r) => {
		[e.el, e.anchor] = m(e.children, t, n, r, e.el, e.anchor);
	}, y = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = f(e), r(e, n, i), e = a;
		r(t, n, i);
	}, b = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, x = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) S(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), T(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, S = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && w(e.children, f, null, i, s, Sl(e, c), l, d), _ && ho(e, null, i, "created"), C(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !Ce(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Cu(p, i, e);
		}
		_ && ho(e, null, i, "beforeMount");
		let v = function(e, t) {
			return (!e || e && !e.pendingBranch) && t && !t.persisted;
		}(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[ru] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && bl(() => {
			try {
				p && Cu(p, i, e), v && g.enter(f), _ && ho(e, null, i, "mounted");
			} finally {}
		}, s);
	}, C = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || nu(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				C(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, w = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? bu(e[l]) : yu(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, T = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || E, m = t.props || E, h;
		if (n && Cl(n, !1), (h = m.onVnodeBeforeUpdate) && Cu(h, n, t, e), f && ho(t, e, n, "beforeUpdate"), n && Cl(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? ee(e.dynamicChildren, d, c, n, r, Sl(t, i), o) : s || O(e, t, c, null, n, r, Sl(t, i), o, !1), l > 0) {
			if (l & 16) te(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && te(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && bl(() => {
			h && Cu(h, n, t, e), f && ho(t, e, n, "updated");
		}, r);
	}, ee = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || tu(c), f = u && (c.type === R || !mu(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, te = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== E) for (let o in t) !Ce(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (Ce(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, ie = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), w(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ee(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && wl(e, t, !0)) : O(e, t, n, f, a, o, c, l, u);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : oe(t, n, r, i, a, o, c) : D(e, t, c);
	}, oe = (e, t, n, r, i, a, o) => {
		let s = e.component = Eu(e, r, i);
		if (gs(e) && (s.ctx.renderer = ve), cd(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, se, o, a), !e.el) {
				let r = s.subTree = U(au);
				_(null, r, t, n), e.placeholder = r.el;
			}
		} else se(s, e, t, n, i, a, o);
	}, D = (e, t, n) => {
		let r = t.component = e.component;
		if (Ec(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ce(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, se = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = El(e);
					if (n) {
						t && (t.el = c.el, ce(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? bl(t, i) : l());
							};
							t.flags = 48, bl(t, i);
						});
						return;
					}
				}
				let u = t, f;
				Cl(e, !1), t ? (t.el = c.el, ce(e, t, o)) : t = c, n && ot(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Cu(f, s, t, c), Cl(e, !0);
				let p = Sc(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || tu(m)), ge(m), e, i, a), t.el = p.el, u === null && nl(e, p.el), r && bl(r, i), (f = t.props && t.props.onVnodeUpdated) && bl(() => Cu(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = hs(t);
				if (Cl(e, !1), l && ot(l), !m && (o = c && c.onVnodeBeforeMount) && Cu(o, d, t), Cl(e, !0), s && be) {
					let t = () => {
						e.subTree = Sc(e), be(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = Sc(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && bl(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					bl(() => Cu(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && hs(d.vnode) && d.vnode.shapeFlag & 256) && e.a && bl(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new un(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => no(u), Cl(e, !0), l();
	}, ce = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, sl(e, t.props, r, n), yl(e, t.children, n), Tn(), ao(e), En();
	}, O = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				le(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				k(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && he(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? le(l, f, n, r, i, a, o, s, c) : he(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && w(f, n, r, i, a, o, s, c));
	}, k = (e, t, n, r, i, a, o, s, c) => {
		e ||= ne, t ||= ne;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? bu(t[f]) : yu(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? he(e, i, a, !0, !1, d) : w(t, n, r, i, a, o, s, c, d);
	}, le = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? bu(t[l]) : yu(t[l]);
			if (mu(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? bu(t[f]) : yu(t[f]);
			if (mu(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? bu(t[l]) : yu(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) de(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? bu(t[l]) : yu(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let _, v = 0, y = f - m + 1, b = !1, x = 0, S = Array(y);
			for (l = 0; l < y; l++) S[l] = 0;
			for (l = p; l <= d; l++) {
				let r = e[l], u;
				if (v >= y) de(r, i, a, !0);
				else {
					if (r.key != null) u = g.get(r.key);
					else for (_ = m; _ <= f; _++) if (S[_ - m] === 0 && mu(r, t[_])) {
						u = _;
						break;
					}
					u === void 0 ? de(r, i, a, !0) : (S[u - m] = l + 1, u >= x ? x = u : b = !0, h(r, t[u], n, null, i, a, o, s, c), v++);
				}
			}
			let C = b ? Tl(S) : ne;
			for (_ = C.length - 1, l = y - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || tu(f) : r;
				S[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : b && (_ < 0 || l !== C[_] ? ue(d, n, p, 2) : _--);
			}
		}
	}, ue = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ue(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, ve);
		else if (c === R) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) ue(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === ou) y(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[wo] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), bl(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[wo];
					s._isLeaving && s[wo](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, de = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Tn(), ps(s, null, n, e, !0), En()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !hs(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Cu(_, t, e), u & 6) me(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && ho(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ve, r) : l && !l.hasOnce && (a !== R || d > 0 && d & 64) ? he(l, t, n, !1, !0) : (a === R && d & 384 || !i && u & 16) && he(c, t, n), r && fe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && bl(() => {
			_ && Cu(_, t, e), h && ho(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, fe = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === R;
		if (o && !a) {
			pe(n, r);
			return;
		}
		if (t === ou) {
			b(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? us(e) : e, c = () => {
			o ? d(n) && pe(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, pe = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, me = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		eu(c), eu(l), r && ot(r), i.stop(), a ? (a.flags |= 8, de(o, e, t, n)) : o && (o.transition = e.vnode.transition, de(o, e, t, n)), s && bl(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, bl(u, t);
	}, he = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) de(e[o], t, n, r, i);
	}, ge = (e) => {
		if (e.shapeFlag & 6) return ge(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[So];
		return n ? f(n) : t;
	}, _e = (e, t, n) => {
		co(() => {
			e == null ? t._vnode && de(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Tu);
	}, ve = {
		p: h,
		um: de,
		m: ue,
		r: fe,
		mt: oe,
		mc: w,
		pc: O,
		pbc: ee,
		n: ge,
		o: e
	}, ye, be;
	return t && ([ye, be] = t(ve)), {
		render: _e,
		hydrate: ye,
		createApp: hc(_e, ye)
	};
}
function Sl({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Cl({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function wl(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (k(r) && k(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = bu(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && wl(t, a)), a.type === iu && (a.patchFlag === -1 && (a = i[e] = bu(a)), a.el = t.el), a.type === ou && (a = i[e] = bu(a), a.el = t.el, a.anchor = t.anchor), a.type === au && !a.el && (a.el = t.el);
	}
}
function Tl(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function El(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : El(t);
}
function eu(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function tu(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return tu(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? tu(n.activeBranch) : null;
}
var nu = (e) => e.__isSuspense, ru = /* @__PURE__ */ Symbol("_deferredEnter"), R = /* @__PURE__ */ Symbol.for("v-fgt"), iu = /* @__PURE__ */ Symbol.for("v-txt"), au = /* @__PURE__ */ Symbol.for("v-cmt"), ou = /* @__PURE__ */ Symbol.for("v-stc"), su = [], cu = null;
function z(e = !1) {
	su.push(cu = e ? null : []);
}
function lu() {
	su.pop(), cu = su[su.length - 1] || null;
}
var uu = 1;
function du(e, t = !1) {
	uu += e, e < 0 && cu && t && (cu.hasOnce = !0);
}
function fu(e) {
	return e.dynamicChildren = uu > 0 ? cu || ne : null, lu(), uu > 0 && cu && cu.push(e), e;
}
function B(e, t, n, r, i, a) {
	return fu(H(e, t, n, r, i, a, !0));
}
function V(e, t, n, r, i) {
	return fu(U(e, t, n, r, i, !0));
}
function pu(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function mu(e, t) {
	return e.type === t.type && e.key === t.key;
}
var hu = ({ key: e }) => e ?? null, gu = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : me(e) || /* @__PURE__ */ ra(e) || pe(e) ? {
	i: fo,
	r: e,
	k: t,
	f: !!n
} : e);
function H(e, t = null, n = null, r = 0, i = null, a = e === R ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && hu(t),
		ref: t && gu(t),
		scopeId: po,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: fo
	};
	return s ? (xu(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= me(n) ? 8 : 16), uu > 0 && !o && cu && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && cu.push(c), c;
}
var U = function(e, t = null, n = null, r = 0, i = null, a = !1) {
	var o;
	if (e && e !== ec || (e = au), pu(e)) {
		let r = _u(e, t, !0);
		if (n && xu(r, n), uu > 0 && !a && cu) {
			let t = r.shapeFlag & 6 ? cu.indexOf(e) : -1;
			t > -1 ? cu[t] = r : cu.push(r);
		}
		return r.patchFlag = -2, r;
	}
	if (o = e, pe(o) && "__vccOpts" in o && (e = e.__vccOpts), t) {
		t = function(e) {
			return e ? /* @__PURE__ */ Ti(e) ? D({}, e) : al(e) ? D({}, e[fd] || e) : e : null;
		}(t);
		let { class: e, style: n } = t;
		e && !me(e) && (t.class = A(e)), ge(n) && (/* @__PURE__ */ Ti(n) && !k(n) && (n = D({}, n)), t.style = ft(n));
	}
	let s = me(e) ? 1 : nu(e) ? 128 : Co(e) ? 64 : ge(e) ? 4 : pe(e) ? 2 : 0;
	return H(e, t, n, r, i, s, a, !0);
};
function _u(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Su(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && hu(l),
		ref: t && t.ref ? n && a ? k(a) ? a.concat(gu(t)) : [a, gu(t)] : gu(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== R ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && _u(e.ssContent),
		ssFallback: e.ssFallback && _u(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && cs(u, c.clone(u)), u;
}
function vu(e = " ", t = 0) {
	return U(iu, null, e, t);
}
function W(e = "", t = !1) {
	return t ? (z(), V(au, null, e)) : U(au, null, e);
}
function yu(e) {
	return e == null || typeof e == "boolean" ? U(au) : k(e) ? U(R, null, e.slice()) : pu(e) ? bu(e) : U(iu, null, String(e));
}
function bu(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : _u(e);
}
function xu(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (k(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), xu(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !al(t) ? t._ctx = fo : r === 3 && fo && (fo.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (pe(t)) {
		if (r & 65) {
			xu(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: fo
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [vu(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Su(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = A([t.class, r.class]));
		else if (e === "style") t.style = ft([t.style, r.style]);
		else if (ae(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(k(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !oe(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Cu(e, t, n, r = null) {
	_a(e, t, 7, [n, r]);
}
var wu = /* @__PURE__ */ pc(), Tu = 0;
function Eu(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || wu, a = {
		uid: Tu++,
		vnode: e,
		type: r,
		parent: t,
		appContext: i,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new an(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: t ? t.provides : Object.create(i.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: ul(r, i),
		emitsOptions: bc(r, i),
		emit: null,
		emitted: null,
		propsDefaults: E,
		inheritAttrs: r.inheritAttrs,
		ctx: E,
		data: E,
		props: E,
		attrs: E,
		slots: E,
		refs: E,
		setupState: E,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = yc.bind(null, a), e.ce && e.ce(a), a;
}
var ed = null, td = () => ed || fo, nd, rd;
{
	let e = dt(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	nd = t("__VUE_INSTANCE_SETTERS__", (e) => ed = e), rd = t("__VUE_SSR_SETTERS__", (e) => sd = e);
}
var id = (e) => {
	let t = ed;
	return nd(e), e.scope.on(), () => {
		e.scope.off(), nd(t);
	};
}, ad = () => {
	ed && ed.scope.off(), nd(null);
};
function od(e) {
	return e.vnode.shapeFlag & 4;
}
var sd = !1;
function cd(e, t = !1, n = !1) {
	t && rd(t);
	let { props: r, children: i } = e.vnode, a = od(e);
	ol(e, r, a, t), vl(e, i, n || t);
	let o = a ? ld(e, t) : void 0;
	return t && rd(!1), o;
}
function ld(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, uc);
	let { setup: r } = n;
	if (r) {
		Tn();
		let n = e.setupContext = r.length > 1 ? function(e) {
			return {
				attrs: new Proxy(e.attrs, pd),
				slots: e.slots,
				emit: e.emit,
				expose: (t) => {
					e.exposed = t || {};
				}
			};
		}(e) : null, i = id(e), a = ga(r, e, 0, [e.props, n]), o = _e(a);
		if (En(), i(), (o || e.sp) && !hs(e) && function(e) {
			e.ids = [
				e.ids[0] + e.ids[2]++ + "-",
				0,
				0
			];
		}(e), o) {
			if (a.then(ad, ad), t) return a.then((n) => {
				rd(!0);
				try {
					ud(e, n, t);
				} finally {
					rd(!1);
				}
			}).catch((t) => {
				va(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else ud(e, a, t);
	} else dd(e, t);
}
function ud(e, t, n) {
	pe(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ge(t) && (e.setupState = oa(t)), dd(e, n);
}
function dd(e, t, n) {
	let r = e.type;
	e.render ||= r.render || re;
}
var fd = /* @__PURE__ */ Symbol(), pd = { get(e, t) {
	return lr(e, "get", ""), t === fd ? e : e[t];
} };
function md(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(oa(ea(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in cc) return cc[n](e);
		},
		has(e, t) {
			return t in e || t in cc;
		}
	}) : e.proxy;
}
function hd(e, t = !0) {
	return pe(e) ? e.displayName || e.name : e.name || t && e.__name;
}
var G = (e, t) => /* @__PURE__ */ la(e, t, sd);
function gd(e, t, n) {
	try {
		du(-1);
		let r = arguments.length;
		return r === 2 ? ge(t) && !k(t) ? pu(t) ? U(e, null, [t]) : U(e, t) : U(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && pu(n) && (n = [n]), U(e, t, n));
	} finally {
		du(1);
	}
}
var _d = "3.5.48", vd = void 0, yd = typeof window < "u" && window.trustedTypes;
if (yd) try {
	vd = /* @__PURE__ */ yd.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var bd = vd ? (e) => vd.createHTML(e) : (e) => e, xd = "http://www.w3.org/2000/svg", Sd = "http://www.w3.org/1998/Math/MathML", Cd = typeof document < "u" ? document : null, wd = Cd && /* @__PURE__ */ Cd.createElement("template"), Td = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Cd.createElementNS(xd, e) : t === "mathml" ? Cd.createElementNS(Sd, e) : n ? Cd.createElement(e, { is: n }) : Cd.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Cd.createTextNode(e),
	createComment: (e) => Cd.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Cd.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			wd.innerHTML = bd(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = wd.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Ed = "transition", ef = "animation", tf = /* @__PURE__ */ Symbol("_vtc"), nf = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, rf = /* @__PURE__ */ D({}, ts, nf), af = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = rf, e))((e, { slots: t }) => gd(rs, cf(e), t)), of = (e, t = []) => {
	k(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, sf = (e) => e ? k(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function cf(e) {
	let t = {};
	for (let n in e) n in nf || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = lf(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: S = _, onAppear: C = v, onAppearCancelled: w = y } = t, T = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, ff(e, t ? u : s), ff(e, t ? l : o), n && n();
	}, ee = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, ff(e, d), ff(e, p), ff(e, f), t && t();
	}, te = (e) => (t, n) => {
		let i = e ? C : v, o = () => {
			t._enterResolve === o && T(t, e, n);
		};
		t._enterResolve = o, of(i, [t, o]), pf(() => {
			ff(t, e ? c : a), t._enterResolve === o && (df(t, e ? u : s), sf(i) || hf(t, r, h, o));
		});
	};
	return D(t, {
		onBeforeEnter(e) {
			of(_, [e]), df(e, a), df(e, o);
		},
		onBeforeAppear(e) {
			of(S, [e]), df(e, c), df(e, l);
		},
		onEnter: te(!1),
		onAppear: te(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && ee(e, t);
			};
			e._leaveResolve = n, df(e, d), e._enterCancelled ? (df(e, f), yf(e)) : (yf(e), df(e, f)), pf(() => {
				e._leaveResolve === n && (ff(e, d), df(e, p), sf(b) || hf(e, r, g, n));
			}), of(b, [e, n]);
		},
		onEnterCancelled(e) {
			T(e, !1, void 0, !0), of(y, [e]);
		},
		onAppearCancelled(e) {
			T(e, !0, void 0, !0), of(w, [e]);
		},
		onLeaveCancelled(e) {
			ee(e), of(x, [e]);
		}
	});
}
function lf(e) {
	if (e == null) return null;
	if (ge(e)) return [uf(e.enter), uf(e.leave)];
	{
		let t = uf(e);
		return [t, t];
	}
}
function uf(e) {
	return lt(e);
}
function df(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[tf] || (e[tf] = /* @__PURE__ */ new Set())).add(t);
}
function ff(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[tf];
	n && (n.delete(t), n.size || (e[tf] = void 0));
}
function pf(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var mf = 0;
function hf(e, t, n, r) {
	let i = e._endId = ++mf, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = gf(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function gf(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Ed}Delay`), a = r(`${Ed}Duration`), o = _f(i, a), s = r(`${ef}Delay`), c = r(`${ef}Duration`), l = _f(s, c), u = null, d = 0, f = 0;
	t === Ed ? o > 0 && (u = Ed, d = o, f = a.length) : t === ef ? l > 0 && (u = ef, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Ed : ef : null, f = u ? u === Ed ? a.length : c.length : 0);
	let p = u === Ed && /\b(?:transform|all)(?:,|$)/.test(r(`${Ed}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function _f(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => vf(t) + vf(e[n])));
}
function vf(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function yf(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
var bf = /* @__PURE__ */ Symbol("_vod"), xf = /* @__PURE__ */ Symbol("_vsh"), Sf = /* @__PURE__ */ Symbol(""), Cf = /(?:^|;)\s*display\s*:/;
function wf(e, t, n) {
	let r = e.style, i = me(n), a = !1;
	if (n && !i) {
		if (t) {
			if (me(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Ef(r, t, "");
			}
			else for (let e in t) n[e] ?? Ef(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Ef(r, i, "") : rp(e, i, !me(t) && t ? t[i] : void 0, o) || Ef(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Sf];
			e && (n += ";" + e), r.cssText = n, a = Cf.test(n);
		}
	} else t && e.removeAttribute("style");
	bf in e && (i && t === n || (e[bf] = a ? r.display : ""), e[xf] && (r.display = "none"));
}
var Tf = /\s*!important$/;
function Ef(e, t, n) {
	if (k(n)) n.forEach((n) => Ef(e, t, n));
	else if (n ??= "", t.startsWith("--")) Tf.test(n) ? e.setProperty(t, n.replace(Tf, ""), "important") : e.setProperty(t, n);
	else {
		let r = np(e, t);
		Tf.test(n) ? e.setProperty(nt(r), n.replace(Tf, ""), "important") : e[r] = n;
	}
}
var ep = [
	"Webkit",
	"Moz",
	"ms"
], tp = {};
function np(e, t) {
	let n = tp[t];
	if (n) return n;
	let r = et(t);
	if (r !== "filter" && r in e) return tp[t] = r;
	r = rt(r);
	for (let n = 0; n < ep.length; n++) {
		let i = ep[n] + r;
		if (i in e) return tp[t] = i;
	}
	return t;
}
function rp(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && me(r) && n === r;
}
var ip = "http://www.w3.org/1999/xlink";
function ap(e, t, n, r, i, a = vt(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(ip, t.slice(6, t.length)) : e.setAttributeNS(ip, t, n) : n == null || a && !yt(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : he(n) ? String(n) : n);
}
function op(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? bd(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = yt(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function sp(e, t, n, r) {
	e.addEventListener(t, n, r);
}
var cp = /* @__PURE__ */ Symbol("_vei");
function lp(e, t, n, r, i = null) {
	let a = e[cp] || (e[cp] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = fp(t);
		r ? sp(e, n, a[t] = gp(r, i), s) : o && (function(e, t, n, r) {
			e.removeEventListener(t, n, r);
		}(e, n, o, s), a[t] = void 0);
	}
}
var up = /(Once|Passive|Capture)$/, dp = /^on:?(?:Once|Passive|Capture)$/;
function fp(e) {
	let t, n;
	for (; (n = e.match(up)) && !dp.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : nt(e.slice(2)), t];
}
var pp = 0, mp = /* @__PURE__ */ Promise.resolve(), hp = () => pp ||= (mp.then(() => pp = 0), Date.now());
function gp(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (k(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && _a(e, t, 5, a);
			}
		} else _a(r, t, 5, [e]);
	};
	return n.value = e, n.attached = hp(), n;
}
var _p = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, vp = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? function(e, t, n) {
		let r = e[tf];
		r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
	}(e, r, o) : t === "style" ? wf(e, n, r) : ae(t) ? oe(t) || lp(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : yp(e, t, r, o)) ? (op(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || ap(e, t, r, o, a, t !== "value")) : e._isVueCE && (bp(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !me(r))) ? op(e, et(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), ap(e, t, r, o));
};
function yp(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && _p(t) && pe(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return _p(t) && me(n) ? !1 : t in e;
}
function bp(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = et(t);
	return Array.isArray(n) ? n.some((e) => et(e) === r) : Object.keys(n).some((e) => et(e) === r);
}
var xp = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return k(t) ? (e) => ot(t, e) : t;
};
function Sp(e) {
	e.target.composing = !0;
}
function Cp(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var wp = /* @__PURE__ */ Symbol("_assign"), Tp = /* @__PURE__ */ Symbol("_initialValue");
function Ep(e, t, n) {
	return t && (e = e.trim()), n && (e = ct(e)), e;
}
var em = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[Tp] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Tp] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[wp] = xp(i);
		let a = r || i.props && i.props.type === "number";
		sp(e, t ? "change" : "input", (t) => {
			t.target.composing || e[wp](Ep(e.value, n, a));
		}), (n || a) && sp(e, "change", () => {
			e.value = Ep(e.value, n, a);
		}), t || (sp(e, "compositionstart", Sp), sp(e, "compositionend", Cp), sp(e, "change", Cp));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[Tp];
		delete e[Tp], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[wp](Ep(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[wp] = xp(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ct(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, tm = {
	deep: !0,
	created(e, t, n) {
		e[wp] = xp(n), sp(e, "change", () => {
			let t = e._modelValue, n = om(e), r = e.checked, i = e[wp];
			if (k(t)) {
				let e = Tt(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (ue(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(sm(e, r));
		});
	},
	mounted: nm,
	beforeUpdate(e, t, n) {
		e[wp] = xp(n), nm(e, t, n);
	}
};
function nm(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (k(t)) i = Tt(t, r.props.value) > -1;
	else if (ue(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = wt(t, sm(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var rm = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, sp(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ct(om(e)) : om(e)), r = e.multiple, i = r ? ue(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? k(i) ? t.slice() : t : i];
			try {
				e[wp](i);
			} finally {
				eo(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[wp] = xp(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		am(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[wp] = xp(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && im(t, r[1], r[0]) || am(e, t, n);
	}
};
function im(e, t, n) {
	if (!n || k(e)) return wt(e, t);
	if (ue(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function am(e, t, n = !1) {
	let r = e.multiple, i = k(t);
	if (!r || i || ue(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = om(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : Tt(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ct(s));
			} else if (wt(om(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function om(e) {
	return "_value" in e ? e._value : e.value;
}
function sm(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var cm = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], lm = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => cm.some((n) => e[`${n}Key`] && !t.includes(n))
}, um = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = lm[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, dm = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, fm = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join("."), i = n[r];
	if (i) return i;
	let a = t.some((e) => e === "left" || e === "right");
	return n[r] = ((n) => {
		if (!("key" in n)) return a ? e(n) : void 0;
		let r = nt(n.key);
		if (t.some((e) => e === r || dm[e] === r)) return e(n);
	});
}, pm = /* @__PURE__ */ D({ patchProp: vp }, Td), mm, hm = ((...e) => {
	let t = (mm ||= function(e) {
		return xl(e);
	}(pm)).createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = me(e) ? document.querySelector(e) : e;
		if (!r) return;
		let i = t._component;
		pe(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, gm(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function gm(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
// i18n/en.json
var _m = {
	"app.name": "Advanced Preset",
	"carrier.reset": "The preset was updated; manual edits in “{name}” were reset.",
	"carrier.tavernHelper.reload": "Tavern Helper scripts of “{name}” were updated. Tavern Helper loads them after the page is reloaded; until then it keeps the previous scripts.",
	"carrier.tavernHelper.reloadNow": "Reload now",
	"quickReplies.conflict": "A Quick Reply set named “{name}” already exists and was not made by Advanced Preset, so the preset’s set of that name is not installed. Rename your set to use it.",
	"error.toolsUnsupported.mainApi": "Tool calling needs a Chat Completion API. Switch the API type, or pick a recommended configuration that does not use tool calling.",
	"error.toolsUnsupported.postProcessing": "Prompt post-processing “{value}” removes tool calls from the prompt. In API Connections, set Prompt Post-Processing to None or an option “with tools”, or pick a recommended configuration that does not use tool calling.",
	"error.toolsUnsupported.functionCalling": "This SillyTavern version only allows tool calling with “Enable function calling” on. Turn it on in AI Response Configuration, or pick a recommended configuration that does not use tool calling.",
	"error.toolsUnsupported.model": "SillyTavern reports that {target} does not support tool calling. If the model does support it, turn on “Assume tool support” in the connection settings; otherwise switch the transport or pick a recommended configuration that does not use tool calling.",
	"error.binding.profileMissing": "The connection profile of this binding no longer exists. Pick another profile in the binding, or turn on SillyTavern's Connection Manager extension.",
	"error.binding.textCompletion": "Connection profile “{name}” is not a Chat Completion profile. Advanced Preset only sends Chat Completion requests: pick another profile.",
	"error.binding.customConnection": "Connection profile “{name}” stores its own Custom connection, which Advanced Preset cannot use yet. Bind the model name instead, or use a profile without a stored Custom connection.",
	"error.binding.noModel": "This binding has no model name. Enter one, or bind the current connection.",
	"error.emptyTurn": "The model returned no story content.",
	"error.signatureFallback": "The current channel does not accept the selected thought signature, so the request was retried without it. Switch the thought signature channel in the configuration, or turn thought signatures off.",
	"update.reloading": "Advanced Preset was updated. Reloading…",
	"update.none": "Already up to date.",
	"update.forPreset": "“{name}” needs Advanced Preset {version} or newer. Updating Advanced Preset…",
	"update.failed": "Update failed: {error}",
	"common.add": "Add",
	"common.later": "Later",
	"common.cancel": "Cancel",
	"common.clear": "Clear",
	"common.close": "Close",
	"common.copy": "Copy",
	"common.delete": "Delete",
	"common.edit": "Edit",
	"common.install": "Install",
	"common.none": "None",
	"common.redo": "Redo",
	"common.rename": "Rename",
	"common.reset": "Reset",
	"common.save": "Save",
	"common.undo": "Undo",
	"banner.usesAp": "This preset uses Advanced Preset",
	"panel.enabled": "Enabled",
	"panel.open": "Open panel",
	"panel.noPreset": "No Advanced Preset selected",
	"panel.choosePreset": "Choose a preset",
	"settings.enable": "Enable Advanced Preset",
	"settings.preset": "Current preset",
	"settings.inactive": "None. Pick an “AP · …” preset under Chat Completion Presets.",
	"tab.presets": "Presets",
	"tab.config": "Config",
	"tab.modules": "Modules",
	"tab.writing": "Writing",
	"tab.memory": "Memory",
	"tab.storylines": "Storylines",
	"tab.debug": "Debug",
	"presets.importFile": "File",
	"presets.importUrl": "URL",
	"presets.checkUpdates": "Check for extension updates",
	"presets.installed": "Preset installed.",
	"presets.updated": "Preset updated.",
	"presets.update": "Update from source",
	"presets.export": "Export preset",
	"presets.invalid": "Not an Advanced Preset artifact.",
	"presets.tooNew": "This preset needs Advanced Preset {version} or newer, and Advanced Preset could not update itself to it. Update it in the Extensions panel and try again.",
	"presets.apUpdating": "Advanced Preset is updating itself for “{name}”; the preset is installed after the page reloads.",
	"presets.autoUpdated": "Updated to {version}.",
	"presets.backToBuiltin": "The extension now ships version {version} of this preset, newer than the copy you installed, so the built-in preset is used again.",
	"presets.noSource": "This preset has no update source.",
	"presets.none": "No presets yet.",
	"presets.source.builtin": "Built-in",
	"presets.source.installed": "Installed",
	"presets.source.dev": "Dev",
	"presets.templates": "Code",
	"presets.templates.help": "This preset contains templates: JavaScript that runs in your browser on every generation.",
	"appearance.title": "Appearance",
	"appearance.colors": "Colours",
	"appearance.colors.hint": "Overrides the preset’s primary and accent colours.",
	"appearance.primary": "Primary",
	"appearance.accent": "Accent",
	"appearance.collapseStages": "Collapse stages after generation",
	"appearance.annotations": "Show annotations",
	"appearance.annotations.hint": "Dashed underlines on annotated text; hover or tap to read the note.",
	"appearance.annotationColor": "Annotation underline",
	"appearance.language": "Interface language",
	"appearance.language.hint": "Language of the AP panel, its cards and the preset’s panel translations. Follows SillyTavern unless you pick one. Prompts sent to the model are not affected.",
	"appearance.language.auto": "Follow SillyTavern",
	"config.configuration": "Configuration",
	"config.recommended": "Recommended",
	"config.saved": "Saved",
	"config.saveAs": "Save as…",
	"config.overwrite": "Save changes",
	"config.reset": "Discard changes",
	"config.name": "Configuration name",
	"config.modified": "Modified",
	"config.connection": "Connection",
	"config.transport": "Transport",
	"config.workflow": "Workflow",
	"config.sampling": "Sampling",
	"config.forceTool": "Force tool call",
	"config.forceTool.hint": "Require the model to call the tool (tool_choice).",
	"config.parallelTools": "Parallel tool calls",
	"config.parallelTools.hint": "Let the model call several stage tools in one response.",
	"config.syntheticTurn": "Synthetic turn",
	"config.syntheticTurn.hint": "A fake earlier tool exchange that shows the model how the tools are used.",
	"config.thoughtSignature": "Thought signature",
	"config.thoughtSignature.hint": "Gemini: the thought signature attached to the synthetic turn. A signature only works on the backend that issued it, so pick where your requests really end up — whatever SillyTavern's connection or proxy says. Off sends skip_thought_signature_validator instead.",
	"config.openAiSignatures": "OR/CPA signatures",
	"config.openAiSignatures.hint": "Also send thought signatures on OpenAI-compatible connections: OpenRouter's reasoning_details and CLIProxyAPI's (Google's) extra_content. Only turn this on when such a connection really ends at Gemini — other endpoints may reject the extra fields.",
	"config.thoughtSignature.off": "Off",
	"config.thoughtSignature.vertex": "Vertex AI",
	"config.thoughtSignature.aistudio": "AI Studio",
	"config.streamToolArguments": "Stream tool arguments",
	"config.streamToolArguments.hint": "Gemini's generateContent API returns tool calls whole unless asked to stream their arguments; only Vertex AI (Gemini 3+) honours the request, AI Studio quietly ignores it. Auto asks on Vertex AI, custom generateContent endpoints and the Gemini API behind a reverse proxy; On asks on every Gemini-format connection.",
	"config.streamToolArguments.auto": "Auto",
	"config.streamToolArguments.on": "On",
	"config.streamToolArguments.off": "Off",
	"config.maxSteps": "Max steps",
	"config.assumeToolSupport": "Assume tool support",
	"config.assumeToolSupport.hint": "Skip SillyTavern’s check of the API source and model, which relies on the model list’s metadata and can miss models that do support tool calling. Only turn this on when the model really supports it; otherwise the request fails at the provider.",
	"config.finalFallback": "Plain-text fallback",
	"config.finalFallback.hint": "If no content stage arrives, use the model’s plain text as the reply.",
	"config.binding": "Binding",
	"config.binding.hint": "A binding pairs where requests go (SillyTavern's connection, a connection profile or a model name) with the transport settings below. The default binding is the connection as configured before; add bindings to run actors on other models with multi-model, or to switch models quickly.",
	"config.binding.default": "Default",
	"config.binding.add": "Add binding",
	"config.binding.newName": "Binding {n}",
	"config.binding.target": "Sends to",
	"config.binding.target.current": "Current",
	"config.binding.target.current.hint": "SillyTavern's current API connection, exactly as without bindings.",
	"config.binding.target.profile": "Profile",
	"config.binding.target.profile.hint": "A Chat Completion profile of SillyTavern's Connection Manager: its API, model, server URL, proxy, API key and prompt post-processing are used for these requests, without switching SillyTavern's connection. The profile's completion preset is not applied: sampling and prompts stay as Advanced Preset sets them.",
	"config.binding.target.model": "Model",
	"config.binding.target.model.hint": "SillyTavern's current API connection with another model name.",
	"config.binding.profile": "Connection profile",
	"config.binding.profile.hint": "Text Completion profiles are not listed: Advanced Preset only sends Chat Completion requests.",
	"config.binding.profile.missing": "(profile not found)",
	"config.binding.profile.none": "No Chat Completion connection profiles. Create one with SillyTavern's Connection Manager (API Connections → Connection Profile).",
	"config.binding.model": "Model name",
	"config.binding.model.hint": "The model id as the API expects it, e.g. what SillyTavern's model list shows for this source.",
	"config.binding.active": "Active binding",
	"config.binding.active.hint": "Binding every request uses.",
	"config.binding.active.multiModel": "Binding of requests outside the multi-model workflow (meta instruction replies, script calls). Story turns use the bindings set for each actor under Multi-model.",
	"multiModel.title": "Multi-model",
	"multiModel.hint": "Run the workflow's stages on the binding of the actor performing them. Consecutive stages of the same actor go out in one request; each request carries the earlier stages of the turn.",
	"multiModel.actor.hint": "Binding this actor's stages run on.",
	"multiModel.noBindings": "Only the default binding exists: add bindings under Connection to give actors their own models.",
	"transport.prefill": "Prefill",
	"transport.plaintext": "Plain text",
	"transport.structured": "Structured",
	"transport.tool-single": "Tool",
	"transport.tool-multi": "Multi-tool",
	"transport.prefill.hint": "The whole chat is rendered into one assistant prefill that the model continues.",
	"transport.plaintext.hint": "Stages are written as tagged plain text in one reply.",
	"transport.structured.hint": "The reply is a JSON object (json_schema) with one field per stage.",
	"transport.tool-single.hint": "One tool call carries every stage as arguments.",
	"transport.tool-multi.hint": "One tool per stage, called step by step.",
	"sampling.temperature": "Temperature",
	"sampling.top_p": "Top P",
	"sampling.top_k": "Top K",
	"sampling.min_p": "Min P",
	"sampling.top_a": "Top A",
	"sampling.frequency_penalty": "Frequency penalty",
	"sampling.presence_penalty": "Presence penalty",
	"sampling.repetition_penalty": "Repetition penalty",
	"sampling.openai_max_context": "Context size",
	"sampling.openai_max_tokens": "Max response tokens",
	"sampling.seed": "Seed",
	"sampling.stream_openai": "Streaming",
	"sampling.show_thoughts": "Show reasoning",
	"sampling.reasoning_effort": "Reasoning effort",
	"effort.auto": "Auto",
	"effort.min": "Minimum",
	"effort.low": "Low",
	"effort.medium": "Medium",
	"effort.high": "High",
	"effort.max": "Maximum",
	"modules.other": "Other",
	"modules.none": "This preset has no optional modules.",
	"writing.params": "Parameters",
	"writing.listPlaceholder": "Type an item, press Enter to add",
	"writing.actors": "Names & prefixes",
	"writing.actorName": "Name · {actor}",
	"writing.actorPrefix": "Prefix",
	"writing.tokenSaving": "Token saving",
	"writing.tokenSaving.hint": "Older turns are replaced by their synopsis; older user messages are kept, truncated or removed.",
	"writing.keepFullTurns": "Full turns kept",
	"writing.keepFullTurns.hint": "Most recent assistant turns that stay verbatim.",
	"writing.truncateUserAfter": "Truncate user after",
	"writing.truncateUserAfter.hint": "Characters kept of older user messages (0 = never).",
	"writing.userInput": "Older user messages",
	"writing.userInput.hint": "What happens to user messages outside the full turns. Remove suits expansion-style writing, where the story (and its synopsis) already contains the input.",
	"writing.userInput.keep": "Keep",
	"writing.userInput.keep.hint": "Send them unchanged",
	"writing.userInput.truncate": "Truncate",
	"writing.userInput.truncate.hint": "Keep only the first characters",
	"writing.userInput.remove": "Remove",
	"writing.userInput.remove.hint": "Leave them out entirely",
	"writing.cache": "Cache optimization",
	"writing.cache.hint": "Sticky rendering: while the prompt cache may still hit, every history message keeps the rendering of the previous request (full text / synopsis, user message handling, structures carried in history, annotations); only new messages follow the rules. Everything is applied at once when the cache TTL has passed, the model or source changes, tools or schema change, the prompt before the history changes (e.g. world info activation), or too many requests were postponed.",
	"writing.cacheTtl": "Cache TTL (minutes)",
	"writing.cacheTtl.hint": "Counted from the last successful request; after that the cache is assumed gone. Match your provider (Claude: 5 by default, 60 with the 1-hour cache); 0 = no limit.",
	"writing.cacheMaxDeferred": "Max cache-protected turns",
	"writing.cacheMaxDeferred.hint": "How many requests a rendering change may be postponed before everything is applied at once. Higher means more cache hits but more history rendered by older rules; 0 = never postpone.",
	"writing.meta": "Meta instructions",
	"writing.meta.hint": "Out-of-story instructions to the narrator, starting with the trigger (e.g. @Freesia). When off, they are sent as ordinary story input.",
	"writing.recentCount": "Recent meta kept",
	"writing.recentCount.hint": "How many earlier meta instructions stay visible to the model.",
	"memory.chat": "Chat memory",
	"memory.chat.hint": "Lives in this chat; rolls back with deletes, regenerations and swipes.",
	"memory.global": "Global memory",
	"memory.global.hint": "Shared by every chat using this preset. Entries written by a reply follow it: deleting, regenerating or swiping the reply away revokes them, selecting it again restores them.",
	"memory.recap": "Recap",
	"memory.recap.hint": "Summary that replaces the history it covers.",
	"memory.recap.empty": "No recap yet",
	"memory.key": "Title",
	"memory.content": "Content",
	"memory.empty": "Empty",
	"memory.deleted": "Deleted",
	"memory.noChat": "Open a chat first.",
	"cards.impersonate": "Suggested reply",
	"cards.fillInput": "Use",
	"cards.options": "Options",
	"cards.optionHint": "Click to fill · Ctrl/⌘-click to send",
	"cards.synopsis.edit": "Edit synopsis",
	"cards.synopsis.time": "Time",
	"cards.synopsis.location": "Location",
	"cards.synopsis.event": "Event",
	"cards.synopsis.summary": "Summary",
	"cards.synopsis.keys": "Ctrl+Enter to save · Esc to cancel",
	"cards.status.edit": "Edit status bar",
	"cards.status.date": "Date",
	"cards.status.weekday": "Weekday",
	"cards.status.time": "Time",
	"cards.status.location": "Location",
	"cards.status.weather": "Weather",
	"cards.status.keys": "Enter to save · Esc to cancel",
	"cards.recap": "Recap",
	"stages.requests": "{n} request(s)",
	"stages.revertDraft": "Show draft (before patches)",
	"stages.reapplyPatches": "Re-apply patches",
	"stages.waiting": "Preparing…",
	"stage.pending": "Waiting",
	"stage.streaming": "Writing…",
	"stage.done": "Empty",
	"stage.missing": "Not produced",
	"stage.interrupted": "Interrupted",
	"patch.not-found": "Not found",
	"patch.ambiguous": "Multiple matches",
	"patch.empty": "Empty patch",
	"debug.dev": "Dev source",
	"debug.dev.hint": "Run `ap dev` in a preset repo and enter its URL; the preset reloads on every build.",
	"debug.dev.url": "Server URL",
	"debug.dev.off": "Off",
	"debug.dev.connecting": "Connecting",
	"debug.dev.online": "Online",
	"debug.dev.error": "Unreachable",
	"debug.cached": "{n} cached",
	"debug.cache.kept": "Cache: previous rendering kept",
	"debug.cache.flush.first": "Cache: first request",
	"debug.cache.flush.ttl": "Cache: expired, flushed",
	"debug.cache.flush.model": "Cache: model / source changed, flushed",
	"debug.cache.flush.tools": "Cache: tools / schema changed, flushed",
	"debug.cache.flush.prompt": "Cache: prompt before history changed, flushed",
	"debug.cache.flush.turns": "Cache: deferral limit reached, flushed",
	"debug.cache.stats": "{sticky} kept · {fresh} rendered by rules",
	"debug.cache.postponed": "{n} change(s) postponed (round {d}/{max})",
	"debug.cache.unmatched": "{n} not located",
	"debug.assembly": "Last assembly",
	"debug.noAssembly": "Nothing assembled yet.",
	"debug.emptyRegion": "Empty",
	"debug.input.wrap": "Input wrapped",
	"debug.input.extract": "Input extracted",
	"debug.input.none": "Input not shaped",
	"debug.requests": "Requests",
	"debug.noRequests": "No requests yet.",
	"debug.request": "Request",
	"debug.response": "Response",
	"debug.error": "Error",
	"debug.log": "Log",
	"debug.noLog": "Empty",
	"debug.annotations": "Orphaned annotations and speech lines",
	"debug.annotations.hint": "Annotations and speech lines whose text can no longer be found in the message (after edits). They are kept but not shown.",
	"debug.noOrphans": "None in this chat.",
	"debug.orphanSpeech": "Speech",
	"um.title": "My modules",
	"um.help": "Add your own prompts at the insertion points this preset offers. They are stored locally and survive preset updates. When the preset offers templates, a new module can start from one. Presets may also ship modules; they are yours to edit like any other. When exporting a preset you can choose which modules go with it.",
	"um.noPoints": "This preset offers no insertion points.",
	"um.new": "New module",
	"um.newName": "My module {n}",
	"um.startFrom": "Start from",
	"um.blank": "Blank module",
	"um.blank.desc": "Write your own from scratch.",
	"um.untitled": "Untitled module",
	"um.copyName": "{name} copy",
	"um.import": "Import",
	"um.exportAll": "Export all",
	"um.export": "Export",
	"um.duplicate": "Duplicate",
	"um.confirmDelete": "Confirm delete",
	"um.back": "Back",
	"um.reorder": "Drag to reorder",
	"um.grp.new": "New group",
	"um.grp.newName": "Group {n}",
	"um.grp.untitled": "Untitled group",
	"um.grp.name": "Group name",
	"um.grp.reorder": "Drag to reorder groups",
	"um.grp.collapse": "Collapse",
	"um.grp.expand": "Expand",
	"um.grp.count": "{n} module(s)",
	"um.grp.single": "Single choice: at most one module on (click for multiple)",
	"um.grp.multi": "Multiple choice: any modules on (click for single)",
	"um.grp.radioOn": "Use this one",
	"um.grp.radioOff": "Switch off",
	"um.grp.addModule": "New module in this group",
	"um.grp.export": "Export group",
	"um.grp.delete": "Delete group",
	"um.grp.deleteAsk": "Delete this group and its {n} module(s)?",
	"um.grp.keepModules": "Keep modules",
	"um.grp.deleteModules": "Delete modules too",
	"um.grp.empty": "Drag modules here",
	"um.grp.dropOut": "Drop here to take it out of its group",
	"um.grp.none": "No group",
	"um.grp.switch": "Whole group on / off: {name}",
	"um.grp.moveTo": "Move to group",
	"um.noEntries": "No content",
	"um.name": "Module name",
	"um.imported": "Imported {n} module(s).",
	"um.importedGroups": "Imported {n} module(s) in {groups} group(s).",
	"um.importedMissing": "{missing} of them refer to insertion points or variables that no longer exist.",
	"um.importFailed": "Import failed: {error}",
	"um.lostHint": "No longer in the preset: {points}. That part is skipped.",
	"um.lostAfterUpdate": "After the preset update, some insertion points or variables of these modules no longer exist: {names}",
	"um.bundled.conflictTitle": "Modules in the preset were updated",
	"um.bundled.conflictBody": "“{name}” updated these modules it ships, and your copies differ from the new versions. Checked modules are replaced with the preset's version (their on / off state is kept); unchecked ones keep your version.",
	"um.bundled.modified": "(edited by you)",
	"um.bundled.unmodified": "(not edited)",
	"um.bundled.apply": "Apply",
	"um.bundled.keepAll": "Keep all mine",
	"um.bundled.added": "Added {n} modules from the preset: {names}",
	"um.bundled.exportTitle": "Export “{name}”",
	"um.bundled.exportBody": "Choose which of your modules to export with the preset. Whoever installs it gets them in their “My modules”.",
	"um.bundled.disabled": "(off)",
	"um.bundled.export": "Export",
	"um.content": "Content",
	"um.content.help": "Pick an insertion point and write the prompt. {{ap::…}} macros and directives such as <!-- @if condition --> … <!-- @end -->, <!-- @as assistant --> or <!-- @template --> … <!-- @end --> (EJS templates: JavaScript that can read params, gen, vars and other variables) work here; <!--# … --> is a note that is never sent (it may span lines). The role follows the point's region unless set.",
	"um.point": "Insertion point",
	"um.pointMissing": "{id} (missing)",
	"um.pointLost": "The preset removed this insertion point; this content is skipped.",
	"um.bv": "Build variables",
	"um.bv.help": "Add to variables the preset reads in its prompts, such as planning points. Text is appended, list items are added and keys are set. Your keys override the preset's; an empty value removes the preset's entry.",
	"um.bv.add": "Update variable",
	"um.bv.lost": "The preset no longer has this variable (or changed its type); this update is skipped.",
	"um.bv.append": "Text to append…",
	"um.bv.item": "Item",
	"um.bv.key": "Key",
	"um.bv.value": "Value",
	"um.bv.removes": "Empty: remove this entry",
	"um.bv.addKey": "Add key",
	"um.bv.addItem": "Add item",
	"um.role": "Role",
	"um.role.merge": "Region role",
	"um.role.system": "System",
	"um.role.user": "User",
	"um.role.assistant": "Assistant",
	"um.removeEntry": "Remove",
	"um.addEntry": "Add insertion point",
	"um.text.placeholder": "Prompt to insert…",
	"um.lineError": "Line {line}: {message}",
	"um.trigger": "Trigger",
	"um.trigger.help": "Without conditions the module is always active. Keyword conditions look at this turn's input or recent messages, ignoring case; regular expressions are supported.",
	"um.always": "Always active",
	"um.addRule": "Add condition",
	"um.removeRule": "Remove condition",
	"um.subject": "Condition",
	"um.match.all": "Match all",
	"um.match.any": "Match any",
	"um.match.allJoin": "and",
	"um.match.anyJoin": "or",
	"um.or": " / ",
	"um.boolDesc": "{label}: {value}",
	"um.op.on": "Yes",
	"um.op.off": "No",
	"um.op.module.on": "On",
	"um.op.module.off": "Off",
	"um.op.list.on": "Has items",
	"um.op.list.off": "Empty",
	"um.op.in": "is",
	"um.op.notIn": "is not",
	"um.keyword": "Keywords",
	"um.expr": "Expression",
	"um.kw.input": "This input",
	"um.kw.recent": "Recent",
	"um.kw.recentN": "Last {n} messages",
	"um.kw.messages": "messages",
	"um.kw.any": "contains any",
	"um.kw.none": "contains none",
	"um.kw.placeholder": "Type a keyword, press Enter",
	"um.kw.regexPlaceholder": "Type a regular expression, press Enter",
	"um.kw.regex": "Regular expressions",
	"um.group.chat": "Chat",
	"um.group.generation": "This generation",
	"um.group.preset": "Preset & configuration",
	"um.group.advanced": "Advanced",
	"um.var.style": "Prompt style",
	"um.style.dialogue": "Dialogue",
	"um.style.imperative": "Imperative",
	"um.var.origin": "Origin",
	"um.origin.story": "Story",
	"um.origin.task": "Task",
	"um.var.genType": "Generation type",
	"um.genType.normal": "Normal",
	"um.genType.regenerate": "Regenerate",
	"um.genType.swipe": "Swipe",
	"um.genType.continue": "Continue",
	"um.genType.quiet": "Quiet",
	"um.genType.impersonate": "Impersonate",
	"um.var.metaPresent": "Has meta instruction",
	"um.var.metaPure": "Meta instruction only",
	"um.var.group": "Group chat",
	"um.var.hasChat": "Has chat memory",
	"um.var.hasGlobal": "Has global memory",
	"um.var.recap": "Has recap",
	"um.var.inputShaped": "Input shaped",
	"um.var.imageOn": "Image generation on",
	"um.var.speechOn": "Speech synthesis on",
	"um.var.module": "Module",
	"um.var.param": "Parameter",
	"um.var.flag": "Regex flag",
	"trust.presetTitle": "This preset contains executable code",
	"trust.modulesTitle": "These modules contain executable code",
	"trust.preset": "“{name}”",
	"trust.modules": "This file ({n} module(s))",
	"trust.body": "{what} contains {n} template(s). Templates are JavaScript that runs in your browser on every generation, with the same access to SillyTavern as an extension (your chats, settings and API connections).",
	"trust.risk": "Only continue if you trust where this file comes from. The code:",
	"trust.install": "Trust and install",
	"trust.import": "Trust and import",
	"trust.declined": "Cancelled: the code was not trusted.",
	"warn.template": "A template failed and was left out of the prompt: {error}",
	"common.listSeparator": ", ",
	"trust.qrTitle": "This preset runs quick replies by itself",
	"trust.qrBody": "“{name}” brings {n} quick reply(ies) that run without a click (on startup, on new messages, from world info …). Their commands (STscript) can send messages and change your chats and settings like any Quick Reply.",
	"trust.uiTitle": "This preset brings custom UI components",
	"trust.uiBody": "“{name}” brings its own card components for {n} structure(s) ({list}), shown in chat messages. Components are code shipped with the preset (EJS templates or JavaScript modules); they run in your browser with the same permissions as the extension (your chats, settings and API connections).",
	"trust.uiRisk": "Only enable them if you trust where the preset comes from. Without enabling, the components stay hidden; you can turn them on later under Config → Custom UI. The code:",
	"trust.enableUi": "Trust and enable",
	"trust.notNow": "Not now",
	"config.customUi": "Custom UI",
	"config.customUi.hint": "The preset brings its own card components for these structures. Components are code shipped with the preset and only show once enabled; an update that changes their code asks again.",
	"config.customUi.enable": "Enable custom UI",
	"config.customUi.template": "Template",
	"config.customUi.module": "Module",
	"config.customUi.top": "Message top",
	"config.customUi.bottom": "Message bottom",
	"config.customUi.changed": "The component code changed; enable it again.",
	"cards.custom.error": "Component error: {error}",
	"storylines.help": "#name — write the side story “name” (no tag: the main storyline)\n# — continue the most recent side story\n#? — a new side story the AI names\n#ifName, #if? — an if-line, an alternate “what if” (hidden from the others by default)\n#@name, #@, #@? — hide the storyline from the others\n#!name, #!, #!? — make it the main storyline once the reply arrives\n\nNo space is needed before #, except after a Latin letter or digit. Expand a storyline for its toolbar; click a message to jump to it.",
	"storylines.count": "{n} storylines",
	"storylines.enabled": "Storylines",
	"storylines.config.hint": "When off, #tags are sent as plain text and the history keeps its order.",
	"storylines.freezeVariables": "Block side-story variable updates",
	"storylines.freezeVariables.hint": "On blocked turns MVU does not run update commands, and Tavern Helper chat variables and the variables of the turn's messages are restored to the state the turn started from, so side stories never change the main storyline's state. Presets read this as storyline.frozen and tell the AI not to update state.",
	"storylines.freeze.all": "All",
	"storylines.freeze.all.hint": "Every storyline other than the main one",
	"storylines.freeze.if": "If-lines",
	"storylines.freeze.if.hint": "Only if-lines",
	"storylines.freeze.off": "Off",
	"storylines.freeze.off.hint": "Variables update on every storyline",
	"storylines.main": "Main storyline",
	"storylines.mainNamed": "Main · {name}",
	"storylines.current": "Current",
	"storylines.ifLine": "if-line",
	"storylines.ifLine.toggle": "If-line",
	"storylines.visible.toggle": "Visible to other storylines",
	"storylines.hidden": "Hidden",
	"storylines.floors": "{n} messages",
	"storylines.empty": "No messages yet.",
	"storylines.jump": "Jump to this message",
	"storylines.user": "Input",
	"storylines.narrator": "Reply",
	"storylines.makeMain": "Make main",
	"storylines.renameTitle": "Rename “{name}”",
	"storylines.nameMain": "Name the main storyline",
	"storylines.nameMain.hint": "When another storyline becomes the main one, the current main storyline stays as a side story with this name.",
	"storylines.openTab": "Open the storylines panel",
	"storylines.switch": "Switch",
	"storylines.switchTitle": "Make “{name}” the main storyline",
	"storylines.askOldMain": "The current main storyline has no name yet. Name it; it stays as a side story with this name:",
	"storylines.switched": "The main storyline is now “{name}”.",
	"storylines.nameTaken": "A storyline named “{name}” already exists.",
	"storylines.invalidName": "Storyline names can't be empty, contain spaces or #, start with ! or ?, or be longer than 64 characters.",
	"storylines.noRecent": "There is no other storyline before this input: it continues the main storyline.",
	"storylines.fallback.side": "Side-story",
	"storylines.fallback.if": "If-line",
	"storylines.fallback.main": "Previous-main",
	"storylines.switchFailed": "Could not make “{name}” the main storyline; the reply stays on that storyline.",
	"storylines.unnamed": "Unnamed",
	"presetFile.installer": "Include the Advanced Preset installer",
	"presetFile.installerHint": "The file can be imported as an ordinary SillyTavern preset. Without Advanced Preset, the installer offers to install it.",
	"presetFile.adopted": "Set up from the imported preset “{file}”: now “{carrier}”.",
	"tab.media": "Media",
	"media.cors": "CORS proxy",
	"media.cors.auto": "Auto",
	"media.cors.auto.hint": "Direct first; through the proxy when the browser blocks the request",
	"media.cors.on": "Always",
	"media.cors.on.hint": "Every request goes through the proxy",
	"media.cors.off": "Off",
	"media.cors.off.hint": "Direct requests only",
	"media.proxy": "Proxy",
	"media.proxy.host.st": "SillyTavern’s /proxy (needs enableCorsProxy: true in config.yaml)",
	"media.proxy.host.tt": "TauriTavern’s /proxy (dev builds)",
	"media.proxy.custom": "Custom",
	"media.proxy.custom.hint": "A compatible public CORS proxy",
	"media.proxy.url": "Proxy URL",
	"media.connection": "Connection",
	"media.noConnection": "No connection yet.",
	"media.addConnection": "Add connection",
	"media.connection.default": "Connection {n}",
	"media.connection.copyName": "{name} (copy)",
	"media.advanced": "Advanced",
	"media.headers": "Request headers",
	"media.headers.hint": "Added to or overriding the built-in headers. An empty value removes a header.",
	"media.headers.name": "Header",
	"media.headers.value": "Value",
	"media.body": "Request body",
	"media.body.hint": "JSON object merged into the built-in request body; null removes a field.",
	"media.auto": "Generate automatically",
	"media.baseUrl": "Base URL",
	"media.apiKey": "API key",
	"media.model": "Model",
	"media.api.openai": "OpenAI",
	"media.api.gemini": "Gemini",
	"media.api.novelai": "NovelAI",
	"media.api.fish": "Fish Audio",
	"media.api.elevenlabs": "ElevenLabs",
	"media.api.minimax": "MiniMax",
	"media.api.deepseek": "DeepSeek",
	"media.api.openrouter": "OpenRouter",
	"media.speech.openrouterModel": "What the model can do (inline tags, voice cloning, default voices) follows the provider in its id, e.g. elevenlabs/eleven-v3 or fish-audio/s2.1-pro. Voices are listed per model.",
	"media.image": "Image generation",
	"media.image.auto.hint": "Off: images are generated when you click Generate.",
	"media.image.api": "API",
	"media.image.promptType": "Prompt type",
	"media.image.promptType.tags": "Tags",
	"media.image.promptType.tags.hint": "Comma-separated Danbooru-style tags (NovelAI and similar)",
	"media.image.promptType.description": "Description",
	"media.image.promptType.description.hint": "One paragraph describing the image in English (SD, Midjourney and similar)",
	"media.image.promptType.instruction": "Instruction",
	"media.image.promptType.instruction.hint": "Direct requirements in natural language, any language (multimodal models such as GPT Image, Nano Banana)",
	"media.image.refs.global": "Global",
	"media.image.style": "Style prompt",
	"media.image.style.hint": "Appended to every image prompt. The preset is told a style is set, so the AI leaves style out.",
	"media.image.style.nl": "e.g. Soft watercolor illustration, muted palette",
	"media.image.style.tags": "e.g. watercolor, pastel colors, soft lighting",
	"media.image.negative": "Negative prompt",
	"media.image.negative.placeholder": "e.g. lowres, bad anatomy, watermark",
	"media.image.nsfwBlock": "Block NSFW",
	"media.image.nsfwBlock.hint": "The AI writes no image prompts for NSFW scenes.",
	"media.image.refs": "Reference images",
	"media.image.refs.hint": "The AI can pick these by id to keep characters and style consistent. Images of a character card are only used in its chats.",
	"media.image.refs.description": "What it shows",
	"media.image.refs.add": "Add images",
	"media.image.geminiEndpoint": "API",
	"media.scope.toggle": "{current} · click: {next}",
	"media.speech": "Speech synthesis",
	"media.speech.narrator": "Voice narration",
	"media.speech.narrator.hint": "Text outside character lines is read by the narrator voice.",
	"media.speech.auto.hint": "Off: audio is generated when you play it.",
	"media.speech.api": "API",
	"media.speech.narratorVoice": "Narrator voice",
	"media.speech.bindings": "Character voices",
	"media.speech.bindings.hint": "Story characters and their voices, for every chat or for one character card. The AI is given the names that apply to the current chat; a character without a voice asks for one before speaking.",
	"media.speech.character": "Character",
	"media.speech.addBinding": "Add character",
	"media.speech.providerDefault": "Provider default",
	"media.speech.global": "Global",
	"media.speech.scope": "Applies to",
	"media.speech.ask": "Voice for {name}",
	"media.speech.voiceId": "Voice ID",
	"media.speech.voiceSearch": "Voice ID or search",
	"media.speech.search.none": "No voices found.",
	"media.speech.clone": "Reference audio",
	"media.speech.clone.text": "Transcript of the reference audio",
	"media.speech.clone.consent": "Add consent recording",
	"media.speech.clone.consentSet": "Consent recording added",
	"media.speech.test": "Listen",
	"media.speech.sample": "Hello! This is how I sound.",
	"media.speech.narration": "Narration",
	"media.speech.lines": "Lines",
	"media.speech.play": "Play",
	"media.speech.pause": "Pause",
	"media.speech.stop": "Stop",
	"media.speech.generateAll": "Generate all",
	"media.speech.download": "Download audio",
	"media.speech.regenerateLine": "Regenerate this line",
	"media.speech.deleteLine": "Delete this line's audio",
	"media.speech.regenerateAll": "Regenerate all",
	"media.speech.deleteAll": "Delete audio",
	"media.speech.panel.open": "Speech panel",
	"media.speech.panel.title": "Speech",
	"media.speech.panel.off": "Speech synthesis is off.",
	"media.speech.panel.empty": "Nothing to speak.",
	"media.speech.panel.playAll": "Play all",
	"media.speech.panel.count": "{n} segments",
	"media.speech.panel.tags": "Inline tags",
	"media.speech.panel.voice": "Voice",
	"media.speech.panel.noVoice": "No voice",
	"media.speech.panel.text": "Text spoken for {who}",
	"media.speech.panel.edited": "Edited",
	"media.speech.panel.save": "Save",
	"media.speech.panel.revert": "Revert",
	"media.speech.panel.generate": "Generate",
	"media.speech.state.none": "Not generated",
	"media.speech.state.loading": "Generating",
	"media.speech.state.ready": "Generated",
	"media.speech.state.error": "Failed",
	"media.speech.state.playing": "Playing",
	"media.image.view": "View full size",
	"media.image.generating": "Generating…",
	"media.image.previous": "Previous",
	"media.image.next": "Next",
	"media.image.prompt": "Prompt",
	"media.image.generate": "Generate",
	"media.image.retry": "Retry",
	"media.image.regenerate": "Regenerate",
	"media.image.openPanel": "Edit",
	"media.image.panel": "Image",
	"media.image.which": "Image",
	"media.image.nth": "Image {n}",
	"media.image.ratio": "Aspect ratio",
	"media.image.ratio.auto": "Auto",
	"media.image.caption": "Caption",
	"media.image.refs.unsupported": "This connection has no reference images.",
	"media.image.refs.empty": "No reference images in this chat.",
	"media.image.refs.unavailable": "Unavailable",
	"media.image.versions": "Versions",
	"media.image.versions.empty": "No images yet.",
	"media.image.show": "Show version {n}",
	"media.image.restore": "Revert",
	"media.image.saveGenerate": "Generate",
	"media.image.gone": "This image is no longer in the message.",
	"media.image.download": "Download",
	"media.error.proxy.disabled": "SillyTavern’s CORS proxy is off. Set enableCorsProxy: true in config.yaml and restart, or use a custom proxy.",
	"media.error.proxy.unsupported": "This TauriTavern version has no CORS proxy. Update TauriTavern or use a custom proxy.",
	"media.error.proxy.body": "SillyTavern’s CORS proxy only forwards JSON requests. Turn the proxy off for this API or use a custom proxy.",
	"media.error.proxy.noCustomUrl": "Enter the custom proxy URL in the Media tab.",
	"media.error.noConnection": "No image connection. Add one in the Media tab.",
	"media.error.network": "The request was blocked or the server could not be reached. Check the Base URL, or set the CORS proxy to Auto or Always.",
	"media.error.body": "Invalid request body override: {error}",
	"debug.images": "Generated images",
	"debug.images.hint": "Deletes stored images that no chat uses any more (deleted messages, swipes or chats). Every chat is scanned first.",
	"debug.images.clean": "Clean up unused images",
	"debug.images.confirm": "Scan all chats and delete generated images none of them uses? This cannot be undone.",
	"debug.images.scanning": "Scanning chats {done} / {total}",
	"debug.images.done": "Removed {removed} images; {kept} kept.",
	"debug.images.failed": "Nothing was deleted: {error}",
	"media.image.missing": "Image not found on this device"
}, vm = {
	"app.name": "Advanced Preset",
	"carrier.reset": "预设已更新，「{name}」中的手动修改已被重置。",
	"carrier.tavernHelper.reload": "「{name}」的酒馆助手脚本已更新。刷新页面后酒馆助手才会载入新脚本，在此之前仍使用旧脚本。",
	"carrier.tavernHelper.reloadNow": "立即刷新",
	"quickReplies.conflict": "已存在名为「{name}」的快速回复集且不是由 Advanced Preset 创建的，因此未安装预设中的同名快速回复集。将你的快速回复集改名后即可使用。",
	"error.toolsUnsupported.mainApi": "工具调用需要使用 Chat Completion API。请切换 API 类型，或选择不使用工具调用的推荐配置。",
	"error.toolsUnsupported.postProcessing": "提示词后处理「{value}」会从提示词中移除工具调用。请在 API 连接设置中把「提示词后处理」改为「未选择」或带「（含工具）」的选项，或选择不使用工具调用的推荐配置。",
	"error.toolsUnsupported.functionCalling": "当前版本的 SillyTavern 只在开启「启用函数调用」时允许工具调用。请在 AI 回复配置中开启它，或选择不使用工具调用的推荐配置。",
	"error.toolsUnsupported.model": "SillyTavern 判断 {target} 不支持工具调用。如果该模型确实支持，请在连接设置中开启「假定支持工具」；否则请切换传输模式，或选择不使用工具调用的推荐配置。",
	"error.binding.profileMissing": "此绑定的连接配置文件已不存在。请在绑定中选择其他连接配置文件，或开启 SillyTavern 的连接配置管理（Connection Manager）扩展。",
	"error.binding.textCompletion": "连接配置文件「{name}」不是 Chat Completion 配置文件。Advanced Preset 只发送 Chat Completion 请求，请选择其他连接配置文件。",
	"error.binding.customConnection": "连接配置文件「{name}」保存了自己的自定义连接，Advanced Preset 暂不支持使用。请改为绑定模型名称，或使用未保存自定义连接的配置文件。",
	"error.binding.noModel": "此绑定没有填写模型名称。请填写模型名称，或改为绑定当前连接。",
	"error.emptyTurn": "模型没有返回正文。",
	"error.signatureFallback": "当前渠道不支持所选的思维签名，已改为不发送思维签名重试。请在配置中切换思维签名渠道，或关闭思维签名。",
	"update.reloading": "Advanced Preset 已更新，正在重新加载…",
	"update.none": "已是最新版本。",
	"update.forPreset": "「{name}」需要 Advanced Preset {version} 或更高版本，正在更新 Advanced Preset…",
	"update.failed": "更新失败：{error}",
	"common.add": "添加",
	"common.later": "稍后",
	"common.cancel": "取消",
	"common.clear": "清空",
	"common.close": "关闭",
	"common.copy": "复制",
	"common.delete": "删除",
	"common.edit": "编辑",
	"common.install": "安装",
	"common.none": "无",
	"common.redo": "重做",
	"common.rename": "重命名",
	"common.reset": "重置",
	"common.save": "保存",
	"common.undo": "撤销",
	"banner.usesAp": "当前预设使用 Advanced Preset",
	"panel.enabled": "启用",
	"panel.open": "打开面板",
	"panel.noPreset": "未选择 Advanced Preset 预设",
	"panel.choosePreset": "选择预设",
	"settings.enable": "启用 Advanced Preset",
	"settings.preset": "当前预设",
	"settings.inactive": "未选择。在对话补全预设中选择「AP · …」即可启用。",
	"tab.presets": "预设",
	"tab.config": "配置",
	"tab.modules": "模组",
	"tab.writing": "写作",
	"tab.memory": "记忆",
	"tab.storylines": "故事线",
	"tab.debug": "调试",
	"presets.importFile": "文件",
	"presets.importUrl": "链接",
	"presets.checkUpdates": "检查扩展更新",
	"presets.installed": "预设已安装。",
	"presets.updated": "预设已更新。",
	"presets.update": "从来源更新",
	"presets.export": "导出预设",
	"presets.invalid": "不是 Advanced Preset 预设文件。",
	"presets.tooNew": "该预设需要 Advanced Preset {version} 或更高版本，且 Advanced Preset 未能自动更新到该版本。请在扩展面板中更新后重试。",
	"presets.apUpdating": "Advanced Preset 正在为「{name}」更新自身，页面重新加载后会继续安装该预设。",
	"presets.autoUpdated": "已更新到 {version}。",
	"presets.backToBuiltin": "插件自带的此预设已更新到 {version}，比你手动安装的版本更新，已改用内置版本。",
	"presets.noSource": "此预设没有更新来源。",
	"presets.none": "暂无预设。",
	"presets.source.builtin": "内置",
	"presets.source.installed": "已安装",
	"presets.source.dev": "开发",
	"presets.templates": "代码",
	"presets.templates.help": "此预设包含模板：每次生成时会在浏览器中运行的 JavaScript 代码。",
	"appearance.title": "外观",
	"appearance.colors": "主题色",
	"appearance.colors.hint": "覆盖预设的主色与辅色。",
	"appearance.primary": "主色",
	"appearance.accent": "辅色",
	"appearance.collapseStages": "生成后折叠阶段",
	"appearance.annotations": "显示批注",
	"appearance.annotations.hint": "被批注的文字显示虚线下划线；悬停或轻点查看批注。",
	"appearance.annotationColor": "批注下划线颜色",
	"appearance.language": "界面语言",
	"appearance.language.hint": "AP 面板、卡片与预设面板翻译使用的语言，默认跟随 SillyTavern。不影响发给模型的提示词。",
	"appearance.language.auto": "跟随 SillyTavern",
	"config.configuration": "配置",
	"config.recommended": "推荐",
	"config.saved": "已保存",
	"config.saveAs": "另存为…",
	"config.overwrite": "保存修改",
	"config.reset": "放弃修改",
	"config.name": "配置名称",
	"config.modified": "已修改",
	"config.connection": "连接",
	"config.transport": "传输模式",
	"config.workflow": "工作流",
	"config.sampling": "采样",
	"config.forceTool": "强制工具调用",
	"config.forceTool.hint": "要求模型必须调用工具（tool_choice）。",
	"config.parallelTools": "并行工具调用",
	"config.parallelTools.hint": "允许模型在一次响应中调用多个阶段工具。",
	"config.syntheticTurn": "示范轮次",
	"config.syntheticTurn.hint": "预置一轮虚拟的工具调用，向模型示范工具用法。",
	"config.thoughtSignature": "思维签名",
	"config.thoughtSignature.hint": "Gemini：示范轮次附带的思维签名。签名只在签发它的后端有效，请按请求实际到达的上游选择，与 SillyTavern 的 API 连接或反向代理无关。关闭时改为发送 skip_thought_signature_validator。",
	"config.openAiSignatures": "OR/CPA 签名",
	"config.openAiSignatures.hint": "在 OpenAI 兼容的连接上也发送思维签名：OpenRouter 的 reasoning_details 与 CLIProxyAPI（Google 格式）的 extra_content。仅在这类连接确实通向 Gemini 时开启，其他端点可能拒绝这些额外字段。",
	"config.thoughtSignature.off": "关闭",
	"config.thoughtSignature.vertex": "Vertex AI",
	"config.thoughtSignature.aistudio": "AI Studio",
	"config.streamToolArguments": "流式工具参数",
	"config.streamToolArguments.hint": "Gemini 的 generateContent 接口默认一次性返回完整的工具调用，需要显式请求才会流式输出参数；只有 Vertex AI（Gemini 3+）支持该请求，AI Studio 会静默忽略。自动：在 Vertex AI、自定义 generateContent 端点与使用反向代理的 Gemini API 上请求；开启：在所有 Gemini 格式的连接上请求。",
	"config.streamToolArguments.auto": "自动",
	"config.streamToolArguments.on": "开启",
	"config.streamToolArguments.off": "关闭",
	"config.maxSteps": "最大步数",
	"config.assumeToolSupport": "假定支持工具",
	"config.assumeToolSupport.hint": "跳过 SillyTavern 对 API 源和模型的检查。该检查依据模型列表中的元数据，可能把实际支持工具调用的模型判为不支持。仅在确认模型支持时开启，否则请求会被服务商拒绝。",
	"config.finalFallback": "纯文本兜底",
	"config.finalFallback.hint": "没有收到正文阶段时，把模型的纯文本当作正文。",
	"config.binding": "绑定",
	"config.binding.hint": "绑定把请求的去向（SillyTavern 当前连接、连接配置文件或模型名称）与下方的传输设置组合在一起。默认绑定就是此前配置的连接；添加绑定后，可以在多模型中让各个角色使用不同的模型，或快速切换模型。",
	"config.binding.default": "默认",
	"config.binding.add": "添加绑定",
	"config.binding.newName": "绑定 {n}",
	"config.binding.target": "发送到",
	"config.binding.target.current": "当前连接",
	"config.binding.target.current.hint": "SillyTavern 当前的 API 连接，与不使用绑定时完全相同。",
	"config.binding.target.profile": "配置文件",
	"config.binding.target.profile.hint": "SillyTavern 连接配置管理中的 Chat Completion 配置文件：这些请求使用它的 API、模型、服务器地址、代理、API 密钥和提示词后处理，不会切换 SillyTavern 的连接。配置文件中的对话补全预设不会生效：采样参数与提示词仍由 Advanced Preset 决定。",
	"config.binding.target.model": "模型",
	"config.binding.target.model.hint": "SillyTavern 当前的 API 连接，但改用另一个模型名称。",
	"config.binding.profile": "连接配置文件",
	"config.binding.profile.hint": "不列出 Text Completion 配置文件：Advanced Preset 只发送 Chat Completion 请求。",
	"config.binding.profile.missing": "（找不到配置文件）",
	"config.binding.profile.none": "没有 Chat Completion 连接配置文件。请在 SillyTavern 的连接配置管理中创建（API 连接 → 连接配置文件）。",
	"config.binding.model": "模型名称",
	"config.binding.model.hint": "API 所需的模型 ID，例如 SillyTavern 在该来源的模型列表中显示的名称。",
	"config.binding.active": "当前绑定",
	"config.binding.active.hint": "所有请求使用的绑定。",
	"config.binding.active.multiModel": "多模型工作流之外的请求（元指令的回复、脚本调用）使用的绑定。故事轮次使用「多模型」中为各角色设置的绑定。",
	"multiModel.title": "多模型",
	"multiModel.hint": "工作流的各个步骤由执行它的角色所绑定的模型完成。同一角色的相邻步骤合并为一次请求；每次请求都会带上本轮之前的步骤。",
	"multiModel.actor.hint": "此角色的步骤使用的绑定。",
	"multiModel.noBindings": "目前只有默认绑定：请先在「连接」中添加绑定，再为角色指定各自的模型。",
	"transport.prefill": "预填充",
	"transport.plaintext": "纯文本",
	"transport.structured": "结构化",
	"transport.tool-single": "工具",
	"transport.tool-multi": "多工具",
	"transport.prefill.hint": "整段对话渲染为一条助手预填充，由模型续写。",
	"transport.plaintext.hint": "各阶段以带标签的纯文本写在一条回复中。",
	"transport.structured.hint": "回复为 JSON 对象（json_schema），每个阶段一个字段。",
	"transport.tool-single.hint": "一次工具调用，以参数承载全部阶段。",
	"transport.tool-multi.hint": "每个阶段一个工具，逐步调用。",
	"sampling.temperature": "温度",
	"sampling.top_p": "Top P",
	"sampling.top_k": "Top K",
	"sampling.min_p": "Min P",
	"sampling.top_a": "Top A",
	"sampling.frequency_penalty": "频率惩罚",
	"sampling.presence_penalty": "存在惩罚",
	"sampling.repetition_penalty": "重复惩罚",
	"sampling.openai_max_context": "上下文长度",
	"sampling.openai_max_tokens": "最大回复长度",
	"sampling.seed": "种子",
	"sampling.stream_openai": "流式传输",
	"sampling.show_thoughts": "显示思维链",
	"sampling.reasoning_effort": "推理强度",
	"effort.auto": "自动",
	"effort.min": "最低",
	"effort.low": "低",
	"effort.medium": "中",
	"effort.high": "高",
	"effort.max": "最高",
	"modules.other": "其他",
	"modules.none": "该预设没有可选模组。",
	"writing.params": "参数",
	"writing.listPlaceholder": "输入一项，按 Enter 添加",
	"writing.actors": "名称与前缀",
	"writing.actorName": "名称 · {actor}",
	"writing.actorPrefix": "前缀",
	"writing.tokenSaving": "节省 Token",
	"writing.tokenSaving.hint": "较早的轮次替换为事件摘要；较早的用户消息可保留、截断或移除。",
	"writing.keepFullTurns": "保留完整轮数",
	"writing.keepFullTurns.hint": "最近若干条助手回复保持原文。",
	"writing.truncateUserAfter": "用户消息截断",
	"writing.truncateUserAfter.hint": "较早用户消息保留的字符数（0 为不截断）。",
	"writing.userInput": "较早的用户消息",
	"writing.userInput.hint": "完整轮次之外的用户消息如何处理。扩写类写法中，正文（及其事件摘要）已包含用户输入，适合移除。",
	"writing.userInput.keep": "保留",
	"writing.userInput.keep.hint": "原样发送",
	"writing.userInput.truncate": "截断",
	"writing.userInput.truncate.hint": "只保留开头若干字符",
	"writing.userInput.remove": "移除",
	"writing.userInput.remove.hint": "完全不发送",
	"writing.cache": "缓存优化",
	"writing.cache.hint": "粘性渲染：提示词缓存还可能命中时，每条历史消息保持上一次请求的渲染方式（原文 / 摘要、用户消息处理、历史中附带的结构、批注），只有新消息按规则渲染。超过缓存有效期、更换模型或来源、工具或 Schema 变化、历史之前的提示词变化（如世界书激活），或推迟轮次超过上限时，一次性全部应用。",
	"writing.cacheTtl": "缓存有效期（分钟）",
	"writing.cacheTtl.hint": "从上次成功请求起算，超过后视为缓存已失效。与服务商的缓存时长一致（如 Claude 默认 5 分钟、开启 1 小时缓存后为 60）；0 为不限。",
	"writing.cacheMaxDeferred": "最大缓存保护轮次",
	"writing.cacheMaxDeferred.hint": "渲染变化最多推迟多少轮请求，超过后一次性全部应用。数值越大缓存命中越多，但历史中按旧规则渲染的消息也越多；0 为不推迟。",
	"writing.meta": "元指令",
	"writing.meta.hint": "以触发词（如 @Freesia）开头、写给叙述者的故事外指令。关闭后不再识别，按普通故事输入发送。",
	"writing.recentCount": "保留近期元指令",
	"writing.recentCount.hint": "模型可见的之前元指令条数。",
	"memory.chat": "聊天记忆",
	"memory.chat.hint": "属于当前聊天，随删除、重新生成与滑动回滚。",
	"memory.global": "全局记忆",
	"memory.global.hint": "使用该预设的所有聊天共享。回复写入的条目跟随该回复：删除、重新生成或滑走时撤销，切回该版本时恢复。",
	"memory.recap": "总结",
	"memory.recap.hint": "替代其覆盖范围内历史的摘要。",
	"memory.recap.empty": "暂无总结",
	"memory.key": "标题",
	"memory.content": "内容",
	"memory.empty": "空",
	"memory.deleted": "已删除",
	"memory.noChat": "请先打开一个聊天。",
	"cards.impersonate": "代写",
	"cards.fillInput": "填入输入框",
	"cards.options": "选项",
	"cards.optionHint": "点击填入 · Ctrl/⌘ 点击直接发送",
	"cards.synopsis.edit": "编辑事件摘要",
	"cards.synopsis.time": "时间",
	"cards.synopsis.location": "地点",
	"cards.synopsis.event": "事件",
	"cards.synopsis.summary": "概要",
	"cards.synopsis.keys": "Ctrl+Enter 保存 · Esc 取消",
	"cards.status.edit": "编辑状态栏",
	"cards.status.date": "日期",
	"cards.status.weekday": "星期",
	"cards.status.time": "时间",
	"cards.status.location": "地点",
	"cards.status.weather": "天气",
	"cards.status.keys": "Enter 保存 · Esc 取消",
	"cards.recap": "总结",
	"stages.requests": "{n} 次请求",
	"stages.revertDraft": "还原草稿（补丁前）",
	"stages.reapplyPatches": "重新应用补丁",
	"stages.waiting": "准备中…",
	"stage.pending": "等待中",
	"stage.streaming": "书写中…",
	"stage.done": "空",
	"stage.missing": "未生成",
	"stage.interrupted": "已中断",
	"patch.not-found": "未找到",
	"patch.ambiguous": "多处匹配",
	"patch.empty": "空补丁",
	"debug.dev": "开发源",
	"debug.dev.hint": "在预设仓库运行 `ap dev` 并填入地址；每次构建后预设自动重载。",
	"debug.dev.url": "服务地址",
	"debug.dev.off": "关闭",
	"debug.dev.connecting": "连接中",
	"debug.dev.online": "在线",
	"debug.dev.error": "无法连接",
	"debug.cached": "命中缓存 {n}",
	"debug.cache.kept": "缓存：沿用上次渲染",
	"debug.cache.flush.first": "缓存：首次请求",
	"debug.cache.flush.ttl": "缓存：已过期，全部刷新",
	"debug.cache.flush.model": "缓存：模型 / 来源变化，全部刷新",
	"debug.cache.flush.tools": "缓存：工具 / Schema 变化，全部刷新",
	"debug.cache.flush.prompt": "缓存：历史前提示词变化，全部刷新",
	"debug.cache.flush.turns": "缓存：推迟轮次达到上限，全部刷新",
	"debug.cache.stats": "{sticky} 条沿用 · {fresh} 条按规则渲染",
	"debug.cache.postponed": "{n} 条变更推迟（第 {d}/{max} 轮）",
	"debug.cache.unmatched": "{n} 条无法定位",
	"debug.assembly": "最近组装",
	"debug.noAssembly": "尚未组装。",
	"debug.emptyRegion": "空",
	"debug.input.wrap": "输入已包裹",
	"debug.input.extract": "输入已提取",
	"debug.input.none": "输入未整形",
	"debug.requests": "请求",
	"debug.noRequests": "暂无请求。",
	"debug.request": "请求",
	"debug.response": "响应",
	"debug.error": "错误",
	"debug.log": "日志",
	"debug.noLog": "空",
	"debug.annotations": "孤立批注与台词",
	"debug.annotations.hint": "原文被编辑后已找不到对应文字的批注与台词。它们会被保留，但不会显示。",
	"debug.noOrphans": "当前聊天没有。",
	"debug.orphanSpeech": "台词",
	"um.title": "我的模组",
	"um.help": "在预设开放的插入位置加入你自己的提示词。它们保存在本地，预设更新后仍会保留。预设提供模板时，新建模组可以从模板开始。预设也可以自带模组，它们和你自己的模组一样可以修改；导出预设时可以选择一起导出哪些模组。",
	"um.noPoints": "此预设没有开放插入位置。",
	"um.new": "新建模组",
	"um.newName": "我的模组 {n}",
	"um.startFrom": "从哪里开始",
	"um.blank": "空白模组",
	"um.blank.desc": "从零开始编写。",
	"um.untitled": "未命名模组",
	"um.copyName": "{name} 副本",
	"um.import": "导入",
	"um.exportAll": "全部导出",
	"um.export": "导出",
	"um.duplicate": "创建副本",
	"um.confirmDelete": "确认删除",
	"um.back": "返回",
	"um.reorder": "拖动排序",
	"um.grp.new": "新建组",
	"um.grp.newName": "分组 {n}",
	"um.grp.untitled": "未命名分组",
	"um.grp.name": "组名",
	"um.grp.reorder": "拖动排序分组",
	"um.grp.collapse": "折叠",
	"um.grp.expand": "展开",
	"um.grp.count": "{n} 个模组",
	"um.grp.single": "单选：组内最多开启一个（点击改为多选）",
	"um.grp.multi": "多选：组内可同时开启多个（点击改为单选）",
	"um.grp.radioOn": "选用此项",
	"um.grp.radioOff": "关闭",
	"um.grp.addModule": "在此组中新建模组",
	"um.grp.export": "导出组",
	"um.grp.delete": "删除组",
	"um.grp.deleteAsk": "删除此组及其中的 {n} 个模组？",
	"um.grp.keepModules": "保留模组",
	"um.grp.deleteModules": "连同模组删除",
	"um.grp.empty": "将模组拖到这里",
	"um.grp.dropOut": "拖到这里移出分组",
	"um.grp.none": "未分组",
	"um.grp.switch": "整组开关：{name}",
	"um.grp.moveTo": "移到分组",
	"um.noEntries": "无内容",
	"um.name": "模组名称",
	"um.imported": "已导入 {n} 个模组。",
	"um.importedGroups": "已导入 {groups} 个组中的 {n} 个模组。",
	"um.importedMissing": "其中 {missing} 个引用了失效的插入位置或变量。",
	"um.importFailed": "导入失败：{error}",
	"um.lostHint": "预设中已不存在：{points}。相关内容不会生效。",
	"um.lostAfterUpdate": "预设更新后，以下模组的部分插入位置或变量已失效：{names}",
	"um.bundled.conflictTitle": "预设中的模组有更新",
	"um.bundled.conflictBody": "「{name}」更新了以下随预设提供的模组，你的副本与新版本不同。勾选的模组将换成预设的新版本（保留开关状态），未勾选的保留你的版本。",
	"um.bundled.modified": "（你修改过）",
	"um.bundled.unmodified": "（未修改过）",
	"um.bundled.apply": "应用",
	"um.bundled.keepAll": "全部保留我的",
	"um.bundled.added": "已添加预设提供的 {n} 个模组：{names}",
	"um.bundled.exportTitle": "导出「{name}」",
	"um.bundled.exportBody": "选择要随预设一起导出的自定义模组。对方安装预设时，这些模组会加入他们的「我的模组」。",
	"um.bundled.disabled": "（已关闭）",
	"um.bundled.export": "导出",
	"um.content": "插入内容",
	"um.content.help": "选择预设开放的插入位置并写入提示词。支持 {{ap::…}} 宏，以及 <!-- @if 条件 --> … <!-- @end -->、<!-- @as assistant --> 等指令，以及 <!-- @template --> … <!-- @end --> 模板（EJS 语法的 JavaScript，可读取 params、gen、vars 等变量）；<!--# … --> 为注释（可跨行），不会发送给 AI。角色默认跟随插入位置所在的区域。",
	"um.point": "插入位置",
	"um.pointMissing": "{id}（已失效）",
	"um.pointLost": "该插入位置已被预设移除，这段内容不会生效。",
	"um.bv": "构建变量",
	"um.bv.help": "向预设在提示词中读取的变量（如规划要点）添加内容：文本追加到末尾，列表添加项，字典设置键。与预设同键时以你的为准；值留空即移除预设的该项。",
	"um.bv.add": "更新变量",
	"um.bv.lost": "预设已移除此变量或更改了类型，这项更新不会生效。",
	"um.bv.append": "要追加的内容…",
	"um.bv.item": "项",
	"um.bv.key": "键",
	"um.bv.value": "值",
	"um.bv.removes": "留空即移除此项",
	"um.bv.addKey": "添加键",
	"um.bv.addItem": "添加项",
	"um.role": "角色",
	"um.role.merge": "跟随区域",
	"um.role.system": "系统",
	"um.role.user": "用户",
	"um.role.assistant": "助手",
	"um.removeEntry": "移除",
	"um.addEntry": "添加插入位置",
	"um.text.placeholder": "要插入的提示词…",
	"um.lineError": "第 {line} 行：{message}",
	"um.trigger": "触发条件",
	"um.trigger.help": "没有条件时始终生效。关键词条件检查本轮输入或最近的消息，不区分大小写，也可以使用正则表达式。",
	"um.always": "始终生效",
	"um.addRule": "添加条件",
	"um.removeRule": "移除条件",
	"um.subject": "条件类型",
	"um.match.all": "满足全部",
	"um.match.any": "满足任一",
	"um.match.allJoin": "且",
	"um.match.anyJoin": "或",
	"um.or": "、",
	"um.boolDesc": "{label}：{value}",
	"um.op.on": "是",
	"um.op.off": "否",
	"um.op.module.on": "开启",
	"um.op.module.off": "关闭",
	"um.op.list.on": "有内容",
	"um.op.list.off": "为空",
	"um.op.in": "是",
	"um.op.notIn": "不是",
	"um.keyword": "关键词",
	"um.expr": "表达式",
	"um.kw.input": "本轮输入",
	"um.kw.recent": "最近消息",
	"um.kw.recentN": "最近 {n} 条消息",
	"um.kw.messages": "条",
	"um.kw.any": "包含任一",
	"um.kw.none": "均不包含",
	"um.kw.placeholder": "输入关键词，回车添加",
	"um.kw.regexPlaceholder": "输入正则表达式，回车添加",
	"um.kw.regex": "正则表达式",
	"um.group.chat": "聊天",
	"um.group.generation": "本轮生成",
	"um.group.preset": "预设与配置",
	"um.group.advanced": "高级",
	"um.var.style": "提示风格",
	"um.style.dialogue": "对话式",
	"um.style.imperative": "指令式",
	"um.var.origin": "生成来源",
	"um.origin.story": "故事",
	"um.origin.task": "任务",
	"um.var.genType": "生成类型",
	"um.genType.normal": "普通",
	"um.genType.regenerate": "重新生成",
	"um.genType.swipe": "滑动",
	"um.genType.continue": "继续",
	"um.genType.quiet": "静默",
	"um.genType.impersonate": "代写",
	"um.var.metaPresent": "含元指令",
	"um.var.metaPure": "纯元指令",
	"um.var.group": "群聊",
	"um.var.hasChat": "有聊天记忆",
	"um.var.hasGlobal": "有全局记忆",
	"um.var.recap": "有总结",
	"um.var.inputShaped": "输入已整形",
	"um.var.imageOn": "图像生成已开启",
	"um.var.speechOn": "语音合成已开启",
	"um.var.module": "模组",
	"um.var.param": "参数",
	"um.var.flag": "正则标记",
	"trust.presetTitle": "此预设包含可执行代码",
	"trust.modulesTitle": "这些模组包含可执行代码",
	"trust.preset": "「{name}」",
	"trust.modules": "此文件中的 {n} 个模组",
	"trust.body": "{what}包含 {n} 个模板。模板是 JavaScript 代码，每次生成时在浏览器中运行，拥有与扩展相同的权限（可以访问你的聊天、设置与 API 连接）。",
	"trust.risk": "仅在信任该文件的来源时继续。代码如下：",
	"trust.install": "信任并安装",
	"trust.import": "信任并导入",
	"trust.declined": "已取消：未信任其中的代码。",
	"warn.template": "模板运行出错，已从提示词中略去：{error}",
	"common.listSeparator": "、",
	"trust.qrTitle": "此预设包含自动执行的快速回复",
	"trust.qrBody": "「{name}」带有 {n} 个无需点击即会执行的快速回复（启动时、收到消息时、由世界书触发……）。其中的命令（STscript）与任何快速回复一样，可以发送消息、修改你的聊天与设置。",
	"trust.uiTitle": "此预设包含自定义界面组件",
	"trust.uiBody": "「{name}」为 {n} 个结构提供了自己的卡片组件（{list}），会显示在聊天消息中。组件是预设附带的代码（EJS 模板或 JavaScript 模块），在浏览器中运行，拥有与扩展相同的权限（可以访问你的聊天、设置与 API 连接）。",
	"trust.uiRisk": "仅在信任该预设的来源时启用。不启用时这些组件不会显示，之后可在「配置 → 自定义 UI」中开启。代码如下：",
	"trust.enableUi": "信任并启用",
	"trust.notNow": "暂不启用",
	"config.customUi": "自定义 UI",
	"config.customUi.hint": "预设为下列结构提供了自己的卡片组件。组件是预设附带的代码，只在启用后显示；预设更新改动了组件代码时需要重新确认。",
	"config.customUi.enable": "启用自定义 UI",
	"config.customUi.template": "模板",
	"config.customUi.module": "模块",
	"config.customUi.top": "消息顶部",
	"config.customUi.bottom": "消息底部",
	"config.customUi.changed": "组件代码已更新，需要重新启用。",
	"cards.custom.error": "组件出错：{error}",
	"storylines.help": "#名称 — 写支线「名称」（不加标签即为主线）\n# — 继续最近的支线\n#? — 由 AI 命名的新支线\n#if名称、#if? — if 线，故事的另一种可能（默认对其他线不可见）\n#@名称、#@、#@? — 让这条线对其他线不可见\n#!名称、#!、#!? — 收到回复后设为主线\n\n# 前可以不加空格（紧跟英文字母或数字时除外）。展开故事线可使用工具栏，点击楼层可跳转。",
	"storylines.count": "{n} 条故事线",
	"storylines.enabled": "故事线",
	"storylines.config.hint": "关闭后 #标签 按普通文字发送，历史按原顺序发送。",
	"storylines.freezeVariables": "阻止支线变量更新",
	"storylines.freezeVariables.hint": "被阻止的轮次中，MVU 不执行变量更新命令；酒馆助手的聊天变量与本轮消息变量恢复为本轮开始时的状态，支线的状态不会带回主线。预设通过 storyline.frozen 读取，并提示 AI 不要更新状态。",
	"storylines.freeze.all": "全部",
	"storylines.freeze.all.hint": "主线以外的所有故事线",
	"storylines.freeze.if": "仅 if 线",
	"storylines.freeze.if.hint": "只有 if 线",
	"storylines.freeze.off": "禁用",
	"storylines.freeze.off.hint": "所有故事线都正常更新变量",
	"storylines.main": "主线",
	"storylines.mainNamed": "主线 · {name}",
	"storylines.current": "当前",
	"storylines.ifLine": "if 线",
	"storylines.ifLine.toggle": "if 线",
	"storylines.visible.toggle": "对其他故事线可见",
	"storylines.hidden": "不可见",
	"storylines.floors": "{n} 层",
	"storylines.empty": "还没有消息。",
	"storylines.jump": "跳转到这条消息",
	"storylines.user": "输入",
	"storylines.narrator": "回复",
	"storylines.makeMain": "设为主线",
	"storylines.renameTitle": "重命名「{name}」",
	"storylines.nameMain": "命名主线",
	"storylines.nameMain.hint": "主线的名称：切换主线后，原主线以这个名称保留为支线。",
	"storylines.openTab": "打开故事线面板",
	"storylines.switch": "切换主线",
	"storylines.switchTitle": "将「{name}」设为主线",
	"storylines.askOldMain": "当前主线还没有名称。请为它命名，切换后它将以这个名称保留为一条支线：",
	"storylines.switched": "主线已切换为「{name}」。",
	"storylines.nameTaken": "已有名为「{name}」的故事线。",
	"storylines.invalidName": "故事线名称不能为空，不能包含空格或 #，不能以 ! 或 ? 开头，且不超过 64 个字符。",
	"storylines.noRecent": "这条输入之前没有其他故事线，按主线继续。",
	"storylines.fallback.side": "支线",
	"storylines.fallback.if": "if线",
	"storylines.fallback.main": "原主线",
	"storylines.switchFailed": "未能将「{name}」设为主线，这条回复保留在该故事线上。",
	"storylines.unnamed": "未命名",
	"presetFile.installer": "附带 Advanced Preset 安装脚本",
	"presetFile.installerHint": "导出的文件可作为普通的酒馆预设导入。未安装 Advanced Preset 时，安装脚本会提示安装插件。",
	"presetFile.adopted": "已根据导入的预设「{file}」完成设置，现为「{carrier}」。",
	"tab.media": "多模态",
	"media.cors": "CORS 代理",
	"media.cors.auto": "自动",
	"media.cors.auto.hint": "先直连；浏览器拦截时改走代理",
	"media.cors.on": "始终",
	"media.cors.on.hint": "所有请求都走代理",
	"media.cors.off": "关闭",
	"media.cors.off.hint": "只直连",
	"media.proxy": "代理",
	"media.proxy.host.st": "SillyTavern 的 /proxy（需在 config.yaml 中设置 enableCorsProxy: true）",
	"media.proxy.host.tt": "TauriTavern 的 /proxy（dev 版本）",
	"media.proxy.custom": "自定义",
	"media.proxy.custom.hint": "兼容的公共 CORS 代理",
	"media.proxy.url": "代理地址",
	"media.connection": "连接",
	"media.noConnection": "还没有连接。",
	"media.addConnection": "新增连接",
	"media.connection.default": "连接 {n}",
	"media.connection.copyName": "{name}（副本）",
	"media.advanced": "高级",
	"media.headers": "请求头",
	"media.headers.hint": "添加或覆盖内置请求头；值留空则删除该请求头。",
	"media.headers.name": "名称",
	"media.headers.value": "值",
	"media.body": "请求体",
	"media.body.hint": "JSON 对象，深度合并进内置请求体；null 删除字段。",
	"media.auto": "自动生成",
	"media.baseUrl": "Base URL",
	"media.apiKey": "API Key",
	"media.model": "模型",
	"media.api.openai": "OpenAI",
	"media.api.gemini": "Gemini",
	"media.api.novelai": "NovelAI",
	"media.api.fish": "Fish Audio",
	"media.api.elevenlabs": "ElevenLabs",
	"media.api.minimax": "MiniMax",
	"media.api.deepseek": "DeepSeek",
	"media.api.openrouter": "OpenRouter",
	"media.speech.openrouterModel": "模型的能力（内联标签、语音克隆、默认声音）按模型 id 中的提供者判断，例如 elevenlabs/eleven-v3、fish-audio/s2.1-pro。声音列表按模型获取。",
	"media.image": "图像生成",
	"media.image.auto.hint": "关闭时，点击“生成”后才生成图像。",
	"media.image.api": "接口",
	"media.image.promptType": "提示词类型",
	"media.image.promptType.tags": "标签",
	"media.image.promptType.tags.hint": "逗号分隔的 Danbooru 风格标签（NovelAI 等）",
	"media.image.promptType.description": "描述",
	"media.image.promptType.description.hint": "一整段英文图像描述（SD、Midjourney 等）",
	"media.image.promptType.instruction": "指令",
	"media.image.promptType.instruction.hint": "直接提出图像要求的自然语言，不限语言（GPT Image、Nano Banana 等多模态模型）",
	"media.image.refs.global": "全局",
	"media.image.style": "风格提示词",
	"media.image.style.hint": "附加到每条图像提示词后。预设会知道已设置风格，AI 不再写风格。",
	"media.image.style.nl": "例如：柔和的水彩插画，低饱和配色",
	"media.image.style.tags": "例如：watercolor, pastel colors, soft lighting",
	"media.image.negative": "负面提示词",
	"media.image.negative.placeholder": "例如：lowres, bad anatomy, watermark",
	"media.image.nsfwBlock": "屏蔽 NSFW",
	"media.image.nsfwBlock.hint": "AI 不为 NSFW 场景写图像提示词。",
	"media.image.refs": "参考图",
	"media.image.refs.hint": "AI 可按 id 选用，保持角色与风格一致。角色卡的参考图只在该角色的聊天中使用。",
	"media.image.refs.description": "图中内容",
	"media.image.refs.add": "添加图片",
	"media.image.geminiEndpoint": "API",
	"media.scope.toggle": "{current} · 点击改为{next}",
	"media.speech": "语音合成",
	"media.speech.narrator": "旁白语音",
	"media.speech.narrator.hint": "角色台词以外的文字由旁白声音朗读。",
	"media.speech.auto.hint": "关闭时，播放时才生成语音。",
	"media.speech.api": "接口",
	"media.speech.narratorVoice": "旁白声音",
	"media.speech.bindings": "角色声音",
	"media.speech.bindings.hint": "故事角色与对应的声音，可用于所有聊天或只用于某张角色卡。AI 会得到当前聊天适用的角色名；没有声音的角色会在朗读前请你选择。",
	"media.speech.character": "角色",
	"media.speech.addBinding": "添加角色",
	"media.speech.providerDefault": "提供方默认",
	"media.speech.global": "全局",
	"media.speech.scope": "适用于",
	"media.speech.ask": "为 {name} 选择声音",
	"media.speech.voiceId": "声音 ID",
	"media.speech.voiceSearch": "声音 ID 或搜索",
	"media.speech.search.none": "没有找到声音。",
	"media.speech.clone": "参考音频",
	"media.speech.clone.text": "参考音频的文字内容",
	"media.speech.clone.consent": "添加授权录音",
	"media.speech.clone.consentSet": "已添加授权录音",
	"media.speech.test": "试听",
	"media.speech.sample": "你好，这是我的声音。",
	"media.speech.narration": "旁白",
	"media.speech.lines": "台词",
	"media.speech.play": "播放",
	"media.speech.pause": "暂停",
	"media.speech.stop": "停止",
	"media.speech.generateAll": "全部生成",
	"media.speech.download": "下载音频",
	"media.speech.regenerateLine": "重新生成这一句",
	"media.speech.deleteLine": "删除这一句的语音",
	"media.speech.regenerateAll": "全部重新生成",
	"media.speech.deleteAll": "删除语音",
	"media.speech.panel.open": "语音面板",
	"media.speech.panel.title": "语音",
	"media.speech.panel.off": "语音合成未开启。",
	"media.speech.panel.empty": "没有可朗读的内容。",
	"media.speech.panel.playAll": "全部播放",
	"media.speech.panel.count": "{n} 段",
	"media.speech.panel.tags": "可用标签",
	"media.speech.panel.voice": "声音",
	"media.speech.panel.noVoice": "未设置声音",
	"media.speech.panel.text": "{who} 的语音提示",
	"media.speech.panel.edited": "已修改",
	"media.speech.panel.save": "保存",
	"media.speech.panel.revert": "还原",
	"media.speech.panel.generate": "生成",
	"media.speech.state.none": "未生成",
	"media.speech.state.loading": "生成中",
	"media.speech.state.ready": "已生成",
	"media.speech.state.error": "失败",
	"media.speech.state.playing": "播放中",
	"media.image.view": "查看大图",
	"media.image.generating": "生成中…",
	"media.image.previous": "上一张",
	"media.image.next": "下一张",
	"media.image.prompt": "提示词",
	"media.image.generate": "生成",
	"media.image.retry": "重试",
	"media.image.regenerate": "重新生成",
	"media.image.openPanel": "编辑",
	"media.image.panel": "图像",
	"media.image.which": "图像",
	"media.image.nth": "图像 {n}",
	"media.image.ratio": "比例",
	"media.image.ratio.auto": "自动",
	"media.image.caption": "标题",
	"media.image.refs.unsupported": "当前连接不支持参考图。",
	"media.image.refs.empty": "本聊天没有参考图。",
	"media.image.refs.unavailable": "不可用",
	"media.image.versions": "版本",
	"media.image.versions.empty": "暂无图像。",
	"media.image.show": "显示第 {n} 个版本",
	"media.image.restore": "还原",
	"media.image.saveGenerate": "生成",
	"media.image.gone": "该图像已不在当前消息中。",
	"media.image.download": "下载",
	"media.error.proxy.disabled": "SillyTavern 的 CORS 代理未开启。请在 config.yaml 中设置 enableCorsProxy: true 并重启，或改用自定义代理。",
	"media.error.proxy.unsupported": "当前 TauriTavern 版本没有 CORS 代理。请更新 TauriTavern，或改用自定义代理。",
	"media.error.proxy.body": "SillyTavern 的 CORS 代理只转发 JSON 请求。请对此 API 关闭代理，或改用自定义代理。",
	"media.error.proxy.noCustomUrl": "请在多模态标签页填写自定义代理地址。",
	"media.error.noConnection": "没有图像连接。请在多模态标签页添加。",
	"media.error.network": "请求被拦截或无法连接服务器。请检查 Base URL，或把 CORS 代理设为自动 / 始终。",
	"media.error.body": "请求体覆盖无效：{error}",
	"debug.images": "生成的图像",
	"debug.images.hint": "删除已没有任何聊天使用的图像（已删除的消息、swipe 或聊天）。会先扫描所有聊天。",
	"debug.images.clean": "清理未使用的图像",
	"debug.images.confirm": "扫描所有聊天，并删除没有任何聊天使用的生成图像？此操作无法撤销。",
	"debug.images.scanning": "正在扫描聊天 {done} / {total}",
	"debug.images.done": "已删除 {removed} 张，保留 {kept} 张。",
	"debug.images.failed": "未删除任何图像：{error}",
	"media.image.missing": "此设备上找不到该图像"
}, ym = {
	"app.name": "Advanced Preset",
	"carrier.reset": "預設已更新，「{name}」中的手動修改已被重設。",
	"carrier.tavernHelper.reload": "「{name}」的酒館助手腳本已更新。重新整理頁面後酒館助手才會載入新腳本，在此之前仍使用舊腳本。",
	"carrier.tavernHelper.reloadNow": "立即重新整理",
	"quickReplies.conflict": "已存在名為「{name}」的快速回覆集且不是由 Advanced Preset 建立的，因此未安裝預設中的同名快速回覆集。將你的快速回覆集改名後即可使用。",
	"error.toolsUnsupported.mainApi": "工具呼叫需要使用 Chat Completion API。請切換 API 型別，或選擇不使用工具呼叫的推薦配置。",
	"error.toolsUnsupported.postProcessing": "提示詞後處理「{value}」會從提示詞中移除工具呼叫。請在 API 連線設定中把「提示詞後處理」改為「未選擇」或帶「（含工具）」的選項，或選擇不使用工具呼叫的推薦配置。",
	"error.toolsUnsupported.functionCalling": "目前版本的 SillyTavern 只在開啟「啟用函式呼叫」時允許工具呼叫。請在 AI 回覆配置中開啟它，或選擇不使用工具呼叫的推薦配置。",
	"error.toolsUnsupported.model": "SillyTavern 判斷 {target} 不支援工具呼叫。如果該模型確實支援，請在連線設定中開啟「假定支援工具」；否則請切換傳輸模式，或選擇不使用工具呼叫的推薦配置。",
	"error.binding.profileMissing": "此綁定的連線設定檔已不存在。請在綁定中選擇其他連線設定檔，或開啟 SillyTavern 的連線設定檔管理（Connection Manager）擴充功能。",
	"error.binding.textCompletion": "連線設定檔「{name}」不是 Chat Completion 設定檔。Advanced Preset 只傳送 Chat Completion 請求，請選擇其他連線設定檔。",
	"error.binding.customConnection": "連線設定檔「{name}」儲存了自己的自訂連線，Advanced Preset 暫不支援使用。請改為綁定模型名稱，或使用未儲存自訂連線的設定檔。",
	"error.binding.noModel": "此綁定沒有填寫模型名稱。請填寫模型名稱，或改為綁定目前連線。",
	"error.emptyTurn": "模型沒有傳回正文。",
	"error.signatureFallback": "目前通道不支援所選的思維簽名，已改為不傳送思維簽名重試。請在配置中切換思維簽名通道，或關閉思維簽名。",
	"update.reloading": "Advanced Preset 已更新，正在重新載入…",
	"update.none": "已是最新版本。",
	"update.forPreset": "「{name}」需要 Advanced Preset {version} 或更高版本，正在更新 Advanced Preset…",
	"update.failed": "更新失敗：{error}",
	"common.add": "新增",
	"common.later": "稍後",
	"common.cancel": "取消",
	"common.clear": "清空",
	"common.close": "關閉",
	"common.copy": "複製",
	"common.delete": "刪除",
	"common.edit": "編輯",
	"common.install": "安裝",
	"common.none": "無",
	"common.redo": "重做",
	"common.rename": "重新命名",
	"common.reset": "重設",
	"common.save": "儲存",
	"common.undo": "復原",
	"banner.usesAp": "目前預設使用 Advanced Preset",
	"panel.enabled": "啟用",
	"panel.open": "開啟面板",
	"panel.noPreset": "未選擇 Advanced Preset 預設",
	"panel.choosePreset": "選擇預設",
	"settings.enable": "啟用 Advanced Preset",
	"settings.preset": "目前預設",
	"settings.inactive": "未選擇。在對話補全預設中選擇「AP · …」即可啟用。",
	"tab.presets": "預設",
	"tab.config": "配置",
	"tab.modules": "模組",
	"tab.writing": "寫作",
	"tab.memory": "記憶",
	"tab.storylines": "故事線",
	"tab.debug": "除錯",
	"presets.importFile": "檔案",
	"presets.importUrl": "連結",
	"presets.checkUpdates": "檢查擴充功能更新",
	"presets.installed": "預設已安裝。",
	"presets.updated": "預設已更新。",
	"presets.update": "從來源更新",
	"presets.export": "匯出預設",
	"presets.invalid": "不是 Advanced Preset 預設檔案。",
	"presets.tooNew": "該預設需要 Advanced Preset {version} 或更高版本，且 Advanced Preset 未能自動更新到該版本。請在擴充功能面板中更新後重試。",
	"presets.apUpdating": "Advanced Preset 正在為「{name}」更新自身，頁面重新載入後會繼續安裝該預設。",
	"presets.autoUpdated": "已更新到 {version}。",
	"presets.backToBuiltin": "擴充功能內建的此預設已更新到 {version}，比你手動安裝的版本更新，已改用內建版本。",
	"presets.noSource": "此預設沒有更新來源。",
	"presets.none": "暫無預設。",
	"presets.source.builtin": "內建",
	"presets.source.installed": "已安裝",
	"presets.source.dev": "開發",
	"presets.templates": "程式碼",
	"presets.templates.help": "此預設包含範本：每次生成時會在瀏覽器中執行的 JavaScript 程式碼。",
	"appearance.title": "外觀",
	"appearance.colors": "主題色",
	"appearance.colors.hint": "覆蓋預設的主色與輔色。",
	"appearance.primary": "主色",
	"appearance.accent": "輔色",
	"appearance.collapseStages": "生成後摺疊階段",
	"appearance.annotations": "顯示批註",
	"appearance.annotations.hint": "被批註的文字顯示虛線底線；懸停或輕點檢視批註。",
	"appearance.annotationColor": "批註底線顏色",
	"appearance.language": "介面語言",
	"appearance.language.hint": "AP 面板、卡片與預設面板翻譯使用的語言，預設跟隨 SillyTavern。不影響傳送給模型的提示詞。",
	"appearance.language.auto": "跟隨 SillyTavern",
	"config.configuration": "配置",
	"config.recommended": "推薦",
	"config.saved": "已儲存",
	"config.saveAs": "另存為…",
	"config.overwrite": "儲存修改",
	"config.reset": "放棄修改",
	"config.name": "配置名稱",
	"config.modified": "已修改",
	"config.connection": "連線",
	"config.transport": "傳輸模式",
	"config.workflow": "工作流",
	"config.sampling": "取樣",
	"config.forceTool": "強制工具呼叫",
	"config.forceTool.hint": "要求模型必須呼叫工具（tool_choice）。",
	"config.parallelTools": "並行工具呼叫",
	"config.parallelTools.hint": "允許模型在一次回應中呼叫多個階段工具。",
	"config.syntheticTurn": "示範輪次",
	"config.syntheticTurn.hint": "預置一輪虛擬的工具呼叫，向模型示範工具用法。",
	"config.thoughtSignature": "思維簽名",
	"config.thoughtSignature.hint": "Gemini：示範輪次附帶的思維簽名。簽名只在簽發它的後端有效，請按請求實際到達的上游選擇，與 SillyTavern 的 API 連線或反向代理無關。關閉時改為傳送 skip_thought_signature_validator。",
	"config.openAiSignatures": "OR/CPA 簽名",
	"config.openAiSignatures.hint": "在 OpenAI 相容的連線上也傳送思維簽名：OpenRouter 的 reasoning_details 與 CLIProxyAPI（Google 格式）的 extra_content。僅在這類連線確實通向 Gemini 時開啟，其他端點可能拒絕這些額外欄位。",
	"config.thoughtSignature.off": "關閉",
	"config.thoughtSignature.vertex": "Vertex AI",
	"config.thoughtSignature.aistudio": "AI Studio",
	"config.streamToolArguments": "串流工具參數",
	"config.streamToolArguments.hint": "Gemini 的 generateContent 介面預設一次傳回完整的工具呼叫，需要顯式請求才會串流輸出參數；只有 Vertex AI（Gemini 3+）支援該請求，AI Studio 會靜默忽略。自動：在 Vertex AI、自訂 generateContent 端點與使用反向代理的 Gemini API 上請求；開啟：在所有 Gemini 格式的連線上請求。",
	"config.streamToolArguments.auto": "自動",
	"config.streamToolArguments.on": "開啟",
	"config.streamToolArguments.off": "關閉",
	"config.maxSteps": "最大步數",
	"config.assumeToolSupport": "假定支援工具",
	"config.assumeToolSupport.hint": "跳過 SillyTavern 對 API 來源和模型的檢查。該檢查依據模型列表中的後設資料，可能把實際支援工具呼叫的模型判為不支援。僅在確認模型支援時開啟，否則請求會被服務商拒絕。",
	"config.finalFallback": "純文字後備",
	"config.finalFallback.hint": "沒有收到正文階段時，把模型的純文字當作正文。",
	"config.binding": "綁定",
	"config.binding.hint": "綁定把請求的去向（SillyTavern 目前連線、連線設定檔或模型名稱）與下方的傳輸設定組合在一起。預設綁定就是先前設定的連線；新增綁定後，可以在多模型中讓各個角色使用不同的模型，或快速切換模型。",
	"config.binding.default": "預設",
	"config.binding.add": "新增綁定",
	"config.binding.newName": "綁定 {n}",
	"config.binding.target": "傳送到",
	"config.binding.target.current": "目前連線",
	"config.binding.target.current.hint": "SillyTavern 目前的 API 連線，與不使用綁定時完全相同。",
	"config.binding.target.profile": "設定檔",
	"config.binding.target.profile.hint": "SillyTavern 連線設定檔管理中的 Chat Completion 設定檔：這些請求使用它的 API、模型、伺服器位址、代理、API 金鑰和提示詞後處理，不會切換 SillyTavern 的連線。設定檔中的對話補全預設不會生效：取樣參數與提示詞仍由 Advanced Preset 決定。",
	"config.binding.target.model": "模型",
	"config.binding.target.model.hint": "SillyTavern 目前的 API 連線，但改用另一個模型名稱。",
	"config.binding.profile": "連線設定檔",
	"config.binding.profile.hint": "不列出 Text Completion 設定檔：Advanced Preset 只傳送 Chat Completion 請求。",
	"config.binding.profile.missing": "（找不到設定檔）",
	"config.binding.profile.none": "沒有 Chat Completion 連線設定檔。請在 SillyTavern 的連線設定檔管理中建立（API 連線 → 連線設定檔）。",
	"config.binding.model": "模型名稱",
	"config.binding.model.hint": "API 所需的模型 ID，例如 SillyTavern 在該來源的模型清單中顯示的名稱。",
	"config.binding.active": "目前綁定",
	"config.binding.active.hint": "所有請求使用的綁定。",
	"config.binding.active.multiModel": "多模型工作流之外的請求（元指令的回覆、腳本呼叫）使用的綁定。故事輪次使用「多模型」中為各角色設定的綁定。",
	"multiModel.title": "多模型",
	"multiModel.hint": "工作流的各個步驟由執行它的角色所綁定的模型完成。同一角色的相鄰步驟合併為一次請求；每次請求都會帶上本輪之前的步驟。",
	"multiModel.actor.hint": "此角色的步驟使用的綁定。",
	"multiModel.noBindings": "目前只有預設綁定：請先在「連線」中新增綁定，再為角色指定各自的模型。",
	"transport.prefill": "預填充",
	"transport.plaintext": "純文字",
	"transport.structured": "結構化",
	"transport.tool-single": "工具",
	"transport.tool-multi": "多工具",
	"transport.prefill.hint": "整段對話渲染為一條助手預填充，由模型續寫。",
	"transport.plaintext.hint": "各階段以帶標籤的純文字寫在一條回覆中。",
	"transport.structured.hint": "回覆為 JSON 物件（json_schema），每個階段一個欄位。",
	"transport.tool-single.hint": "一次工具呼叫，以參數承載全部階段。",
	"transport.tool-multi.hint": "每個階段一個工具，逐步呼叫。",
	"sampling.temperature": "溫度",
	"sampling.top_p": "Top P",
	"sampling.top_k": "Top K",
	"sampling.min_p": "Min P",
	"sampling.top_a": "Top A",
	"sampling.frequency_penalty": "頻率懲罰",
	"sampling.presence_penalty": "存在懲罰",
	"sampling.repetition_penalty": "重複懲罰",
	"sampling.openai_max_context": "上下文長度",
	"sampling.openai_max_tokens": "最大回覆長度",
	"sampling.seed": "種子",
	"sampling.stream_openai": "串流傳輸",
	"sampling.show_thoughts": "顯示思維鏈",
	"sampling.reasoning_effort": "推理強度",
	"effort.auto": "自動",
	"effort.min": "最低",
	"effort.low": "低",
	"effort.medium": "中",
	"effort.high": "高",
	"effort.max": "最高",
	"modules.other": "其他",
	"modules.none": "該預設沒有可選模組。",
	"writing.params": "參數",
	"writing.listPlaceholder": "輸入一項，按 Enter 新增",
	"writing.actors": "名稱與字首",
	"writing.actorName": "名稱 · {actor}",
	"writing.actorPrefix": "字首",
	"writing.tokenSaving": "節省 Token",
	"writing.tokenSaving.hint": "較早的輪次替換為事件摘要；較早的使用者訊息可保留、截斷或移除。",
	"writing.keepFullTurns": "保留完整輪數",
	"writing.keepFullTurns.hint": "最近若干條助手回覆保持原文。",
	"writing.truncateUserAfter": "使用者訊息截斷",
	"writing.truncateUserAfter.hint": "較早使用者訊息保留的字元數（0 為不截斷）。",
	"writing.userInput": "較早的使用者訊息",
	"writing.userInput.hint": "完整輪次之外的使用者訊息如何處理。擴寫類寫法中，正文（及其事件摘要）已包含使用者輸入，適合移除。",
	"writing.userInput.keep": "保留",
	"writing.userInput.keep.hint": "原樣傳送",
	"writing.userInput.truncate": "截斷",
	"writing.userInput.truncate.hint": "只保留開頭若干字元",
	"writing.userInput.remove": "移除",
	"writing.userInput.remove.hint": "完全不傳送",
	"writing.cache": "快取最佳化",
	"writing.cache.hint": "黏性渲染：提示詞快取還可能命中時，每條歷史訊息保持上一次請求的渲染方式（原文 / 摘要、使用者訊息處理、歷史中附帶的結構、批註），只有新訊息按規則渲染。超過快取有效期、更換模型或來源、工具或 Schema 變化、歷史之前的提示詞變化（如世界書啟用），或推遲輪次超過上限時，一次全部套用。",
	"writing.cacheTtl": "快取有效期（分鐘）",
	"writing.cacheTtl.hint": "從上次成功請求起算，超過後視為快取已失效。與服務商的快取時長一致（如 Claude 預設 5 分鐘、開啟 1 小時快取後為 60）；0 為不限。",
	"writing.cacheMaxDeferred": "最大快取保護輪次",
	"writing.cacheMaxDeferred.hint": "渲染變化最多推遲多少輪請求，超過後一次全部套用。數值越大快取命中越多，但歷史中按舊規則渲染的訊息也越多；0 為不推遲。",
	"writing.meta": "元指令",
	"writing.meta.hint": "以觸發詞（如 @Freesia）開頭、寫給敘述者的故事外指令。關閉後不再識別，按普通故事輸入傳送。",
	"writing.recentCount": "保留近期元指令",
	"writing.recentCount.hint": "模型可見的之前元指令條數。",
	"memory.chat": "聊天記憶",
	"memory.chat.hint": "屬於目前聊天，隨刪除、重新生成與滑動回滾。",
	"memory.global": "全域記憶",
	"memory.global.hint": "使用該預設的所有聊天共享。回覆寫入的條目跟隨該回覆：刪除、重新生成或滑走時撤銷，切回該版本時恢復。",
	"memory.recap": "總結",
	"memory.recap.hint": "替代其覆蓋範圍內歷史的摘要。",
	"memory.recap.empty": "暫無總結",
	"memory.key": "標題",
	"memory.content": "內容",
	"memory.empty": "空",
	"memory.deleted": "已刪除",
	"memory.noChat": "請先開啟一個聊天。",
	"cards.impersonate": "代寫",
	"cards.fillInput": "填入輸入框",
	"cards.options": "選項",
	"cards.optionHint": "點選填入 · Ctrl/⌘ 點選直接傳送",
	"cards.synopsis.edit": "編輯事件摘要",
	"cards.synopsis.time": "時間",
	"cards.synopsis.location": "地點",
	"cards.synopsis.event": "事件",
	"cards.synopsis.summary": "概要",
	"cards.synopsis.keys": "Ctrl+Enter 儲存 · Esc 取消",
	"cards.status.edit": "編輯狀態列",
	"cards.status.date": "日期",
	"cards.status.weekday": "星期",
	"cards.status.time": "時間",
	"cards.status.location": "地點",
	"cards.status.weather": "天氣",
	"cards.status.keys": "Enter 儲存 · Esc 取消",
	"cards.recap": "總結",
	"stages.requests": "{n} 次請求",
	"stages.revertDraft": "還原草稿（補丁前）",
	"stages.reapplyPatches": "重新套用補丁",
	"stages.waiting": "準備中…",
	"stage.pending": "等待中",
	"stage.streaming": "書寫中…",
	"stage.done": "空",
	"stage.missing": "未生成",
	"stage.interrupted": "已中斷",
	"patch.not-found": "未找到",
	"patch.ambiguous": "多處匹配",
	"patch.empty": "空補丁",
	"debug.dev": "開發來源",
	"debug.dev.hint": "在預設倉庫執行 `ap dev` 並填入地址；每次構建後預設自動重新載入。",
	"debug.dev.url": "服務地址",
	"debug.dev.off": "關閉",
	"debug.dev.connecting": "連線中",
	"debug.dev.online": "線上",
	"debug.dev.error": "無法連線",
	"debug.cached": "命中快取 {n}",
	"debug.cache.kept": "快取：沿用上次渲染",
	"debug.cache.flush.first": "快取：首次請求",
	"debug.cache.flush.ttl": "快取：已過期，全部重新整理",
	"debug.cache.flush.model": "快取：模型 / 來源變化，全部重新整理",
	"debug.cache.flush.tools": "快取：工具 / Schema 變化，全部重新整理",
	"debug.cache.flush.prompt": "快取：歷史前提示詞變化，全部重新整理",
	"debug.cache.flush.turns": "快取：推遲輪次達到上限，全部重新整理",
	"debug.cache.stats": "{sticky} 條沿用 · {fresh} 條按規則渲染",
	"debug.cache.postponed": "{n} 條變更推遲（第 {d}/{max} 輪）",
	"debug.cache.unmatched": "{n} 條無法定位",
	"debug.assembly": "最近組裝",
	"debug.noAssembly": "尚未組裝。",
	"debug.emptyRegion": "空",
	"debug.input.wrap": "輸入已包裹",
	"debug.input.extract": "輸入已提取",
	"debug.input.none": "輸入未整形",
	"debug.requests": "請求",
	"debug.noRequests": "暫無請求。",
	"debug.request": "請求",
	"debug.response": "回應",
	"debug.error": "錯誤",
	"debug.log": "日誌",
	"debug.noLog": "空",
	"debug.annotations": "孤立批註與臺詞",
	"debug.annotations.hint": "原文被編輯後已找不到對應文字的批註與臺詞。它們會被保留，但不會顯示。",
	"debug.noOrphans": "目前聊天沒有。",
	"debug.orphanSpeech": "臺詞",
	"um.title": "我的模組",
	"um.help": "在預設開放的插入位置加入你自己的提示詞。它們儲存在本地，預設更新後仍會保留。預設提供範本時，新建模組可以從範本開始。預設也可以自帶模組，它們和你自己的模組一樣可以修改；匯出預設時可以選擇一起匯出哪些模組。",
	"um.noPoints": "此預設沒有開放插入位置。",
	"um.new": "新建模組",
	"um.newName": "我的模組 {n}",
	"um.startFrom": "從哪裡開始",
	"um.blank": "空白模組",
	"um.blank.desc": "從零開始編寫。",
	"um.untitled": "未命名模組",
	"um.copyName": "{name} 副本",
	"um.import": "匯入",
	"um.exportAll": "全部匯出",
	"um.export": "匯出",
	"um.duplicate": "建立副本",
	"um.confirmDelete": "確認刪除",
	"um.back": "返回",
	"um.reorder": "拖曳排序",
	"um.grp.new": "新建組",
	"um.grp.newName": "分組 {n}",
	"um.grp.untitled": "未命名分組",
	"um.grp.name": "組名",
	"um.grp.reorder": "拖曳排序分組",
	"um.grp.collapse": "摺疊",
	"um.grp.expand": "展開",
	"um.grp.count": "{n} 個模組",
	"um.grp.single": "單選：組內最多開啟一個（點選改為多選）",
	"um.grp.multi": "多選：組內可同時開啟多個（點選改為單選）",
	"um.grp.radioOn": "選用此項",
	"um.grp.radioOff": "關閉",
	"um.grp.addModule": "在此組中新建模組",
	"um.grp.export": "匯出組",
	"um.grp.delete": "刪除組",
	"um.grp.deleteAsk": "刪除此組及其中的 {n} 個模組？",
	"um.grp.keepModules": "保留模組",
	"um.grp.deleteModules": "連同模組刪除",
	"um.grp.empty": "將模組拖到這裡",
	"um.grp.dropOut": "拖到這裡移出分組",
	"um.grp.none": "未分組",
	"um.grp.switch": "整組開關：{name}",
	"um.grp.moveTo": "移到分組",
	"um.noEntries": "無內容",
	"um.name": "模組名稱",
	"um.imported": "已匯入 {n} 個模組。",
	"um.importedGroups": "已匯入 {groups} 個組中的 {n} 個模組。",
	"um.importedMissing": "其中 {missing} 個引用了失效的插入位置或變數。",
	"um.importFailed": "匯入失敗：{error}",
	"um.lostHint": "預設中已不存在：{points}。相關內容不會生效。",
	"um.lostAfterUpdate": "預設更新後，以下模組的部分插入位置或變數已失效：{names}",
	"um.bundled.conflictTitle": "預設中的模組有更新",
	"um.bundled.conflictBody": "「{name}」更新了以下隨預設提供的模組，你的副本與新版本不同。勾選的模組將換成預設的新版本（保留開關狀態），未勾選的保留你的版本。",
	"um.bundled.modified": "（你修改過）",
	"um.bundled.unmodified": "（未修改過）",
	"um.bundled.apply": "套用",
	"um.bundled.keepAll": "全部保留我的",
	"um.bundled.added": "已新增預設提供的 {n} 個模組：{names}",
	"um.bundled.exportTitle": "匯出「{name}」",
	"um.bundled.exportBody": "選擇要隨預設一起匯出的自訂模組。對方安裝預設時，這些模組會加入他們的「我的模組」。",
	"um.bundled.disabled": "（已關閉）",
	"um.bundled.export": "匯出",
	"um.content": "插入內容",
	"um.content.help": "選擇預設開放的插入位置並寫入提示詞。支援 {{ap::…}} 巨集，以及 <!-- @if 條件 --> … <!-- @end -->、<!-- @as assistant --> 等指令，以及 <!-- @template --> … <!-- @end --> 範本（EJS 語法的 JavaScript，可讀取 params、gen、vars 等變數）；<!--# … --> 為註解（可跨行），不會發送給 AI。角色預設跟隨插入位置所在的區域。",
	"um.point": "插入位置",
	"um.pointMissing": "{id}（已失效）",
	"um.pointLost": "該插入位置已被預設移除，這段內容不會生效。",
	"um.bv": "構建變數",
	"um.bv.help": "向預設在提示詞中讀取的變數（如規劃要點）新增內容：文字追加到末尾，列表新增項，字典設定鍵。與預設同鍵時以你的為準；值留空即移除預設的該項。",
	"um.bv.add": "更新變數",
	"um.bv.lost": "預設已移除此變數或更改了型別，這項更新不會生效。",
	"um.bv.append": "要追加的內容…",
	"um.bv.item": "項",
	"um.bv.key": "鍵",
	"um.bv.value": "值",
	"um.bv.removes": "留空即移除此項",
	"um.bv.addKey": "新增鍵",
	"um.bv.addItem": "新增項",
	"um.role": "角色",
	"um.role.merge": "跟隨區域",
	"um.role.system": "系統",
	"um.role.user": "使用者",
	"um.role.assistant": "助手",
	"um.removeEntry": "移除",
	"um.addEntry": "新增插入位置",
	"um.text.placeholder": "要插入的提示詞…",
	"um.lineError": "第 {line} 行：{message}",
	"um.trigger": "觸發條件",
	"um.trigger.help": "沒有條件時始終生效。關鍵詞條件檢查本輪輸入或最近的訊息，不區分大小寫，也可以使用正規表示式。",
	"um.always": "始終生效",
	"um.addRule": "新增條件",
	"um.removeRule": "移除條件",
	"um.subject": "條件型別",
	"um.match.all": "滿足全部",
	"um.match.any": "滿足任一",
	"um.match.allJoin": "且",
	"um.match.anyJoin": "或",
	"um.or": "、",
	"um.boolDesc": "{label}：{value}",
	"um.op.on": "是",
	"um.op.off": "否",
	"um.op.module.on": "開啟",
	"um.op.module.off": "關閉",
	"um.op.list.on": "有內容",
	"um.op.list.off": "為空",
	"um.op.in": "是",
	"um.op.notIn": "不是",
	"um.keyword": "關鍵詞",
	"um.expr": "表示式",
	"um.kw.input": "本輪輸入",
	"um.kw.recent": "最近訊息",
	"um.kw.recentN": "最近 {n} 條訊息",
	"um.kw.messages": "條",
	"um.kw.any": "包含任一",
	"um.kw.none": "均不包含",
	"um.kw.placeholder": "輸入關鍵詞，按 Enter 新增",
	"um.kw.regexPlaceholder": "輸入正規表示式，按 Enter 新增",
	"um.kw.regex": "正規表示式",
	"um.group.chat": "聊天",
	"um.group.generation": "本輪生成",
	"um.group.preset": "預設與配置",
	"um.group.advanced": "進階",
	"um.var.style": "提示風格",
	"um.style.dialogue": "對話式",
	"um.style.imperative": "指令式",
	"um.var.origin": "生成來源",
	"um.origin.story": "故事",
	"um.origin.task": "任務",
	"um.var.genType": "生成型別",
	"um.genType.normal": "普通",
	"um.genType.regenerate": "重新生成",
	"um.genType.swipe": "滑動",
	"um.genType.continue": "繼續",
	"um.genType.quiet": "靜默",
	"um.genType.impersonate": "代寫",
	"um.var.metaPresent": "含元指令",
	"um.var.metaPure": "純元指令",
	"um.var.group": "群聊",
	"um.var.hasChat": "有聊天記憶",
	"um.var.hasGlobal": "有全域記憶",
	"um.var.recap": "有總結",
	"um.var.inputShaped": "輸入已整形",
	"um.var.imageOn": "影像生成已開啟",
	"um.var.speechOn": "語音合成已開啟",
	"um.var.module": "模組",
	"um.var.param": "參數",
	"um.var.flag": "正則標記",
	"trust.presetTitle": "此預設包含可執行程式碼",
	"trust.modulesTitle": "這些模組包含可執行程式碼",
	"trust.preset": "「{name}」",
	"trust.modules": "此檔案中的 {n} 個模組",
	"trust.body": "{what}包含 {n} 個範本。範本是 JavaScript 程式碼，每次生成時在瀏覽器中執行，擁有與擴充功能相同的權限（可以存取你的聊天、設定與 API 連線）。",
	"trust.risk": "僅在信任該檔案的來源時繼續。程式碼如下：",
	"trust.install": "信任並安裝",
	"trust.import": "信任並匯入",
	"trust.declined": "已取消：未信任其中的程式碼。",
	"warn.template": "範本執行出錯，已從提示詞中略去：{error}",
	"common.listSeparator": "、",
	"trust.qrTitle": "此預設包含自動執行的快速回覆",
	"trust.qrBody": "「{name}」帶有 {n} 個無需點選即會執行的快速回覆（啟動時、收到訊息時、由世界書觸發……）。其中的命令（STscript）與任何快速回覆一樣，可以傳送訊息、修改你的聊天與設定。",
	"trust.uiTitle": "此預設包含自訂介面元件",
	"trust.uiBody": "「{name}」為 {n} 個結構提供了自己的卡片元件（{list}），會顯示在聊天訊息中。元件是預設附帶的程式碼（EJS 範本或 JavaScript 模組），在瀏覽器中執行，擁有與擴充功能相同的權限（可以存取你的聊天、設定與 API 連線）。",
	"trust.uiRisk": "僅在信任該預設的來源時啟用。不啟用時這些元件不會顯示，之後可在「配置 → 自訂 UI」中開啟。程式碼如下：",
	"trust.enableUi": "信任並啟用",
	"trust.notNow": "暫不啟用",
	"config.customUi": "自訂 UI",
	"config.customUi.hint": "預設為下列結構提供了自己的卡片元件。元件是預設附帶的程式碼，只在啟用後顯示；預設更新改動了元件程式碼時需要重新確認。",
	"config.customUi.enable": "啟用自訂 UI",
	"config.customUi.template": "範本",
	"config.customUi.module": "模組",
	"config.customUi.top": "訊息頂部",
	"config.customUi.bottom": "訊息底部",
	"config.customUi.changed": "元件程式碼已更新，需要重新啟用。",
	"cards.custom.error": "元件出錯：{error}",
	"storylines.help": "#名稱 — 寫支線「名稱」（不加標籤即為主線）\n# — 繼續最近的支線\n#? — 由 AI 命名的新支線\n#if名稱、#if? — if 線，故事的另一種可能（預設對其他線不可見）\n#@名稱、#@、#@? — 讓這條線對其他線不可見\n#!名稱、#!、#!? — 收到回覆後設為主線\n\n# 前可以不加空格（緊跟英文字母或數字時除外）。展開故事線可使用工具列，點選樓層可跳轉。",
	"storylines.count": "{n} 條故事線",
	"storylines.enabled": "故事線",
	"storylines.config.hint": "關閉後 #標籤 按普通文字傳送，歷史按原順序傳送。",
	"storylines.freezeVariables": "阻止支線變數更新",
	"storylines.freezeVariables.hint": "被阻止的輪次中，MVU 不執行變數更新命令；酒館助手的聊天變數與本輪訊息變數恢復為本輪開始時的狀態，支線的狀態不會帶回主線。預設透過 storyline.frozen 讀取，並提示 AI 不要更新狀態。",
	"storylines.freeze.all": "全部",
	"storylines.freeze.all.hint": "主線以外的所有故事線",
	"storylines.freeze.if": "僅 if 線",
	"storylines.freeze.if.hint": "只有 if 線",
	"storylines.freeze.off": "停用",
	"storylines.freeze.off.hint": "所有故事線都正常更新變數",
	"storylines.main": "主線",
	"storylines.mainNamed": "主線 · {name}",
	"storylines.current": "目前",
	"storylines.ifLine": "if 線",
	"storylines.ifLine.toggle": "if 線",
	"storylines.visible.toggle": "對其他故事線可見",
	"storylines.hidden": "不可見",
	"storylines.floors": "{n} 層",
	"storylines.empty": "還沒有訊息。",
	"storylines.jump": "跳轉到這條訊息",
	"storylines.user": "輸入",
	"storylines.narrator": "回覆",
	"storylines.makeMain": "設為主線",
	"storylines.renameTitle": "重新命名「{name}」",
	"storylines.nameMain": "命名主線",
	"storylines.nameMain.hint": "主線的名稱：切換主線後，原主線以這個名稱保留為支線。",
	"storylines.openTab": "開啟故事線面板",
	"storylines.switch": "切換主線",
	"storylines.switchTitle": "將「{name}」設為主線",
	"storylines.askOldMain": "目前主線還沒有名稱。請為它命名，切換後它將以這個名稱保留為一條支線：",
	"storylines.switched": "主線已切換為「{name}」。",
	"storylines.nameTaken": "已有名為「{name}」的故事線。",
	"storylines.invalidName": "故事線名稱不能為空，不能包含空格或 #，不能以 ! 或 ? 開頭，且不超過 64 個字元。",
	"storylines.noRecent": "這條輸入之前沒有其他故事線，按主線繼續。",
	"storylines.fallback.side": "支線",
	"storylines.fallback.if": "if線",
	"storylines.fallback.main": "原主線",
	"storylines.switchFailed": "未能將「{name}」設為主線，這條回覆保留在該故事線上。",
	"storylines.unnamed": "未命名",
	"presetFile.installer": "附帶 Advanced Preset 安裝腳本",
	"presetFile.installerHint": "匯出的檔案可作為普通的酒館預設匯入。未安裝 Advanced Preset 時，安裝腳本會提示安裝擴充功能。",
	"presetFile.adopted": "已根據匯入的預設「{file}」完成設定，現為「{carrier}」。",
	"tab.media": "多模態",
	"media.cors": "CORS 代理",
	"media.cors.auto": "自動",
	"media.cors.auto.hint": "先直連；瀏覽器攔截時改走代理",
	"media.cors.on": "始終",
	"media.cors.on.hint": "所有請求都走代理",
	"media.cors.off": "關閉",
	"media.cors.off.hint": "只直連",
	"media.proxy": "代理",
	"media.proxy.host.st": "SillyTavern 的 /proxy（需在 config.yaml 中設定 enableCorsProxy: true）",
	"media.proxy.host.tt": "TauriTavern 的 /proxy（dev 版本）",
	"media.proxy.custom": "自訂",
	"media.proxy.custom.hint": "相容的公共 CORS 代理",
	"media.proxy.url": "代理地址",
	"media.connection": "連線",
	"media.noConnection": "還沒有連線。",
	"media.addConnection": "新增連線",
	"media.connection.default": "連線 {n}",
	"media.connection.copyName": "{name}（副本）",
	"media.advanced": "進階",
	"media.headers": "請求頭",
	"media.headers.hint": "新增或覆蓋內建請求頭；值留空則刪除該請求頭。",
	"media.headers.name": "名稱",
	"media.headers.value": "值",
	"media.body": "請求體",
	"media.body.hint": "JSON 物件，深度合併進內建請求體；null 刪除欄位。",
	"media.auto": "自動生成",
	"media.baseUrl": "Base URL",
	"media.apiKey": "API Key",
	"media.model": "模型",
	"media.api.openai": "OpenAI",
	"media.api.gemini": "Gemini",
	"media.api.novelai": "NovelAI",
	"media.api.fish": "Fish Audio",
	"media.api.elevenlabs": "ElevenLabs",
	"media.api.minimax": "MiniMax",
	"media.api.deepseek": "DeepSeek",
	"media.api.openrouter": "OpenRouter",
	"media.speech.openrouterModel": "模型的能力（內聯標籤、語音克隆、預設聲音）按模型 id 中的提供者判斷，例如 elevenlabs/eleven-v3、fish-audio/s2.1-pro。聲音列表按模型獲取。",
	"media.image": "影像生成",
	"media.image.auto.hint": "關閉時，點選“生成”後才生成影像。",
	"media.image.api": "介面",
	"media.image.promptType": "提示詞型別",
	"media.image.promptType.tags": "標籤",
	"media.image.promptType.tags.hint": "逗號分隔的 Danbooru 風格標籤（NovelAI 等）",
	"media.image.promptType.description": "描述",
	"media.image.promptType.description.hint": "一整段英文影像描述（SD、Midjourney 等）",
	"media.image.promptType.instruction": "指令",
	"media.image.promptType.instruction.hint": "直接提出影像要求的自然語言，不限語言（GPT Image、Nano Banana 等多模態模型）",
	"media.image.refs.global": "全域",
	"media.image.style": "風格提示詞",
	"media.image.style.hint": "附加到每條影像提示詞後。預設會知道已設定風格，AI 不再寫風格。",
	"media.image.style.nl": "例如：柔和的水彩插畫，低飽和配色",
	"media.image.style.tags": "例如：watercolor, pastel colors, soft lighting",
	"media.image.negative": "負面提示詞",
	"media.image.negative.placeholder": "例如：lowres, bad anatomy, watermark",
	"media.image.nsfwBlock": "遮蔽 NSFW",
	"media.image.nsfwBlock.hint": "AI 不為 NSFW 場景寫影像提示詞。",
	"media.image.refs": "參考圖",
	"media.image.refs.hint": "AI 可按 id 選用，保持角色與風格一致。角色卡的參考圖只在該角色的聊天中使用。",
	"media.image.refs.description": "圖中內容",
	"media.image.refs.add": "新增圖片",
	"media.image.geminiEndpoint": "API",
	"media.scope.toggle": "{current} · 點選改為{next}",
	"media.speech": "語音合成",
	"media.speech.narrator": "旁白語音",
	"media.speech.narrator.hint": "角色臺詞以外的文字由旁白聲音朗讀。",
	"media.speech.auto.hint": "關閉時，播放時才生成語音。",
	"media.speech.api": "介面",
	"media.speech.narratorVoice": "旁白聲音",
	"media.speech.bindings": "角色聲音",
	"media.speech.bindings.hint": "故事角色與對應的聲音，可用於所有聊天或只用於某張角色卡。AI 會得到目前聊天適用的角色名；沒有聲音的角色會在朗讀前請你選擇。",
	"media.speech.character": "角色",
	"media.speech.addBinding": "新增角色",
	"media.speech.providerDefault": "提供者預設",
	"media.speech.global": "全域",
	"media.speech.scope": "適用於",
	"media.speech.ask": "為 {name} 選擇聲音",
	"media.speech.voiceId": "聲音 ID",
	"media.speech.voiceSearch": "聲音 ID 或搜尋",
	"media.speech.search.none": "沒有找到聲音。",
	"media.speech.clone": "參考音訊",
	"media.speech.clone.text": "參考音訊的文字內容",
	"media.speech.clone.consent": "新增授權錄音",
	"media.speech.clone.consentSet": "已新增授權錄音",
	"media.speech.test": "試聽",
	"media.speech.sample": "你好，這是我的聲音。",
	"media.speech.narration": "旁白",
	"media.speech.lines": "臺詞",
	"media.speech.play": "播放",
	"media.speech.pause": "暫停",
	"media.speech.stop": "停止",
	"media.speech.generateAll": "全部生成",
	"media.speech.download": "下載音訊",
	"media.speech.regenerateLine": "重新生成這一句",
	"media.speech.deleteLine": "刪除這一句的語音",
	"media.speech.regenerateAll": "全部重新生成",
	"media.speech.deleteAll": "刪除語音",
	"media.speech.panel.open": "語音面板",
	"media.speech.panel.title": "語音",
	"media.speech.panel.off": "語音合成未開啟。",
	"media.speech.panel.empty": "沒有可朗讀的內容。",
	"media.speech.panel.playAll": "全部播放",
	"media.speech.panel.count": "{n} 段",
	"media.speech.panel.tags": "可用標籤",
	"media.speech.panel.voice": "聲音",
	"media.speech.panel.noVoice": "未設定聲音",
	"media.speech.panel.text": "{who} 的語音提示",
	"media.speech.panel.edited": "已修改",
	"media.speech.panel.save": "儲存",
	"media.speech.panel.revert": "還原",
	"media.speech.panel.generate": "生成",
	"media.speech.state.none": "未生成",
	"media.speech.state.loading": "生成中",
	"media.speech.state.ready": "已生成",
	"media.speech.state.error": "失敗",
	"media.speech.state.playing": "播放中",
	"media.image.view": "檢視大圖",
	"media.image.generating": "生成中…",
	"media.image.previous": "上一張",
	"media.image.next": "下一張",
	"media.image.prompt": "提示詞",
	"media.image.generate": "生成",
	"media.image.retry": "重試",
	"media.image.regenerate": "重新生成",
	"media.image.openPanel": "編輯",
	"media.image.panel": "影像",
	"media.image.which": "影像",
	"media.image.nth": "影像 {n}",
	"media.image.ratio": "比例",
	"media.image.ratio.auto": "自動",
	"media.image.caption": "標題",
	"media.image.refs.unsupported": "目前連線不支援參考圖。",
	"media.image.refs.empty": "本聊天沒有參考圖。",
	"media.image.refs.unavailable": "不可用",
	"media.image.versions": "版本",
	"media.image.versions.empty": "暫無影像。",
	"media.image.show": "顯示第 {n} 個版本",
	"media.image.restore": "還原",
	"media.image.saveGenerate": "生成",
	"media.image.gone": "該影像已不在目前訊息中。",
	"media.image.download": "下載",
	"media.error.proxy.disabled": "SillyTavern 的 CORS 代理未開啟。請在 config.yaml 中設定 enableCorsProxy: true 並重啟，或改用自訂代理。",
	"media.error.proxy.unsupported": "目前 TauriTavern 版本沒有 CORS 代理。請更新 TauriTavern，或改用自訂代理。",
	"media.error.proxy.body": "SillyTavern 的 CORS 代理只轉發 JSON 請求。請對此 API 關閉代理，或改用自訂代理。",
	"media.error.proxy.noCustomUrl": "請在多模態標籤頁填寫自訂代理地址。",
	"media.error.noConnection": "沒有影像連線。請在多模態標籤頁新增。",
	"media.error.network": "請求被攔截或無法連線伺服器。請檢查 Base URL，或把 CORS 代理設為自動 / 始終。",
	"media.error.body": "請求體覆蓋無效：{error}",
	"debug.images": "生成的影像",
	"debug.images.hint": "刪除已沒有任何聊天使用的影像（已刪除的訊息、swipe 或聊天）。會先掃描所有聊天。",
	"debug.images.clean": "清理未使用的影像",
	"debug.images.confirm": "掃描所有聊天，並刪除沒有任何聊天使用的生成影像？此操作無法復原。",
	"debug.images.scanning": "正在掃描聊天 {done} / {total}",
	"debug.images.done": "已刪除 {removed} 張，保留 {kept} 張。",
	"debug.images.failed": "未刪除任何影像：{error}",
	"media.image.missing": "此裝置上找不到該影像"
}, bm = [
	"prefill",
	"plaintext",
	"structured",
	"tool-single",
	"tool-multi"
], xm = [
	"auto",
	"on",
	"off"
], Sm = [
	"off",
	"vertex",
	"aistudio"
], Cm = ["annotations", "speech"], wm = (e) => Cm.includes(e.kind), Tm = [
	"keep",
	"truncate",
	"remove"
], Em = [
	"current",
	"profile",
	"model"
], eh = [
	"transport",
	"forceTool",
	"parallelTools",
	"syntheticTurn",
	"sendThoughtSignature",
	"openAiSignatures",
	"streamToolArguments",
	"maxSteps",
	"assumeToolSupport"
], th = class extends Error {
	source;
	pos;
	constructor(e, t, n) {
		super(`${e} at ${n} in \`${t}\``), this.source = t, this.pos = n;
	}
}, nh = [
	"==",
	"!=",
	"<=",
	">=",
	"&&",
	"||",
	"<",
	">",
	"!",
	"(",
	")",
	"[",
	"]",
	","
];
function rh(e) {
	let t = [], n = 0;
	for (; n < e.length;) {
		let r = e[n];
		if (/\s/.test(r)) {
			n++;
			continue;
		}
		if (r === "\"" || r === "'") {
			let i = n + 1, a = "";
			for (; i < e.length && e[i] !== r;) e[i] === "\\" && i + 1 < e.length ? (a += e[i + 1], i += 2) : a += e[i++];
			if (i >= e.length) throw new th("Unterminated string", e, n);
			t.push({
				k: "str",
				v: a,
				pos: n
			}), n = i + 1;
			continue;
		}
		if (/[0-9]/.test(r) || r === "-" && /[0-9]/.test(e[n + 1] ?? "")) {
			let r = /^-?\d+(\.\d+)?/.exec(e.slice(n));
			t.push({
				k: "num",
				v: Number(r[0]),
				pos: n
			}), n += r[0].length;
			continue;
		}
		if (/[A-Za-z_]/.test(r)) {
			let r = /^[A-Za-z_][A-Za-z0-9_-]*(\.[A-Za-z_][A-Za-z0-9_-]*)*/.exec(e.slice(n));
			t.push({
				k: "id",
				v: r[0],
				pos: n
			}), n += r[0].length;
			continue;
		}
		let i = nh.find((t) => e.startsWith(t, n));
		if (!i) throw new th(`Unexpected character '${r}'`, e, n);
		t.push({
			k: "op",
			v: i,
			pos: n
		}), n += i.length;
	}
	return t.push({
		k: "end",
		pos: e.length
	}), t;
}
var ih = {
	"||": 1,
	"&&": 2,
	"==": 3,
	"!=": 3,
	"<": 4,
	"<=": 4,
	">": 4,
	">=": 4,
	in: 4
};
function ah(e) {
	let t = rh(e), n = 0, r = () => t[n], i = () => t[n++], a = (t) => {
		let n = i();
		if (n.k !== "op" || n.v !== t) throw new th(`Expected '${t}'`, e, n.pos);
	}, o = (e) => e.k === "op" && e.v in ih ? e.v : e.k === "id" && e.v === "in" ? "in" : null;
	function s() {
		let t = i();
		switch (t.k) {
			case "str":
			case "num": return {
				t: "lit",
				v: t.v
			};
			case "id": return t.v === "true" ? {
				t: "lit",
				v: !0
			} : t.v === "false" ? {
				t: "lit",
				v: !1
			} : t.v === "null" ? {
				t: "lit",
				v: null
			} : {
				t: "var",
				path: t.v
			};
			case "op":
				if (t.v === "!") return {
					t: "not",
					e: s()
				};
				if (t.v === "(") {
					let e = c(0);
					return a(")"), e;
				}
				if (t.v === "[") {
					let e = [];
					if (r().k !== "op" || r().v !== "]") do
						e.push(c(0));
					while (r().k === "op" && r().v === "," && i());
					return a("]"), {
						t: "arr",
						items: e
					};
				}
				throw new th(`Unexpected '${t.v}'`, e, t.pos);
			default: throw new th("Unexpected end of expression", e, t.pos);
		}
	}
	function c(e) {
		let t = s();
		for (;;) {
			let n = o(r());
			if (!n) break;
			let a = ih[n];
			if (a < e) break;
			i();
			let s = c(a + 1);
			t = {
				t: "bin",
				op: n,
				l: t,
				r: s
			};
		}
		return t;
	}
	let l = c(0), u = r();
	if (u.k !== "end") throw new th("Unexpected token", e, u.pos);
	return l;
}
function oh(e, t) {
	return e === t || e == null && t == null ? !0 : typeof e == "number" && typeof t == "string" ? String(e) === t : typeof e == "string" && typeof t == "number" && e === String(t);
}
function sh(e) {
	return Array.isArray(e) ? e.length > 0 : !!e;
}
function ch(e, t) {
	switch (e.t) {
		case "lit": return e.v;
		case "arr": return e.items.map((e) => ch(e, t));
		case "var": return t(e.path);
		case "not": return !sh(ch(e.e, t));
		case "bin": {
			if (e.op === "&&") return sh(ch(e.l, t)) && sh(ch(e.r, t));
			if (e.op === "||") return sh(ch(e.l, t)) || sh(ch(e.r, t));
			let n = ch(e.l, t), r = ch(e.r, t);
			switch (e.op) {
				case "==": return oh(n, r);
				case "!=": return !oh(n, r);
				case "in": return Array.isArray(r) ? r.some((e) => oh(n, e)) : typeof r == "string" && typeof n == "string" && r.includes(n);
				default: {
					let t = Number(n ?? 0), i = Number(r ?? 0);
					return e.op === "<" ? t < i : e.op === "<=" ? t <= i : e.op === ">" ? t > i : t >= i;
				}
			}
		}
	}
}
function lh(e, t) {
	return !e || sh(ch(e, t));
}
function uh(...e) {
	let t = e.filter((e) => !!e);
	if (t.length) return t.reduce((e, t) => ({
		t: "bin",
		op: "&&",
		l: e,
		r: t
	}));
}
// packages/protocol/src/macros.ts
var dh = /\{\{ap::([^{}]*?)\}\}/g;
function fh(e, t, n = 0) {
	if (n > 8 || !e.includes("{{ap::")) return e;
	let r = !1, i = e.replace(dh, (e, n) => {
		let i = t(n.split("::").map((e) => e.trim()));
		return i === void 0 ? e : (r = !0, i);
	});
	return r ? fh(i, t, n + 1) : i;
}
// packages/protocol/src/tags.ts
function ph(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function mh(e) {
	return e.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}
function hh(e) {
	let t = {};
	for (let n of e.matchAll(/([A-Za-z_][\w-]*)\s*=\s*("([^"]*)"|'([^']*)')/g)) t[n[1]] = mh(n[3] ?? n[4] ?? "");
	return t;
}
function gh(e, t) {
	let n = [], r = RegExp(`<${ph(t)}(\\s[^<>]*)?>`, "g"), i = `</${t}>`, a;
	for (; a = r.exec(e);) {
		let t = a.index + a[0].length, o = e.indexOf(i, t);
		if (o < 0) {
			n.push({
				inner: e.slice(t),
				attrs: hh(a[1] ?? ""),
				open: !0,
				start: a.index,
				end: e.length
			});
			break;
		}
		n.push({
			inner: e.slice(t, o),
			attrs: hh(a[1] ?? ""),
			open: !1,
			start: a.index,
			end: o + i.length
		}), r.lastIndex = o + i.length;
	}
	return n;
}
function _h(e, t) {
	if (!t.length) return e;
	let n = [...t].sort((e, t) => e.start - t.start), r = "", i = 0;
	for (let t of n) t.start < i || (r += e.slice(i, t.start), i = t.end);
	return r + e.slice(i);
}
function vh(e, t) {
	let n = gh(e, t)[0];
	return n ? mh(n.inner).trim() : void 0;
}
function yh(e) {
	let t = e.lastIndexOf("<");
	if (t < 0) return 0;
	let n = e.slice(t);
	return n.includes(">") ? 0 : n === "<" || n === "</" || /^<\/?[A-Za-z_!][^\s<>]*(\s[^<>]*)?$/.test(n) ? n.length : 0;
}
function bh(e) {
	return e.replace(/<!--[\s\S]*?-->/g, "").replace(/<!--[\s\S]*$/, "");
}
var xh = "{==", Sh = "==}", Ch = "{>>", wh = "<<}", Th = /\n[ \t]*\n/g;
function Eh(e, t) {
	Th.lastIndex = t;
	let n = Th.exec(e);
	return n ? n.index : 1e400;
}
function eg(e, t) {
	let n = 0;
	for (let r of t) for (let t = Math.min(r.length - 1, e.length); t > n; t--) if (e.endsWith(r.slice(0, t))) {
		n = t;
		break;
	}
	return n;
}
function tg(e, t, n, r) {
	let i = Eh(e, t), a = e.indexOf(n, t);
	return a >= 0 && a < i ? a : i !== 1e400 || r ? -1 : null;
}
function ng(e, t = {}) {
	let n = t.final ?? !0, r = [], i = [], a = "", o = 0;
	for (; o < e.length;) if (e.startsWith(xh, o)) {
		let t = o + 3, s = tg(e, t, Sh, n);
		if (s === null) {
			let n = e.slice(t);
			a += n.slice(0, n.length - eg(n, [Sh]));
			break;
		}
		if (s < 0) {
			let n = Math.min(Eh(e, t), e.length);
			a += e.slice(t, n), r.push("annotations: unterminated `{==` dropped"), o = n;
			continue;
		}
		let c = e.slice(t, s), l = s + 3;
		for (; l < e.length && (e[l] === " " || e[l] === "	");) l++;
		let u = a.length;
		if (a += c, !n && (l >= e.length || Ch.startsWith(e.slice(l, l + 3)) && l + 3 > e.length)) break;
		if (e.startsWith(Ch, l)) {
			let t = l + 3, s = tg(e, t, wh, n);
			if (s === null) break;
			if (s >= 0) {
				let n = e.slice(t, s).trim();
				c.trim() && n ? i.push({
					start: u,
					end: a.length,
					quote: c,
					comment: n
				}) : r.push("annotations: empty quote or comment ignored"), o = s + 3;
				continue;
			}
		}
		r.push("annotations: highlight without comment"), o = s + 3;
	} else if (e.startsWith(Ch, o)) {
		let t = o + 3, i = tg(e, t, wh, n);
		if (i === null) break;
		if (i >= 0) {
			r.push("annotations: comment without highlight removed"), o = i + 3;
			continue;
		}
		a += Ch, o = t;
	} else {
		if (!n && e[o] === "{") {
			let t = e.slice(o);
			if (t.length < 3 && (xh.startsWith(t) || Ch.startsWith(t))) break;
		}
		a += e[o], o++;
	}
	let s = i.map((e, t) => ({
		id: `a${t + 1}`,
		start: e.start,
		end: e.end,
		quote: e.quote,
		prefix: a.slice(Math.max(0, e.start - 32), e.start),
		suffix: a.slice(e.end, e.end + 32),
		comment: e.comment
	}));
	return {
		text: a,
		annotations: s,
		warnings: r
	};
}
function rg(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[e.length - 1 - n] === t[t.length - 1 - n];) n++;
	return n;
}
function ig(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n];) n++;
	return n;
}
function ag(e, t) {
	if (!t.quote) return -1;
	let n = -1, r = -1, i = 1e400;
	for (let a = e.indexOf(t.quote); a >= 0; a = e.indexOf(t.quote, a + 1)) {
		let o = rg(t.prefix, e.slice(Math.max(0, a - t.prefix.length), a)) + ig(t.suffix, e.slice(a + t.quote.length, a + t.quote.length + t.suffix.length)), s = Math.abs(a - t.start);
		(o > r || o === r && s < i) && (n = a, r = o, i = s);
	}
	return n;
}
function og(e, t) {
	let n = !1;
	return {
		annotations: t.map((t) => {
			if (e.slice(t.start, t.end) === t.quote && !t.orphan) return t;
			let r = ag(e, t);
			if (n = !0, r < 0) return t.orphan ? t : {
				...t,
				orphan: !0
			};
			let { orphan: i, ...a } = t, o = r + t.quote.length;
			return {
				...a,
				start: r,
				end: o,
				prefix: e.slice(Math.max(0, r - 32), r),
				suffix: e.slice(o, o + 32)
			};
		}),
		changed: n
	};
}
function sg(e, t) {
	let n = og(e, t).annotations.filter((e) => !e.orphan).sort((e, t) => e.start - t.start), r = "", i = 0;
	for (let t of n) t.start < i || (r += `${e.slice(i, t.start)}${xh}${t.quote}${Sh}${Ch}${t.comment}${wh}`, i = t.end);
	return r + e.slice(i);
}
// packages/protocol/src/media.ts
var cg = [
	"openai",
	"gemini",
	"novelai",
	"openrouter"
], lg = [
	"tags",
	"description",
	"instruction"
], ug = (e) => e === "novelai" ? "tags" : "instruction", dg = [
	"fish",
	"elevenlabs",
	"minimax",
	"gemini",
	"openai",
	"deepseek",
	"openrouter"
], fg = {
	on: !1,
	auto: !1,
	api: "",
	prompt: "",
	style: !1,
	sfw: !1,
	refs: !1
}, pg = {
	on: !1,
	auto: !1,
	api: "",
	narrator: !1,
	characters: !1
}, mg = (e) => (e ?? []).map((e) => `- ${e.id}: ${e.description}`.trimEnd()).join("\n"), hg = [
	"1:1",
	"3:4",
	"4:3",
	"9:16",
	"16:9"
], gg = [
	"prompt",
	"refs",
	"ratio",
	"caption"
], _g = (e) => typeof e == "string" ? e : e == null ? "" : typeof e == "object" ? JSON.stringify(e) : String(e);
function vg(e) {
	let t = _g(e.prompt ?? e.description ?? e.text).trim();
	if (!t) return;
	let n = { prompt: t }, r = function(e) {
		let t = Array.isArray(e) ? e.map(_g) : typeof e == "string" ? e.split(/[,，、\n]/) : [];
		return [...new Set(t.map((e) => e.trim()).filter(Boolean))];
	}(e.refs ?? e.references);
	r.length && (n.refs = r);
	let i = function(e) {
		let t = _g(e).trim().replace(/[：xX×/]/g, ":").replace(/\s+/g, "");
		return hg.includes(t) ? t : void 0;
	}(e.ratio ?? e.aspect_ratio ?? e.aspectRatio);
	i && (n.ratio = i);
	let a = _g(e.caption ?? e.title).trim();
	return a && (n.caption = a), n;
}
function yg(e, t) {
	if (typeof e == "string") {
		let t = e.trim();
		if (t.startsWith("[") || t.startsWith("{")) try {
			e = JSON.parse(t);
		} catch {}
		typeof e == "string" && (e = t ? [{ prompt: t }] : []);
	}
	e && typeof e == "object" && !Array.isArray(e) && Array.isArray(e.images) && (e = e.images);
	let n = (Array.isArray(e) ? e : e && typeof e == "object" ? [e] : []).map((e) => vg(e && typeof e == "object" ? e : { prompt: e })).filter((e) => !!e), r = t && t > 0 ? n.slice(0, t) : n;
	return r.length ? { images: r } : void 0;
}
var bg = "speech", xg = "character", Sg = (e) => e.text ?? e.quote, Cg = /<\/?[A-Za-z][\w-]*(?:\s[^<>]*)?\/?>|\[[^\[\]\n]{1,40}\]/g;
function wg(e, t = Cg) {
	if (typeof t == "function") return t(e);
	let n = t.global ? t : new RegExp(t.source, `${t.flags}g`);
	n.lastIndex = 0;
	let r = e.replace(n, "");
	if (r === e) return e;
	let i = r.replace(/([ \t])[ \t]+/g, "$1");
	return /^\s/.test(e) || (i = i.replace(/^\s+/, "")), /\s$/.test(e) || (i = i.replace(/\s+$/, "")), i;
}
function Tg(e, t) {
	let n = 0;
	for (let r of t) for (let t = Math.min(r.length - 1, e.length); t > n; t--) if (e.endsWith(r.slice(0, t))) {
		n = t;
		break;
	}
	return n;
}
function Eg(e) {
	let t = e.lastIndexOf("<"), n = e.lastIndexOf("["), r = e.length;
	return t >= 0 && !e.includes(">", t) && (r = Math.min(r, t)), n >= 0 && !e.includes("]", n) && e.length - n <= 41 && (r = Math.min(r, n)), e.slice(0, r);
}
function e_(e, t = {}) {
	let n = t.tag || "speech", r = t.final ?? !0, i = t.cleaner ?? Cg, a = [], o = RegExp(`<${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s[^<>]*)?>`, "g"), s = `</${n}>`, c = `<${n}`, l = [], u = [], d = [], f = "", p = 0, m = (t, n) => {
		n <= t || (l.push({
			in: t,
			out: f.length,
			len: n - t
		}), f += e.slice(t, n));
	};
	for (; p < e.length;) {
		o.lastIndex = p;
		let t = o.exec(e), l = e.indexOf(s, p);
		if (l >= 0 && (!t || l < t.index)) {
			m(p, l), a.push(`speech: </${n}> without <${n}> removed`), p = l + s.length;
			continue;
		}
		if (!t) {
			let t = e.length;
			if (!r) {
				t -= Tg(e.slice(p), [c, s]);
				let n = e.lastIndexOf(c);
				if (n >= p && !e.includes(">", n)) {
					let r = e[n + c.length];
					(r === void 0 || /\s/.test(r)) && (t = Math.min(t, n));
				}
			}
			m(p, t);
			break;
		}
		m(p, t.index);
		let h = t[1] ?? "", g = mh(/\bcharacter\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(h)?.slice(1).find((e) => e !== void 0) ?? "").trim(), _ = t.index + t[0].length, v = e.indexOf(s, _);
		o.lastIndex = _;
		let y = o.exec(e);
		if (v < 0) {
			let t = e.slice(_);
			if (!r) {
				let e = wg(Eg(t.slice(0, t.length - Tg(t, [s]))), i);
				f += e;
				break;
			}
			a.push(`speech: unterminated <${n}> dropped`), p = _;
			continue;
		}
		let b = e.slice(_, v);
		y && y.index < v && (a.push(`speech: nested <${n}> dropped`), b = b.replace(new RegExp(o.source, "g"), ""));
		let x = wg(b, i), S = f.length;
		f += x, u.push({
			inStart: t.index,
			inEnd: v + s.length,
			outStart: S,
			outEnd: f.length
		}), x.trim() ? d.push({
			start: S,
			end: f.length,
			quote: x,
			text: b,
			character: g
		}) : a.push("speech: empty line ignored"), g || a.push("speech: line without a character"), p = v + s.length;
	}
	let h = d.map((e, t) => ({
		id: `s${t + 1}`,
		start: e.start,
		end: e.end,
		quote: e.quote,
		prefix: f.slice(Math.max(0, e.start - 32), e.start),
		suffix: f.slice(e.end, e.end + 32),
		character: e.character,
		...e.text === e.quote ? {} : { text: e.text }
	}));
	return {
		text: f,
		spans: h,
		warnings: a,
		map: (e) => {
			for (let t of l) if (e >= t.in && e <= t.in + t.len) return t.out + (e - t.in);
			for (let t of u) if (e >= t.inStart && e <= t.inEnd) return Math.min(t.outEnd, t.outStart + Math.max(0, e - t.inStart));
			let t = l.filter((t) => t.in + t.len <= e).at(-1);
			return t ? t.out + t.len : 0;
		}
	};
}
function t_(e, t) {
	let n = !1;
	return {
		spans: t.map((t) => {
			if (e.slice(t.start, t.end) === t.quote && !t.orphan) return t;
			let r = ag(e, t);
			if (n = !0, r < 0) return t.orphan ? t : {
				...t,
				orphan: !0
			};
			let { orphan: i, ...a } = t, o = r + t.quote.length;
			return {
				...a,
				start: r,
				end: o,
				prefix: e.slice(Math.max(0, r - 32), r),
				suffix: e.slice(o, o + 32)
			};
		}),
		changed: n
	};
}
var n_ = (e) => e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function r_(e, t, n = bg) {
	let r = t_(e, t).spans.filter((e) => !e.orphan).sort((e, t) => e.start - t.start), i = "", a = 0;
	for (let t of r) t.start < a || (i += `${e.slice(a, t.start)}<${n} ${xg}="${n_(t.character)}">${Sg(t)}</${n}>`, a = t.end);
	return i + e.slice(a);
}
function i_(e, t, n, r) {
	return t.map((t) => {
		let i = n.map(t.start);
		for (let n of r) {
			let r = n(t.quote), a = r ? ag(e, {
				quote: r,
				prefix: n(t.prefix),
				suffix: n(t.suffix),
				start: i
			}) : -1;
			if (a < 0) continue;
			let o = a + r.length, { orphan: s, ...c } = t;
			return {
				...c,
				start: a,
				end: o,
				quote: r,
				prefix: e.slice(Math.max(0, a - 32), a),
				suffix: e.slice(o, o + 32)
			};
		}
		return {
			...t,
			orphan: !0
		};
	});
}
function a_(e, t, n = {}) {
	let r = e_(e, n);
	if (!t?.length) return {
		text: r.text,
		spans: r.spans,
		anchors: t,
		warnings: r.warnings
	};
	let i = (e) => e_(e, n).text;
	return {
		text: r.text,
		spans: r.spans,
		anchors: i_(r.text, t, r, [i, (e) => wg(i(e), n.cleaner)]),
		warnings: r.warnings
	};
}
// packages/protocol/src/structures.ts
var o_ = [
	"date",
	"weekday",
	"time",
	"location",
	"weather"
], s_ = {
	date: ["date", "day"],
	weekday: [
		"weekday",
		"week",
		"dayOfWeek",
		"day_of_week"
	],
	time: ["time", "clock"],
	location: ["location", "place"],
	weather: ["weather"]
}, c_ = ["name", "previous_main"], l_ = {
	name: [
		"name",
		"storyline",
		"title"
	],
	previous_main: [
		"previous_main",
		"previousMain",
		"old_main",
		"oldMain",
		"main"
	]
}, u_ = {
	reply: [],
	impersonate: [],
	recap: [],
	memory: [
		"scope",
		"operation",
		"key",
		"content"
	],
	synopsis: [
		"time",
		"location",
		"event",
		"summary"
	],
	options: ["label", "content"],
	status: o_,
	storyline: c_,
	custom: [],
	annotations: [],
	image: gg,
	speech: []
};
function d_(e, t = (e) => e) {
	let n = (e) => e && t(e).trim() || void 0, r = (e, t) => {
		let r = n(t);
		return r ? {
			...e,
			description: r
		} : e;
	}, i = (t, n = { type: "string" }) => r(n, e.properties?.[t]), a = (t) => r(t, e.description);
	switch (e.kind) {
		case "reply":
		case "impersonate": return a({ type: "string" });
		case "recap": return a({ type: ["string", "null"] });
		case "memory": return a({
			type: "array",
			items: {
				type: "object",
				properties: {
					scope: i("scope", {
						type: "string",
						enum: ["memory", "global_memory"]
					}),
					operation: i("operation", {
						type: "string",
						enum: ["replace", "delete"]
					}),
					key: i("key"),
					content: i("content", { type: ["string", "null"] })
				},
				required: [
					"scope",
					"operation",
					"key",
					"content"
				],
				additionalProperties: !1
			}
		});
		case "synopsis": return a({
			type: "object",
			properties: {
				time: i("time"),
				location: i("location"),
				event: i("event"),
				summary: i("summary")
			},
			required: [
				"time",
				"location",
				"event",
				"summary"
			],
			additionalProperties: !1
		});
		case "options": return a({
			type: "array",
			items: {
				type: "object",
				properties: {
					label: i("label"),
					content: i("content")
				},
				required: ["label", "content"],
				additionalProperties: !1
			},
			...e.count ? {
				minItems: e.count,
				maxItems: e.count
			} : {}
		});
		case "status": return a({
			type: "object",
			properties: Object.fromEntries(o_.map((e) => [e, i(e)])),
			required: [...o_],
			additionalProperties: !1
		});
		case "storyline": {
			let t = (e.requested ?? c_).filter((e) => c_.includes(e));
			return a({
				type: "object",
				properties: Object.fromEntries(t.map((e) => [e, i(e)])),
				required: t,
				additionalProperties: !1
			});
		}
		case "annotations":
		case "speech": return a({ type: "string" });
		case "image": {
			let t = gg.filter((t) => !e.requested || e.requested.includes(t)), n = {
				prompt: { type: "string" },
				refs: {
					type: "array",
					items: { type: "string" }
				},
				ratio: {
					type: "string",
					enum: [...hg]
				},
				caption: { type: "string" }
			};
			return a({
				type: "array",
				items: {
					type: "object",
					properties: Object.fromEntries(t.map((e) => [e, i(e, n[e])])),
					required: t,
					additionalProperties: !1
				},
				maxItems: e.count && e.count > 0 ? e.count : 1
			});
		}
		case "custom": return e.shape === "kv" ? a({
			type: "object",
			additionalProperties: { type: "string" }
		}) : a({ type: "string" });
	}
}
function f_(e) {
	let t = {};
	for (let n of o_) t[n] = h_(s_[n].map(e).find((e) => e != null)).trim();
	return t;
}
function p_(e) {
	let t = {};
	for (let n of c_) t[n] = h_(l_[n].map(e).find((e) => e != null)).trim();
	return t;
}
function m_(e) {
	return e ? [
		[
			e.date,
			e.weekday,
			e.time
		].map((e) => (e ?? "").trim()).filter(Boolean).join(" "),
		e.location?.trim(),
		e.weather?.trim()
	].filter(Boolean).join(" | ") : "";
}
var h_ = (e) => typeof e == "string" ? e : e == null ? "" : typeof e == "object" ? JSON.stringify(e) : String(e);
function g_(e, t, n) {
	if (t !== void 0) switch (e) {
		case "annotations":
		case "speech": return;
		case "image": return yg(t, n?.count ?? 1);
		case "reply":
		case "impersonate": return h_(t).trim() || void 0;
		case "recap": return t === null ? null : h_(t).trim() || null;
		case "memory": {
			let e = Array.isArray(t) ? t : t && typeof t == "object" ? [t] : [], n = [];
			for (let t of e) {
				if (!t || typeof t != "object") continue;
				let e = t, r = h_(e.key ?? e.title).trim();
				if (!r) continue;
				let i = e.operation === "delete" ? "delete" : "replace", a = e.scope === "global_memory" || e.scope === "global" ? "global_memory" : "memory";
				n.push({
					scope: a,
					operation: i,
					key: r,
					content: i === "delete" ? null : h_(e.content)
				});
			}
			return n;
		}
		case "synopsis": {
			if (!t || typeof t != "object") return;
			let e = t;
			return {
				time: h_(e.time),
				location: h_(e.location),
				event: h_(e.event),
				summary: h_(e.summary)
			};
		}
		case "status":
			if (typeof t == "string") try {
				t = JSON.parse(t);
			} catch {
				return;
			}
			return !t || typeof t != "object" || Array.isArray(t) ? void 0 : f_((e) => t[e]);
		case "storyline": {
			if (typeof t == "string") {
				let e = t.trim();
				if (e.startsWith("{")) try {
					t = JSON.parse(e);
				} catch {}
				if (typeof t == "string") return e ? {
					name: e,
					previous_main: ""
				} : void 0;
			}
			if (!t || typeof t != "object" || Array.isArray(t)) return;
			let e = p_((e) => t[e]);
			return e.name || e.previous_main ? e : void 0;
		}
		case "options": return Array.isArray(t) ? t.map((e) => e && typeof e == "object" ? e : { content: e }).map((e) => ({
			label: h_(e.label ?? e.title).trim(),
			content: h_(e.content ?? e.text).trim()
		})).filter((e) => e.content || e.label) : void 0;
		case "custom":
			if (n?.shape === "kv") {
				if (typeof t == "string") try {
					t = JSON.parse(t);
				} catch {
					return;
				}
				return !t || typeof t != "object" || Array.isArray(t) ? void 0 : Object.fromEntries(Object.entries(t).map(([e, t]) => [e, h_(t)]));
			}
			return h_(t).trim() || void 0;
	}
}
function __(e, t) {
	let n = t[t.length - 1];
	if (n) switch (e.kind) {
		case "annotations":
		case "speech": return;
		case "image": return yg(t.filter((e) => !e.open).map((e) => /<[A-Za-z_]/.test(e.inner) ? {
			prompt: vh(e.inner, "prompt"),
			refs: vh(e.inner, "refs"),
			ratio: vh(e.inner, "ratio"),
			caption: vh(e.inner, "caption")
		} : mh(e.inner).trim()), e.count ?? 1);
		case "reply":
		case "impersonate": return g_(e.kind, mh(n.inner));
		case "recap": return g_("recap", mh(n.inner));
		case "memory": return g_("memory", t.filter((e) => !e.open).map((e) => ({
			scope: vh(e.inner, "scope"),
			operation: vh(e.inner, "operation"),
			key: vh(e.inner, "key"),
			content: vh(e.inner, "content") ?? null
		})));
		case "synopsis": return {
			time: vh(n.inner, "time") ?? "",
			location: vh(n.inner, "location") ?? "",
			event: vh(n.inner, "event") ?? "",
			summary: vh(n.inner, "summary") ?? ""
		};
		case "status": return f_((e) => vh(n.inner, e));
		case "storyline": {
			let e = p_((e) => vh(n.inner, e));
			return e.name || e.previous_main || /<[A-Za-z_]/.test(n.inner) || (e.name = mh(n.inner).trim()), e.name || e.previous_main ? e : void 0;
		}
		case "options": return gh(n.inner, "option").map((e) => ({
			label: (e.attrs.title ?? e.attrs.label ?? "").trim(),
			content: mh(e.inner).trim()
		})).filter((e) => e.content || e.label);
		case "custom":
			if (e.shape === "kv") {
				let e = {};
				for (let t of n.inner.matchAll(/<([A-Za-z_][\w-]*)(?:\s[^<>]*)?>([\s\S]*?)<\/\1>/g)) e[t[1]] = mh(t[2]).trim();
				return e;
			}
			return g_("custom", mh(n.inner), e);
	}
}
function v_(e, t) {
	let n = {}, r = [], i = [];
	for (let a of t) {
		if (wm(a)) continue;
		let t = gh(e, a.tag);
		if (!t.length) continue;
		i.push(...t), t.some((e) => e.open) && r.push(a.id);
		let o = __(a, t);
		o !== void 0 && (n[a.id] = o);
	}
	return {
		text: _h(e, i),
		values: n,
		open: r
	};
}
function y_(e) {
	return mh(e.replace(/<\/(p|blockquote)>\s*/gi, "\n\n").replace(/<(p|blockquote)(\s[^>]*)?>/gi, "").replace(/<[^>]+>/g, "")).replace(/\n{3,}/g, "\n\n").trim();
}
var b_ = (e, t) => {
	let n = e;
	for (let [e, r] of Object.entries(t)) n = n.replaceAll(`{{${e}}}`, String(r));
	return n;
};
function x_(e, t) {
	if (typeof t.order == "number") return t.order;
	let n = e.stages.findIndex((e) => e.id === t.id);
	return (n >= 0 ? n + 1 : e.stages.length + 1) * 100;
}
function S_(e, t) {
	return e.structureOrder?.[t.id] ?? t.order ?? { after: e.structuresAfter ?? "@content" };
}
function C_(e, t) {
	if (e.structuresAfter) {
		let n = t.findIndex((t) => t.id === e.structuresAfter);
		if (n >= 0) return n;
	}
	for (let e = t.length - 1; e >= 0; e--) if (t[e].kind === "content") return e;
	return t.length - 1;
}
function w_(e, t, n, r) {
	let i = String(Math.max(n, 1)).length;
	return b_(e, { n: String(t).padStart(i, "0") }) + r;
}
function T_(e, t, n, r, i) {
	let a = n.filter((e) => !wm(e)), o = t.map((t, n) => ({
		item: {
			type: "stage",
			stage: t,
			key: x_(e, t)
		},
		rank: 0,
		index: n
	})), s = C_(e, t), c = s >= 0 ? o[s].item.key : 1e400, l = (e) => {
		if (e === "@content") {
			for (let e = t.length - 1; e >= 0; e--) if (t[e].kind === "content") return o[e].item.key;
			return;
		}
		let n = t.findIndex((t) => t.id === e);
		return n >= 0 ? o[n].item.key : void 0;
	};
	a.forEach((t, n) => {
		let r = S_(e, t), i, a = 1;
		if (typeof r == "number") i = r;
		else if ("before" in r) {
			let e = l(r.before);
			e === void 0 ? i = c : (i = e, a = -1);
		} else i = l(r.after) ?? c;
		o.push({
			item: {
				type: "structure",
				structure: t,
				key: i
			},
			rank: a,
			index: n
		});
	}), o.sort((e, t) => e.item.key - t.item.key || e.rank - t.rank || e.index - t.index);
	let u = r.orderPrefix || "", d = o.length, f = o.map(({ item: e }, t) => {
		let n = e.type === "stage" ? i(e.stage) : e.structure.field, r = u ? w_(u, t + 1, d, n) : n;
		return {
			...e,
			position: t + 1,
			name: r
		};
	}), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
	for (let e of f) e.type === "stage" ? p.set(e.stage, e) : m.set(e.structure.id, e);
	let h = /* @__PURE__ */ new Map();
	f.forEach((e, t) => {
		if (e.type !== "structure") return;
		let n;
		for (let e = t - 1; e >= 0 && !n; e--) {
			let t = f[e];
			t.type === "stage" && (n = t.stage);
		}
		for (let e = t + 1; e < f.length && !n; e++) {
			let t = f[e];
			t.type === "stage" && (n = t.stage);
		}
		n && h.set(e.structure.id, n);
	});
	let g = (e) => f.flatMap((t) => t.type === "structure" && h.get(t.structure.id) === e ? [t.structure] : []);
	return {
		items: f,
		prefixed: !!u,
		prefix: u,
		stageField: (e) => p.get(e)?.name ?? i(e),
		structureField: (e) => m.get(e.id)?.name ?? e.field,
		hostOf: (e) => h.get(e.id),
		carriedBy: g,
		stageParam: (e, t) => {
			let n = p.get(e);
			return u && n && g(e).length ? w_(u, n.position, d, t) : t;
		}
	};
}
function E_(e, t, n) {
	let r = e.items.findIndex((e) => e.type === "structure" && e.structure.id === n.id);
	if (r < 0) return;
	let i = (n) => {
		let r = e.items[n];
		return r.type === "stage" && t.includes(r.stage) ? r.stage : void 0;
	};
	for (let e = r - 1; e >= 0; e--) {
		let t = i(e);
		if (t) return t;
	}
	for (let t = r + 1; t < e.items.length; t++) {
		let e = i(t);
		if (e) return e;
	}
}
function e1(e, t) {
	let n = (e) => e.replaceAll("{{field}}", t);
	return [
		e.description,
		e.formatPrompt.field,
		...Object.values(e.properties ?? {})
	].some((e) => e?.includes("{{field}}")) ? {
		...e,
		...e.description === void 0 ? {} : { description: n(e.description) },
		...e.properties ? { properties: Object.fromEntries(Object.entries(e.properties).map(([e, t]) => [e, n(t)])) } : {},
		formatPrompt: {
			...e.formatPrompt,
			field: n(e.formatPrompt.field)
		}
	} : e;
}
// packages/protocol/src/workflow.ts
var t1 = {
	turn: {
		name: "ap_turn",
		field: "step{{n}}_{{actor}}_{{stage}}",
		fieldDescription: "{{label}}"
	},
	submit: {
		name: "ap_submit_turn",
		description: "Submit the complete workflow for this turn: every stage in order, then the final content and structures."
	},
	stage: {
		name: "ap_stage_{{stage}}",
		description: "{{label}}",
		param: { name: "content" },
		patchParam: { name: "edits" }
	},
	patch: {},
	envelope: {
		thinking: { name: "thinking" },
		result: { name: "result" }
	},
	structurePrefix: "z_",
	results: {
		next: "Recorded. Continue with `{{next}}`.",
		done: "Recorded. The workflow is complete.",
		unknown: "Unknown tool {{name}}.",
		nudge: "Continue the workflow: call `{{next}}` now."
	},
	jsonStringHint: "(JSON object encoded as a string)",
	callerSchemaHint: "After your thinking, output the result as one JSON code block (```json … ```) that matches this JSON Schema:\n\n```json\n{{schema}}\n```"
}, n1 = (e) => e;
function r1(e, t) {
	let n = e;
	for (let [e, r] of Object.entries(t)) n = n.replaceAll(`{{${e}}}`, String(r));
	return n;
}
function i1(e, t) {
	return e.stages.filter((e) => lh(e.when, t));
}
function a1(e) {
	for (let t = e.length - 1; t >= 0; t--) if (e[t].kind === "content") return t;
	return -1;
}
function o1(e, t) {
	return {
		n: e.indexOf(t) + 1,
		stage: t.id,
		actor: t.actor,
		label: t.label
	};
}
function s1(e, t, n = t1) {
	return r1(t.field?.name ?? n.turn.field, o1(e, t));
}
function c1(e, t, n = t1) {
	return r1(t.tool?.name ?? n.stage.name, o1(e, t));
}
function l1(e, t = t1) {
	let n = e.kind === "patch" ? t.stage.patchParam : t.stage.param, r = e.tool?.param, i = r?.description ?? n.description;
	return {
		name: r?.name ?? n.name,
		...i ? { description: i } : {}
	};
}
var u1 = (e, t) => t ? {
	...e,
	description: t
} : e;
function d1(e = t1, t = n1, n) {
	let r = e.patch, i = (e) => e ? t(e) : void 0;
	return u1({
		type: "array",
		items: {
			type: "object",
			properties: {
				old_string: u1({ type: "string" }, i(r.old)),
				new_string: u1({ type: "string" }, i(r.new))
			},
			required: ["old_string", "new_string"],
			additionalProperties: !1
		}
	}, n ?? i(r.description));
}
function f1(e, t, n = t1, r = n1) {
	return e.kind === "patch" ? d1(n, r, t) : u1({ type: "string" }, t);
}
function p1(e, t, n) {
	return {
		type: "function",
		function: {
			name: e,
			...t ? { description: t } : {},
			parameters: n
		}
	};
}
function m1(e, t, n, r, i = n1, a) {
	let o = r.filter((e) => !wm(e)), s = (e, t) => {
		if (e) return i(t ? r1(e, o1(n, t)) : e).trim() || void 0;
	}, c = a ? h1(T_(t, n, o, e, (t) => s1(n, t, e)), a) : T_(t, n, o, e, (t) => s1(n, t, e)), l = a ? new Set(a.stages) : void 0, u = a ? new Set(a.structures.map((e) => e.id)) : void 0, d = (e) => l ? e.type === "stage" ? l.has(e.stage) : u.has(e.structure.id) : !0, f = l ? n.filter((e) => l.has(e)) : n, p = (e) => c.stageField(e), m = (e) => c.structureField(e), h = (t) => c1(n, t, e), g = (t) => c.stageParam(t, l1(t, e).name), _ = (e, t, n) => {
		var r;
		let a = m(n);
		e[a] = d_(e1(n, a), i), (r = n.kind) === "memory" || r === "recap" || t.push(a);
	}, v = () => {
		let t = {}, n = [];
		for (let r of c.items) {
			if (!d(r)) continue;
			if (r.type === "structure") {
				_(t, n, r.structure);
				continue;
			}
			let a = r.stage;
			t[r.name] = f1(a, s(a.field?.description ?? e.turn.fieldDescription, a), e, i), a.optional || n.push(r.name);
		}
		return {
			type: "object",
			properties: t,
			required: n,
			additionalProperties: !1
		};
	}, y = () => f.map((t) => {
		let n = {}, r = [], a = l1(t, e), o = c.carriedBy(t), l = c.items.find((e) => e.type === "stage" && e.stage === t), u = () => {
			let o = g(t);
			n[o] = f1(t, s(a.description, t), e, i), r.push(o);
		}, d = !1;
		for (let e of o) {
			let t = c.items.findIndex((t) => t.type === "structure" && t.structure === e);
			!d && t > l.position - 1 && (u(), d = !0), _(n, r, e);
		}
		return d || u(), p1(h(t), s(t.tool?.description ?? e.stage.description, t), {
			type: "object",
			properties: n,
			required: r,
			additionalProperties: !1
		});
	}), b = {
		thinking: e.envelope.thinking.name,
		result: e.envelope.result.name
	};
	return {
		layout: c,
		fieldOf: p,
		structureFieldOf: m,
		toolOf: h,
		paramOf: g,
		stageOfTool: (e) => n.find((t) => h(t) === e),
		schema: () => {
			let t = s(e.turn.description);
			return {
				name: e.turn.name,
				...t ? { description: t } : {},
				value: v()
			};
		},
		turnSchema: v,
		submitTool: (t) => p1(e.submit.name, s(e.submit.description), t ?? v()),
		stageTools: y,
		envelope: (t) => ({
			type: "object",
			properties: {
				[b.thinking]: u1({ type: "string" }, s(e.envelope.thinking.description)),
				[b.result]: u1(t, s(e.envelope.result.description) ?? t.description)
			},
			required: [b.thinking, b.result],
			additionalProperties: !1
		}),
		envelopeKeys: b,
		toolNames: () => [e.submit.name, ...f.map(h)]
	};
}
function h1(e, t) {
	let { stages: n } = t, r = new Set(t.structures.map((e) => e.id)), i = (t) => e.items.flatMap((i) => i.type === "structure" && r.has(i.structure.id) && E_(e, n, i.structure) === t ? [i.structure] : []);
	return {
		...e,
		hostOf: (t) => r.has(t.id) ? E_(e, n, t) : void 0,
		carriedBy: i,
		stageParam: (t, n) => {
			let r = e.items.find((e) => e.type === "stage" && e.stage === t);
			return e.prefixed && r && i(t).length ? w_(e.prefix, r.position, e.items.length, n) : n;
		}
	};
}
function g1(e, t, n = (e) => e.label) {
	return [
		"Start",
		...e.map((e) => `${n(e)} (${t(e.actor)})${e.optional ? " [optional]" : ""}`),
		"(End)"
	].join(" -> ");
}
// packages/protocol/src/structure-ui.ts
function _1(e) {
	let t = e.ui;
	if (e.kind === "custom" && t) {
		if (t.module !== void 0) return {
			id: e.id,
			mode: "module",
			code: t.module,
			...t.style === void 0 ? {} : { style: t.style }
		};
		if (t.template !== void 0) return {
			id: e.id,
			mode: "template",
			code: t.template,
			...t.style === void 0 ? {} : { style: t.style }
		};
	}
}
function v1(e) {
	return Object.values(e.structures ?? {}).flatMap((e) => {
		let t = _1(e);
		return t ? [t] : [];
	});
}
function y1(e, t = 0) {
	let n = 0xdeadbeef ^ t, r = 0x41c6ce57 ^ t;
	for (let t = 0; t < e.length; t++) {
		let i = e.charCodeAt(t);
		n = Math.imul(n ^ i, 0x9e3779b1), r = Math.imul(r ^ i, 0x5f356495);
	}
	return n = Math.imul(n ^ n >>> 16, 0x85ebca6b) ^ Math.imul(r ^ r >>> 13, 0xc2b2ae35), r = Math.imul(r ^ r >>> 16, 0x85ebca6b) ^ Math.imul(n ^ n >>> 13, 0xc2b2ae35), (4294967296 * (2097151 & r) + (n >>> 0)).toString(36);
}
function b1(e) {
	let t = v1(e);
	return t.length ? y1(JSON.stringify(t.map((e) => [
		e.id,
		e.mode,
		e.code,
		e.style ?? ""
	]))) : "";
}
// packages/protocol/src/turn.ts
function x1(e) {
	return {
		stages: Object.fromEntries(e.map((e) => [e.id, { status: "pending" }])),
		structures: {},
		current: null,
		content: "",
		contentStarted: !1,
		openStructures: [],
		warnings: []
	};
}
function S1(e, t, n = !0) {
	t.content = "";
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (r.kind !== "content") continue;
		let i = t.stages[r.id]?.text?.trim();
		if (i) {
			t.content = i;
			break;
		}
	}
	!n && t.content && (t.content = t.content.slice(0, t.content.length - yh(t.content)).trimEnd());
}
function C1(e, t, n) {
	for (let r of e) {
		let e = t.stages[r.id], i = e.text !== void 0 && e.text.trim() !== "" || e.patches !== void 0;
		e.status = n ? i ? "done" : "missing" : r.id === t.current ? "streaming" : i ? "done" : "pending";
	}
}
function w1(e) {
	return e.map((e) => ({
		old_string: vh(e, "old_string") ?? "",
		new_string: vh(e, "new_string") ?? ""
	}));
}
function T1(e, t) {
	let n = x1(t.stages), r = bh(e), i = t.prefixes[t.user]?.trimEnd();
	if (i) {
		let e = RegExp(`(^|\\n)[ \\t]*${ph(i)}`).exec(r);
		e && (r = r.slice(0, e.index));
	}
	let a = v_(r, t.structures);
	n.structures = a.values, n.openStructures = a.open, r = a.text;
	let o = (e) => e.tag ?? (t.format === "tag" ? e.id : void 0), s = /* @__PURE__ */ new Set(), c = null;
	for (let e of t.stages) {
		let i = o(e);
		if (!i) continue;
		let a = gh(r, i);
		e.kind === "content" && t.format, s.add(e.id), a.length && (e.kind === "patch" ? n.stages[e.id].patches = w1(a.filter((e) => !e.open).map((e) => e.inner)) : n.stages[e.id].text = mh(a.map((e) => e.inner).join("\n\n")).trim(), a.some((e) => e.open) && (c = e.id), r = _h(r, a));
	}
	let l = t.stages.filter((e) => !s.has(e.id)), u = a1(t.stages), d = u >= 0 ? t.stages[u] : void 0;
	if (l.length) {
		let e = Object.entries(t.prefixes).filter(([e]) => e !== t.user).map(([e, t]) => ({
			id: e,
			re: ph(t.trimEnd())
		})).filter((e) => e.re), i = e.length ? RegExp(`(^|\\n)[ \\t]*(${e.map((e) => e.re).join("|")})[ \\t]*`, "g") : null, a = [];
		if (i) {
			let t = 0, n = null;
			for (let o of r.matchAll(i)) {
				a.push({
					actor: n,
					text: r.slice(t, o.index)
				});
				let i = o[2];
				n = e.find((e) => RegExp(`^${e.re}$`).test(i))?.id ?? null, t = o.index + o[0].length;
			}
			a.push({
				actor: n,
				text: r.slice(t)
			});
		} else a.push({
			actor: null,
			text: r
		});
		let o = -1, c = !1, f = !1, p = (e, t) => {
			let r = n.stages[e.id];
			r.text = (r.text ? `${r.text}

` : "") + t;
		}, m = (e) => t.contentMarker ? e.indexOf(t.contentMarker) : -1, h = d ? l.filter((e) => t.stages.indexOf(e) > u) : [];
		for (let e of a) {
			let r = e.text;
			if (!r.trim() && e.actor === null) continue;
			if (c) {
				let i = e.actor ? h.find((t) => t.actor === e.actor && l.indexOf(t) > o) : void 0;
				if (!i) {
					p(d, e.actor ? `${t.prefixes[e.actor]}${r}` : r);
					continue;
				}
				c = !1, o = l.indexOf(i), p(i, r), n.current = i.id;
				continue;
			}
			if (e.actor === null) o < 0 && (o = 0);
			else if (o < 0 || l[o].actor !== e.actor) {
				let t = l.findIndex((t, n) => n > o && t.actor === e.actor);
				t >= 0 ? o = t : o < 0 && (o = 0);
			}
			let i = m(r);
			if (i >= 0 && d) {
				r = r.slice(i + t.contentMarker.length), c = !0, o = l.indexOf(d), n.contentStarted = !0, f = !0, n.current = d.id, r.trim() && p(d, r);
				continue;
			}
			let a = l[o];
			a && (r.trim() && p(a, r), n.current = a.id, a === d && (n.contentStarted = !0, c = !0));
		}
		for (let e of l) {
			let t = n.stages[e.id];
			t.text !== void 0 && (t.text = t.text.trim());
		}
		if (t.final && t.contentMarker && !f && d && n.stages[d.id].text && n.warnings.push("content-marker-missing"), t.final && d && !n.stages[d.id].text && !s.has(d.id)) {
			let e = l.filter((e) => e !== d && e.actor === d.actor && n.stages[e.id].text), t = e[e.length - 1];
			if (t) n.stages[d.id].text = n.stages[t.id].text, n.stages[t.id].text = void 0, n.warnings.push("content-marker-missing");
			else if (!l.some((e) => n.stages[e.id].text)) {
				let e = r.trim();
				e && (n.stages[d.id].text = e, n.warnings.push("no-stages-found"));
			}
		}
	} else if (d) {
		let e = r.trim();
		e && !n.stages[d.id].text && (n.stages[d.id].text = e);
	}
	return c && !t.final && (n.current = c), d && n.stages[d.id].text && (n.contentStarted = !0), S1(t.stages, n, t.final), C1(t.stages, n, t.final), n;
}
function E1(e, t) {
	let n = x1(t.stages), r = e ?? {}, i = t.fieldOf ?? ((e) => s1(t.stages, e)), a = (e, t) => {
		if (e in r) return r[e];
		if (t) {
			let e = Object.keys(r).find((e) => e === t.id || e.endsWith(`_${t.id}`));
			return e ? r[e] : void 0;
		}
	}, o = t.structureFieldOf ?? ((e) => e.field), s = new Set(t.stages.map(i)), c = (e) => {
		let t = o(e);
		if (t in r) return r[t];
		if (e.field in r) return r[e.field];
		let n = Object.keys(r).find((t) => !s.has(t) && t.endsWith(`_${e.field}`));
		return n ? r[n] : void 0;
	}, l = null;
	for (let e of t.stages) {
		let t = a(i(e), e);
		t !== void 0 && (l = e.id, e.kind === "patch" ? n.stages[e.id].patches = e0(t) : n.stages[e.id].text = typeof t == "string" ? t : JSON.stringify(t));
	}
	for (let e of t.structures) {
		if (wm(e)) continue;
		let r = c(e), i = g_(e.kind, r, e);
		i !== void 0 && (n.structures[e.id] = i), t.final || t.openKey === void 0 || t.openKey !== o(e) && t.openKey !== e.field || n.openStructures.push(e.id);
	}
	let u = a1(t.stages);
	return t.final || (n.current = t.stages.find((e) => i(e) === t.openKey || e.id === t.openKey)?.id ?? (t.openKey ? null : l)), u >= 0 && n.stages[t.stages[u].id].text !== void 0 && (n.contentStarted = !0), S1(t.stages, n, t.final), C1(t.stages, n, t.final), n;
}
function e0(e) {
	return (Array.isArray(e) ? e : e && typeof e == "object" && Array.isArray(e.edits) ? e.edits : []).filter((e) => !!e && typeof e == "object").map((e) => ({
		old_string: String(e.old_string ?? e.old ?? ""),
		new_string: String(e.new_string ?? e.new ?? "")
	}));
}
// packages/protocol/src/patch.ts
function t0(e, t) {
	let n = 0;
	for (let r = e.indexOf(t); r >= 0; r = e.indexOf(t, r + t.length)) n++;
	return n;
}
function n0(e, t) {
	let n = t.old_string ?? "";
	if (!n.trim()) return {
		text: e,
		result: {
			...t,
			status: "empty"
		}
	};
	let r = t0(e, n);
	if (r === 1) return {
		text: e.replace(n, () => t.new_string),
		result: {
			...t,
			status: "applied"
		}
	};
	if (r > 1) return {
		text: e,
		result: {
			...t,
			status: "ambiguous"
		}
	};
	let i = n.trim().split(/\s+/).map(ph), a = new RegExp(i.join("\\s+"), "g"), o = [...e.matchAll(a)];
	if (o.length === 1) {
		let n = o[0];
		return {
			text: e.slice(0, n.index) + t.new_string + e.slice(n.index + n[0].length),
			result: {
				...t,
				status: "applied",
				fuzzy: !0
			}
		};
	}
	return {
		text: e,
		result: {
			...t,
			status: o.length ? "ambiguous" : "not-found"
		}
	};
}
function r0(e, t) {
	let n = [], r = e;
	for (let e of t) {
		let t = n0(r, e);
		r = t.text, n.push(t.result);
	}
	return {
		text: r,
		results: n
	};
}
// packages/protocol/src/meta.ts
function i0(e, t, n = !0) {
	let r = {
		present: !1,
		pure: !1,
		mixed: !1,
		segments: [],
		stripped: e
	};
	if (!t || !e) return r;
	let i = new RegExp(ph(t), "gi"), a = [], o;
	for (; o = i.exec(e);) {
		let t = o.index, r = t + o[0].length, s, c;
		if (!/[\p{L}\p{N}_]/u.test(e[r] ?? "")) {
			if (n && e[r] === "{") {
				let t = 0, n = r;
				for (; n < e.length; n++) if (e[n] === "{") t++;
				else if (e[n] === "}" && --t === 0) break;
				s = Math.min(n + 1, e.length), c = e.slice(r + 1, n).trim();
			} else {
				let t = /\n\s*\n/g;
				t.lastIndex = r;
				let n = t.exec(e);
				s = n ? n.index : e.length, c = e.slice(r, s).replace(/^[\s,，:：]+/, "").trim();
			}
			a.push({
				start: t,
				end: s,
				text: c
			}), i.lastIndex = s;
		}
	}
	if (!a.length) return r;
	let s = "", c = 0;
	for (let t of a) s += e.slice(c, t.start), c = t.end;
	s += e.slice(c), s = s.replace(/\n{3,}/g, "\n\n").trim();
	let l = s === "";
	return {
		present: !0,
		pure: l,
		mixed: !l,
		segments: a.map((e) => e.text).filter(Boolean),
		stripped: s
	};
}
// packages/protocol/src/template.ts
var a0 = class extends Error {
	line;
	constructor(e, t) {
		super(e), this.name = "TemplateError", this.line = t;
	}
}, o0 = /(<%%|%%>|<%=|<%-|<%_|<%#|<%|%>|-%>|_%>)/, s0 = /* @__PURE__ */ new Set([
	"%>",
	"-%>",
	"_%>"
]);
function c0(e) {
	return e == null ? "" : String(e).replace(/[&<>'"]/g, (e) => l0[e]);
}
var l0 = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&#34;",
	"'": "&#39;"
}, u0 = (e) => e.replace(/[ \t]*<%_/gm, "<%_").replace(/_%>[ \t]*/gm, "_%>");
function d0(e) {
	let t = u0(e).split(o0).filter((e) => e !== ""), n = "", r = null, i = !1, a = 1, o = (e) => {
		i &&= (e = e.replace(/^(?:\r\n|\r|\n)/, ""), !1), e && (n += `    ; __append(${JSON.stringify(e)})
`);
	}, s = (e) => e.replace(/;(\s*$)/, "$1");
	return t.forEach((e, c) => {
		if (e.startsWith("<%") && !e.startsWith("<%%")) {
			let n = t[c + 2];
			if (!n || !s0.has(n)) throw new a0(`Could not find matching close tag for "${e}".`, a);
		}
		let l = e.split("\n").length - 1;
		switch (e) {
			case "<%":
			case "<%_":
				r = "eval";
				break;
			case "<%=":
				r = "escaped";
				break;
			case "<%-":
				r = "raw";
				break;
			case "<%#":
				r = "comment";
				break;
			case "<%%":
				r = "literal", n += "    ; __append(\"<%\")\n";
				break;
			case "%%>":
				r = "literal", n += "    ; __append(\"%>\")\n";
				break;
			case "%>":
			case "-%>":
			case "_%>":
				r === "literal" && o(e), r = null, i = e.startsWith("-") || e.startsWith("_");
				break;
			default: {
				let t = e;
				switch ((r === "eval" || r === "escaped" || r === "raw") && t.lastIndexOf("//") > t.lastIndexOf("\n") && (t += "\n"), r) {
					case "eval":
						n += `    ; ${t}
`;
						break;
					case "escaped":
						n += `    ; __append(escapeFn(${s(t)}))
`;
						break;
					case "raw":
						n += `    ; __append(${s(t)})
`;
						break;
					case "comment": break;
					case "literal":
					case null: o(t);
				}
			}
		}
		l && (a += l, n += `    ; __line = ${a}
`);
	}), [
		"var __line = 1;",
		"var __output = \"\";",
		"function __append(s) { if (s !== undefined && s !== null) __output += s }",
		"try {",
		"  with (locals || {}) {",
		n,
		"  }",
		"  return __output;",
		"} catch (e) { rethrow(e, __line); }"
	].join("\n");
}
var f0 = () => {
	throw Error("include() is not supported in Advanced Preset templates");
}, p0 = (e, t) => {
	throw new a0(e instanceof Error ? `${e.name === "Error" ? "" : `${e.name}: `}${e.message}` : String(e), t);
}, m0 = /* @__PURE__ */ new Map(), h0 = 500;
function g0(e) {
	let t = m0.get(e);
	if (t) return t;
	let n = d0(e), r;
	try {
		r = Function("locals, escapeFn, include, rethrow", n);
	} catch (e) {
		throw new a0(`${e instanceof Error ? e.message : String(e)} (while compiling the template)`);
	}
	let i = (e) => r(e, c0, f0, p0);
	return m0.size >= h0 && m0.clear(), m0.set(e, i), i;
}
function _0(e, t) {
	return g0(e)(t);
}
function v0(e) {
	if (e && typeof e == "object" && !Object.isFrozen(e)) {
		Object.freeze(e);
		for (let t of Object.values(e)) v0(t);
	}
	return e;
}
// packages/protocol/src/directives.ts
var y0 = /<!--\s*@([a-z][\w-]*)\b([\s\S]*?)-->/g, b0 = /^\s*(```|~~~)/;
function x0(e) {
	let t = [], n = {};
	for (let r of e.matchAll(/([\w:.-]+)(?:\s*=\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^\s"']+)))?/g)) {
		let e = r[2] ?? r[3] ?? r[4];
		e === void 0 ? t.push(r[1]) : n[r[1]] = e.replace(/\\(["'\\])/g, "$1");
	}
	return {
		args: t,
		attrs: n
	};
}
var S0 = /<!--[ \t]*#/g, C0 = /<!--|-->/g;
function w0(e, t, n) {
	C0.lastIndex = t;
	for (let t = C0.exec(e); t; t = C0.exec(e)) if (n.depth += t[0] === "<!--" ? 1 : -1, n.depth === 0) return t.index + t[0].length;
	return -1;
}
function T0(e, t = [], n = 1, r) {
	let i = [{
		tokens: [],
		line: n
	}], a = (e) => {
		if (e.kind === "text" && !e.text) return;
		let t = i[i.length - 1].tokens, n = t[t.length - 1];
		e.kind === "text" && n?.kind === "text" ? n.text += e.text : t.push(e);
	}, o = (e, n, r, o = !1) => {
		if (!e.includes("<!--")) return a({
			kind: "text",
			text: e + n
		});
		let s = [...e.matchAll(y0)];
		if (!s.length) return a({
			kind: "text",
			text: e + n
		});
		let c = e.replace(y0, "").trim() === "", l = 0;
		for (let n of s) {
			n.index > l && a({
				kind: "text",
				text: e.slice(l, n.index)
			});
			let o = n[2].trim(), s = {
				name: n[1],
				...x0(o),
				raw: o,
				line: r,
				...c ? { alone: c } : {}
			};
			t.includes(s.name) ? i.push({
				head: s,
				tokens: [],
				line: r
			}) : a({
				kind: "directive",
				directive: s
			}), l = n.index + n[0].length;
		}
		c ? o && a({
			kind: "text",
			text: n
		}) : a({
			kind: "text",
			text: e.slice(l) + n
		});
	}, s = e.replace(/\r\n?/g, "\n").split("\n"), c = !1, l;
	return s.forEach((e, t) => {
		let r = t < s.length - 1 ? "\n" : "", i = n + t, u = 0, d = !0, f = !1;
		if (l) {
			let t = w0(e, 0, l);
			if (t < 0) return;
			d = l.blankBefore, l = void 0, f = !0, u = d ? E0(e, t) : t;
		} else if (b0.test(e) && (c = !c), c || !e.includes("<!--")) return a({
			kind: "text",
			text: e + r
		});
		let p = "";
		S0.lastIndex = u;
		for (let t = S0.exec(e); t; t = S0.exec(e)) {
			if (t.index < u) continue;
			p += e.slice(u, t.index), f = !0;
			let n = {
				depth: 1,
				line: i,
				blankBefore: d && !p.trim()
			}, r = w0(e, t.index + t[0].length, n);
			if (r < 0) {
				l = n, u = e.length;
				break;
			}
			u = !p || /\s$/.test(p) ? E0(e, r) : r, S0.lastIndex = u;
		}
		if (!f) return o(e, r, i);
		p += e.slice(u), (l || !e.slice(u).trim()) && (p = p.replace(/[ \t]+$/, "")), l ? p.trim() && o(p, "", i) : p.trim() ? o(p, r, i, !d) : d || a({
			kind: "text",
			text: r
		});
	}), l && r?.(`unclosed comment <!--# (opened at line ${l.line})`, l.line), i;
}
function E0(e, t) {
	for (; t < e.length && (e[t] === " " || e[t] === "	");) t++;
	return t;
}
var ev = [
	"system",
	"user",
	"assistant"
], tv = ["dialogue", "imperative"];
function nv(e, t, n, r) {
	let i = [{ pieces: [] }], a = [], o = () => uh(...a.map((e) => e.negated ? {
		t: "not",
		e: e.cond
	} : e.cond)), s, c = () => {
		let e = s;
		s = void 0;
		let n = function(e) {
			try {
				return g0(e), null;
			} catch (e) {
				return e instanceof a0 ? e : new a0(String(e));
			}
		}(e.text);
		n && t(`template: ${n.message}`, n.line === void 0 ? e.open : e.line + n.line - 1);
		let a = {
			...r ? { file: r } : {},
			line: e.line
		};
		i[i.length - 1].pieces.push(e.when ? {
			text: e.text,
			when: e.when,
			template: a
		} : {
			text: e.text,
			template: a
		});
	};
	for (let r of e) {
		if (s) {
			r.kind === "text" ? s.text += r.text : r.directive.name === "end" ? c() : t(`@${r.directive.name} cannot be used inside @template (use EJS tags such as <% if (…) { %>)`, r.directive.line);
			continue;
		}
		if (r.kind === "text") {
			let e = o();
			i[i.length - 1].pieces.push(e ? {
				text: r.text,
				when: e
			} : { text: r.text });
			continue;
		}
		let e = r.directive;
		switch (e.name) {
			case "as": {
				let n = e.args[0];
				ev.includes(n) || t(`@as expects one of ${ev.join(" | ")}`, e.line), a.length && t("@as cannot be used inside @if / @style", e.line), i.push({
					role: ev.includes(n) ? n : void 0,
					pieces: []
				});
				break;
			}
			case "style": {
				let n = e.args[0];
				if (n === "end") {
					a.pop();
					break;
				}
				if (!n || !tv.includes(n)) {
					t("@style expects dialogue | imperative", e.line);
					break;
				}
				a.length && a[a.length - 1].style && a.pop(), a.push({
					cond: ah(`style == "${n}"`),
					style: !0,
					line: e.line
				});
				break;
			}
			case "if":
				try {
					let t = ah(e.raw);
					n?.(t, e.line), a.push({
						cond: t,
						line: e.line
					});
				} catch (n) {
					t(n.message, e.line), a.push({
						cond: {
							t: "lit",
							v: !1
						},
						line: e.line
					});
				}
				break;
			case "else": {
				let n = a[a.length - 1];
				!n || n.negated ? t("@else without matching @if", e.line) : n.negated = !0;
				break;
			}
			case "end":
				a.length || t("@end without matching @if / @style / @template", e.line), a.pop();
				break;
			case "template":
				(e.args.length || Object.keys(e.attrs).length) && t("@template takes no arguments", e.line), s = {
					text: "",
					line: e.alone ? e.line + 1 : e.line,
					open: e.line,
					when: o()
				};
				break;
			default: t(`unknown directive @${e.name}`, e.line);
		}
	}
	return s &&= (t(`unclosed @template (opened at line ${s.open})`, s.open), void 0), a.length && t(`unclosed @if / @style (opened at line ${a[a.length - 1].line})`), i.filter((e) => e.pieces.some((e) => e.text.trim()));
}
function rv(e, t) {
	let n = [], r = (e, t) => n.push({
		message: e,
		line: t
	}), [i] = T0(e, [], 1, r), a = nv(i.tokens, r);
	return t && a[0] && !a[0].role && (a[0] = {
		...a[0],
		role: t
	}), {
		content: a,
		errors: n
	};
}
// packages/protocol/src/content.ts
function iv(e, t, n = (e) => e, r) {
	if (!e) return [];
	let i = [];
	for (let a of e) {
		let e = n(a.pieces.filter((e) => lh(e.when, t)).map((e) => e.template ? r?.(e) ?? "" : e.text).join("")).replace(/\n{3,}/g, "\n\n").trim();
		e && i.push(a.role ? {
			role: a.role,
			text: e
		} : { text: e });
	}
	return i;
}
var av = (e) => (e ?? []).flatMap((e) => e.pieces.filter((e) => e.template).map((e) => e.text));
function ov(e) {
	let t = e.entries.flatMap((e) => av(e.content));
	for (let n of e.workflows ?? []) {
		let e = n.sections, r = (e) => Object.values(e ?? {}).flatMap((e) => av(e));
		t.push(...av(e?.preamble), ...r(e?.intro), ...Object.values(e?.stages ?? {}).flatMap(r), ...r(e?.outro));
	}
	let n = [...e.userModules ?? [], ...e.userModuleTemplates ?? []].flatMap((e) => [e, ...Object.values(e.locales ?? {})]);
	for (let e of n) for (let n of e.entries) t.push(...av(rv(n.text, n.role).content));
	return t;
}
// packages/protocol/src/clone.ts
function K(e) {
	if (typeof e != "object" || !e) return e;
	if (Array.isArray(e)) return e.map((e) => K(e));
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== void 0 && (t[n] = K(r));
	return t;
}
// packages/protocol/src/semver.ts
function sv(e) {
	let t = /^v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?(?:-([0-9A-Za-z.-]+))?/.exec(e.trim());
	if (!t) return [
		0,
		0,
		0,
		""
	];
	let n = (e) => e === void 0 || e === "x" || e === "*" ? 0 : Number(e);
	return [
		n(t[1]),
		n(t[2]),
		n(t[3]),
		t[4] ?? ""
	];
}
function cv(e, t) {
	let n = sv(e), r = sv(t);
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] - r[e];
	return n[3] === r[3] ? 0 : n[3] ? r[3] ? n[3] < r[3] ? -1 : 1 : -1 : 1;
}
function lv(e, t) {
	return t.trim().split(/\s+/).every((t) => {
		let n = /^(<=|>=|<|>|=)?(.+)$/.exec(t);
		if (!n) return !1;
		let r = n[1] ?? "=", i = n[2];
		if (r === "=" && /x|\*/.test(i)) {
			let t = i.split("."), n = sv(e);
			return t.every((e, t) => e === "x" || e === "*" || Number(e) === n[t]);
		}
		let a = cv(e, i);
		return r === "<" ? a < 0 : r === "<=" ? a <= 0 : r === ">" ? a > 0 : r === ">=" ? a >= 0 : a === 0;
	});
}
// packages/protocol/src/config.ts
var uv = (e) => !!e && typeof e == "object" && !Array.isArray(e), dv = {
	transport: "structured",
	forceTool: !0,
	parallelTools: !1,
	sendThoughtSignature: !1,
	openAiSignatures: !1,
	streamToolArguments: "auto",
	maxSteps: 6,
	finalFallback: !0,
	assumeToolSupport: !1
}, fv = {
	target: { type: "current" },
	bindings: {},
	binding: "default"
}, pv = "default", mv = {
	enabled: !1,
	actors: {}
};
function hv(e) {
	let t = e.sendThoughtSignature;
	return t === !0 ? "vertex" : typeof t == "string" && Sm.includes(t) ? t : "off";
}
var gv = {
	enabled: !1,
	ttlMinutes: 5,
	maxDeferredTurns: 6
};
function _v(e, ...t) {
	let n = K(e);
	for (let e of t) n = vv(n, e);
	return n;
}
function vv(e, t) {
	if (t === void 0) return e;
	if (!uv(e) || !uv(t)) return K(t);
	let n = { ...e };
	for (let [r, i] of Object.entries(t)) n[r] = vv(e[r], i);
	return n;
}
function yv(e, t) {
	if (uv(e) && uv(t)) {
		let n = {};
		for (let [r, i] of Object.entries(e)) {
			let e = yv(i, t[r]);
			e !== void 0 && (n[r] = e);
		}
		return Object.keys(n).length ? n : void 0;
	}
	return JSON.stringify(e) === JSON.stringify(t) ? void 0 : K(e);
}
function bv(e, t, n = "", r = [], i = xv) {
	for (let a of Object.keys(e)) {
		let o = n ? `${n}.${a}` : a;
		i.has(n) || (a in t ? uv(e[a]) && uv(t[a]) && (bv(e[a], t[a], o, r, i), Object.keys(e[a]).length || delete e[a]) : (delete e[a], r.push(o)));
	}
	return r;
}
var xv = /* @__PURE__ */ new Set([
	"sampling",
	"connection.target",
	"connection.bindings",
	"multiModel.actors"
]);
function Sv(e, t, n) {
	let r = K(e);
	for (let e of t) if (lv(n, e.from)) for (let t of ["modules", "params"]) {
		let n = e.rename[t], i = r[t];
		if (n && uv(i)) for (let [e, t] of Object.entries(n)) e in i && (i[t] = i[e], delete i[e]);
	}
	return r;
}
function Cv(e, t) {
	return e.configurations.find((e) => e.id === t) ?? e.configurations.find((t) => t.id === e.defaultConfiguration);
}
// packages/protocol/src/params.ts
function wv(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "string" && typeof n != "number") continue;
		let e = String(n).trim();
		e && !t.includes(e) && t.push(e);
	}
	return t;
}
function Tv(e, t) {
	return e.type === "list" ? Array.isArray(t) && t.every((e) => typeof e == "string") : e.type === "number" ? typeof t == "number" && Number.isFinite(t) : typeof t == "string" || typeof t == "number";
}
function Ev(e, t) {
	let n = t === void 0 ? e.default : t;
	if (e.type === "list") return Array.isArray(n) ? wv(n) : Array.isArray(e.default) ? wv(e.default) : [];
	if (e.type === "number") {
		let t = typeof n == "number" ? n : typeof n == "string" && n.trim() !== "" ? Number(n) : NaN;
		return Number.isFinite(t) ? t : typeof e.default == "number" ? e.default : 0;
	}
	return typeof n == "string" || typeof n == "number" ? n : typeof e.default == "string" || typeof e.default == "number" ? e.default : "";
}
function ey(e, t, n) {
	if (t.type !== n.type) return e;
	switch (t.type) {
		case "string": {
			let r = e;
			return t.text ? r ? r + (n.separator ?? "") + t.text : t.text : r;
		}
		case "list": return [...e, ...t.items];
		case "dict": {
			let n = new Map(e);
			for (let { key: e, value: r } of t.items) r === null ? n.delete(e) : n.set(e, r);
			return n;
		}
	}
}
function ty(e, t) {
	let n = new Map(e.map((e) => [e.id, e])), r = Object.fromEntries(e.map((e) => [e.id, e.type === "string" ? "" : e.type === "list" ? [] : /* @__PURE__ */ new Map()]));
	for (let e of t) for (let t of e.vars ?? []) {
		let e = n.get(t.var);
		e && (r[t.var] = ey(r[t.var], t, e));
	}
	return r;
}
var ny = /^(?:true|false|yes|no|on|off|null|~|[-+]?(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|\.inf|\.nan)$/i;
function ry(e) {
	return !e || e !== e.trim() || /^[?:,[\]{}#&*!|>'"%@`]/.test(e) || /^-(?:\s|$)/.test(e) || /:(?:\s|$)|\s#|\t/.test(e) ? !1 : !ny.test(e);
}
function iy(e, t) {
	if (e.includes("\n")) {
		let n = e.replace(/\s+$/, "");
		return /^\s/.test(n) ? JSON.stringify(e) : `|
${n.split("\n").map((e) => e ? t + e : "").join("\n")}`;
	}
	return ry(e) ? e : JSON.stringify(e);
}
var ay = (e) => !e.includes("\n") && ry(e) ? e : JSON.stringify(e);
function oy(e) {
	return e.map((e) => `- ${iy(e, "  ")}`).join("\n");
}
function sy(e, t) {
	if (e === void 0) return "";
	if (typeof e == "string") return t === void 0 ? e : "";
	if (Array.isArray(e)) {
		if (t === void 0) return oy(e);
		if (!/^-?\d+$/.test(t)) return "";
		let n = Number(t);
		return e[n < 0 ? e.length + n : n] ?? "";
	}
	return t === void 0 ? function(e) {
		return [...e].map(([e, t]) => `${ay(e)}: ${iy(t, "  ")}`).join("\n");
	}(e) : t === "keys" ? oy([...e.keys()]) : t === "values" ? oy([...e.values()]) : e.get(t) ?? "";
}
// packages/protocol/src/storylines.ts
var cy = [
	"all",
	"if",
	"off"
], ly = {
	enabled: !0,
	freezeVariables: "all"
}, uy = (e) => cy.includes(e?.freezeVariables) ? e.freezeVariables : ly.freezeVariables, dy = (e, t) => e === "all" ? !t.main : e === "if" && t.if, fy = {
	name: "",
	main: !0,
	if: !1,
	new: !1,
	grouped: !1,
	naming: !1,
	namingMain: !1,
	switching: !1,
	frozen: !1
}, py = /(?<![A-Za-z0-9_#&/=])#([!@]?)([^\s#]*)\s*$/u, my = (e) => /^[^\s#!?@][^\s#]*$/u.test(e) && !/^if\?$/iu.test(e) && [...e].length <= 64;
function hy(e) {
	let t = py.exec(e);
	if (!t) return null;
	let n = t[2], r = /^if\?$/iu.test(n), i = n === "" ? "recent" : n === "?" || r ? "new" : "name";
	if (i === "name" && !my(n)) return null;
	let a = t[1] === "!";
	if (a && r) return null;
	let o = t.index;
	return {
		form: i,
		name: i === "name" ? n : "",
		switchMain: a,
		hide: t[1] === "@",
		ifLine: r,
		at: o,
		text: e.slice(0, o).trimEnd()
	};
}
function gy(e) {
	return hy(e)?.text ?? e;
}
function _y(e, t, n = !1) {
	let r = gy(e);
	return t ? `${r}${r ? " " : ""}#${n ? "!" : ""}${t}` : r;
}
function vy(e, t, n) {
	return n ? `${e.slice(0, t.at)}#${t.switchMain ? "!" : t.hide ? "@" : ""}${n}` : t.text;
}
function yy(e) {
	if (typeof e != "string") return "";
	let t = e.trim().replace(/^["'`“”‘’「」『』《》]+|["'`“”‘’「」『』《》]+$/gu, "").trim();
	t = t.replace(/^[#!?@\s]+/u, "").replace(/#/g, "").replace(/\s+/gu, "_").replace(/_+$/u, "");
	let n = [...t].slice(0, 64).join("");
	return my(n) ? n : "";
}
function by(e, t) {
	if (!t.has(e)) return e;
	for (let n = 2;; n++) {
		let r = `-${n}`, i = [...e].slice(0, 64 - r.length).join("");
		if (!t.has(i + r)) return i + r;
	}
}
var xy = (e) => /^if/i.test(e);
function Sy(e, t, n = (e) => e) {
	let r = "\0ap-storyline\0";
	return n(e.replaceAll("{{storyline}}", r)).replaceAll(r, () => t);
}
// packages/protocol/src/assemble.ts
function Cy(e) {
	return (t) => {
		let n = e;
		for (let e of t.split(".")) {
			if (typeof n != "object" || !n) return;
			n = n[e];
		}
		return n;
	};
}
function wy(e, t) {
	return !!e.groups[t]?.allowNone;
}
function Ty(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let n of e.modules) n.exclusive && n.toggle === "user" && t.modules[n.id] === !0 && !r.has(n.exclusive) && r.set(n.exclusive, n.id);
	for (let t of e.modules) {
		let n = t.exclusive;
		if (!n || r.has(n) || wy(e, n)) continue;
		let i = e.modules.filter((e) => e.exclusive === n && e.toggle === "user"), a = i.find((e) => e.default) ?? i[0];
		a && r.set(n, a.id);
	}
	let i = e.modules.filter((e) => e.toggle === "always" ? !0 : e.exclusive ? r.get(e.exclusive) === e.id : t.modules[e.id] === !0);
	return n ? i.filter((e) => lh(e.when, n)) : i;
}
function Ey(e, t) {
	let n = new Set(Ty(e, t).map((e) => e.id));
	return Object.fromEntries(e.modules.map((e) => [e.id, n.has(e.id)]));
}
function e2(e, t, n) {
	var r;
	let i = new Set(t.flatMap((e) => e.structures)), a = (r = n?.storyline) ? [...r.naming ? ["name"] : [], ...r.namingMain ? ["previous_main"] : []] : [];
	return Object.values(e.structures).filter((e) => i.has(e.id)).flatMap((e) => {
		switch (e.kind) {
			case "storyline": return a.length ? [{
				...e,
				requested: a
			}] : [];
			case "image": return n?.image?.on ? [{
				...e,
				requested: gg.filter((e) => e !== "refs" || n.image.refs)
			}] : [];
			case "speech": return n?.speech?.on ? [e] : [];
			default: return [e];
		}
	});
}
function t2(e, t, n) {
	return t.identity.names[n] || e.actors[n]?.name || n;
}
function n2(e, t, n, r) {
	return t && e.tools ? T_(t, n, r, e.tools, (t) => s1(n, t, e.tools)) : void 0;
}
function r2(e, t, n, r, i) {
	let { preset: a, config: o, vars: s, data: c = {} } = e, l = null, u = (e) => (l === null && (l = i ? n2(a, n, t, i) : void 0), l?.structureField(e) ?? e.field), d = (e, t = 0) => {
		let n = a.params.find((t) => t.id === e);
		if (!n) return "";
		let r = Ev(n, o.params[e]);
		if (r === void 0 || r === "" || r === 0 || Array.isArray(r) && r.length === 0) {
			if (n.fallback && t < 4) {
				let e = d(n.fallback, t + 1);
				if (e) return e;
			}
			return n.unset ?? "";
		}
		return Array.isArray(r) ? r.join(n.separator ?? ", ") : n.options?.find((e) => String(e.value) === String(r))?.text ?? String(r);
	}, f = 0, p = (e) => f > 4 ? e : fh(e, g), m = (e, t) => {
		let n = r[e];
		if (n === void 0) return "";
		f++;
		try {
			return sy(typeof n == "string" ? p(n) : Array.isArray(n) ? n.map(p) : new Map([...n].map(([e, t]) => [e, p(t)])), t);
		} finally {
			f--;
		}
	}, h = s.style, g = (e) => {
		let [r, i, l] = e;
		switch (r) {
			case "name": return t2(a, o, i);
			case "prefix": return o.identity.prefixes[i] || a.actors[i]?.prefix || `${t2(a, o, i)}: `;
			case "param": return d(i);
			case "lang": return a.params.some((e) => e.id === "language") && d("language") || "the language used in the story so far";
			case "structure": {
				let e = a.structures[i];
				return e ? l === "last" ? c.customLast?.[i] ?? "" : h === "dialogue" ? e.formatPrompt.tag : e.formatPrompt.field.replaceAll("{{field}}", u(e)) : "";
			}
			case "workflow": return i === "hint" ? n?.hint ?? "" : g1(t, (e) => t2(a, o, e));
			case "input": return i === "text" ? s.input?.shaped ? c.inputText ?? "" : "" : c.metaText ?? "";
			case "memory": return JSON.stringify((i === "global" ? c.memory?.global : c.memory?.chat) ?? {}, null, 2);
			case "recap": return c.recap ?? "";
			case "recent_meta": return c.recentMeta ?? "";
			case "var": return m(i, l);
			case "storyline": return i === "main" ? c.storyline?.main ?? "" : c.storyline?.name ?? s.storyline?.name ?? "";
			case "image": return i === "refs" && s.image?.on ? mg(c.image?.refs) : "";
			case "speech": return s.speech?.on ? i === "format" ? c.speech?.format ?? "" : i === "characters" ? (c.speech?.characters ?? []).join(", ") : "" : "";
		}
	};
	return g;
}
function i2(e, t, n, r, i) {
	return v0({
		...K(e),
		vars: K(function(e) {
			return Object.fromEntries(Object.entries(e).map(([e, t]) => [e, t instanceof Map ? Object.fromEntries(t) : t]));
		}(t)),
		sampling: K(n.sampling ?? {}),
		macro: (...e) => {
			let t = r(e.map((e) => String(e).trim()));
			return t === void 0 ? "" : i(t);
		}
	});
}
function a2(e, t, n) {
	return (r) => {
		try {
			return _0(r.text, e());
		} catch (e) {
			let i = e instanceof a0 ? e.line : void 0, a = r.template?.line !== void 0 && i !== void 0 ? r.template.line + i - 1 : r.template?.line, o = [r.template?.file, a].filter((e) => e !== void 0).join(":");
			return t.push(`template in ${n}${o ? ` (${o})` : ""}: ${e instanceof Error ? e.message : String(e)}`), "";
		}
	};
}
function o2(e, t) {
	if (!t.length) return [];
	if (e.merge === "none") return t.map((t) => ({
		role: t.role ?? e.role,
		content: t.text
	}));
	let n = [], r = [], i = () => {
		if (!r.length) return;
		let t = r.join(e.separator);
		n.push({
			role: e.role,
			content: typeof e.merge == "object" ? `<${e.merge.wrap}>
${t}
</${e.merge.wrap}>` : t
		}), r = [];
	};
	for (let e of t) e.role ? (i(), n.push({
		role: e.role,
		content: e.text
	})) : r.push(e.text);
	return i(), n;
}
function s2(e, t, n, r, i, a, o = []) {
	let s = t.sections, c = e.tools?.orderPrefix ? n2(e, t, n, o) : void 0, l = [...s.preamble ?? [], ...s.intro[r] ?? []];
	return n.forEach((t, o) => {
		let u = s.stages[t.id]?.[r];
		if (u?.length) {
			if (r === "imperative" && e.stageHeading) {
				let r = i === "tool-multi" ? c1(n, t, e.tools) : c?.stageField(t) ?? s1(n, t, e.tools), s = e.stageHeading.replaceAll("{{n}}", String(o + 1)).replaceAll("{{label}}", t.label).replaceAll("{{actor}}", t2(e, a, t.actor)).replaceAll("{{target}}", r).replaceAll("{{optional}}", t.optional ? " (optional)" : ""), [d, ...f] = u;
				l.push({
					...d,
					pieces: [{ text: `${s}

` }, ...d.pieces]
				}, ...f);
			} else l.push(...u);
		}
	}), l.push(...s.outro[r] ?? []), l;
}
function c2(e, t) {
	let { preset: n, config: r } = e, i = { ...e.vars }, a = t ?? n.workflows.find((e) => e.id === i.workflow), o = Cy(i), s = a ? i1(a, o) : [];
	i.stages = Object.fromEntries(s.map((e) => [e.id, !0])), i.phase = e.phase ? {
		stages: Object.fromEntries(e.phase.stages.map((e) => [e, !0])),
		index: e.phase.index,
		actor: e.phase.actor
	} : {
		stages: { ...i.stages },
		index: 0,
		actor: ""
	};
	let c = Cy(i), l = Ty(n, r, c), u = e2(n, l, i), d = ty(n.vars, l), f = r2({
		...e,
		vars: i
	}, s, a, d, u), p = (e) => fh(e, f), m = new Set(l.map((e) => e.id)), h = [], g, _ = () => g ??= i2(i, d, r, f, p), v = /* @__PURE__ */ new Map();
	for (let e of n.entries) {
		if (!m.has(e.module) || !lh(e.when, c)) continue;
		let t = v.get(e.region) ?? [];
		t.push(...iv(e.content, c, p, a2(_, h, `entry ${e.id}`))), v.set(e.region, t);
	}
	if (a) {
		let e = v.get(n.workflowRegion) ?? [], t = s2(n, a, s, i.style, i.transport, r, u);
		for (let n of iv(t, c, p, a2(_, h, `workflow ${a.id}`))) {
			let t = e[e.length - 1];
			!n.role && t && !t.role && t.workflow ? t.text += `

${n.text}` : e.push({
				...n,
				workflow: !0
			});
		}
		v.set(n.workflowRegion, e);
	}
	let y = {};
	for (let e of n.regions) e.native || (y[e.id] = o2(e, v.get(e.id) ?? []));
	return {
		vars: i,
		resolve: c,
		modules: l,
		structures: u,
		buildVars: d,
		workflow: a,
		stages: s,
		regions: y,
		expand: p,
		warnings: h
	};
}
function l2(e, t, n = {}) {
	let r = n.transport ?? t.connection.transport;
	return {
		transport: r,
		style: e.styles[r],
		workflow: t.connection.workflow,
		gen: {
			origin: "story",
			type: "normal",
			callerTools: !1,
			callerSchema: !1
		},
		meta: {
			present: !1,
			pure: !1,
			mixed: !1,
			task: null,
			recent: !1
		},
		modules: Ey(e, t),
		params: function(e, t) {
			return Object.fromEntries(e.params.map((e) => [e.id, Ev(e, t.params?.[e.id])]));
		}(e, t),
		flags: Object.fromEntries(e.regex.map((e) => [e.id, !1])),
		features: { tokenSaving: t.tokenSaving.enabled },
		stages: {},
		chat: { group: !1 },
		memory: {
			hasChat: !1,
			hasGlobal: !1
		},
		recap: { present: !1 },
		input: { shaped: !1 },
		last: {},
		storyline: { ...fy },
		image: { ...fg },
		speech: { ...pg },
		multiModel: !1,
		phase: {
			stages: {},
			index: 0,
			actor: ""
		},
		...n
	};
}
// packages/protocol/src/gemini.ts
var u2 = /* @__PURE__ */ new Set([
	"type",
	"format",
	"title",
	"description",
	"nullable",
	"enum",
	"maxItems",
	"minItems",
	"properties",
	"required",
	"minProperties",
	"maxProperties",
	"minLength",
	"maxLength",
	"pattern",
	"example",
	"anyOf",
	"propertyOrdering",
	"items",
	"minimum",
	"maximum"
]), d2 = /* @__PURE__ */ new Set([
	"string",
	"number",
	"integer",
	"boolean",
	"array",
	"object"
]), f2 = {
	string: ["enum", "date-time"],
	number: ["float", "double"],
	integer: ["int32", "int64"]
}, p2 = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function m2(e, t = {}) {
	let n = (e) => m2(e, t);
	if (!p2(e)) return { type: "string" };
	let r = { ...e };
	if (Array.isArray(r.allOf) && r.allOf.length === 1 && p2(r.allOf[0])) {
		let { allOf: e, ...t } = r;
		return n({
			...r.allOf[0],
			...t
		});
	}
	Array.isArray(r.oneOf) && !r.anyOf && (r.anyOf = r.oneOf), r.const !== void 0 && r.enum === void 0 && (r.enum = [r.const]);
	let i = {}, a = r.nullable === !0, o = (Array.isArray(r.type) ? r.type : r.type === void 0 ? [] : [r.type]).map(String);
	if (o.includes("null") && (a = !0, o = o.filter((e) => e !== "null")), o = o.filter((e) => d2.has(e)), Array.isArray(r.anyOf)) {
		let e = r.anyOf.filter(p2), t = e.filter((e) => e.type !== "null");
		if (t.length < e.length && (a = !0), t.length === 1 && !o.length) return h2({
			...n(t[0]),
			...r.description ? { description: r.description } : {}
		}, a);
		t.length && (i.anyOf = t.map((e) => n(e)));
	}
	if (o.length > 1) {
		let e = {
			...r,
			type: void 0,
			anyOf: void 0,
			oneOf: void 0,
			nullable: void 0
		};
		return h2({
			anyOf: o.map((t) => n({
				...e,
				type: t
			})),
			...typeof r.description == "string" ? { description: r.description } : {}
		}, a);
	}
	let s = o[0];
	s && (i.type = s);
	for (let [e, t] of Object.entries(r)) if (t !== void 0 && u2.has(e) && e !== "type" && e !== "anyOf" && e !== "nullable") switch (e) {
		case "properties":
			p2(t) && (i.properties = Object.fromEntries(Object.entries(t).map(([e, t]) => [e, n(t)])));
			break;
		case "items":
			i.items = n(Array.isArray(t) ? t[0] : t);
			break;
		case "enum": {
			let e = Array.isArray(t) ? t.filter((e) => e != null).map(String) : [];
			e.length && (!s || s === "string") && (i.enum = e, i.type = "string");
			break;
		}
		case "format":
			s && f2[s]?.includes(String(t)) && (i.format = t);
			break;
		case "required":
			Array.isArray(t) && (i.required = t.map(String));
			break;
		default: i[e] = t;
	}
	if (i.type === "object" || !i.type && i.properties) {
		let e = p2(i.properties) ? i.properties : {}, n = Object.keys(e);
		if (!n.length) {
			let e = [i.description, t.jsonStringHint].filter((e) => typeof e == "string" && e).join(" ");
			return h2({
				type: "string",
				...e ? { description: e } : {}
			}, a);
		}
		i.type = "object", Array.isArray(i.required) && (i.required = i.required.filter((e) => n.includes(e))), i.propertyOrdering = n;
	}
	return i.type === "array" && !i.items && (i.items = { type: "string" }), h2(i, a);
}
function h2(e, t) {
	return t && (e.nullable = !0), e;
}
function g2(e, t = {}) {
	return e.map((e) => {
		let n = e?.function?.parameters;
		if (!p2(n)) return e;
		let r = p2(n.properties) ? n.properties : {};
		return Object.keys(r).length ? {
			...e,
			function: {
				...e.function,
				parameters: m2(n, t)
			}
		} : e;
	});
}
// packages/protocol/src/tavern-helper.ts
var _2 = "tavern_helper", v2 = "1.10.0", y2 = "advanced_preset_file", b2 = [
	"https://github.com/mirrorange/advanced-preset",
	"https://gitlab.com/mirrorange/advanced-preset",
	"https://codeberg.org/mirrorange/advanced-preset"
], x2 = (e) => typeof e == "string" && /^https?:\/\/[^\s/?#]+[^\s]*$/i.test(e.trim()), S2 = "ap_install_notice", C2 = "⟦ap:install-notice⟧", w2 = "6f1d6c2e-5a4b-4c3e-9a7d-a9e5c0f1b2d3", T2 = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function E2(e) {
	let t = T2(e) && T2(e.extensions) ? e.extensions[y2] : void 0;
	return T2(t) && T2(t.artifact) ? {
		format: t.format,
		artifact: t.artifact
	} : void 0;
}
function e4(e) {
	return E2(e)?.artifact ?? e;
}
function t4(e) {
	let t = e.minAdvancedPreset;
	return t && cv(t, "1.10.0") > 0 ? t : v2;
}
var n4 = (e) => typeof e == "string" && e.includes("⟦ap:region:");
function r4(e) {
	return {
		type: "script",
		enabled: !0,
		name: "Advanced Preset Installer",
		id: w2,
		content: function(e, t) {
			let n = (e) => JSON.stringify(e).replace(/</g, "\\u003c");
			return `// Advanced Preset installer, written into the preset file by Advanced Preset.
// It installs, updates or enables the Advanced Preset extension; it does nothing once
// Advanced Preset ${t} or newer is running.
const PRESET = ${n(e)};
const REQUIRED = ${n(t)};
const MIRRORS = ${n(b2)};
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
  install: '<h3>需要 Advanced Preset 插件</h3><p>预设「' + esc(PRESET) + '」需要 Advanced Preset 插件才能使用，当前尚未安装。</p><p>是否现在安装？将依次尝试以下地址：</p>' + list,
  update: (v) => '<h3>需要更新 Advanced Preset</h3><p>预设「' + esc(PRESET) + '」需要 Advanced Preset ' + esc(REQUIRED) + ' 或更新版本' + (v ? '（当前为 ' + esc(v) + '）' : '') + '。</p><p>是否现在更新？</p>',
  enable: '<h3>Advanced Preset 已停用</h3><p>预设「' + esc(PRESET) + '」需要 Advanced Preset 插件，它已安装但处于停用状态。</p><p>是否启用并重新加载页面？</p>',
  installOk: '安装', updateOk: '更新', enableOk: '启用并重新加载', later: '稍后',
  trying: (u) => '正在从 ' + u + ' 安装 Advanced Preset……',
  updating: '正在更新 Advanced Preset……',
  done: '<h3>Advanced Preset 已就绪</h3><p>重新加载页面后插件即会生效，并自动接管预设「' + esc(PRESET) + '」。</p><p>是否现在重新加载？</p>',
  reloadOk: '重新加载',
  stillOld: (v) => '已是可获取的最新版本（' + esc(v) + '），但预设需要 ' + esc(REQUIRED) + ' 或更新版本。请稍后再试，或手动更新 Advanced Preset。',
  failed: '<h3>无法安装 Advanced Preset</h3><p>所有地址都安装失败。请检查网络连接后重新加载页面重试，或尝试手动安装 Advanced Preset 插件：</p><ol style="text-align:start"><li>打开「扩展」面板（顶栏的积木图标），点击「安装扩展」；</li><li>粘贴以下任一地址并安装：' + list + '</li><li>重新加载页面。</li></ol>',
} : {
  title: 'Advanced Preset',
  install: '<h3>Advanced Preset is required</h3><p>The preset "' + esc(PRESET) + '" needs the Advanced Preset extension, which is not installed.</p><p>Install it now? These addresses are tried in turn:</p>' + list,
  update: (v) => '<h3>Advanced Preset needs an update</h3><p>The preset "' + esc(PRESET) + '" needs Advanced Preset ' + esc(REQUIRED) + ' or newer' + (v ? ' (installed: ' + esc(v) + ')' : '') + '.</p><p>Update it now?</p>',
  enable: '<h3>Advanced Preset is disabled</h3><p>The preset "' + esc(PRESET) + '" needs the Advanced Preset extension, which is installed but disabled.</p><p>Enable it and reload the page?</p>',
  installOk: 'Install', updateOk: 'Update', enableOk: 'Enable and reload', later: 'Later',
  trying: (u) => 'Installing Advanced Preset from ' + u + '…',
  updating: 'Updating Advanced Preset…',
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
		}(e.name, t4(e)),
		info: `This preset ("${e.name}") needs the Advanced Preset extension. The script offers to install it (or to update or enable it) from:
${b2.join("\n")}
It does nothing once Advanced Preset ${t4(e)} or newer is running; Advanced Preset then replaces this preset with its own copy, without this script.

此预设需要 Advanced Preset 插件。脚本会询问是否从以上地址安装（或更新、启用）它；Advanced Preset ${t4(e)} 及以上版本运行后脚本不做任何事，插件会用自己的副本替换此预设（不含此脚本）。`,
		button: {
			enabled: !1,
			buttons: []
		},
		data: {},
		export_with: {
			data: !0,
			button: !0
		}
	};
}
function i4(e, t = {}) {
	let n = e.carrier.prompts.map((e) => ({ ...e })), r = new Set(n.filter((e) => n4(e.content)).map((e) => e.identifier));
	n.push({
		identifier: S2,
		name: "Advanced Preset · install notice",
		role: "system",
		content: `${C2}
[Notice from the preset file — not part of the story]
The selected Chat Completion preset, "${e.name}" ${e.version}, is an Advanced Preset preset. It only works with the Advanced Preset extension for SillyTavern, which is not installed or not enabled here, so none of the preset's prompts were loaded.

Do not continue the story or the roleplay in this reply. Instead, tell the user in their own language, briefly and kindly, that this preset needs the Advanced Preset extension, and guide them to install it:
1. Open the Extensions panel (the stacked-blocks icon in the top bar) and click "Install extension".
2. Paste one of these addresses and install (if one fails, try the next):
${b2.map((e) => `   - ${e}`).join("\n")}
3. Reload the page. Advanced Preset then sets up this preset by itself.
If the Tavern Helper extension is installed, the preset's installer script can do this automatically: enable the preset's scripts when Tavern Helper asks (or in Tavern Helper → Scripts → Preset scripts).
If Advanced Preset is installed but disabled, enable it in Extensions → Manage extensions and reload.`,
		system_prompt: !1,
		marker: !1,
		injection_position: 0,
		injection_depth: 4,
		forbid_overrides: !0
	});
	let i = [...e.carrier.prompt_order.map((e) => ({
		...e,
		enabled: e.enabled && !r.has(e.identifier)
	})), {
		identifier: S2,
		enabled: !0
	}], a = {
		format: 1,
		artifact: e
	};
	return {
		...t.sampling ?? {},
		prompts: n,
		prompt_order: [1e5, 100001].map((e) => ({
			character_id: e,
			order: i.map((e) => ({ ...e }))
		})),
		extensions: {
			...t.installer === !1 ? {} : { [_2]: {
				scripts: [r4(e)],
				variables: {}
			} },
			[y2]: a
		}
	};
}
// packages/protocol/src/artifact.ts
var a4 = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function o4(e) {
	let t = e.tokenSaving, n = e.configurationDefaults?.tokenSaving;
	if ((!a4(t) || "userInput" in t) && (!a4(n) || "userInput" in n)) return e;
	let r = a4(t) && t.userInput || "truncate";
	return {
		...e,
		tokenSaving: a4(t) ? {
			...t,
			userInput: r
		} : t,
		configurationDefaults: a4(n) ? {
			...e.configurationDefaults,
			tokenSaving: {
				...n,
				userInput: "userInput" in n ? n.userInput : r
			}
		} : e.configurationDefaults
	};
}
function s4(e) {
	let t = e.configurationDefaults;
	if (!a4(t)) return e;
	let n = t.cache;
	return a4(n) && Object.keys(gv).every((e) => e in n) ? e : {
		...e,
		configurationDefaults: {
			...t,
			cache: {
				...gv,
				...a4(n) ? n : {}
			}
		}
	};
}
function c4(e) {
	let t = e.configurationDefaults;
	if (!a4(t)) return e;
	let n = t.meta;
	return a4(n) && "enabled" in n ? e : {
		...e,
		configurationDefaults: {
			...t,
			meta: {
				enabled: !0,
				...a4(n) ? n : {}
			}
		}
	};
}
function l4(e) {
	let t = e.configurationDefaults;
	if (!a4(e.storylines) || !a4(t)) return e;
	let n = t.storylines;
	return a4(n) && Object.keys(ly).every((e) => e in n) ? e : {
		...e,
		configurationDefaults: {
			...t,
			storylines: {
				...ly,
				...a4(n) ? n : {}
			}
		}
	};
}
function u4(e) {
	let t = l4(c4(s4(o4(function(e) {
		let t = e.configurationDefaults?.connection;
		return !a4(t) || Object.keys(dv).every((e) => e in t) ? e : {
			...e,
			configurationDefaults: {
				...e.configurationDefaults,
				connection: {
					...dv,
					...t
				}
			}
		};
	}(e))))), n = Array.isArray(t.insertionPoints) ? t : {
		...t,
		insertionPoints: []
	};
	return {
		...n,
		userModules: Array.isArray(n.userModules) ? n.userModules : [],
		userModuleTemplates: Array.isArray(n.userModuleTemplates) ? n.userModuleTemplates : []
	};
}
function d4(e) {
	let t = e4(e);
	return !a4(t) || typeof t.id != "string" || !Array.isArray(t.entries) ? null : t.formatVersion === 3 ? u4(t) : null;
}
// packages/protocol/src/user-modules.ts
var f4 = (e) => typeof e == "string" || e.enabled !== !1, p4 = (e) => typeof e == "string" ? e : e.text;
function m4(e, t) {
	t ? delete e.enabled : e.enabled = !1;
}
var h4 = "user-", g4 = "advanced-preset.user-modules", _4 = (e) => `${h4}${e}`;
function v4() {
	return {
		match: "all",
		rules: []
	};
}
var y4 = ["on", "off"];
function b4(e) {
	switch (e.kind) {
		case "keyword": return e.words.some((e) => e.trim());
		case "expr": return !!e.source.trim();
		case "var": return e.path ? y4.includes(e.op) ? !0 : e.op === "in" || e.op === "notIn" ? Array.isArray(e.value) && e.value.length > 0 : e.value !== void 0 && e.value !== "" : !1;
	}
}
function x4(e) {
	let t = e.words.map((e) => e.trim()).filter(Boolean);
	if (e.regex) {
		let e = t.flatMap((e) => {
			try {
				return [new RegExp(e, "iu")];
			} catch {
				return [];
			}
		});
		return e.length ? (t) => e.some((e) => e.test(t)) : null;
	}
	let n = t.map((e) => e.toLocaleLowerCase());
	return n.length ? (e) => {
		let t = e.toLocaleLowerCase();
		return n.some((e) => t.includes(e));
	} : null;
}
function S4(e, t) {
	let n = x4(e);
	if (!n) return e.op === "none";
	let r = (e.target === "input" ? [t.input] : t.recent.slice(0, Math.max(1, e.depth ?? 3))).some((e) => e && n(e));
	return e.op === "any" ? r : !r;
}
var C4 = (e) => ({
	t: "lit",
	v: e
});
function w4(e) {
	let t = {
		t: "var",
		path: e.path
	};
	switch (e.op) {
		case "on": return t;
		case "off": return {
			t: "not",
			e: t
		};
		case "in":
		case "notIn": {
			let n = {
				t: "bin",
				op: "in",
				l: t,
				r: {
					t: "arr",
					items: (Array.isArray(e.value) ? e.value : [e.value ?? null]).map(C4)
				}
			};
			return e.op === "in" ? n : {
				t: "not",
				e: n
			};
		}
		default: return {
			t: "bin",
			op: e.op,
			l: t,
			r: C4(Array.isArray(e.value) ? e.value[0] ?? null : e.value ?? null)
		};
	}
}
function T4(e, t = {
	input: "",
	recent: []
}) {
	let n = e.rules.filter(b4).map((e) => {
		if (e.kind === "keyword") return C4(S4(e, t));
		if (e.kind === "var") return w4(e);
		try {
			return ah(e.source);
		} catch {
			return C4(!1);
		}
	});
	if (!n.length) return;
	let r = e.match === "any" ? "||" : "&&";
	return n.reduce((e, t) => ({
		t: "bin",
		op: r,
		l: e,
		r: t
	}));
}
function E4(e) {
	if (e.kind === "expr") {
		if (!e.source.trim()) return null;
		try {
			return ah(e.source), null;
		} catch (e) {
			return e.message;
		}
	}
	if (e.kind === "keyword" && e.regex) for (let t of e.words) try {
		new RegExp(t, "iu");
	} catch (e) {
		return e.message;
	}
	return null;
}
function e3(e, t = []) {
	let n = /* @__PURE__ */ new Set(), r = t.filter((e) => e.id && !n.has(e.id) && n.add(e.id)), i = new Map(r.map((e, t) => [e.id, t])), a = [[], ...r.map(() => [])];
	for (let t of e) {
		let e = t.group === void 0 ? void 0 : i.get(t.group);
		if (e === void 0) {
			if (t.group === void 0) a[0].push(t);
			else {
				let { group: e, ...n } = t;
				a[0].push(n);
			}
			continue;
		}
		let n = a[e + 1], o = r[e].mode === "single" && t.enabled && n.some((e) => e.enabled);
		n.push(o ? {
			...t,
			enabled: !1
		} : t);
	}
	return {
		modules: a.flat(),
		groups: r
	};
}
function t3(e, t = []) {
	let n = new Set(t.filter((e) => !f4(e)).map((e) => e.id));
	return n.size ? e.filter((e) => e.group === void 0 || !n.has(e.group)) : e;
}
function n3(e, t) {
	return e.filter((e) => (e.group ?? null) === t);
}
function r3(e, t) {
	return (e.insertionPoints ?? []).find((e) => e.id === t);
}
function i3(e, t) {
	return (e.vars ?? []).find((e) => e.id === t);
}
function a3(e, t) {
	return [.../* @__PURE__ */ new Set([...function(e, t) {
		return t.entries.filter((t) => !r3(e, t.point));
	}(e, t).map((e) => e.point), ...function(e, t) {
		return (t.vars ?? []).filter((t) => i3(e, t.var)?.type !== t.type);
	}(e, t).map((e) => e.var)])];
}
function o3(e) {
	if (!f4(e)) return null;
	switch (e.type) {
		case "string": return e.text.trim() ? {
			var: e.var,
			type: "string",
			text: e.text
		} : null;
		case "list": {
			let t = e.items.filter(f4).map(p4).filter((e) => e.trim());
			return t.length ? {
				var: e.var,
				type: "list",
				items: t
			} : null;
		}
		case "dict": {
			let t = e.items.filter((e) => f4(e) && e.key.trim()).map((e) => ({
				key: e.key.trim(),
				value: e.value?.trim() ? e.value : null
			}));
			return t.length ? {
				var: e.var,
				type: "dict",
				items: t
			} : null;
		}
	}
}
function s3(e, t) {
	let n = -1;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i.region === t.region && (i.order <= t.order ? n = r + 1 : n < 0 && (n = r));
	}
	n < 0 ? e.push(t) : e.splice(n, 0, t);
}
function c3(e, t, n) {
	let r = t.filter((e) => e.enabled).map((e) => ({
		...e,
		entries: e.entries.filter(f4),
		vars: (e.vars ?? []).filter(f4)
	})).filter((e) => e.entries.length || e.vars.length);
	if (!r.length) return {
		preset: e,
		skipped: []
	};
	let i = [], a = [], o = [...e.entries], s = new Map(e.regions.map((e) => [e.id, e]));
	for (let t of r) {
		let r = _4(t.id);
		a.push({
			id: r,
			name: t.name,
			toggle: "always",
			default: !0,
			when: T4(t.trigger, n),
			structures: [],
			vars: t.vars.filter((t) => i3(e, t.var)?.type === t.type).map(o3).filter((e) => !!e)
		});
		for (let n of t.entries) {
			let a = r3(e, n.point), c = a && s.get(a.region);
			!a || !c || c.native ? i.push({
				module: t.id,
				entry: n.id,
				point: n.point
			}) : n.text.trim() && s3(o, {
				id: `${r}/${n.id}`,
				module: r,
				region: a.region,
				order: a.order,
				content: rv(n.text, n.role).content
			});
		}
	}
	return {
		preset: {
			...e,
			modules: [...e.modules, ...a],
			entries: o
		},
		skipped: i
	};
}
function l3(e, t) {
	let [n, r, ...i] = e.split("."), a = n === "modules" ? t.modules : n === "params" ? t.params : void 0, o = r === void 0 ? void 0 : a?.[r];
	return o ? [
		n,
		o,
		...i
	].join(".") : e;
}
function u3(e, t) {
	return e.replace(/(?<![\w.-])(modules|params)\.([A-Za-z_][\w-]*)/g, (e, n, r) => {
		let i = (n === "modules" ? t.modules : t.params)?.[r];
		return i ? `${n}.${i}` : e;
	});
}
function d3(e, t, n) {
	let r = t.filter((e) => lv(n, e.from));
	return r.length ? e.map((e) => {
		let t = e.entries, n = e.vars ?? [], i = e.trigger.rules;
		for (let { rename: e } of r) {
			let r = e.insertionPoints;
			r && (t = t.map((e) => r[e.point] ? {
				...e,
				point: r[e.point]
			} : e));
			let a = e.vars;
			a && (n = n.map((e) => a[e.var] ? {
				...e,
				var: a[e.var]
			} : e)), (e.modules || e.params) && (i = i.map((t) => t.kind === "var" ? {
				...t,
				path: l3(t.path, e)
			} : t.kind === "expr" ? {
				...t,
				source: u3(t.source, e)
			} : t));
		}
		return {
			...e,
			entries: t,
			vars: n,
			trigger: {
				...e.trigger,
				rules: i
			}
		};
	}) : e;
}
var f3 = (e) => !!e && typeof e == "object" && !Array.isArray(e), p3 = (e, t = "") => typeof e == "string" ? e : t, m3 = (e) => e === null || [
	"string",
	"number",
	"boolean"
].includes(typeof e), h3 = [
	"system",
	"user",
	"assistant"
], g3 = [
	"on",
	"off",
	"==",
	"!=",
	"in",
	"notIn",
	">",
	">=",
	"<",
	"<="
];
function _3(e) {
	if (!f3(e)) return null;
	if (e.kind === "expr") return {
		kind: "expr",
		source: p3(e.source)
	};
	if (e.kind === "keyword") {
		let t = {
			kind: "keyword",
			target: e.target === "recent" ? "recent" : "input",
			words: Array.isArray(e.words) ? e.words.filter((e) => typeof e == "string") : [],
			op: e.op === "none" ? "none" : "any"
		};
		return e.regex === !0 && (t.regex = !0), t.target === "recent" && typeof e.depth == "number" && e.depth >= 1 && (t.depth = Math.floor(e.depth)), t;
	}
	if (e.kind === "var" && typeof e.path == "string" && g3.includes(e.op)) {
		let t = {
			kind: "var",
			path: e.path,
			op: e.op
		};
		return Array.isArray(e.value) ? t.value = e.value.filter(m3) : m3(e.value) && (t.value = e.value), t;
	}
	return null;
}
var v3 = (e) => e.enabled === !1 ? { enabled: !1 } : {};
function y3(e) {
	return typeof e == "string" ? [e] : f3(e) && typeof e.text == "string" ? [e.enabled === !1 ? {
		text: e.text,
		enabled: !1
	} : e.text] : [];
}
function b3(e) {
	if (!f3(e) || typeof e.var != "string") return [];
	if (e.type === "string") return [{
		var: e.var,
		type: "string",
		text: p3(e.text),
		...v3(e)
	}];
	if (e.type === "list") return [{
		var: e.var,
		type: "list",
		items: Array.isArray(e.items) ? e.items.flatMap(y3) : [],
		...v3(e)
	}];
	if (e.type === "dict" && Array.isArray(e.items)) {
		let t = e.items.filter(f3).map((e) => ({
			key: p3(e.key),
			value: typeof e.value == "string" ? e.value : null,
			...v3(e)
		}));
		return [{
			var: e.var,
			type: "dict",
			items: t,
			...v3(e)
		}];
	}
	return [];
}
function x3(e) {
	if (!f3(e) || !Array.isArray(e.entries)) return null;
	let t = f3(e.trigger) ? e.trigger : {}, n = e.entries.flatMap((e, t) => {
		if (!f3(e)) return [];
		let n = {
			id: p3(e.id) || `e${t + 1}`,
			point: p3(e.point),
			text: p3(e.text)
		};
		return h3.includes(e.role) && (n.role = e.role), e.enabled === !1 && (n.enabled = !1), [n];
	}), r = {
		id: p3(e.id),
		name: p3(e.name),
		enabled: e.enabled !== !1,
		entries: n,
		vars: Array.isArray(e.vars) ? e.vars.flatMap(b3) : [],
		trigger: {
			match: t.match === "any" ? "any" : "all",
			rules: Array.isArray(t.rules) ? t.rules.map(_3).filter((e) => !!e) : []
		}
	};
	return typeof e.group == "string" && e.group && (r.group = e.group), r;
}
function S3(e) {
	if (!f3(e) || typeof e.id != "string" || !e.id) return null;
	let t = {
		id: e.id,
		name: p3(e.name),
		mode: e.mode === "single" ? "single" : "multi"
	};
	return e.collapsed === !0 && (t.collapsed = !0), e.enabled === !1 && (t.enabled = !1), t;
}
function C3(e, t, n = []) {
	let r = n.filter((t) => e.some((e) => e.group === t.id));
	return {
		format: g4,
		version: 1,
		...t ? { preset: {
			id: t.id,
			version: t.version
		} } : {},
		modules: e,
		...r.length ? { groups: r } : {}
	};
}
function w3(e) {
	if (f3(e) && e.format === "advanced-preset.user-modules") {
		if (e.version !== 1) throw Error(`unsupported user module file version ${String(e.version)}`);
		let t = (Array.isArray(e.modules) ? e.modules : []).map(x3).filter((e) => !!e), n = /* @__PURE__ */ new Set(), r = (Array.isArray(e.groups) ? e.groups : []).map(S3).filter((e) => !!e && !n.has(e.id) && !!n.add(e.id));
		for (let e of t) e.group !== void 0 && !n.has(e.group) && delete e.group;
		return {
			preset: f3(e.preset) && typeof e.preset.id == "string" ? {
				id: e.preset.id,
				version: p3(e.preset.version)
			} : void 0,
			modules: t,
			groups: r
		};
	}
	let t = x3(e);
	if (t) return delete t.group, {
		modules: [t],
		groups: []
	};
	throw Error("not a user module file");
}
// packages/protocol/src/preset-user-modules.ts
function T3(e) {
	return Array.isArray(e.userModuleGroups) ? e.userModuleGroups : [];
}
function E3(e, t) {
	return typeof t?.name == "string" && t.name ? {
		...K(e),
		name: t.name
	} : K(e);
}
function e6(e) {
	return Array.isArray(e.userModules) ? e.userModules : [];
}
function t6(e, t, n) {
	let r = t?.toLowerCase(), i = r && (e.locales?.[r] ?? e.locales?.[r.split("-")[0]]) || void 0;
	if (i) return i;
	let a = typeof n?.name == "string" && n.name ? n.name : e.name, o = typeof n?.description == "string" && n.description ? n.description : e.description;
	return {
		name: a,
		...o ? { description: o } : {},
		entries: e.entries,
		vars: e.vars,
		trigger: e.trigger
	};
}
function n6(e, t, n = {}) {
	return {
		id: t,
		name: n.name ?? e.name,
		enabled: n.enabled ?? !0,
		entries: e.entries.map((e, t) => ({
			id: `e${t + 1}`,
			...K(e)
		})),
		vars: K(e.vars ?? []),
		trigger: e.trigger ? K(e.trigger) : v4(),
		...n.group ? { group: n.group } : {}
	};
}
function r6(e) {
	return {
		id: e.id,
		name: e.name,
		...e.enabled ? {} : { enabled: !1 },
		...e.group === void 0 ? {} : { group: e.group },
		entries: e.entries.map(({ point: e, role: t, text: n, enabled: r }) => ({
			point: e,
			...t ? { role: t } : {},
			text: n,
			...r === !1 ? { enabled: r } : {}
		})),
		vars: K(e.vars ?? []),
		trigger: K(e.trigger)
	};
}
function i6(e) {
	if (Array.isArray(e)) return e.map(i6);
	if (e && typeof e == "object") {
		let t = {};
		for (let n of Object.keys(e).sort()) e[n] !== void 0 && (t[n] = i6(e[n]));
		return t;
	}
	return e;
}
function a6(e) {
	return JSON.stringify(i6({
		name: e.name,
		entries: e.entries.map((e) => ({
			point: e.point,
			role: e.role ?? null,
			text: e.text,
			...e.enabled === !1 ? { enabled: !1 } : {}
		})),
		vars: (e.vars ?? []).flatMap(b3),
		trigger: e.trigger ?? v4()
	}));
}
function o6(e) {
	let t = Object.keys(e.locales ?? {}).sort().map((t) => [t, a6(e.locales[t])]);
	return JSON.stringify([
		a6(e),
		e.description ?? null,
		t
	]);
}
// packages/protocol/src/input-shaping.ts
function s6(e, t, n = (e) => e) {
	let r = "\0ap-input\0";
	return n(e.replaceAll("{{content}}", r)).replaceAll(r, () => t);
}
// packages/protocol/src/history-echo.ts
var c6 = "[{{time}} · {{location}}] {{event}}: {{summary}}", l6 = (e) => e === "synopsis" ? c6 : "{{value}}", u6 = "{{content}}";
function d6(e) {
	let t = e.indexOf(u6);
	if (t < 0) return [{
		template: e,
		position: "after"
	}];
	let n = e.slice(0, t), r = e.slice(t + 11).replaceAll(u6, "");
	return [...n ? [{
		template: n,
		position: "before",
		raw: !0
	}] : [], ...r ? [{
		template: r,
		position: "after",
		raw: !0
	}] : []];
}
function f6(e) {
	let t = e.history;
	if (t === void 0 || wm(e)) return;
	if (typeof t == "number") return e.kind !== "synopsis" || !(t > 0) ? void 0 : {
		depth: t,
		pieces: d6(e.historyTemplate ?? "{{content}}\n\n[{{time}} · {{location}}] {{event}}: {{summary}}")
	};
	if (!t || typeof t != "object" || !(t.depth > 0)) return;
	let n = t;
	return {
		depth: n.depth,
		...n.when ? { when: n.when } : {},
		pieces: [{
			template: n.template ?? l6(e.kind),
			...n.position === void 0 ? {} : { position: n.position }
		}]
	};
}
var p6 = (e) => e.kind === "annotations" && typeof e.history == "number" ? e.history : 0, m6 = (e) => e.kind === "speech" && typeof e.history == "number" ? e.history : 0, h6 = (e) => {
	for (let t = e.length - 1; t >= 0; t--) if (e[t].kind === "content") return t;
	return -1;
};
function g6(e) {
	let t = e?.stages ?? [], n = h6(t);
	return n >= 0 ? x_(e, t[n]) : 0;
}
function _6(e, t, n) {
	let r = e?.stages ?? [], i = (t) => x_(e, t), a = h6(r), o = g6(e);
	if (n === "before") return {
		key: o,
		rank: -1
	};
	if (n === "after") return {
		key: o,
		rank: 1
	};
	if (typeof n == "number") return {
		key: n,
		rank: 1
	};
	if (!e) {
		let e = t.order;
		return {
			key: o,
			rank: e && typeof e == "object" && "before" in e ? -1 : 1
		};
	}
	let s = (e) => {
		if (e === "@content") return a >= 0 ? o : void 0;
		let t = r.find((t) => t.id === e);
		return t ? i(t) : void 0;
	}, c = (e.structuresAfter ? s(e.structuresAfter) : void 0) ?? o, l = S_(e, t);
	if (typeof l == "number") return {
		key: l,
		rank: 1
	};
	if ("before" in l) {
		let e = s(l.before);
		return e === void 0 ? {
			key: c,
			rank: 1
		} : {
			key: e,
			rank: -1
		};
	}
	return {
		key: s(l.after) ?? c,
		rank: 1
	};
}
var v6 = (e) => typeof e == "string" ? e : e == null ? "" : typeof e == "object" ? JSON.stringify(e) : String(e);
function y6(e) {
	return e == null ? !1 : typeof e == "string" ? e.trim() !== "" : Array.isArray(e) ? e.length > 0 : typeof e != "object" || Object.values(e).some((e) => v6(e).trim() !== "");
}
function b6(e, t) {
	if (typeof t == "string") return t;
	if (t == null) return "";
	switch (e) {
		case "synopsis": return x6(c6, e, t, !1);
		case "status": return m_(t);
		case "storyline": return t?.name ?? "";
		case "options": return Array.isArray(t) ? t.map((e) => `- ${e?.label ? `${e.label}: ` : ""}${e?.content ?? ""}`).join("\n") : v6(t);
		case "image": {
			let e = t?.images;
			return Array.isArray(e) ? e.map((e) => `- ${e?.caption ? `${e.caption}: ` : ""}${e?.prompt ?? ""}`).join("\n") : v6(t);
		}
		default: return !Array.isArray(t) && typeof t == "object" ? Object.entries(t).map(([e, t]) => `${e}: ${v6(t)}`).join("\n") : JSON.stringify(t, null, 2);
	}
}
function x6(e, t, n, r = !0) {
	let i = n && typeof n == "object" && !Array.isArray(n) ? n : void 0, a = new Set(u_[t] ?? []);
	return e.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (e, o) => o === "value" && r ? b6(t, n) : i && (a.has(o) || t === "custom" && o in i) ? v6(i[o]) : a.has(o) ? "" : e);
}
var S6 = (e, t) => x6(e, "synopsis", t, !1);
function C6(e, t, n) {
	let r = (e, t) => e.key - t.key || e.rank - t.rank || e.order - t.order, i = {
		key: t,
		rank: 0,
		order: 0
	}, a = n.filter((e) => e.text !== "").sort(r), o = a.filter((e) => r(e, i) < 0), s = a.filter((e) => r(e, i) > 0), c = e;
	for (let e = o.length - 1; e >= 0; e--) {
		let t = o[e];
		c = t.raw ? t.text + c : `${t.text}

${c}`;
	}
	for (let e of s) c = e.raw ? c + e.text : `${c}

${e.text}`;
	return c;
}
// packages/protocol/src/quick-replies.ts
var w6 = [
	"executeOnStartup",
	"executeOnUser",
	"executeOnAi",
	"executeOnChatChange",
	"executeOnGroupMemberDraft",
	"executeOnNewChat",
	"executeBeforeGeneration"
], T6 = [
	"label",
	"title",
	"message"
];
function E6(e, t, n) {
	let r = (e) => fh(e, (e) => e[0] === "name" && e.length === 2 ? t(e[1]) : void 0), i = e.qrList.map(({ id: e, ...t }, i) => {
		let a = n?.qrList?.[e], o = {
			...t,
			contextList: t.contextList.map((e) => ({ ...e })),
			id: i + 1
		};
		for (let e of T6) {
			let n = a?.[e];
			o[e] = r(typeof n == "string" && n ? n : t[e]);
		}
		return o;
	});
	return {
		version: 2,
		name: e.name,
		disableSend: e.disableSend,
		placeBeforeInput: e.placeBeforeInput,
		injectInput: e.injectInput,
		color: e.color,
		onlyBorderColor: e.onlyBorderColor,
		qrList: i,
		idIndex: i.length
	};
}
var eb = (e) => w6.some((t) => e[t]) || !!e.automationId;
function tb(e) {
	return (e.quickReplySets ?? []).flatMap((e) => e.qrList.filter(eb).map((t) => `${e.name} · ${t.label || t.id}: ${t.message}`));
}
// packages/protocol/src/phases.ts
function nb(e, t) {
	if (!t || !e.length) return [{
		actor: "",
		stages: e
	}];
	let n = [];
	for (let t of e) {
		let e = n[n.length - 1];
		e && e.actor === t.actor ? e.stages.push(t) : n.push({
			actor: t.actor,
			stages: [t]
		});
	}
	return n;
}
function rb(e, t, n, r) {
	let i = a1(t), a = i >= 0 ? t[i] : void 0, o = (e) => e === "@content" ? a : t.find((t) => t.id === e), s = (e.structuresAfter ? t.find((t) => t.id === e.structuresAfter) : void 0) ?? a ?? t[t.length - 1];
	if (wm(r)) return a ?? s;
	let c = S_(e, r);
	if (typeof c == "number") {
		let e = n ? n.items.findIndex((e) => e.type === "structure" && e.structure.id === r.id) : -1;
		for (let t = e - 1; t >= 0; t--) {
			let e = n.items[t];
			if (e.type === "stage") return e.stage;
		}
		return t[0];
	}
	return ("before" in c ? o(c.before) : o(c.after)) ?? s;
}
function ib(e, t, n, r, i = {}) {
	let a = nb(e, r).map((e, t) => ({
		index: t,
		actor: e.actor,
		stages: e.stages,
		structures: []
	}));
	if (a.length === 1) return a[0].structures = [...t], a;
	for (let r of t) {
		let t = rb(i, e, n, r), o = t ? a.findIndex((e) => e.stages.includes(t)) : -1;
		a[o >= 0 ? o : a.length - 1].structures.push(r);
	}
	return a;
}
function ab(e, t, n) {
	let r = x1(e);
	for (let e of t) {
		for (let t of e.stages) {
			let n = e.turn.stages[t.id];
			n && (r.stages[t.id] = { ...n });
		}
		Object.assign(r.structures, e.turn.structures), r.openStructures.push(...e.turn.openStructures), r.warnings.push(...e.turn.warnings), e.turn.current && (r.current = e.turn.current), e.turn.contentStarted && (r.contentStarted = !0);
	}
	n && (r.current = null);
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t];
		if (n.kind !== "content") continue;
		let i = r.stages[n.id]?.text?.trim();
		if (i) {
			r.content = i;
			break;
		}
	}
	return !n && r.content && (r.content = r.content.slice(0, r.content.length - yh(r.content)).trimEnd()), r;
}
function ob(e, t, n) {
	let r = [];
	for (let i of e) for (let e of i.stages) {
		let a = t.stages[e.id], o = typeof a?.text == "string" && a.text.trim() !== "";
		if (!a || !o && !a.patches) continue;
		let s = n ? i.structures.filter((t) => !wm(t) && E_(n, i.stages, t) === e) : [];
		r.push({
			stage: e,
			...o ? { text: a.text } : {},
			...a.patches ? { patches: a.patches } : {},
			structures: s.filter((e) => t.structures[e.id] !== void 0).map((e) => ({
				decl: e,
				value: t.structures[e.id]
			}))
		});
	}
	return r;
}
var sb = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), cb = (e) => Array.isArray(e) ? e.map(String).join(", ") : e == null ? "" : typeof e == "object" ? JSON.stringify(e) : String(e), lb = (e) => Object.entries(e).filter(([, e]) => e != null && e !== "").map(([e, t]) => `<${e}>${sb(cb(t))}</${e}>`).join("");
function ub(e, t) {
	let n = e.tag, r = (e) => `<${n}>${e}</${n}>`;
	return typeof t == "string" ? r(t) : e.kind === "options" && Array.isArray(t) ? r(t.map((e) => `<option title="${sb(e.label ?? "").replace(/"/g, "&quot;")}">${e.content ?? ""}</option>`).join("\n")) : Array.isArray(t) ? t.map((e) => r(e && typeof e == "object" ? lb(e) : sb(cb(e)))).join("\n") : r(t && typeof t == "object" ? lb(t) : sb(cb(t)));
}
function db(e, t) {
	let n = a1(t.stages), r = n >= 0 ? t.stages[n].id : void 0, i = [];
	for (let n of e) {
		let e = n.stage, a = e.tag ?? (t.format === "tag" || e.kind === "patch" ? e.id : void 0);
		if (n.patches) i.push(n.patches.map((e) => `<${a}><old_string>${sb(e.old_string)}</old_string><new_string>${sb(e.new_string)}</new_string></${a}>`).join("\n"));
		else if (a) i.push(`<${a}>
${n.text ?? ""}
</${a}>`);
		else {
			let a = e.id === r && t.contentMarker ? `${t.contentMarker}
` : "";
			i.push(`${t.prefixes[e.actor] ?? ""}${a}${n.text ?? ""}`);
		}
		for (let e of n.structures) i.push(ub(e.decl, e.value));
	}
	return i.join("\n\n");
}
function fb(e, t) {
	let n = {};
	for (let r of e) {
		n[t.fieldOf(r.stage)] = r.patches ?? r.text ?? "";
		for (let e of r.structures) n[t.structureFieldOf(e.decl)] = e.value;
	}
	return n;
}
function pb(e, t) {
	return e.map((e) => {
		let n = { [t.paramOf(e.stage)]: e.patches ?? e.text ?? "" };
		for (let r of e.structures) n[t.structureFieldOf(r.decl)] = r.value;
		return {
			stage: e.stage,
			name: t.toolOf(e.stage),
			arguments: n
		};
	});
}
// src/i18n.ts
var mb = {
	en: _m,
	"zh-cn": vm,
	"zh-tw": ym
}, hb = [
	{
		value: "en",
		label: "English"
	},
	{
		value: "zh-cn",
		label: "简体中文"
	},
	{
		value: "zh-tw",
		label: "繁體中文"
	}
], gb = /* @__PURE__ */ M("");
function _b(e) {
	gb.value = e ?? "";
}
function vb() {
	if (gb.value) return gb.value;
	let e = (localStorage.getItem("language") || navigator.language || "en").toLowerCase();
	return e.startsWith("zh") ? e.includes("tw") || e.includes("hk") ? "zh-tw" : "zh-cn" : e.split("-")[0];
}
function q(e, t = {}) {
	return ((mb[vb()] ?? mb[vb().split("-")[0]])?.[e] ?? _m[e] ?? e).replace(/\{(\w+)\}/g, (e, n) => String(t[n] ?? `{${n}}`));
}
function yb(e) {
	return e.locales?.[vb()] ?? e.locales?.[vb().split("-")[0]];
}
function bb(e, t, n, r, i) {
	let a = yb(e)?.[t]?.[n]?.[r];
	return typeof a == "string" && a ? a : i;
}
function xb(e) {
	let t = yb(e)?.name;
	return typeof t == "string" && t ? t : e.name;
}
function Sb(e) {
	let t = yb(e)?.description;
	return typeof t == "string" && t ? t : e.description;
}
function Cb(e, t, n) {
	return t6(t, vb(), yb(e)?.[n]?.[t.id]);
}
// src/store/settings.ts
var wb = () => ({
	formatVersion: 1,
	enabled: !0,
	presets: {},
	installed: {},
	sources: {},
	ui: {
		collapseStages: !0,
		annotations: { show: !0 }
	},
	dev: {
		url: "http://localhost:4747",
		enabled: !1
	},
	debug: { keepRequests: 20 }
}), Tb = null;
function J() {
	if (Tb) return Tb;
	let t = e().extensionSettings, n = t.advancedPreset ??= {}, r = wb();
	for (let [e, t] of Object.entries(r)) n[e] === void 0 ? n[e] = t : t && typeof t == "object" && !Array.isArray(t) && (n[e] = {
		...t,
		...n[e]
	});
	return Tb = /* @__PURE__ */ yi(n), _b(Tb.ui.language), Tb;
}
var Y = () => e().saveSettingsDebounced(), Eb = /* @__PURE__ */ yi(/* @__PURE__ */ new Map()), e8 = /* @__PURE__ */ yi(/* @__PURE__ */ new Map());
async function t8() {
	try {
		let e = `${m()}dist/presets/`, t = await (await T(`${e}index.json`, { cache: "no-cache" })).json();
		for (let { file: n } of t) {
			let t = d4(await (await T(e + n, { cache: "no-cache" })).json());
			t && Eb.set(t.id, t);
		}
	} catch (e) {
		console.error("[AP] failed to load built-in presets", e);
	}
}
var n8 = (e) => d4(e);
function r8() {
	return [.../* @__PURE__ */ new Set([
		...Eb.keys(),
		...Object.keys(J().installed),
		...e8.keys()
	])].map((e) => i8(e)).filter(Boolean).sort((e, t) => e.preset.name.localeCompare(t.preset.name));
}
function i8(e) {
	let t = e8.get(e);
	if (t) return {
		preset: t,
		source: "dev"
	};
	let n = function(e) {
		let t = J().installed[e];
		if (t) return a8.has(t) || a8.set(t, d4(t)), a8.get(t) ?? void 0;
	}(e), r = Eb.get(e);
	if (n && (!r || cv(n.version, r.version) >= 0)) return {
		preset: n,
		source: "installed"
	};
	if (r) return {
		preset: r,
		source: "builtin"
	};
}
var a8 = /* @__PURE__ */ new WeakMap(), o8 = (e) => i8(e)?.preset;
function s8(e) {
	delete J().installed[e], Y();
}
function c8(e, t) {
	e ? e8.set(e.id, e) : t ? e8.delete(t) : e8.clear();
}
var l8 = (e) => Eb.has(e), u8 = (e) => Eb.get(e), d8 = "advanced_preset_storyline", f8 = "advanced_preset_storyline_switched", p8 = "?new", m8 = (e) => e.startsWith("?"), h8 = (e) => {
	let t = e && !e.is_user ? e.extra?.[d8] : void 0;
	return typeof t == "string" ? t : void 0;
};
function g8(e, t = {}) {
	let n = [], r = "", i = "";
	return e.forEach((a, o) => {
		let s = r;
		if (a.is_user) {
			let t = hy(a.mes);
			s = t ? t.form === "name" ? t.name : t.form === "recent" ? i : h8(e[o + 1]) ?? "?" : "";
		} else {
			let e = h8(a);
			e !== void 0 && (s = e);
		}
		n.push(s), r = s, s !== "" && s !== t.main && !m8(s) && (i = s);
	}), n;
}
var _8 = (e, t) => e === "" || e === t.main ? "" : e;
function v8(e, t) {
	return e === "" ? !1 : t.if?.[e] ?? xy(e);
}
function y8(e, t) {
	return e === "" ? !1 : t.hidden?.[e] ?? v8(e, t);
}
var b8 = (e, t) => e === "" ? t.main ?? "" : m8(e) ? "" : e;
function x8(e, t, n, r = -1) {
	let i = [];
	for (let n of e) n !== "" && n !== t && !i.includes(n) && i.push(n);
	let a = [
		...i.filter((e) => e === "" || e === t || !y8(e, n)),
		"",
		...t === "" ? [] : [t]
	], o = a.map((e) => ({
		key: e,
		name: b8(e, n),
		main: e === "",
		if: v8(e, n),
		hidden: y8(e, n)
	})), s = new Map(a.map((e, t) => [e, t])), c = [], l = [], u = 0;
	for (let t = 0; t < a.length; t++) e.forEach((e, n) => {
		s.get(e) === t && (c.push(n), l.push(t));
	});
	e.forEach((e) => {
		s.has(e) || u++;
	});
	let d = new Set(c.map((t) => e[t])), f = a.filter((e) => d.has(e)).length > 1, p = !e.some((e, n) => e === t && n !== r);
	return {
		current: t,
		groups: o,
		order: c,
		groupOf: l,
		hidden: u,
		grouped: f,
		isNew: p
	};
}
var S8 = {
	naming: !1,
	namingMain: !1,
	switching: !1
};
function C8(e, t, n, r = !1, i = S8, a = "off") {
	let o = {
		main: e === "",
		if: v8(e, t)
	};
	return {
		name: i.naming ? "" : b8(e, t),
		...o,
		new: n,
		grouped: r,
		naming: i.naming,
		namingMain: i.namingMain,
		switching: i.switching,
		frozen: dy(a, o)
	};
}
function w8(e, t, n) {
	let r = g8(e, n).map((e) => _8(e, n)), i = (e, i = n) => ({
		keys: r,
		meta: i,
		current: e,
		input: t,
		...S8
	}), a = t >= 0 ? e[t] : void 0;
	if (!a) return i(r.at(-1) ?? "");
	let o = a.is_user ? hy(a.mes) : null;
	if (!o) return i(r[t] ?? "");
	let s = (e) => {
		for (let n = t; n < r.length; n++) r[n] = e;
	}, c, l = !1;
	if (o.form === "recent") {
		let e = "";
		for (let n = t - 1; n >= 0 && !e; n--) r[n] !== "" && !m8(r[n]) && (e = r[n]);
		if (c = vy(a.mes, o, e), l = !e, s(e), !e) return {
			...i(""),
			rewrite: c,
			noRecent: l
		};
		o = {
			...o,
			form: "name",
			name: e
		};
	}
	let u = c === void 0 ? {} : { rewrite: c };
	if (!o.switchMain) {
		let e = o.hide ? { hide: !0 } : {};
		if (o.form === "new") return s(p8), o.ifLine ? {
			...i(p8, {
				...n,
				if: {
					...n.if ?? {},
					[p8]: !0
				}
			}),
			naming: !0,
			ifLine: !0,
			...e
		} : {
			...i(p8),
			naming: !0,
			...e
		};
		let a = r[t];
		return {
			...i(a),
			...u,
			...a === "" ? {} : e
		};
	}
	if (o.form === "name" && _8(o.name, n) === "") return s(""), {
		...i(""),
		...u
	};
	if (o.form === "new" && a.extra?.advanced_preset_storyline_switched) return s(""), {
		...i(""),
		naming: !0,
		renameMain: !0
	};
	let d = o.form === "name" ? o.name : "", f = n.main ?? "", p = r.some((n, r) => n === "" && r < t && !e[r].is_system), m = f || "?main";
	for (let e = 0; e < r.length; e++) r[e] = e >= t ? "" : r[e] === "" ? m : r[e] === d ? "" : r[e];
	let h = {
		...n.if ?? {},
		[m]: !1
	};
	delete h[d];
	let g = { ...n.hidden ?? {} };
	return delete g[m], delete g[d], {
		keys: r,
		meta: {
			...d ? { main: d } : {},
			if: h,
			hidden: g
		},
		current: "",
		input: t,
		...u,
		naming: o.form === "new",
		namingMain: !f && p,
		switching: !0,
		...d ? { target: d } : {},
		...f ? { oldName: f } : {}
	};
}
var T8 = (e) => e.is_user ? gy(e.mes) : e.mes, E8 = 983296, ex = /⟦\uDB80([\uDD00-\uDDFF])⟧/g, tx = (e) => `⟦${String.fromCodePoint(E8 + Math.min(e, 255))}⟧`;
function nx(e) {
	if (!e.includes("⟦")) return {
		text: e,
		group: -1
	};
	let t = -1;
	return {
		text: e.replace(ex, (e, n) => (t < 0 && (t = n.charCodeAt(0) - 56576), "")),
		group: t
	};
}
function rx(e, t, n, r) {
	let i = e.slice(t, n), a = i.length;
	for (; a > 0 && r.groupOf(i[a - 1]) < 0 && r.isNudge(i[a - 1]);) a--;
	let o = i.findIndex((e, t) => t < a && r.groupOf(e) >= 0);
	if (o < 0) return n;
	let s = [], c = [], l = Array(a + 1).fill(0);
	for (let e = a - 1; e >= 0; e--) l[e] = l[e + 1] + +(r.groupOf(i[e]) >= 0);
	for (let e = o; e < a; e++) {
		let t = i[e], n = r.groupOf(t);
		n >= 0 ? s.push({
			m: t,
			g: n,
			followers: [],
			before: []
		}) : t.role === "tool" || Array.isArray(t.tool_calls) && t.tool_calls.length ? s[s.length - 1].followers.push(t) : c.push({
			m: t,
			depth: l[e + 1]
		});
	}
	let u = [...s].sort((e, t) => e.g - t.g), d = r.current === r.main ? u : u.filter((e) => e.g !== r.current), f = [];
	for (let e of c) {
		let t = Math.max(0, d.length - e.depth);
		t >= d.length ? f.push(e.m) : d[t].before.push(e.m);
	}
	let p = i.slice(0, o), m = -1, h = !1;
	for (let e of u) {
		if (e.g !== m) {
			(m = e.g) === r.current && r.current !== r.main && (p.push(...f), h = !0);
			let t = r.separator(m);
			t && p.push(t);
		}
		p.push(...e.before, e.m, ...e.followers);
	}
	return h || p.push(...f), p.push(...i.slice(a)), e.splice(t, n - t, ...p), t + p.length;
}
function ix(e, t, n, r, i = "off") {
	let { meta: a, current: o } = n, s = g8(e, a).map((e) => _8(e, a)), c = x8(e.map((e, i) => {
		let a = t[i] ?? -1;
		return a >= 0 && a < n.keys.length ? n.keys[a] : i === r ? o : s[i];
	}), o, a, r), l = {
		naming: n.naming,
		namingMain: n.namingMain,
		switching: n.switching,
		...n.target ? { target: n.target } : {},
		...n.oldName ? { oldName: n.oldName } : {},
		...n.renameMain ? { renameMain: !0 } : {},
		...n.hide ? { hide: !0 } : {},
		...n.ifLine ? { ifLine: !0 } : {}
	}, u = c.order.map((t) => {
		let n = e[t], r = T8(n);
		return r === n.mes ? n : {
			...n,
			mes: r
		};
	}), d = {
		current: o,
		naming: l,
		input: n.input,
		view: x8(n.keys, o, a).order,
		vars: C8(o, a, c.isNew, c.grouped, l, i),
		mainName: a.main ?? "",
		groups: c.groups,
		currentGroup: c.groups.findIndex((e) => e.key === o),
		mainGroup: c.groups.findIndex((e) => e.main),
		grouped: c.grouped,
		hidden: c.hidden
	};
	return {
		items: u,
		realIndex: c.order.map((e) => t[e] ?? -1),
		groups: c.groupOf,
		currentInput: r >= 0 ? c.order.indexOf(r) : -1,
		turn: d
	};
}
var ax = (e, t) => t !== void 0 && t !== e.currentGroup && t !== e.mainGroup;
function ox(e, t = /* @__PURE__ */ new WeakMap()) {
	for (let n of e) if (typeof n.content == "string") {
		let e = nx(n.content);
		e.group >= 0 && (n.content = e.text, t.has(n) || t.set(n, e.group));
	} else if (Array.isArray(n.content)) for (let e of n.content) {
		if (!e || typeof e != "object" || typeof e.text != "string") continue;
		let r = nx(e.text);
		r.group >= 0 && (e.text = r.text, t.has(n) || t.set(n, r.group));
	}
	return t;
}
// src/store/sidecar.ts
var sx = "advanced_preset";
function cx(e) {
	let t = e?.extra?.[sx];
	return t && typeof t == "object" && t.v === 1 ? t : void 0;
}
function lx(t, n) {
	let r = e().chat[t];
	if (!r) return;
	r.extra ??= {}, r.extra[sx] = n;
	let i = r.swipe_id ?? 0, a = r.swipe_info?.[i];
	a && (a.extra ??= {}, a.extra[sx] = K(n));
}
function ux(t) {
	let n = e().chat[t];
	if (!n || n.is_user || !Array.isArray(n.swipes) || !n.extra) return !1;
	let r = n.swipe_id ?? 0;
	return r < n.swipes.length && n.swipe_info?.[r] || (delete n.extra[d8], !n.extra.advanced_preset) ? !1 : (delete n.extra[sx], !0);
}
// src/store/eventlog.ts
function dx() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
var fx = (e) => `legacy-${e}`;
function px(e) {
	let t = !1;
	return e.forEach((e, n) => {
		e.id || (e.id = fx(n), t = !0);
	}), t;
}
function mx(e) {
	if (e.type === "global.ref") return e.id ?? (typeof e.index == "number" ? fx(e.index) : void 0);
}
var hx = (e, t) => e.globalMemory.log.findIndex((e) => e.id === t), gx = "advanced_preset";
function _x(t = 1e400, n) {
	let r = (e().chatMetadata?.[gx]?.seedEvents ?? []).map((e) => ({
		at: -1,
		event: e
	})), i = e().chat;
	for (let e of n ?? i.keys()) if (!(e > t)) for (let t of cx(i[e])?.events ?? []) r.push({
		at: e,
		event: t
	});
	return r;
}
function vx(e = 1e400, t) {
	let n = {};
	for (let { event: r } of _x(e, t)) r.type === "memory.replace" ? n[r.key] = r.content : r.type === "memory.delete" && delete n[r.key];
	return n;
}
function yx(e = 1e400, t) {
	let n = null;
	for (let { at: r, event: i } of _x(e, t)) i.type === "recap.set" && (n = i.text ? {
		text: i.text,
		coversUpTo: i.coversUpTo,
		at: r
	} : null);
	return n;
}
async function bx(t) {
	let n = e(), r = n.chat.length - 1, i = n.chat[r], a = cx(i);
	if (i && a) {
		a.events.push(t);
		let e = i.swipe_info?.[i.swipe_id ?? 0];
		e?.extra?.[gx] && (e.extra[gx].events = K(a.events)), await n.saveChat();
	} else {
		let e = n.chatMetadata[gx] ??= {};
		(e.seedEvents ??= []).push(t), await n.saveMetadata();
	}
}
function xx(e) {
	let t = {};
	for (let n of e.globalMemory.log.slice(0, e.globalMemory.cursor)) n.inactive || (n.op === "replace" ? t[n.key] = n.content ?? "" : delete t[n.key]);
	return t;
}
function Sx(e, t, n, r, i, a = dx()) {
	let o = e.globalMemory;
	px(o.log);
	let s = xx(e)[n] ?? null;
	return o.log.splice(o.cursor), o.log.push({
		id: a,
		op: t,
		key: n,
		content: r,
		prev: s,
		source: i,
		at: Date.now()
	}), o.cursor = o.log.length, Y(), o.cursor - 1;
}
var Cx = (e) => e.globalMemory.cursor > 0, wx = (e) => e.globalMemory.cursor < e.globalMemory.log.length;
function Tx(e) {
	Cx(e) && (e.globalMemory.cursor--, Y());
}
function Ex(e) {
	wx(e) && (e.globalMemory.cursor++, Y());
}
function e5(e, t) {
	let n = e.globalMemory.log[hx(e, t)];
	n && (n.prev === null ? Sx(e, "delete", n.key, void 0, "undo") : Sx(e, "replace", n.key, n.prev, "undo"));
}
function t5(e) {
	let t = [], n = [];
	for (let r of e) if (r.scope === "global_memory") {
		let e = dx();
		n.push({
			id: e,
			op: r.operation,
			key: r.key,
			...r.operation === "replace" ? { content: r.content ?? "" } : {}
		}), t.push({
			type: "global.ref",
			id: e
		});
	} else r.operation === "replace" ? t.push({
		type: "memory.replace",
		key: r.key,
		content: r.content ?? "",
		source: "model"
	}) : t.push({
		type: "memory.delete",
		key: r.key,
		source: "model"
	});
	return {
		events: t,
		global: n
	};
}
function n5(e, t, n) {
	let r = !1;
	for (let i of t) {
		let t = e.globalMemory.log[hx(e, i)];
		t && !t.inactive !== n && (n ? delete t.inactive : t.inactive = !0, r = !0);
	}
	return r;
}
// src/store/config.ts
function r5(e) {
	let t = J().presets, n = t[e.id];
	return n || (n = t[e.id] = {
		active: {
			ref: {
				kind: "recommended",
				id: e.defaultConfiguration
			},
			diff: {}
		},
		saved: [],
		globalMemory: {
			log: [],
			cursor: 0
		},
		version: e.version,
		hash: e.hash
	}, Y()), px(n.globalMemory.log) && Y(), n;
}
function i5(e, t = r5(e).active.ref) {
	return _v(e.configurationDefaults, function(e, t, n) {
		return n.kind === "saved" ? t.saved.find((e) => e.id === n.id)?.diff : Cv(e, n.id)?.diff;
	}(e, r5(e), t));
}
function a5(e) {
	let t = r5(e);
	return _v(i5(e, t.active.ref), t.active.diff);
}
function o5(e, t) {
	let n = a5(e);
	return t(n), function(e, t) {
		let n = r5(e);
		n.active.diff = yv(t, i5(e, n.active.ref)) ?? {}, Y();
	}(e, n), n;
}
var s5 = (e) => Object.keys(r5(e).active.diff ?? {}).length > 0;
function c5(e, t) {
	let n = r5(e), r = n.saved.find((e) => e.id === t);
	r && (r.diff = yv(a5(e), e.configurationDefaults) ?? {}, n.active.ref.kind === "saved" && n.active.ref.id === t && (n.active.diff = {}), Y());
}
function l5(e, t) {
	let n = r5(e);
	n.saved = n.saved.filter((e) => e.id !== t), n.active.ref.kind === "saved" && n.active.ref.id === t && (n.active = {
		ref: {
			kind: "recommended",
			id: e.defaultConfiguration
		},
		diff: n.active.diff
	}), Y();
}
function u5(e) {
	let t = r5(e);
	if (t.version === e.version && t.hash === e.hash) return [];
	let n = t.version ?? "0.0.0", r = cv(n, e.version) < 0, i = [], a = function(e) {
		return _v({ connection: fv }, e.configurationDefaults);
	}(e), o = (t) => {
		let o = r ? Sv(t, e.migrations, n) : K(t);
		i.push(...bv(o, a));
		let s = o.modules;
		if (s) for (let t of Object.keys(s)) e.modules.some((e) => e.id === t) || (delete s[t], i.push(`modules.${t}`));
		let c = o.params;
		if (c) for (let t of Object.keys(c)) {
			let n = e.params.find((e) => e.id === t);
			n && Tv(n, c[t]) || (delete c[t], i.push(`params.${t}`));
		}
		return o;
	};
	t.active.diff = o(t.active.diff ?? {});
	for (let e of t.saved) e.diff = o(e.diff);
	t.active.ref.kind === "recommended" && !e.configurations.some((e) => e.id === t.active.ref.id) && (t.active.ref = {
		kind: "recommended",
		id: e.defaultConfiguration
	}), t.userModules?.length && r && (t.userModules = d3(t.userModules, e.migrations, n));
	let s = t3(t.userModules ?? [], t.userModuleGroups).filter((t) => t.enabled && a3(e, t).length).map((e) => e.name), c = t.version !== void 0;
	return t.version = e.version, t.hash = e.hash, Y(), i.length && console.warn(`[AP] ${e.id}: dropped obsolete configuration keys`, i), s.length && c && t.version !== n && w("warning", q("um.lostAfterUpdate", { names: s.join(", ") }), xb(e)), i;
}
// src/store/tavern-helper.ts
var d5 = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function f5(e, t, n = []) {
	let r = d5(t) ? t : {}, i = (e) => e.id !== w2, a = (Array.isArray(r.scripts) ? r.scripts : []).filter(d5).filter(i).map((e) => Array.isArray(e.scripts) ? {
		...e,
		scripts: e.scripts.filter((e) => !d5(e) || i(e))
	} : e), o = K(e ?? []), s = o.flatMap((e) => e.type === "folder" ? [e.id, ...e.scripts.map((e) => e.id)] : [e.id]), c = /* @__PURE__ */ new Set([...s, ...n]), l = (e) => typeof e.id != "string" || !c.has(e.id), u = /* @__PURE__ */ new Map();
	for (let e of a) {
		typeof e.id == "string" && u.set(e.id, e);
		for (let t of Array.isArray(e.scripts) ? e.scripts.filter(d5) : []) typeof t.id == "string" && u.set(t.id, t);
	}
	let d = (e) => {
		let t = u.get(e.id);
		t && t.type === e.type && (typeof t.enabled == "boolean" && (e.enabled = t.enabled), e.data && d5(t.data) && (e.data = {
			...e.data,
			...K(t.data)
		}));
	};
	for (let e of o) {
		if (d(e), e.type !== "folder") continue;
		for (let t of e.scripts) d(t);
		let t = u.get(e.id), n = d5(t) && Array.isArray(t.scripts) ? t.scripts.filter(d5).filter(l) : [];
		e.scripts.push(...K(n));
	}
	let f = [...o, ...K(a.filter(l))], p = d5(r.variables) ? K(r.variables) : {}, m = Object.keys(r).some((e) => e !== "scripts" && e !== "variables");
	return !f.length && !Object.keys(p).length && !m ? { owned: s } : {
		data: {
			...K(r),
			scripts: f,
			variables: p
		},
		owned: s
	};
}
function p5(e, t) {
	let n = (e) => JSON.stringify(d5(e) && Array.isArray(e.scripts) ? e.scripts.map((e) => d5(e) ? {
		...e,
		data: void 0,
		scripts: Array.isArray(e.scripts) ? e.scripts.map((e) => d5(e) ? {
			...e,
			data: void 0
		} : e) : void 0
	} : e) : []);
	return n(e) !== n(t);
}
function m5(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of d5(e) && Array.isArray(e.scripts) ? e.scripts.filter(d5) : []) {
		n.set(String(t.id), t.content ?? null);
		for (let e of Array.isArray(t.scripts) ? t.scripts.filter(d5) : []) n.set(String(e.id), e.content ?? null);
	}
	let r = JSON.stringify(t.map((e) => n.get(e) ?? null)), i = 0x811c9dc5;
	for (let e = 0; e < r.length; e++) i = Math.imul(i ^ r.charCodeAt(e), 16777619) >>> 0;
	return i.toString(16);
}
// src/store/carrier.ts
var h5 = "advanced_preset";
function g5(e) {
	let t = e?.extensions?.[h5];
	if (!t?.tavernHelperPrevious || !t.tavernHelperScripts) return !1;
	let n = m5(e.extensions[_2], t.tavernHelperScripts);
	return n === t.tavernHelperPrevious && n !== t.tavernHelperCode;
}
var _5 = {
	temperature: "temp_openai",
	frequency_penalty: "freq_pen_openai",
	presence_penalty: "pres_pen_openai",
	top_p: "top_p_openai",
	top_k: "top_k_openai",
	top_a: "top_a_openai",
	min_p: "min_p_openai",
	repetition_penalty: "repetition_penalty_openai"
}, v5 = (e) => _5[e] ?? e, y5 = () => e().getPresetManager("openai"), b5 = (e) => `AP · ${e.name}`;
function x5() {
	return e().chatCompletionSettings?.extensions?.advanced_preset?.presetId ?? null;
}
function S5(e) {
	let t = JSON.stringify([e.prompts ?? null, e.prompt_order ?? null]), n = 0x811c9dc5;
	for (let e = 0; e < t.length; e++) n = Math.imul(n ^ t.charCodeAt(e), 16777619) >>> 0;
	return n.toString(16);
}
function C5(e, t, n) {
	let r = e.carrier.prompt_order.map((e) => ({ ...e })), i = n?.extensions?.[h5], a = f5(e.tavernHelperScripts, n?.extensions?.[_2], i?.presetId === e.id ? i.tavernHelperScripts : void 0), o = {
		presetId: e.id,
		version: e.version,
		hash: e.hash
	};
	if (a.owned.length) {
		let t = m5(a.data, a.owned), n = i?.presetId === e.id ? i : void 0, r = n?.tavernHelperCode !== void 0 && n.tavernHelperCode !== t ? n.tavernHelperCode : n?.tavernHelperPrevious;
		Object.assign(o, {
			tavernHelperScripts: a.owned,
			tavernHelperCode: t
		}, r ? { tavernHelperPrevious: r } : {});
	}
	return {
		...K(t.sampling),
		prompts: K(e.carrier.prompts),
		prompt_order: [1e5, 100001].map((e) => ({
			character_id: e,
			order: K(r)
		})),
		extensions: {
			[h5]: o,
			...e.regexScripts?.length ? { regex_scripts: K(e.regexScripts) } : {},
			...a.data ? { [_2]: a.data } : {}
		}
	};
}
function w5(e) {
	let t = y5();
	if (!t) return null;
	let { presets: n, preset_names: r } = t.getPresetList();
	for (let [t, i] of Object.entries(r)) if (n[i]?.extensions?.advanced_preset?.presetId === e) return t;
	return null;
}
async function T5(e, t, n) {
	let r = y5();
	if (n) {
		await r.savePreset(e, t);
		return;
	}
	await r.savePreset(e, t, { skipUpdate: !0 });
	let { presets: i, preset_names: a } = r.getPresetList();
	if (a[e] !== void 0) {
		i[a[e]] = t;
		return;
	}
	i.push(t);
	let o = i.length - 1;
	a[e] = o;
	let s = r.select ?? "#settings_preset_openai";
	(typeof s == "string" ? document.querySelector(s) : s[0])?.append(new Option(e, String(o)));
}
async function E5(e, t = {}) {
	let n = y5(), r = r5(e), i = w5(e.id), a = i ?? b5(e), o = i ? n.getCompletionPresetByName(i) : void 0, s = o?.extensions?.[h5], c = !o || t.force || s?.hash !== e.hash || g5(o), l = !!i && n.getSelectedPresetName() === i;
	if (c) {
		o && r.carrierHash && S5(o) !== r.carrierHash && w("info", q("carrier.reset", { name: a }));
		let n = C5(e, a5(e), o);
		if (o) for (let e of [
			"chat_completion_source",
			"reverse_proxy",
			"proxy_password"
		]) o[e] !== void 0 && (n[e] = o[e]);
		r.carrierHash = S5(n), Y(), await T5(a, n, !!t.select || l);
		let i = n.extensions[_2];
		l && p5(o?.extensions?.tavern_helper, i) && function(e) {
			"TavernHelper" in globalThis && !e7 && (e7 = !0, S(`<p>${x(q("carrier.tavernHelper.reload", { name: e }))}</p>`, q("carrier.tavernHelper.reloadNow"), q("common.later")).then((e) => {
				e7 = !1, e && location.reload();
			}));
		}(a);
	} else if (t.select && n.getSelectedPresetName() !== a) {
		let e = n.findPreset(a);
		e !== void 0 && await n.selectPreset(e);
	}
	return a;
}
var e7 = !1;
async function t7(e) {
	await E5(e, { select: !0 });
}
async function n7(e) {
	let t = w5(e.id);
	if (!t) return;
	let n = y5(), r = n.getCompletionPresetByName(t);
	if (!r) return;
	let i = a5(e).sampling;
	if (Object.entries(i).every(([e, t]) => JSON.stringify(r[e]) === JSON.stringify(t))) return;
	let a = {
		...r,
		...K(i)
	}, o = n.getSelectedPresetName() === t;
	r7 = !0;
	try {
		await T5(t, a, o);
	} finally {
		r7 = !1;
	}
}
var r7 = !1;
function i7(t) {
	if (r7 || x5() !== t.id) return !1;
	let n = e().chatCompletionSettings, r = a5(t), i = {};
	for (let [e, t] of Object.entries(r.sampling)) {
		let r = n[v5(e)];
		r !== void 0 && JSON.stringify(r) !== JSON.stringify(t) && (i[e] = K(r));
	}
	return Object.keys(i).length ? (o5(t, (e) => Object.assign(e.sampling, i)), !0) : !1;
}
// src/core/classify.ts
var a7 = null, o7 = (e) => {
	a7 = e;
}, s7 = () => {
	let e = a7;
	return a7 = null, e;
}, c7 = (e) => e.meta?.enabled !== !1;
function l7(t, n) {
	if (!c7(n)) return "";
	let r = fh(t.meta.trigger, (e) => e[0] === "name" ? t2(t, n, e[1]) : void 0);
	try {
		return e().substituteParams(r);
	} catch {
		return r;
	}
}
function u7(e, t, n, r, i, a = [], o = !0) {
	let s = i0(n, l7(e, t), e.meta.wrap), c = {
		meta: {
			...s,
			task: null,
			recent: !1
		},
		flags: {}
	}, l = Cy(c);
	for (let t of e.regex) {
		let e = n;
		t.target === "meta" ? e = s.segments.join("\n\n") : t.target.startsWith("recent:") && (e = a.slice(-Number(t.target.slice(7))).join("\n\n"));
		let r = !1;
		try {
			r = new RegExp(t.pattern, t.flags).test(e);
		} catch {
			r = !1;
		}
		c.flags[t.id] = r && lh(t.requires, l);
	}
	let u = null;
	s.pure && (e.meta.tasks.summary && lh(e.meta.tasks.summary, l) ? u = "summary" : e.meta.tasks.impersonate && lh(e.meta.tasks.impersonate, l) && (u = "impersonate"));
	let d = i && [
		"normal",
		"regenerate",
		"swipe",
		"continue"
	].includes(r) && !s.pure ? "story" : "task", f = o ? s7() : null;
	return f?.origin && (d = f.origin), {
		meta: {
			...s,
			task: u
		},
		flags: c.flags,
		origin: d
	};
}
function d7(e, t, n) {
	return n === "task" ? e.workflows.find((e) => e.kind === "task") ?? e.workflows.find((e) => e.id === "task") : e.workflows.find((e) => e.id === t.connection.workflow) ?? e.workflows.find((e) => e.kind === "story");
}
// src/core/context.ts
var f7 = 0, p7 = () => `ap-${Date.now().toString(36)}-${(++f7).toString(36)}`, m7 = /* @__PURE__ */ new Map(), h7 = null, g7 = null, _7 = {
	setPending(e) {
		h7 = e;
	},
	takePending() {
		let e = h7;
		return h7 = null, e;
	},
	peekPending: () => h7,
	arm(e) {
		g7 = e, m7.set(e.id, e);
	},
	takeArmed() {
		let e = g7;
		return g7 = null, e;
	},
	get: (e) => m7.get(e),
	release(e) {
		m7.delete(e);
	},
	sweep(e = 6e5) {
		let t = Date.now();
		for (let [n, r] of m7) t - r.createdAt > e && m7.delete(n);
	}
};
// src/core/history.ts
function v7(e) {
	let t = e.body === "full" ? "f" : e.body === "synopsis" ? "s" : e.body === "drop" ? "x" : `t${e.max ?? 0}`;
	return e.body === "full" ? t + (e.annotations ? "a" : "") + (e.speech ? "v" : "") + (e.echo ?? []).map((e) => `+${e}`).join("") : t;
}
function y7(e, t) {
	let n = e ? /^(?:(f)(y?)(a?)(v?)((?:\+[^+]+)*)|(s)|(x)|t(\d+))$/.exec(e) : null;
	if (n) {
		if (n[1]) {
			let e = [...n[2] && t ? [t] : [], ...n[5] ? n[5].slice(1).split("+") : []];
			return {
				body: "full",
				...n[3] ? { annotations: !0 } : {},
				...n[4] ? { speech: !0 } : {},
				...e.length ? { echo: e } : {}
			};
		}
		return n[6] ? { body: "synopsis" } : n[7] ? { body: "drop" } : {
			body: "truncate",
			max: Number(n[8])
		};
	}
}
var b7 = (e) => {
	let t = e.extra?.advanced_preset;
	return t && t.v === 1 ? t : void 0;
}, x7 = /* @__PURE__ */ new Set([
	"meta-pure",
	"summary",
	"impersonate"
]), S7 = (e, t) => S6(e, t), C7 = (e, t) => t ? b7(e)?.structures?.[t] : void 0, w7 = (e, t) => b7(e)?.structures?.[t];
function T7(e, t) {
	let n = e.map((e, t) => ({
		item: e,
		index: t
	})), r = /* @__PURE__ */ new Set();
	n.forEach(({ item: e }, i) => {
		if (e.is_user || e.is_system) return;
		let a = b7(e);
		if (a && x7.has(a.turn)) {
			r.add(i);
			for (let e = i - 1; e >= 0; e--) {
				if (n[e].item.is_user) {
					e !== t.currentInput && r.add(e);
					break;
				}
				if (!n[e].item.is_system) break;
			}
		}
	}), n = n.filter((e) => !r.has(e.index)), n = n.map((e) => {
		if (!e.item.is_user || e.index === t.currentInput || !t.trigger) return e;
		let n = i0(e.item.mes, t.trigger, t.wrap);
		return n.present ? {
			...e,
			item: {
				...e.item,
				mes: n.stripped
			}
		} : e;
	}).filter((e) => e.item.mes.trim() !== "" || !e.item.is_user);
	let i = n.map((e) => ({
		...e,
		fresh: e.item.is_system ? null : { body: "full" }
	}));
	if (t.tokenSaving.enabled) {
		let e = 0, n = Array(i.length).fill(0);
		for (let t = i.length - 1; t >= 0; t--) !i[t].item.is_user && !i[t].item.is_system && e++, n[t] = e;
		let r = Math.max(0, t.tokenSaving.keepFullTurns), a = (e) => n[e] <= r, o = t.recap?.coversUpTo ?? -1;
		i.forEach((e, n) => {
			if (e.fresh && e.index !== t.currentInput && (!a(n) || t.synopsisId && t.background?.(e.index))) {
				if (o >= 0 && t.realIndex(e.index) <= o) e.fresh = { body: "drop" }, e.forced = !0;
				else if (e.item.is_user) {
					let n = t.tokenSaving.userInput ?? "truncate", r = t.tokenSaving.truncateUserAfter;
					n === "remove" ? e.fresh = { body: "drop" } : n === "truncate" && r > 0 && e.item.mes.length > r && (e.fresh = {
						body: "truncate",
						max: r
					});
				} else C7(e.item, t.synopsisId) && (e.fresh = { body: "synopsis" });
			}
		});
	}
	let a = (e) => {
		let t = [];
		for (let n = i.length - 1; n >= 0 && t.length < e; n--) {
			let e = i[n];
			e.fresh && !e.item.is_user && e.fresh.body !== "drop" && t.push(e);
		}
		return t;
	};
	for (let e of a(t.annotations?.depth ?? 0)) e.fresh.body === "full" && b7(e.item)?.annotations?.length && (e.fresh.annotations = !0);
	for (let e of a(t.speech?.depth ?? 0)) e.fresh.body === "full" && e.index !== t.continuing && b7(e.item)?.speech?.length && (e.fresh.speech = !0);
	for (let e of t.echoes?.rules ?? []) if (e.active) for (let n of a(e.depth)) n.fresh.body === "full" && n.index !== t.continuing && y6(w7(n.item, e.id)) && (n.fresh.echo = [...n.fresh.echo ?? [], e.id]);
	return i;
}
function E7(e, t, n) {
	let { item: r } = e;
	if (!t || r.is_system) return r.mes;
	switch (t.body) {
		case "drop": return null;
		case "truncate": {
			let e = t.max ?? 0;
			return e > 0 && r.mes.length > e ? `${r.mes.slice(0, e)}…` : r.mes;
		}
		case "synopsis": {
			let e = r.is_user ? void 0 : C7(r, n.synopsisId);
			return e ? S7(n.synopsisTemplate, e) : r.mes;
		}
		default: {
			let e = r.mes;
			if (r.is_user) return e;
			let i = t.annotations ? b7(r)?.annotations : void 0, a = t.speech ? b7(r)?.speech : void 0;
			return a?.length && (e = r_(e, a, n.speech?.tag)), i?.length && (e = sg(e, i)), t.echo?.length && n.echoes && (e = e9(e, r, t.echo, n.echoes)), e;
		}
	}
}
function e9(e, t, n, r) {
	let i = [];
	return r.rules.forEach((e, r) => {
		if (!n.includes(e.id)) return;
		let a = w7(t, e.id);
		y6(a) && e.pieces.forEach((t, n) => i.push({
			text: x6(t.template, e.kind, a),
			key: t.key,
			rank: t.rank,
			order: r * 16 + n,
			...t.raw ? { raw: !0 } : {}
		}));
	}), i.length ? C6(e, r.contentKey, i) : e;
}
function t9(e, t) {
	let n = [];
	for (let r of T7(e, t)) {
		let e = E7(r, r.fresh, t);
		e !== null && n.push({
			item: e === r.item.mes ? r.item : {
				...r.item,
				mes: e
			},
			index: r.index
		});
	}
	return n;
}
function n9(e, t) {
	return t9(e, t).map((e) => e.item);
}
function r9(e, t) {
	let n = Object.values(e.structures).find((e) => e.kind === "annotations"), r = n ? p6(n) : 0;
	if (r) return Ty(e, t).some((e) => e.structures.includes(n.id)) ? { depth: r } : void 0;
}
function i9(e, t, n) {
	let r = Object.values(e.structures).find((e) => e.kind === "speech"), i = r ? m6(r) : 0;
	if (i && e.speech && n?.speech?.on) return Ty(e, t).some((e) => e.structures.includes(r.id)) ? {
		depth: i,
		tag: r.tag
	} : void 0;
}
function a9(e) {
	let t = Object.values(e.structures).find((e) => e.kind === "synopsis");
	return {
		synopsisTemplate: e.tokenSaving.synopsisTemplate,
		synopsisId: t?.id
	};
}
function o9(e, t, n, r) {
	let i = new Set(Ty(e, t).flatMap((e) => e.structures)), a = n ? Cy(n) : void 0, o = [];
	for (let t of Object.values(e.structures)) {
		let e = f6(t);
		if (!e) continue;
		let n = i.has(t.id) && (!e.when || (a ? lh(e.when, a) : !1));
		o.push({
			id: t.id,
			kind: t.kind,
			depth: e.depth,
			active: n,
			pieces: e.pieces.map((e) => ({
				template: e.template,
				..._6(r, t, e.position),
				...e.raw ? { raw: !0 } : {}
			}))
		});
	}
	return o.length ? {
		rules: o,
		contentKey: g6(r)
	} : void 0;
}
var s9 = (e) => e.replace(/\{\{[^{}]*\}\}/g, "").replace(/\s+/g, "");
function c9(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n = 0; n < e.length - 1; n++) {
		let r = e.slice(n, n + 2);
		t.set(r, (t.get(r) ?? 0) + 1);
	}
	return t;
}
function l9(e, t) {
	if (e === t) return 1;
	if (e.length < 2 || t.length < 2) return 0;
	let n = c9(e), r = c9(t), i = 0;
	for (let [e, t] of n) i += Math.min(t, r.get(e) ?? 0);
	return 2 * i / (e.length - 1 + (t.length - 1));
}
function u9(e, t, n = .9) {
	let r = Array(e.length).fill(-1), i = t.length - 1, a = 0;
	for (let o = e.length - 1; o >= 0 && i >= 0; o--) {
		let s = e[o], c = s9(s.text);
		for (let e = i; e >= Math.max(0, i - 3); e--) {
			let l = t[e];
			if (l.role !== s.role) continue;
			let u = s9(l.text);
			if (c === u || c.includes(u) || l9(c, u) >= n) {
				r[o] = e, i = e - 1, a++;
				break;
			}
		}
	}
	return {
		map: r,
		rate: e.length ? a / e.length : 1
	};
}
// src/core/bindings.ts
var d9 = { type: "current" };
function f9(e, t) {
	let n = {};
	for (let r of eh) n[r] = e[r] === void 0 ? t[r] : e[r];
	return n;
}
function p9(e) {
	let t = e;
	return t?.type === "profile" && typeof t.profile == "string" ? {
		type: "profile",
		profile: t.profile
	} : t?.type === "model" && typeof t.model == "string" ? {
		type: "model",
		model: t.model
	} : d9;
}
function m9(e) {
	var t = e.connection;
	let n = {
		id: pv,
		name: "",
		target: p9(t.target),
		...f9(t, t)
	};
	return [n, ...Object.entries(e.connection.bindings ?? {}).filter(([e, t]) => e !== "default" && t && typeof t == "object").map(([e, t]) => ({
		id: e,
		name: typeof t.name == "string" ? t.name : e,
		target: p9(t.target),
		...f9(t, n)
	}))];
}
function h9(e, t, n) {
	let r = m9(e);
	if (!t || t === "default") return r[0];
	let i = r.find((e) => e.id === t);
	return i || n?.push(`binding \`${t}\` does not exist: the default binding is used`), i ?? r[0];
}
var g9 = (e, t) => !!e.multiModel && t.multiModel?.enabled === !0;
function _9(e, t, n, r) {
	return g9(e, t) ? h9(t, t.multiModel?.actors?.[n], r) : h9(t, t.connection.binding, r);
}
var v9 = (e, t) => h9(e, e.connection.binding, t);
function y9(e, t) {
	return t.id === "default" ? e : {
		...e,
		connection: {
			...e.connection,
			...f9(t, t)
		}
	};
}
var b9 = class extends Error {
	name = "BindingError";
}, x9 = /* @__PURE__ */ new Set([
	"messages",
	"tools",
	"tool_choice",
	"type",
	"stream",
	"json_schema"
]), S9 = [
	"custom_url",
	"vertexai_region",
	"zai_endpoint",
	"siliconflow_endpoint",
	"minimax_endpoint",
	"pollinations_endpoint"
];
function C9(e) {
	let t = l().find((t) => t.id === e);
	if (!t) throw new b9(q("error.binding.profileMissing"));
	let n = t.name || t.id;
	if (t.mode && t.mode !== "cc") throw new b9(q("error.binding.textCompletion", { name: n }));
	if (Object.hasOwn(t, "custom-connection")) throw new b9(q("error.binding.customConnection", { name: n }));
	if (t.api && !u(t.api)) throw new b9(q("error.binding.textCompletion", { name: n }));
	return t;
}
function w9(e, t) {
	let n = K(e), r = t.api ? u(t.api) : String(n.chat_completion_source ?? "");
	if (r !== n.chat_completion_source && delete n.custom_provider_state, n.chat_completion_source = r, typeof t["api-url"] == "string" && t["api-url"]) for (let e of S9) n[e] = t["api-url"];
	if (typeof t.proxy == "string" && t.proxy) {
		let e = d(t.proxy);
		n.reverse_proxy = e?.url ?? "", n.proxy_password = e?.password ?? "";
	}
	return typeof t["prompt-post-processing"] == "string" && (n.custom_prompt_post_processing = t["prompt-post-processing"]), {
		settings: n,
		model: typeof t.model == "string" && t.model ? t.model : o(n, !0)
	};
}
function T9(e, t, n) {
	let r = { ...e };
	for (let e of /* @__PURE__ */ new Set([...Object.keys(t), ...Object.keys(n)])) x9.has(e) || JSON.stringify(t[e]) === JSON.stringify(n[e]) || (n[e] === void 0 ? delete r[e] : r[e] = K(n[e]));
	return r;
}
function E9(e, t, n, r) {
	let i = {
		...e,
		chat_completion_source: n.chat_completion_source,
		model: r
	};
	for (let r of S9) n[r] !== void 0 && (r === "custom_url" || e[r] !== void 0 || t["api-url"]) && (i[r] = n[r]);
	return n.reverse_proxy ? (i.reverse_proxy = n.reverse_proxy, i.proxy_password = n.proxy_password) : (delete i.reverse_proxy, delete i.proxy_password), i.custom_prompt_post_processing = n.custom_prompt_post_processing, i;
}
async function eS(t, n) {
	if (n.type === "current") return t;
	let r = e().chatCompletionSettings ?? {}, i = String(t.type ?? "normal"), a = String(t.model ?? o(r)), s = r, c, l;
	if (n.type === "model") {
		if (!(c = n.model.trim())) throw new b9(q("error.binding.noModel"));
	} else l = C9(n.profile), {settings: s, model: c} = w9(r, l);
	let [u, d] = await Promise.all([f(K(r), a, i), f(K(s), c, i)]), p = u && d ? T9(t, u, d) : l ? E9(t, l, s, c) : { ...t };
	return p.model = c, l?.["secret-id"] && (p.secret_id = l["secret-id"]), p;
}
function tS(e, t) {
	if (e.transport !== "tool-single" && e.transport !== "tool-multi") return null;
	let n = e.target.type === "current" ? void 0 : {
		source: String(t.chat_completion_source ?? ""),
		model: String(t.model ?? ""),
		postProcessing: String(t.custom_prompt_post_processing ?? "")
	}, r = c(e.assumeToolSupport, n);
	if (!r) return null;
	switch (r.reason) {
		case "postProcessing": return q("error.toolsUnsupported.postProcessing", { value: r.label });
		case "model": return q("error.toolsUnsupported.model", { target: r.model ? `${r.source} / ${r.model}` : r.source });
		default: return q(`error.toolsUnsupported.${r.reason}`);
	}
}
// src/store/user-modules.ts
var nS = 50;
function rS(e) {
	let t = r5(e), n = t.userModules ??= [];
	for (let e of n) e.vars ??= [];
	let r = t.userModuleGroups ?? [];
	return function(e, t) {
		let n = e3(e, t);
		return n.groups.length === t.length && n.modules.every((t, n) => t === e[n]);
	}(n, r) ? n : (aS(e, n, r), t.userModules);
}
function iS(e) {
	return rS(e), r5(e).userModuleGroups ??= [];
}
function aS(e, t, n) {
	let r = r5(e), i = e3(t, n);
	r.userModules = i.modules, r.userModuleGroups = i.groups, Y();
}
var oS = (e, t) => rS(e).find((e) => e.id === t), sS = (e, t) => t ? iS(e).find((e) => e.id === t) : void 0;
function cS(e, t, n) {
	return sS(e, t)?.mode === "single" && rS(e).some((e) => e.group === t && e.id !== n && e.enabled);
}
var lS = () => Math.random().toString(36).slice(2, 8);
function uS(e) {
	let t = new Set(e), n = lS();
	for (; t.has(n);) n = lS();
	return n;
}
function dS(e, t) {
	let n = e.insertionPoints[0]?.id ?? "";
	return {
		id: uS(t?.entries.map((e) => e.id) ?? []),
		point: n,
		text: ""
	};
}
function fS(e, t, n) {
	return sS(e, n) && (t.group = n, cS(e, n) && (t.enabled = !1)), aS(e, [...rS(e), t], iS(e)), oS(e, t.id);
}
function pS(e, t, n) {
	let r = rS(e), i = new Set(r.map((e) => e.name)), a = t.name;
	for (let e = 2; i.has(a); e++) a = `${t.name} ${e}`;
	return fS(e, n6(t, uS(r.map((e) => e.id)), { name: a }), n);
}
function mS(e, t, n) {
	let r = rS(e), i = r.findIndex((e) => e.id === t);
	if (i < 0) return;
	let a = {
		...K(r[i]),
		id: uS(r.map((e) => e.id)),
		name: n(r[i].name)
	};
	return cS(e, a.group) && (a.enabled = !1), aS(e, [
		...r.slice(0, i + 1),
		a,
		...r.slice(i + 1)
	], iS(e)), oS(e, a.id);
}
function hS(e, t, n) {
	let r = oS(e, t);
	if (r) {
		if (n && sS(e, r.group)?.mode === "single") for (let t of rS(e)) t.group === r.group && t !== r && (t.enabled = !1);
		r.enabled = n, Y();
	}
}
function gS(e, t, n, r) {
	let i = rS(e), a = i.find((e) => e.id === t);
	if (!a) return;
	let o = n === null ? void 0 : sS(e, n)?.id;
	if (n !== null && !o) return;
	let s = i.filter((e) => e !== a), c = n3(s, o ?? null)[Math.max(0, r)], l = { ...a };
	o ? l.group = o : delete l.group, o !== a.group && l.enabled && cS(e, o, a.id) && (l.enabled = !1);
	let u = c ? s.indexOf(c) : s.length, d = [
		...s.slice(0, u),
		l,
		...s.slice(u)
	];
	d.every((e, t) => e.id === i[t].id) && l.group === a.group && l.enabled === a.enabled || aS(e, d, iS(e));
}
function _S(e, t, n = "multi") {
	let r = iS(e), i = {
		id: uS(r.map((e) => e.id)),
		name: t,
		mode: n
	};
	return aS(e, rS(e), [...r, i]), sS(e, i.id);
}
function vS(e, t, n) {
	let r = sS(e, t);
	r && (n ? r.collapsed = !0 : delete r.collapsed, Y());
}
function yS(e, t, n) {
	let r = iS(e), i = r.findIndex((e) => e.id === t);
	if (i < 0 || n < 0 || n >= r.length || i === n) return;
	let a = [...r], [o] = a.splice(i, 1);
	a.splice(n, 0, o), aS(e, rS(e), a);
}
function bS(e, t, n) {
	let r = iS(e);
	if (!r.some((e) => e.id === t)) return;
	let i = rS(e);
	aS(e, n.withModules ? i.filter((e) => e.group !== t) : i.map((e) => e.group === t ? (({ group: e, ...t }) => t)(e) : e), r.filter((e) => e.id !== t));
}
function xS(e, t) {
	return C3(K(rS(e).filter((e) => !t || t.includes(e.id))), e, K(iS(e)));
}
function SS(e, t) {
	let n = w3(t), r = n.modules;
	n.preset?.id === e.id && n.preset.version && cv(n.preset.version, e.version) < 0 && (r = d3(r, e.migrations, n.preset.version));
	let i = iS(e).map((e) => e.id), a = /* @__PURE__ */ new Map(), o = n.groups.map((e) => {
		let t = uS(i);
		return i.push(t), a.set(e.id, t), {
			...e,
			id: t
		};
	}), s = rS(e).map((e) => e.id), c = r.map((e) => {
		let t = uS(s);
		s.push(t);
		let n = {
			...e,
			id: t
		};
		return e.group !== void 0 && (n.group = a.get(e.group)), n;
	});
	aS(e, [...rS(e), ...c], [...iS(e), ...o]);
	let l = c.map((t) => oS(e, t.id));
	return {
		added: l,
		groups: o.map((t) => sS(e, t.id)),
		missing: l.filter((t) => a3(e, t).length).length
	};
}
function CS(e, t) {
	let n = [];
	for (let t = e.length - 1; t >= 0 && n.length < nS; t--) {
		let r = e[t];
		!r.is_system && r.mes && n.push(r.mes);
	}
	return {
		input: t >= 0 ? e[t]?.mes ?? "" : "",
		recent: n
	};
}
// src/core/debug.ts
var wS = /* @__PURE__ */ yi({
	log: [],
	requests: []
}), TS = 50;
function ES(e, t) {
	wS.log.unshift({
		kind: e,
		at: Date.now(),
		data: t
	}), wS.log.length > TS && (wS.log.length = TS);
}
function eC(e) {
	return wS.requests.unshift(e), wS.requests.length > TS && (wS.requests.length = TS), wS.requests[0];
}
// src/core/cache.ts
function tC(e, t = 0) {
	let n = 0xdeadbeef ^ t, r = 0x41c6ce57 ^ t;
	for (let t = 0; t < e.length; t++) {
		let i = e.charCodeAt(t);
		n = Math.imul(n ^ i, 0x9e3779b1), r = Math.imul(r ^ i, 0x5f356495);
	}
	return n = Math.imul(n ^ n >>> 16, 0x85ebca6b) ^ Math.imul(r ^ r >>> 13, 0xc2b2ae35), r = Math.imul(r ^ r >>> 16, 0x85ebca6b) ^ Math.imul(n ^ n >>> 13, 0xc2b2ae35), (4294967296 * (2097151 & r) + (n >>> 0)).toString(36);
}
function nC(e, t) {
	return e.send_date ? tC(`${e.send_date}|${e.is_user ? "u" : "a"}|${e.name ?? ""}`) : `#${t}`;
}
var rC = 57344, iC = /⟦([\uE000-\uF8FF])⟧/g, aC = (e) => `⟦${String.fromCharCode(rC + e)}⟧`;
function oC(e) {
	let t = [];
	return {
		text: e.replace(iC, (e, n) => (t.push(n.charCodeAt(0) - rC), "")),
		marks: t
	};
}
function sC(e, t, n, r) {
	let i = [], a = [], o = {};
	for (let s of T7(e, t)) {
		if (!s.fresh) {
			i.push({
				item: s.item,
				index: s.index
			});
			continue;
		}
		let e = r(s.index), c = s.forced ? void 0 : y7(n?.[e], t.synopsisId), l = c ?? s.fresh, u = E7(s, s.fresh, t), d = c ? E7(s, l, t) : u, f = d ?? u;
		f === null ? o[e] = v7(l) : a.length >= 6400 ? u !== null && i.push({
			item: {
				...s.item,
				mes: u
			},
			index: s.index
		}) : (i.push({
			item: {
				...s.item,
				mes: f
			},
			index: s.index,
			entry: a.length
		}), a.push({
			key: e,
			given: f,
			sticky: d,
			fresh: u,
			stickyMode: v7(l),
			freshMode: v7(s.fresh)
		}));
	}
	return {
		out: i,
		entries: a,
		omitted: o
	};
}
function cC(e, t, n, r) {
	return !e || e.v !== 1 ? "first" : n.ttlMinutes > 0 && r - e.at > n.ttlMinutes * 6e4 ? "ttl" : e.model === t.model ? e.tools === t.tools ? e.prompt === t.prompt ? null : "prompt" : "tools" : "model";
}
function lC(e, t, n, r, i, a = {}) {
	let o = cC(t, n, r, i), s = 0, c = !1;
	if (!o) {
		let n = t.seq, r = 0;
		s = e.length;
		for (let t = 0; t < e.length; t++) {
			let i = e[t].sticky;
			if (i !== null) {
				if (r < n.length && tC(i) === n[r]) r++;
				else {
					s = t;
					break;
				}
			}
		}
		c = s === e.length && r === n.length;
	}
	let l = ((t) => e.slice(0, t).filter((e) => e.key !== void 0 && e.sticky !== e.fresh).length)(s), u = t?.deferred ?? 0, d = l ? c ? Math.max(u, 1) : u + 1 : 0;
	!o && l && d > r.maxDeferredTurns && (o = "turns", d = l = s = 0), o && (d = 0);
	let f = [], p = { ...a };
	return e.forEach((e, t) => {
		let n = t < s, r = n ? e.sticky : e.fresh;
		r !== null && f.push(tC(r));
		let i = n ? e.stickyMode : e.freshMode;
		e.key !== void 0 && i && (p[e.key] = i);
	}), {
		from: s,
		reason: o,
		deferred: d,
		postponed: l,
		next: {
			v: 1,
			...n,
			seq: f,
			modes: p,
			deferred: d
		}
	};
}
function uC(e, t, n) {
	if (n === null) return null;
	let r = t.replace(/\r/g, ""), i = n.replace(/\r/g, "");
	if (e === r) return i;
	let a = e.endsWith(r) ? e.length - r.length : e.lastIndexOf(r);
	if (!(a < 0)) return e.slice(0, a) + i + e.slice(a + r.length);
}
// src/store/cache-state.ts
var dC = "advanced-preset.cache.v1", fC = 864e5, pC = 30, mC = null;
function hC() {
	try {
		return globalThis.localStorage ?? null;
	} catch {
		return null;
	}
}
function gC() {
	if (mC) return mC;
	try {
		let e = hC()?.getItem(dC), t = e ? JSON.parse(e) : {};
		mC = t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		mC = {};
	}
	return mC;
}
function _C(e, t) {
	let n = Object.entries(e).filter(([, e]) => e && t - e.at <= fC).sort((e, t) => t[1].at - e[1].at).slice(0, pC);
	mC = Object.fromEntries(n);
	try {
		hC()?.setItem(dC, JSON.stringify(mC));
	} catch {}
}
function vC() {
	let t = e();
	return String(t.getCurrentChatId?.() || `${t.characterId ?? ""}|${t.groupId ?? ""}`);
}
var yC = (e, t) => t ? `${e}${t}` : e;
function bC(e) {
	return gC()[e];
}
function xC(e, t) {
	_C({
		...gC(),
		[e]: t
	}, t.at);
}
function SC(e, t) {
	let n = gC(), r = (t) => yC(e, t);
	if (!t.some(([e, t]) => r(e) in n || r(t) in n)) return;
	let i = { ...n };
	for (let [e, n] of t) delete i[r(e)], delete i[r(n)];
	for (let [e, a] of t) n[r(e)] && (i[r(a)] = n[r(e)]);
	_C(i, Date.now());
}
// src/core/input-shaping.ts
var CC = "⟦󰀀⟧", wC = "⟦󰀁⟧", TC = /(?:⟦[\uE000-\uF8FF]⟧)+$/;
function EC(e) {
	let t = e.match(TC)?.[0] ?? "";
	return e.slice(0, e.length - t.length) + CC + t;
}
var ew = (e) => e.replaceAll(CC, "");
function tw(e) {
	for (let t of e) if (typeof t.content == "string") t.content.includes("⟦󰀀⟧") && (t.content = ew(t.content));
	else if (Array.isArray(t.content)) for (let e of t.content) e && typeof e == "object" && typeof e.text == "string" && e.text.includes("⟦󰀀⟧") && (e.text = ew(e.text));
}
function nw(e, t, n, r) {
	let i = [...new Set(r.map((e) => e.replace(/\r/g, "")))].filter((e) => e.trim()).sort((e, t) => t.length - e.length);
	for (let r = Math.min(n, e.length) - 1; r >= Math.max(0, t); r--) {
		let t = e[r].content, n = typeof t == "string" ? [{
			part: -1,
			text: t
		}] : Array.isArray(t) ? t.map((e, t) => ({
			part: t,
			text: e && typeof e == "object" && typeof e.text == "string" ? e.text : ""
		})) : [];
		for (let { part: e, text: t } of n) {
			let n = t.lastIndexOf(CC);
			if (n < 0) continue;
			let a = ew(t.slice(0, n)).replace(TC, ""), o = i.find((e) => a.endsWith(e));
			return o === void 0 ? null : {
				index: r,
				part: e,
				before: a.slice(0, a.length - o.length),
				text: o,
				after: ew(t.slice(n + 4))
			};
		}
	}
	return null;
}
var rw = (e, t) => {
	let n = e.trim();
	return !t.trim() && (!n || /^[^\n]*:$/.test(n));
};
function iw(e, t, n, r) {
	let i = e[t.index], a = n.mode === "wrap" ? s6(n.template, t.text, r) : "";
	if (t.part < 0) {
		if (n.mode === "extract" && rw(t.before, t.after)) {
			e.splice(t.index, 1);
			return;
		}
		i.content = n.mode === "extract" ? (t.before.trimEnd() + t.after).trim() : t.before + a + t.after;
		return;
	}
	let o = i.content.map((e) => e && typeof e == "object" ? { ...e } : e);
	if (n.mode === "wrap") o[t.part].text = t.before + a + t.after;
	else if (rw(t.before, t.after)) {
		if (o.splice(t.part, 1), !o.filter((e) => !(e && typeof e == "object" && e.type === "text" && !String(e.text ?? "").trim())).length) {
			e.splice(t.index, 1);
			return;
		}
	} else o[t.part].text = (t.before.trimEnd() + t.after).trim();
	i.content = o;
}
// src/core/transports/tool-args.ts
var aw = "stream_function_call_arguments";
function ow(e, t, n) {
	if (e === "off" || t !== "gemini") return !1;
	if (e === "on") return !0;
	let r = String(n.chat_completion_source ?? "");
	return r === "vertexai" || r === "custom" || r === "makersuite" && !!String(n.reverse_proxy ?? "").trim();
}
function sw(e) {
	if (e === "none") return { mode: "NONE" };
	if (e === "required") return { mode: "ANY" };
	let t = e?.function?.name;
	return typeof t == "string" && t ? {
		mode: "ANY",
		allowedFunctionNames: [t]
	} : { mode: "AUTO" };
}
function cw(e) {
	let t = e;
	if (typeof e == "string") {
		if (!e.trim()) return {};
		try {
			t = JSON.parse(e);
		} catch {
			return null;
		}
	}
	return t == null ? {} : typeof t == "object" && !Array.isArray(t) ? { ...t } : null;
}
// src/core/transports/signatures.ts
var lw = "skip_thought_signature_validator", uw = "google-gemini-v1", dw = /* @__PURE__ */ new WeakSet(), fw = /* @__PURE__ */ new WeakSet();
function pw(e) {
	return dw.add(e), e;
}
function mw(e, t) {
	if (t !== "gemini" && !(t === "openai" && e.config.connection.openAiSignatures)) return;
	let n = e.config.connection.syntheticTurn, r = n ? e.preset.syntheticTurns.find((e) => e.id === n) : void 0;
	return r ? function(e, t) {
		let n = e.thoughtSignature;
		if (t !== "off" && n) return typeof n == "string" ? t === "vertex" ? n : void 0 : n[t] || void 0;
	}(r, hv(e.config.connection)) : void 0;
}
function hw(e, t) {
	return !e.signatureFallback && (e.transport === "tool-single" || e.transport === "tool-multi") && !!mw(e, t);
}
function gw(e) {
	let { message: t = "", body: n = "" } = e ?? {};
	return /thought[\s_-]?signature/i.test(`${t}
${n}`);
}
function _w(e, t, n = {}) {
	return t !== "gemini" && !(t === "openai" && n.openAi) ? e : e.map((e) => e.role !== "assistant" || !Array.isArray(e.tool_calls) || !e.tool_calls.length ? e : t === "gemini" ? function(e, t) {
		let n = e.tool_calls;
		return n.every((e) => vw(e, t)) ? e : {
			...e,
			tool_calls: n.map((e) => ({
				...e,
				signature: vw(e, t) ?? "skip_thought_signature_validator"
			}))
		};
	}(e, !!n.fallback) : dw.has(e) ? yw(e, !!n.fallback, n.source === "openrouter") : e);
}
var vw = (e, t) => t && fw.has(e) || typeof e.signature != "string" || !e.signature ? void 0 : e.signature;
function yw(e, t, n) {
	let r = Array.isArray(e.reasoning_details) ? [...e.reasoning_details] : [], i = e.tool_calls.map((e) => {
		let i = vw(e, t), { signature: a, ...o } = e;
		return i ? (r.push({
			type: "reasoning.encrypted",
			data: i,
			id: e.id,
			format: uw,
			index: r.length
		}), n ? o : {
			...o,
			extra_content: {
				...o.extra_content,
				google: {
					...o.extra_content?.google,
					thought_signature: i
				}
			}
		}) : o;
	});
	return {
		...e,
		tool_calls: i,
		...r.length ? { reasoning_details: r } : {}
	};
}
// src/core/transports/base.ts
function bw(e) {
	let t = /* @__PURE__ */ new Set([e.tools.submit.name, ...e.syntheticTurns.map((e) => e.tool.name)]);
	for (let n of e.workflows) {
		let r = [n.stages, n.stages.filter((e) => !e.when)];
		for (let i of r) for (let r of m1(e.tools, n, i, []).toolNames()) t.add(r);
	}
	return t;
}
function xw(t) {
	return (n) => {
		let r = t.assembly ? t.assembly.expand(n) : n;
		try {
			return e().substituteParams(r);
		} catch {
			return r;
		}
	};
}
function Sw(e) {
	return e.turn ? m1(e.preset.tools, e.workflow, e.turn.stages, e.turn.structures, xw(e), {
		stages: e.stages,
		structures: e.structures
	}) : m1(e.preset.tools, e.workflow, e.stages, e.structures, xw(e));
}
function Cw(e) {
	let t = e.preset.tools.envelope.when;
	return !t || !e.assembly || lh(t, e.assembly.resolve);
}
function ww(e) {
	let { preset: t, config: n, assembly: r } = e, i = {};
	for (let [e, a] of Object.entries(t.actors)) {
		let o = n.identity.prefixes[e] || a.prefix || `${t2(t, n, e)}: `;
		i[e] = r ? r.expand(o) : o;
	}
	return i;
}
function Tw(e, t, n) {
	let r = r1(t, {
		submit: e.preset.tools.submit.name,
		next: n.next ?? "",
		first: n.first ?? "",
		name: n.name ?? ""
	});
	return xw(e)(r);
}
function Ew(e, t, n) {
	let { ctx: r, family: i } = e, a = r.config.connection.syntheticTurn, o = a ? r.preset.syntheticTurns.find((e) => e.id === a) : void 0;
	if (!o) return null;
	let s = `call_${o.id}_init`, c = mw(r, i), l = {
		id: s,
		type: "function",
		function: {
			name: o.tool.name,
			arguments: "{}"
		},
		...c ? { signature: c } : {}
	};
	c && fw.add(l);
	let u = xw(r), d = u(o.tool.description);
	return {
		tool: {
			type: "function",
			function: {
				name: o.tool.name,
				...d ? { description: d } : {},
				parameters: {
					type: "object",
					properties: {}
				}
			}
		},
		messages: [
			{
				role: "user",
				content: u(o.user)
			},
			pw({
				role: "assistant",
				content: "",
				tool_calls: [l]
			}),
			{
				role: "tool",
				tool_call_id: s,
				content: Tw(r, o.response[t], { first: n })
			}
		]
	};
}
function eT(e, n = {}) {
	let r = {
		...e.base,
		messages: e.messages
	};
	delete r.tools, delete r.tool_choice, delete r.json_schema, e.caller.tools.length && (r.tools = e.caller.tools, r.tool_choice = e.caller.toolChoice ?? "auto"), Object.assign(r, n);
	let i = String(r.chat_completion_source ?? "");
	return Array.isArray(r.messages) && (r.messages = _w(r.messages, e.family, {
		fallback: e.ctx.signatureFallback,
		source: i,
		openAi: e.ctx.config.connection.openAiSignatures
	})), e.family === "gemini" && function(e, t) {
		let n = { jsonStringHint: t };
		Array.isArray(e.tools) && (e.tools = g2(e.tools, n)), e.json_schema?.value && (e.json_schema = {
			...e.json_schema,
			value: m2(e.json_schema.value, n)
		});
	}(r, e.ctx.preset.tools.jsonStringHint), ow(e.ctx.config.connection.streamToolArguments, e.family, r) && function(e) {
		e.stream && Array.isArray(e.tools) && e.tools.length && (e[aw] = !0, t() && function(e) {
			let t = cw(e.custom_include_body);
			t ? "toolConfig" in t || (t.toolConfig = { functionCallingConfig: {
				...sw(e.tool_choice),
				streamFunctionCallArguments: !0
			} }, e.custom_include_body = JSON.stringify(t)) : console.info("[AP] Additional Parameters are not a JSON object; Gemini tool arguments will not stream");
		}(e));
	}(r), r;
}
function tT(e, t) {
	if (!t.tools.length) return [];
	let n = new Set(t.tools.map((e) => e?.function?.name));
	return e.toolCalls.filter((e) => e.name && n.has(e.name));
}
// src/core/sticky.ts
var nT = (e) => typeof e == "string" ? e : Array.isArray(e) ? e.map((e) => typeof e == "string" ? e : e?.text ?? "").join("") : "", rT = (e) => e === null ? null : (typeof e == "string" ? e : JSON.stringify(e)).replaceAll(CC, ""), iT = (e) => typeof e == "string" && e.includes("⟦") && new RegExp(iC.source).test(e);
function aT(e) {
	for (let t of e) if (typeof t.content == "string") iT(t.content) && (t.content = oC(t.content).text);
	else if (Array.isArray(t.content)) for (let e of t.content) e && typeof e == "object" && iT(e.text) && (e.text = oC(e.text).text);
}
function oT(e) {
	if (typeof e.content == "string") {
		if (!iT(e.content)) return null;
		let { text: t, marks: n } = oC(e.content);
		return {
			mark: n[0],
			clean: t,
			swap: (e, n) => uC(t, e, n)
		};
	}
	if (!Array.isArray(e.content)) return null;
	let t = e.content.map((e) => e && typeof e == "object" ? { ...e } : e), n = -1, r = -1;
	return t.forEach((e, t) => {
		if (!e || typeof e != "object" || !iT(e.text)) return;
		let i = oC(e.text);
		e.text = i.text, n < 0 && (n = i.marks[0], r = t);
	}), n < 0 ? null : {
		mark: n,
		clean: t,
		swap: (e, n) => {
			let i = uC(t[r].text, e, n);
			return i == null ? i : t.map((e, t) => t === r ? {
				...e,
				text: i
			} : e);
		}
	};
}
function sT(e) {
	if (!e.workflow) return "";
	let t = e.config.connection, n = null;
	try {
		let t = Sw(e);
		n = e.transport === "structured" ? t.schema() : e.transport === "tool-single" ? t.submitTool() : e.transport === "tool-multi" ? t.stageTools() : null;
	} catch {
		n = null;
	}
	let r = e.transport === "tool-single" || e.transport === "tool-multi";
	return tC(JSON.stringify({
		transport: e.transport,
		shape: n,
		...r ? {
			force: t.forceTool,
			parallel: t.parallelTools,
			synthetic: t.syntheticTurn
		} : {}
	}));
}
function cT(e, t, n, r, i = Date.now()) {
	let o = e.sticky;
	if (e.sticky = void 0, !o || n < 0) return aT(t), null;
	let s = e.config.cache, c = [], l = [], u = /* @__PURE__ */ new Set(), d = 0;
	for (let e = 0; e < t.length; e++) {
		let i = t[e], a = oT(i);
		if (a && (i.content = a.clean), e < n || e >= r) continue;
		let s = a && !u.has(a.mark) ? o.entries[a.mark] : void 0;
		if (!a || !s) {
			if (i.role === "user" || i.role === "assistant" || i.role === "system" || i.role === "tool") {
				let t = rT(i.content);
				l.push({
					sticky: t,
					fresh: t
				}), c.push({
					index: e,
					sticky: i.content,
					fresh: i.content
				});
			}
			continue;
		}
		u.add(a.mark);
		let f = a.swap(s.given, s.sticky), p = a.swap(s.given, s.fresh);
		if (f === void 0 || p === void 0) {
			d++;
			let t = s.sticky === s.given ? s.stickyMode : s.freshMode, n = rT(i.content);
			l.push({
				key: s.key,
				sticky: n,
				fresh: n,
				stickyMode: t,
				freshMode: t
			}), c.push({
				index: e,
				sticky: i.content,
				fresh: i.content
			});
		} else l.push({
			key: s.key,
			sticky: rT(f),
			fresh: rT(p),
			stickyMode: s.stickyMode,
			freshMode: s.freshMode
		}), c.push({
			index: e,
			sticky: f,
			fresh: p
		});
	}
	let f = {
		model: e.firstTarget ? `${a()}|${JSON.stringify(e.firstTarget)}` : a(),
		tools: sT(e),
		prompt: function(e) {
			return tC(e.map((e) => `${e.role} ${nT(e.content)}`).join(""));
		}(t.slice(0, n))
	}, p = lC(l, bC(o.chat), f, s, i, o.omitted), m = 0, h = 0;
	for (let e = c.length - 1; e >= 0; e--) {
		let n = c[e], r = e < p.from, i = r ? n.sticky : n.fresh;
		l[e].key !== void 0 && i !== null && (r ? m++ : h++), i === null ? t.splice(n.index, 1) : t[n.index].content = i;
	}
	let g = e.origin === "story" && !e.dryRun, _ = e.dryRun ? "nothing" : g ? "state" : p.reason === null ? "time" : "nothing";
	return _ !== "nothing" && (e.cacheCommit = {
		chat: o.chat,
		next: p.next,
		touch: _ === "time"
	}), {
		at: i,
		reason: p.reason,
		deferred: p.deferred,
		maxDeferredTurns: s.maxDeferredTurns,
		postponed: p.postponed,
		sticky: m,
		fresh: h,
		unmatched: d,
		stores: _
	};
}
function lT(e, t = Date.now()) {
	let n = e.cacheCommit;
	n && (e.cacheCommit = void 0, n.touch ? function(e, t) {
		let n = gC()[e];
		n && xC(e, {
			...n,
			at: t
		});
	}(n.chat, t) : xC(n.chat, {
		...n.next,
		at: t
	}));
}
// src/store/storylines.ts
var uT = "advanced_preset", dT = (e, t) => !!e?.storylines && t?.storylines?.enabled !== !1;
function fT() {
	let t = e().chatMetadata?.[uT]?.storylines;
	return t && typeof t == "object" ? t : {};
}
function pT(t) {
	let n = e().chatMetadata;
	if (!n) return;
	let r = n[uT] ??= {};
	r.storylines = t;
}
function mT(t = e().chat, n = fT()) {
	return g8(t, n).map((e) => _8(e, n));
}
function hT(t = e().chat, n = fT()) {
	let r = new Set(mT(t, n).filter((e) => e !== "" && !m8(e)));
	n.main && r.add(n.main);
	for (let e of [...Object.keys(n.if ?? {}), ...Object.keys(n.hidden ?? {})]) r.add(e);
	return r;
}
function gT(t, n = e().chat, r = fT()) {
	let i = mT(n, r);
	return x8(i, t ?? i.at(-1) ?? "", r).order;
}
function _T(t, n) {
	let r = e().chat[t];
	if (!r || r.is_user) return;
	r.extra ??= {}, r.extra[d8] = n;
	let i = r.swipe_info?.[r.swipe_id ?? 0];
	i && (i.extra ??= {}, i.extra[d8] = n);
}
async function vT(t, n) {
	if (!t) return;
	let r = fT();
	pT({
		...r,
		if: {
			...r.if ?? {},
			[t]: n
		}
	}), await e().saveMetadata();
}
async function yT(t) {
	let n = fT();
	return !my(t) || mT(e().chat, n).includes(t) ? !1 : (pT({
		...n,
		main: t
	}), await e().saveMetadata(), !0);
}
async function bT(t, n) {
	if (!t) return await yT(n) ? "renamed" : my(n) ? "taken" : "invalid";
	if (!my(n)) return "invalid";
	if (n === t) return "unchanged";
	let r = fT();
	if (n === r.main || mT(e().chat, r).includes(n)) return "taken";
	let i = e().chat, a = [];
	i.forEach((e, r) => {
		if (e.is_user) {
			let i = hy(e.mes);
			if (i?.form !== "name" || i.name !== t) return;
			e.mes = vy(e.mes, i, n), a.push(r);
		} else e.swipe_info?.forEach((e) => {
			e?.extra?.advanced_preset_storyline === t && (e.extra[d8] = n);
		}), e.extra?.advanced_preset_storyline === t && (e.extra[d8] = n);
	});
	let o = v8(t, r), s = y8(t, r), c = { ...r.if ?? {} }, l = { ...r.hidden ?? {} };
	delete c[t], delete l[t], o === xy(n) ? delete c[n] : c[n] = o, s === o ? delete l[n] : l[n] = s;
	let u = {
		...r,
		if: c,
		hidden: l
	};
	Object.keys(c).length || delete u.if, Object.keys(l).length || delete u.hidden, pT(u), SC(vC(), [[t, n]]);
	for (let t of a) e().updateMessageBlock(t, i[t]);
	return await e().saveChat(), "renamed";
}
async function xT(t, n) {
	if (!t) return;
	let r = fT();
	pT({
		...r,
		hidden: {
			...r.hidden ?? {},
			[t]: n
		}
	}), await e().saveMetadata();
}
function ST(e, t) {
	if (!e) return;
	let n = fT(), r = { ...n };
	t.ifLine !== void 0 && (t.ifLine || xy(e)) && (r.if = {
		...n.if ?? {},
		[e]: t.ifLine
	}), t.hide && (r.hidden = {
		...n.hidden ?? {},
		[e]: !0
	}), pT(r);
}
async function CT(t, n) {
	let r = fT();
	if (!my(t)) return "invalid";
	if (_8(t, r) === "") return "unchanged";
	let i = e().chat, a = g8(i, r).map((e) => _8(e, r)), o = n ?? r.main ?? "";
	if (a.some((e, t) => e === "" && !i[t].is_system) && !o) return "needs-name";
	if (o && (!my(o) || o === t)) return "invalid";
	if (o && o !== r.main && a.includes(o)) return "taken";
	let s = [];
	o && i.forEach((e, t) => {
		if (e.is_user) {
			if (a[t] !== "") return;
			e.mes = _y(e.mes, o), s.push(t);
			return;
		}
		if (e.is_system && !(e.extra && "advanced_preset_storyline" in e.extra)) return;
		let n = t > 0 ? a[t - 1] : "", i = (e) => (typeof e == "string" ? _8(e, r) : n) === "", c = !1;
		e.swipe_info?.forEach((e) => {
			e && i(e.extra?.advanced_preset_storyline) && (e.extra ??= {}, e.extra[d8] = o, c = !0);
		}), i(e.extra?.advanced_preset_storyline) && (e.extra ??= {}, e.extra[d8] = o, c = !0), c && s.push(t);
	});
	let c = { ...r.if ?? {} };
	o && v8(o, {
		...r,
		if: c
	}) && (c[o] = !1), delete c[t];
	let l = { ...r.hidden ?? {} };
	o && delete l[o], delete l[t], pT({
		...r,
		main: t,
		if: c,
		...Object.keys(l).length || r.hidden ? { hidden: l } : {}
	}), SC(vC(), o ? [["", o], [t, ""]] : [[t, ""]]);
	for (let t of s) i[t].is_user && e().updateMessageBlock(t, i[t]);
	return await e().saveChat(), "switched";
}
// src/core/media-vars.ts
var wT = {
	image: () => ({
		vars: { ...fg },
		refs: []
	}),
	speech: () => ({
		vars: { ...pg },
		format: "",
		characters: []
	})
}, TT = {};
function ET(e) {
	TT = {
		...TT,
		...e
	};
}
function eE() {
	return {
		image: TT.image ?? wT.image,
		speech: TT.speech ?? wT.speech
	};
}
var tE = (e, t, n) => {
	try {
		return e();
	} catch (e) {
		return console.error(`[AP] ${n} runtime failed`, e), t();
	}
};
function nE(e) {
	if (!e.image) return wT.image();
	let t = tE(() => eE().image(), wT.image, "image");
	if (!t.vars.on) return {
		vars: { ...fg },
		refs: []
	};
	let n = t.vars.api === "novelai" ? [] : t.refs;
	return {
		vars: {
			...t.vars,
			refs: n.length > 0
		},
		refs: n
	};
}
function rE(e) {
	if (!e.speech) return wT.speech();
	let t = tE(() => eE().speech(), wT.speech, "speech");
	if (!t.vars.on) return {
		vars: { ...pg },
		format: "",
		characters: []
	};
	let n = [...new Set(t.characters.map((e) => e.trim()).filter(Boolean))];
	return {
		...t,
		characters: n,
		vars: {
			...t.vars,
			characters: n.length > 0
		}
	};
}
// src/core/assembler.ts
var iE = /⟦ap:region:([\w.-]+)⟧/g, aE = (e) => typeof e == "string" ? e : Array.isArray(e) ? e.map((e) => typeof e == "string" ? e : e?.text ?? "").join("") : "";
function oE(e) {
	let t = [];
	for (let n of e) {
		let e = typeof n.content == "string" ? n.content : "";
		if (!e.includes("⟦ap:region:")) {
			t.push(n);
			continue;
		}
		let r = 0;
		for (let i of e.matchAll(iE)) {
			let a = e.slice(r, i.index).trim();
			a && t.push({
				...n,
				content: a
			}), t.push({
				role: n.role,
				content: "",
				__anchor: i[1]
			}), r = i.index + i[0].length;
		}
		let i = e.slice(r).trim();
		i && t.push({
			...n,
			content: i
		});
	}
	return t;
}
function sE(t, n, r) {
	if (!c7(n)) return "";
	let i = Object.values(t.structures).find((e) => e.kind === "reply")?.id, a = [], o = t2(t, n, t.user), s = t2(t, n, t.narrator);
	for (let e = r.length - 1; e >= 0 && a.length < n.meta.recentCount; e--) {
		let t = cx(r[e]);
		if (!t?.metaInput?.length) continue;
		let n = i ? t.structures?.[i] : void 0, c = typeof n == "string" ? y_(n) : "";
		a.push(`${o}: ${t.metaInput.join("\n")}${c ? `
${s}: ${c}` : ""}`);
	}
	return e().substituteParams(a.reverse().join("\n\n"));
}
function cE(e, t) {
	let n = {}, r = Object.values(e.structures).filter((e) => e.kind === "custom" || e.kind === "status");
	if (!r.length) return n;
	for (let e of t) {
		let t = cx(e);
		for (let e of r) {
			let r = t?.structures?.[e.id];
			if (r != null && r !== "") {
				if (e.kind === "status") {
					let t = typeof r == "string" ? r : m_(r);
					t && (n[e.id] = t);
				} else n[e.id] = typeof r == "string" ? r : JSON.stringify(r, null, 2);
			}
		}
	}
	return n;
}
var lE = (e, t, n) => n === "story" && g9(e, t);
function uE(e, t) {
	let n = v9(e.config);
	if (!t) return n;
	let r = d7(e.preset, e.config, e.origin);
	if (!r) return n;
	let { vars: i } = fE({
		...e,
		transport: n.transport,
		multiModel: t
	}, r), a = i1(r, Cy(i))[0]?.actor;
	return a ? _9(e.preset, e.config, a) : n;
}
var dE = (e) => e?.view;
function fE(t, n) {
	let { preset: r, config: i } = t, a = dE(t.storylines), o = e().chat, s = a ? a.map((e) => o[e]) : o, c = cE(r, s), l = vx(1e400, a), u = xx(r5(r)), d = yx(1e400, a), f = sE(r, i, s), p = dT(r, i) ? fT().main ?? "" : "", m = t.transport, h = t.origin === "story", g = nE(h ? r : {}), _ = rE(h ? r : {});
	return {
		vars: l2(r, i, {
			transport: m,
			style: r.styles[m],
			workflow: n?.id ?? "",
			gen: {
				origin: t.origin,
				type: t.stType,
				callerTools: !1,
				callerSchema: !1
			},
			meta: {
				present: t.meta.present,
				pure: t.meta.pure,
				mixed: t.meta.mixed,
				task: t.meta.task,
				recent: !!f
			},
			flags: {
				...Object.fromEntries(r.regex.map((e) => [e.id, !1])),
				...t.flags
			},
			chat: { group: !!e().groupId },
			memory: {
				hasChat: Object.keys(l).length > 0,
				hasGlobal: Object.keys(u).length > 0
			},
			recap: { present: !!d },
			input: { shaped: !!t.inputShaped },
			last: Object.fromEntries(Object.values(r.structures).filter((e) => e.kind === "custom" || e.kind === "status").map((e) => [e.id, e.id in c])),
			storyline: t.storylines?.vars ?? {
				...fy,
				name: p
			},
			image: g.vars,
			speech: _.vars,
			multiModel: !!t.multiModel
		}),
		data: {
			metaText: t.meta.segments.join("\n\n"),
			memory: {
				chat: l,
				global: u
			},
			recap: d?.text ?? "",
			recentMeta: f,
			customLast: c,
			inputText: t.inputShaped ? wC : "",
			storyline: {
				name: t.storylines?.vars.name ?? p,
				main: t.storylines?.mainName ?? p
			},
			image: { refs: g.refs },
			speech: {
				format: _.format,
				characters: _.characters
			}
		}
	};
}
function pE(t, n, r) {
	let { preset: i, config: a } = t, o = n.findIndex((e) => e.__anchor === i.anchors.historyStart), s = n.findIndex((e) => e.__anchor === i.anchors.historyEnd);
	if (o < 0 || s < 0 || s <= o) {
		t.warnings.push("backfill: semantic anchors missing");
		return;
	}
	let c = n.slice(o + 1, s).map((e, t) => ({
		m: e,
		i: o + 1 + t
	})).filter(({ m: e }) => e.role === "user" || e.role === "assistant"), l = e().chat, u = l.map((e, t) => ({
		m: e,
		index: t
	})).filter(({ m: e }) => !e.is_system), { map: d, rate: f } = u9(c.map(({ m: e }) => ({
		role: e.role,
		text: aE(e.content)
	})), u.map(({ m: e }) => ({
		role: e.is_user ? "user" : "assistant",
		text: e.mes
	})));
	if (f < .9) {
		t.warnings.push(`backfill: alignment ${Math.round(f * 100)}% < 90%, history left as is`);
		return;
	}
	let p = [];
	d.forEach((e, t) => {
		if (e < 0) return;
		let n = u[e];
		p.push({
			is_user: n.m.is_user,
			mes: aE(c[t].m.content),
			extra: n.m.extra,
			name: n.m.name,
			send_date: n.m.send_date,
			__h: t
		});
	});
	let m = p.map((e) => u[d[e.__h]].index), h = [];
	if (dT(i, a)) {
		let e = ix(p, m, w8(l, -1, fT()), -1, uy(a.storylines));
		p = e.items, m = e.realIndex, h = e.groups, t.storylines = e.turn;
	}
	let g = t.storylines, _ = fE(t, d7(i, a, t.origin)).vars, v = {
		trigger: l7(i, a),
		wrap: i.meta.wrap,
		tokenSaving: a.tokenSaving,
		...a9(i),
		echoes: o9(i, a, _, d7(i, a, "story")),
		recap: yx(1e400, dE(g)),
		realIndex: (e) => m[e] ?? -1,
		currentInput: -1,
		annotations: r9(i, a),
		speech: i9(i, a, _),
		...g ? { background: (e) => ax(g, h[e]) } : {}
	}, y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
	if (a.cache?.enabled) {
		let e = yC(vC(), g?.current), n = sC(p, v, bC(e)?.modes, (e) => nC(p[e], m[e] ?? e));
		for (let e of n.out) {
			let t = p[e.index].__h;
			y.set(t, e.entry === void 0 ? e.item.mes : e.item.mes + aC(e.entry));
			let r = e.entry === void 0 ? void 0 : n.entries[e.entry];
			b.set(t, r ? [
				r.given,
				r.sticky,
				r.fresh
			].filter((e) => typeof e == "string") : [e.item.mes]);
		}
		t.sticky = {
			chat: e,
			entries: n.entries,
			omitted: n.omitted
		};
	} else for (let e of n9(p, v)) y.set(e.__h, e.mes), b.set(e.__h, [e.mes]);
	if (i.inputShaping && u.length && u[u.length - 1].m.is_user) {
		let e = d.indexOf(u.length - 1), n = b.get(e);
		e >= 0 && y.has(e) && n?.some((e) => e.trim()) && !c.slice(e + 1).some(({ m: e }) => e.role === "user") && (y.set(e, EC(y.get(e))), t.input = { texts: n });
	}
	let x = /* @__PURE__ */ new Set(), S = new Set(p.map((e) => e.__h));
	d.forEach((e, t) => {
		e >= 0 && !S.has(t) && x.add(c[t].i);
	}), p.forEach((e, t) => {
		let n = c[e.__h];
		y.has(e.__h) ? (n.m.content = y.get(e.__h), g?.grouped && h[t] !== void 0 && r.set(n.m, h[t])) : x.add(n.i);
	});
	for (let e of [...x].sort((e, t) => t - e)) n.splice(e, 1);
}
function mE(t, n) {
	let r = n ? null : _7.takePending();
	if (r && r.preset.id === t.id) return r;
	let i = a5(t), a = e().chat, o = a.findLastIndex((e) => e.is_user && !e.is_system), s = a[o], { meta: c, flags: l, origin: u } = u7(t, i, n ? s?.mes ?? "" : "", n ? "normal" : "script", n, [], !n), d = n ? "normal" : "script", f = lE(t, i, u), p = uE({
		preset: t,
		config: i,
		origin: u,
		stType: d,
		meta: c,
		flags: l
	}, f);
	return {
		id: p7(),
		preset: t,
		config: i,
		origin: u,
		stType: d,
		interceptorRan: !1,
		dryRun: n,
		meta: c,
		flags: l,
		transport: p.transport,
		stages: [],
		structures: [],
		inputIndex: -1,
		createdAt: Date.now(),
		warnings: [],
		keywords: CS(a, n ? o : -1),
		...f ? { multiModel: f } : {},
		...p.target.type === "current" ? {} : { firstTarget: p.target }
	};
}
var hE = Symbol("ap-region"), gE = Symbol("ap-region-id");
function _E(e, t, n) {
	return (e.regions[t] ?? []).map((e) => {
		let r = {
			role: e.role,
			content: n(e.content)
		};
		return Object.defineProperty(r, hE, { value: !0 }), Object.defineProperty(r, gE, { value: t }), r;
	}).filter((e) => aE(e.content).trim());
}
function vE(e, t, n, r) {
	let i = [];
	for (let a of n) for (let n of e.preset.regions) n.beforeStage === a.id && i.push(..._E(t, n.id, r));
	return i;
}
function yE(e, t, n) {
	if (!t.length) return e;
	let r = e[e.length - 1];
	return n && r?.role === "assistant" ? [
		...e.slice(0, -1),
		...t,
		r
	] : [...e, ...t];
}
function bE(e, t, n, r) {
	let i = t.slice(), a = new Set(i), o = /* @__PURE__ */ new Map();
	for (let e of n) {
		let t = null;
		for (let n = e.before.length - 1; n >= 0; n--) if (a.has(e.before[n])) {
			t = e.before[n];
			break;
		}
		o.set(t, [...o.get(t) ?? [], e.id]);
	}
	return (t) => {
		let n = e.fillInput ?? ((e) => e), a = [], s = /* @__PURE__ */ new Set(), c = -1, l = (i) => {
			s.has(i) || (s.add(i), a.push(..._E(t, i, (e) => n(r(e)))), i === e.preset.anchors.historyStart && (c = a.length));
		};
		for (let e of o.get(null) ?? []) l(e);
		for (let e of i) {
			let t = e[gE];
			t ? l(t) : a.push(e);
			for (let t of o.get(e) ?? []) l(t);
		}
		return {
			messages: a,
			historyAt: c
		};
	};
}
function xE(t, n, r, i, a) {
	let o = t.preset.inputShaping, s = o && t.inputShaped && t.input ? nw(n, r < 0 ? 0 : r, i, t.input.texts) : null;
	if (tw(n), !o) return;
	let c = s?.text ?? "";
	t.inputShaped && !s && t.warnings.push("input shaping: the input message changed after the cache step, sent as is");
	let l = o.mode !== "extract" || n.some((e) => typeof e.content == "string" ? e.content.includes(wC) : Array.isArray(e.content) && e.content.some((e) => typeof e?.text == "string" && e.text.includes("⟦󰀁⟧")));
	if (s && !l && t.warnings.push("input shaping: {{ap::input::text}} is not in the prompt, the input was left in the history"), s && l) {
		let r = t.assembly;
		iw(n, s, o, (t) => e().substituteParams(r ? r.expand(t) : t));
	}
	if (t.inputShaped) {
		let e = (e) => e.includes("⟦󰀁⟧") ? e.replaceAll(wC, () => c) : e;
		t.fillInput = e;
		for (let t of n) if (typeof t.content == "string") t.content = e(t.content);
		else if (Array.isArray(t.content)) for (let n of t.content) n && typeof n == "object" && typeof n.text == "string" && (n.text = e(n.text));
		for (let t of a.regions) for (let n of t.messages) n.content.includes("⟦󰀁⟧") && (n.content = e(n.content), n.chars = n.content.length);
		let r = t.assembly;
		if (r) {
			let t = r.expand;
			r.expand = (n) => e(t(n));
		}
	}
	return {
		mode: o.mode,
		shaped: !!(s && l),
		chars: c.length
	};
}
function SE(t, n, r, i, a) {
	let o = t.preset.storylines, s = t.assembly, c = (t) => e().substituteParams(s ? s.expand(t) : t), l = String(e().chatCompletionSettings?.send_if_empty ?? "").trim(), u = r[a - 1], d = !!e().groupId;
	return rx(r, i, a, {
		groupOf: (e) => n.marks?.get(e) ?? -1,
		current: n.currentGroup,
		main: n.mainGroup,
		separator: (e) => {
			let t = n.groups[e];
			if (!o || !t) return null;
			let r = Sy(t.main ? o.mainSeparator : o.separator, t.name || (t.main ? "" : "?"), c);
			if (!r.trim()) return null;
			let i = {
				role: "system",
				content: r
			};
			return Object.defineProperty(i, hE, { value: !0 }), i;
		},
		isNudge: (e) => e.role === "user" && l !== "" && aE(e.content).trim() === l || d && e.role === "system" && e === u
	});
}
function CE(t, n, r) {
	let { preset: i, config: a } = t, o = (t) => e().substituteParams(t), s = n.slice(0, r).map((e) => aE(e.content)).filter(Boolean).join("\n\n"), c = a.identity.prefixes[i.user] || i.actors[i.user]?.prefix || `${t2(i, a, i.user)}: `, l = o(t.assembly ? t.assembly.expand(c) : c), u = n.slice(r).map((t) => {
		let n = aE(t.content);
		if (t[hE] || t.role === "system") return n;
		let r = t.role === "user" ? e().name1 : typeof t.name == "string" && t.name || e().name2, a = t.role === "user" ? l : `${r}: `;
		return i.historyItemTemplate.replaceAll("{{prefix}}", a).replaceAll("{{name}}", r).replaceAll("{{content}}", n);
	}).filter(Boolean), d = [];
	return s && d.push({
		role: "system",
		content: s
	}), d.push({
		role: "user",
		content: o(i.prefillGuide || "<START>")
	}), d.push({
		role: "assistant",
		content: u.join("\n\n").trimEnd()
	}), d;
}
var wE = /* @__PURE__ */ new Set();
function TE(e, t) {
	for (let n of e) t.push(n), console.warn("[AP]", n), wE.has(n) || (wE.add(n), w("warning", q("warn.template", { error: n }), q("app.name")));
}
async function EE(t) {
	let { chat: n, dryRun: r } = t;
	if (function(e) {
		let t = (e) => (typeof e.content == "string" ? e.content : JSON.stringify(e.content ?? "")).includes(C2);
		for (let n = e.length - 1; n >= 0; n--) t(e[n]) && e.splice(n, 1);
	}(n), !J().enabled || !n.some((e) => typeof e.content == "string" && e.content.includes("⟦ap:region:"))) {
		aT(n), tw(n), ox(n), r || (_7.setPending(null), _7.takeArmed());
		return;
	}
	let i = x5(), a = i ? o8(i) : void 0;
	if (!a) {
		let e = oE(n).filter((e) => !e.__anchor);
		aT(e), tw(e), ox(e), n.splice(0, n.length, ...e);
		return;
	}
	let o = mE(a, r), s = oE(n), c = ox(s);
	!o.interceptorRan && !r && pE(o, s, c), o.storylines && (o.storylines.marks = c);
	let l = o.stType === "continue" || o.stType === "impersonate", u = l ? void 0 : d7(a, o.config, o.origin), d = a.inputShaping, f = function(e, t) {
		let n = t.findIndex((t) => t.__anchor === e.anchors.historyStart), r = t.findIndex((t) => t.__anchor === e.anchors.historyEnd);
		return {
			from: n < 0 ? 0 : n + 1,
			to: r < 0 || r <= n ? t.length : r
		};
	}(a, s), p = d && o.input ? nw(s, f.from, f.to, o.input.texts) : null;
	d && o.input && !p && o.warnings.push("input shaping: the input message was not found in the history, sent as is"), o.inputShaped = !!p;
	let { vars: m, data: h } = fE(o, u), g = c3(a, t3(rS(a), iS(a)), o.keywords);
	for (let e of g.skipped) o.warnings.push(`user module ${e.module}: insertion point \`${e.point}\` is missing, entry ${e.entry} skipped`);
	let _ = !!(o.multiModel && u), v = _ ? nb(i1(u, Cy(m)), !0)[0] : void 0, y = {
		preset: g.preset,
		config: o.config,
		vars: m,
		data: h
	}, b = c2({
		...y,
		...v ? { phase: {
			stages: v.stages.map((e) => e.id),
			index: 0,
			actor: v.actor
		} } : {}
	}, u);
	b.warnings.length && TE(b.warnings, o.warnings), o.workflow = u, o.assembly = b, o.stages = b.stages, o.structures = o.origin === "task" && o.stType === "script" ? [] : b.structures, o.phases = ib(o.stages, o.structures, _ ? n2(a, u, o.stages, o.structures) : void 0, _, u), _ && (o.phaseAssembly = (e, t) => {
		let n = c2({
			...y,
			vars: {
				...m,
				transport: t,
				style: a.styles[t]
			},
			phase: {
				stages: e.stages.map((e) => e.id),
				index: e.index,
				actor: e.actor
			}
		}, u);
		n.warnings.length && TE(n.warnings, o.warnings);
		let r = o.fillInput;
		if (r) {
			let e = n.expand;
			n.expand = (t) => r(e(t));
		}
		return n;
	});
	let x = (t) => e().substituteParams(t), S = [], C = -1, w = -1, T = {
		genId: o.id,
		at: Date.now(),
		dryRun: r,
		origin: o.origin,
		transport: o.transport,
		workflow: u?.id ?? "",
		modules: b.modules.map((e) => e.id),
		regions: [],
		warnings: o.warnings,
		vars: Object.entries(b.buildVars).map(([e, t]) => ({
			id: e,
			text: sy(t)
		}))
	}, ee = [];
	for (let e of s) {
		if (!e.__anchor) {
			S.push(e);
			continue;
		}
		let t = e.__anchor;
		t === a.anchors.historyEnd && w < 0 && (w = S.length);
		let n = _E(b, t, x);
		T.regions.push({
			id: t,
			messages: n.map((e) => ({
				role: e.role,
				chars: aE(e.content).length,
				content: aE(e.content)
			}))
		}), n.length || ee.push({
			id: t,
			before: S.slice()
		}), S.push(...n), t === a.anchors.historyStart && (C = S.length);
	}
	let te = new Set(s.map((e) => e.__anchor).filter(Boolean)), E = new Set(a.regions.filter((e) => e.beforeStage).map((e) => e.id));
	for (let [e, t] of Object.entries(b.regions)) !te.has(e) && !E.has(e) && t.some((e) => e.content.trim()) && o.warnings.push(`region ${e}: its anchor is not in the prompt (Carrier outdated or prompt disabled?), content dropped`);
	let ne = w < 0 ? S.length : w, re = o.storylines;
	re && (T.storyline = {
		...re.vars,
		groups: re.groups.map((e) => e.main ? `(main) ${e.name}` : `${e.if ? "(if) " : ""}${e.hidden ? "(hidden) " : ""}${e.name || "?"}`),
		hidden: re.hidden,
		grouped: re.grouped
	}, re.grouped && C >= 0 && (ne = SE(o, re, S, C, ne))), T.cache = cT(o, S, C, ne), T.input = xE(o, S, C, ne, T), _ && (o.rerender = bE(o, S, ee, x));
	let ie = o.transport === "prefill" && !l && C >= 0, ae = ie ? CE(o, S, C) : S;
	if (!l && u) {
		let e = o.phases[0], t = vE(o, b, e.stages, (e) => o.fillInput ? o.fillInput(x(e)) : x(e));
		for (let n of a.regions) {
			if (!n.beforeStage || !e.stages.some((e) => e.id === n.beforeStage)) continue;
			let r = t.filter((e) => e[gE] === n.id);
			T.regions.push({
				id: n.id,
				messages: r.map((e) => ({
					role: e.role,
					chars: aE(e.content).length,
					content: aE(e.content)
				}))
			});
		}
		ae = yE(ae, t, ie);
	}
	n.splice(0, n.length, ...ae.map((e) => {
		let { __anchor: t, ...n } = e;
		return n;
	})), ES("assembly", T), !r && !l && u && _7.arm(o);
}
// src/app/variable-guard.ts
var eD = {
	commandParsed: "mag_command_parsed",
	updateEnded: "mag_variable_update_ended"
}, tD = (e) => typeof e == "object" && !!e && !Array.isArray(e), nD = (e, t) => dT(e, t) ? uy(t?.storylines) : "off";
function rD(e, t) {
	if (typeof e != "string" || !e) return -1;
	for (let n = t.length - 1; n >= 0; n--) if (t[n].mes === e) return n;
	if (e.length >= 40) {
		for (let n = t.length - 1; n >= 0; n--) if (t[n].mes.includes(e)) return n;
	}
	return -1;
}
var iD = (e) => !!(lD?.open && e >= lD.from);
function aD(t, n = e().chat) {
	let r = rD(t, n);
	return r < 0 ? null : iD(r) ? lD.line : mT(n)[r];
}
function oD(t, n, r = e().chat) {
	if (n === "off") return !1;
	let i = rD(t, r);
	if (i < 0 || iD(i)) return !!(lD?.open && lD.frozen);
	let a = mT(r)[i];
	return dy(n, {
		main: a === "",
		if: v8(a, fT())
	});
}
var sD = /* @__PURE__ */ new WeakSet();
function cD(e, t, n) {
	tD(e) && Array.isArray(t) && oD(n, function() {
		let e = x5(), t = e ? o8(e) : void 0;
		return t ? nD(t, a5(t)) : "off";
	}()) && (t.length && ES("variables", {
		frozen: "mvu",
		storyline: aD(n) ?? lD?.line,
		commands: t.length
	}), t.splice(0, t.length), sD.add(e));
}
var lD = null;
function uD(e) {
	let t = e?.variables;
	if (!t || typeof t != "object") return;
	let n = t[e.swipe_id ?? 0];
	return tD(n) ? n : void 0;
}
var dD = /* @__PURE__ */ new Set(["display_data", "delta_data"]), fD = (e, t) => {
	let n = (e) => JSON.stringify(Object.fromEntries(Object.entries(e ?? {}).filter(([e]) => !dD.has(e)).sort(([e], [t]) => e < t ? -1 : 1)));
	return n(e) === n(t);
};
function pD(t) {
	lD = null, t.line !== void 0 && (lD = {
		chatId: String(e().getCurrentChatId?.() ?? ""),
		line: t.line,
		frozen: t.frozen,
		from: Math.max(0, t.from),
		chatVars: t.frozen ? K(e().chatMetadata?.variables) : void 0,
		open: !0
	});
}
async function mD() {
	let t = lD;
	if (!t?.frozen) return !1;
	let n = e();
	if (String(n.getCurrentChatId?.() ?? "") !== t.chatId) return lD = null, !1;
	let r = !1, i = !1, a = n.chatMetadata;
	a && JSON.stringify(a.variables) !== JSON.stringify(t.chatVars) && (t.chatVars === void 0 ? delete a.variables : a.variables = K(t.chatVars), r = !0);
	let o = n.chat, s = mT(o);
	for (let e = t.from; e < o.length; e++) {
		let t = o[e];
		if (s[e] === "") continue;
		let n = uD(t), r;
		if (n) {
			for (let t = e - 1; t >= 0 && !r; t--) r = uD(o[t]);
			fD(n, r) || (t.variables[t.swipe_id ?? 0] = r ? K(r) : {}, i = !0);
		}
	}
	return (r || i) && ES("variables", {
		frozen: "chat",
		storyline: t.line,
		chatVariables: r,
		messages: i
	}), r && await n.saveMetadata(), i && await n.saveChat(), r || i;
}
var hD = () => {
	lD = null;
};
function gD() {
	let { eventSource: t, eventTypes: n } = e(), r = (e, n) => {
		let r = t;
		r.makeLast ? r.makeLast(e, n) : r.on(e, n);
	};
	t.on(eD.commandParsed, (e, t, n) => cD(e, t, n)), r(eD.updateEnded, (e, t) => function(e, t) {
		tD(e) && sD.has(e) && (sD.delete(e), tD(t) && "stat_data" in t && (e.stat_data = K(t.stat_data)), e.delta_data = {});
	}(e, t));
	let i = (e) => () => {
		lD && (e && (lD.open = !1), setTimeout(() => void mD().catch((e) => console.error("[AP] variables", e)), 0));
	};
	for (let e of [n.MESSAGE_RECEIVED, n.GENERATION_ENDED]) e && r(e, i(!1));
	for (let e of [n.CHARACTER_MESSAGE_RENDERED, n.GENERATION_STOPPED]) e && r(e, i(!0));
	n.GENERATION_STARTED && t.on(n.GENERATION_STARTED, (e, t, n) => {
		n || hD();
	}), n.CHAT_CHANGED && t.on(n.CHAT_CHANGED, hD);
}
// src/core/transports/text.ts
function _D(e) {
	let { ctx: t } = e, n = t.transport === "prefill", r = ww(t), i = {
		text: "",
		reasoning: "",
		toolCalls: []
	}, a = null, o = (e, i) => T1(e, {
		stages: t.stages,
		prefixes: r,
		user: t.preset.user,
		contentMarker: t.preset.contentMarker,
		structures: t.structures,
		format: n ? "prefix" : t.preset.plaintextFormat,
		final: i
	}), s = [...e.messages];
	if (e.caller.schema) {
		let n = {
			role: "system",
			content: r1(t.preset.tools.callerSchemaHint, { schema: JSON.stringify(e.caller.schema.value, null, 2) })
		};
		s[s.length - 1]?.role === "assistant" ? s.splice(s.length - 1, 0, n) : s.push(n);
	}
	return {
		body: () => {
			let r = {}, i = [...n ? t.preset.stop : [], ...e.phaseEnd?.stop ?? []];
			return i.length && (r.stop = [.../* @__PURE__ */ new Set([...e.base.stop ?? [], ...i])]), eT({
				...e,
				messages: s
			}, r);
		},
		progress: (r, s) => {
			i = r;
			let c = r.text;
			for (let e of n ? t.preset.stop : []) {
				let t = c.indexOf(e);
				t >= 0 && (c = c.slice(0, t));
			}
			return e.phaseEnd && (c = e.phaseEnd.cut(c)), a = o(c, s);
		},
		complete: (t) => {
			let n = tT(t, e.caller);
			return {
				done: !0,
				callerToolCalls: n.length ? n : void 0
			};
		},
		result: () => a ?? o(i.text, !0),
		rawText: () => i.text,
		callerResult: () => {
			let e = /```(?:json)?\s*([\s\S]*?)```/i.exec(i.text);
			if (e) try {
				return JSON.parse(e[1]);
			} catch {}
		}
	};
}
// node_modules/.pnpm/jsonrepair@3.15.0/node_modules/jsonrepair/lib/esm/utils/JSONRepairError.js
var vD = class extends Error {
	constructor(e, t) {
		super(`${e} at position ${t}`), this.position = t;
	}
}, yD = 32, bD = 10, xD = 9, SD = 13, CD = 160, wD = 6158, TD = 8192, ED = 8203, eO = 8239, tO = 8287, nO = 12288, rO = 65279;
function iO(e) {
	return /^[0-9A-Fa-f]$/.test(e);
}
function aO(e) {
	return e >= "0" && e <= "9";
}
function oO(e) {
	return e >= " ";
}
function sO(e) {
	return ",:[]/{}()\n+".includes(e);
}
function cO(e) {
	return e >= "a" && e <= "z" || e >= "A" && e <= "Z" || e === "_" || e === "$";
}
function lO(e) {
	return e >= "a" && e <= "z" || e >= "A" && e <= "Z" || e === "_" || e === "$" || e >= "0" && e <= "9";
}
var uO = /^(http|https|ftp|mailto|file|data|irc):\/\/$/, dO = /^[A-Za-z0-9-._~:/?#@!$&'()*+;=]$/;
function fO(e) {
	return ",[]/{}\n+".includes(e);
}
function pO(e) {
	return yO(e) || mO.test(e);
}
var mO = /^[[{\w-]$/;
function hO(e) {
	return e === "\n" || e === "\r" || e === "	" || e === "\b" || e === "\f";
}
function gO(e, t) {
	let n = e.charCodeAt(t);
	return n === yD || n === bD || n === xD || n === SD;
}
function _O(e, t) {
	let n = e.charCodeAt(t);
	return n === yD || n === xD || n === SD;
}
function vO(e, t) {
	let n = e.charCodeAt(t);
	return n === CD || n === wD || n >= TD && n <= ED || n === eO || n === tO || n === nO || n === rO;
}
function yO(e) {
	return bO(e) || SO(e);
}
function bO(e) {
	return e === "\"" || e === "“" || e === "”";
}
function xO(e) {
	return e === "\"";
}
function SO(e) {
	return e === "'" || e === "‘" || e === "’" || e === "`" || e === "´";
}
function CO(e) {
	return e === "'";
}
function wO(e, t) {
	let n = arguments.length > 2 && arguments[2] !== void 0 && arguments[2], r = e.lastIndexOf(t);
	return r === -1 ? e : e.substring(0, r) + (n ? "" : e.substring(r + 1));
}
function TO(e, t) {
	let n = e.length;
	if (!gO(e, n - 1)) return e + t;
	for (; gO(e, n - 1);) n--;
	return e.substring(0, n) + t + e.substring(n);
}
function EO(e, t, n) {
	return e.substring(0, t) + e.substring(t + n);
}
function ek(e) {
	return /[,\n][ \t\r]*$/.test(e);
}
var tk = {
	"&quot;": "\"",
	"&amp;": "&",
	"&lt;": "<",
	"&gt;": ">",
	"&apos;": "'"
};
function nk(e) {
	if (e.charAt(0) !== "&") return null;
	let t = e.indexOf(";");
	if (t === -1) return null;
	let n = e.substring(0, t + 1), r = tk[n];
	if (r !== void 0) return {
		char: r,
		length: n.length
	};
	if (e.charAt(1) === "#") {
		let r = e.substring(2, t), i = r.charAt(0) === "x" || r.charAt(0) === "X", a = i ? r.substring(1) : r;
		if (a.length > 0) {
			let e = Number.parseInt(a, i ? 16 : 10);
			if (!Number.isNaN(e) && e >= 0 && e <= 1114111) return {
				char: String.fromCodePoint(e),
				length: n.length
			};
		}
	}
	return null;
}
function rk(e, t) {
	let n = 0;
	for (let r = 0; r < e.length; r++) e.charAt(r) === t && n++;
	return n;
}
function ik(e, t) {
	switch (t) {
		case ")": return rk(e, "(") > rk(e, ")");
		case "]": return rk(e, "[") > rk(e, "]");
		case "}": return rk(e, "{") > rk(e, "}");
		default: return !1;
	}
}
// node_modules/.pnpm/jsonrepair@3.15.0/node_modules/jsonrepair/lib/esm/regular/jsonrepair.js
var ak = {
	"\b": "\\b",
	"\f": "\\f",
	"\n": "\\n",
	"\r": "\\r",
	"	": "\\t"
}, ok = {
	"\"": "\"",
	"\\": "\\",
	"/": "/",
	b: "\b",
	f: "\f",
	n: "\n",
	r: "\r",
	t: "	"
};
function sk(e) {
	let t = 0, n = "";
	c([
		"```",
		"[```",
		"{```"
	]), i() || function() {
		throw new vD("Unexpected end of json string", e.length);
	}(), c([
		"```",
		"```]",
		"```}"
	]);
	let r = u(",");
	for (r && a(), pO(e[t]) && ek(n) ? (r || (n = TO(n, ",")), function() {
		let e = !0, t = !0;
		for (; t;) e ? e = !1 : u(",") || (n = TO(n, ",")), t = i();
		t || (n = wO(n, ",")), n = `[
${n}
]`;
	}()) : r && (n = wO(n, ",")); e[t] === "}" || e[t] === "]";) t++, a();
	if (t >= e.length) return n;
	ee();
	function i() {
		a();
		let e = m() || h() || g() || v() || y("true", "true") || y("false", "false") || y("null", "null") || y("True", "true") || y("False", "false") || y("None", "null") || b(!1) || x();
		return a(), e;
	}
	function a() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : !0, n = t, r = o(e);
		do
			r = s(), r &&= o(e);
		while (r);
		return t > n;
	}
	function o(r) {
		let i = r ? gO : _O, a = "";
		for (;;) if (i(e, t)) a += e[t], t++;
		else if (vO(e, t)) a += " ", t++;
		else break;
		return a.length > 0 && (n += a, !0);
	}
	function s() {
		if (e[t] === "/" && e[t + 1] === "*") {
			for (; t < e.length && !ck(e, t);) t++;
			return t += 2, !0;
		}
		if (e[t] === "/" && e[t + 1] === "/") {
			for (; t < e.length && e[t] !== "\n";) t++;
			return !0;
		}
		return !1;
	}
	function c(n) {
		if (l(n)) {
			if (cO(e[t])) for (; t < e.length && lO(e[t]);) t++;
			return a(), !0;
		}
		return !1;
	}
	function l(n) {
		o(!0);
		for (let r of n) {
			let n = t + r.length;
			if (e.slice(t, n) === r) return t = n, !0;
		}
		return !1;
	}
	function u(r) {
		return e[t] === r && (n += e[t], t++, !0);
	}
	function d(n) {
		return e[t] === n && (t++, !0);
	}
	function f() {
		return d("\\");
	}
	function p() {
		return a(), e[t] === "." && e[t + 1] === "." && e[t + 2] === "." && (t += 3, a(), d(","), !0);
	}
	function m() {
		if (e[t] === "{") {
			n += "{", t++, a(), d(",") && a();
			let r = !0;
			for (; t < e.length && e[t] !== "}";) {
				if (r || (u(",") || (n = TO(n, ",")), a()), p(), !(g() || b(!0))) {
					e[t] === "}" || e[t] === "{" || e[t] === "]" || e[t] === "[" || e[t] === void 0 ? r || (n = wO(n, ",")) : te();
					break;
				}
				a();
				let o = u(":"), s = t >= e.length;
				o || (pO(e[t]) || s ? n = TO(n, ":") : E()), i() || (o || s ? n += "null" : E()), r = !1;
			}
			return e[t] === "}" ? (n += "}", t++) : n = TO(n, "}"), !0;
		}
		return !1;
	}
	function h() {
		if (e[t] === "[") {
			n += "[", t++, a(), d(",") && a();
			let r = !0;
			for (; t < e.length && e[t] !== "]";) {
				if (r || u(",") || (n = TO(n, ",")), p(), !i()) {
					r || (n = wO(n, ","));
					break;
				}
				r = !1;
			}
			return e[t] === "]" ? (n += "]", t++) : n = TO(n, "]"), !0;
		}
		return !1;
	}
	function g() {
		let r = arguments.length > 0 && arguments[0] !== void 0 && arguments[0], i = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : -1, o = e[t] === "\\";
		o && (t++, yO(e[t]) || ee());
		let s = e[t] === "&" ? nk(e.slice(t, t + 12)) : null, c = s !== null && s.char === "\"" || s !== null && s.char === "'";
		if (yO(e[t]) || c) {
			let l = xO(e[t]) ? xO : CO(e[t]) ? CO : SO(e[t]) ? SO : bO, u = t, d = n.length, p = "\"";
			for (t += c && s ? s.length : 1;;) {
				if (t >= e.length) {
					let i = S(t - 1);
					return !r && sO(e.charAt(i)) ? (t = u, n = n.substring(0, d), g(!0)) : (p = TO(p, "\""), n += p, !0);
				}
				if (t === i) return p = TO(p, "\""), n += p, !0;
				let m = c && e[t] === "&" ? nk(e.slice(t, t + 12)) : null;
				if (m && s ? m.char === s.char : l(e[t])) {
					let i = t, o = p.length;
					if (p += "\"", t += m ? m.length : 1, n += p, a(!1), r || t >= e.length || sO(e[t]) && !ik(p, e[t]) || yO(e[t]) && !C(t) || aO(e[t])) return _(), !0;
					e[t] === "\\" && ee();
					let s = S(i - 1), c = e.charAt(s);
					if (c === ",") return t = u, n = n.substring(0, d), g(!1, s);
					if (sO(c)) return t = u, n = n.substring(0, d), g(!0);
					n = n.substring(0, d), t = i + (m ? m.length : 1), p = `${p.substring(0, o)}\\${p.substring(o)}`;
				} else if (r && fO(e[t])) {
					if (e[t - 1] === ":" && uO.test(e.substring(u + 1, t + 2))) for (; t < e.length && dO.test(e[t]);) p += e[t], t++;
					return p = TO(p, "\""), n += p, _(), !0;
				} else if (m) {
					let e = m.char;
					e === "\"" ? p += "\\\"" : hO(e) ? p += ak[e] : p += e, t += m.length;
				} else if (e[t] === "\\") {
					let n = e.charAt(t + 1);
					if (ok[n] !== void 0) p += e.slice(t, t + 2), t += 2;
					else if (n === "u") {
						let n = 2;
						for (; n < 6 && iO(e[t + n]);) n++;
						n === 6 ? (p += e.slice(t, t + 6), t += 6) : t + n >= e.length ? t = e.length : ne();
					} else n === "\n" ? (p += "\\n", t += 2) : (p += n, t += 2);
				} else {
					let n = e.charAt(t);
					n === "\"" && e[t - 1] !== "\\" ? (p += `\\${n}`, t++) : hO(n) ? (p += ak[n], t++) : (oO(n) || T(n), p += n, t++);
				}
				o && f();
			}
		}
		return !1;
	}
	function _() {
		let r = !1;
		for (a(); e[t] === "+";) {
			r = !0, t++, a(), n = wO(n, "\"", !0);
			let e = n.length;
			n = g() ? EO(n, e, 1) : TO(n, "\"");
		}
		return r;
	}
	function v() {
		let r = t, i = "", a = !1;
		for (e[t] === "-" && (i += e[t], t++, !aO(e[t]) && w() && (i += "0")), e[t] === "0" && aO(e[t + 1]) && (a = !0); aO(e[t]);) i += e[t], t++;
		if (e[t] === ".") for ((i === "" || i === "-") && (i += "0"), i += e[t], t++, aO(e[t]) || (i += "0"); aO(e[t]);) i += e[t], t++;
		if (t > r) {
			if (e[t] === "e" || e[t] === "E") for (i === "-" && (a = !0), i += e[t], t++, (e[t] === "-" || e[t] === "+") && (i += e[t], t++), aO(e[t]) || (i += "0"); aO(e[t]);) i += e[t], t++;
			return w() ? (n += a ? `"${e.substring(r, t)}"` : i, !0) : (t = r, !1);
		}
		return !1;
	}
	function y(r, i) {
		return e.slice(t, t + r.length) === r && !lO(e[t + r.length]) && (n += i, t += r.length, !0);
	}
	function b(r) {
		let a = t;
		if (cO(e[t])) {
			for (; t < e.length && lO(e[t]);) t++;
			let n = t;
			for (; gO(e, n);) n++;
			if (e[n] === "(") return t = n + 1, i(), e[t] === ")" && (t++, e[t] === ";" && t++), !0;
		}
		for (; t < e.length && !fO(e[t]) && !yO(e[t]) && (!r || e[t] !== ":");) t++;
		if (e[t - 1] === ":" && uO.test(e.substring(a, t + 2))) for (; t < e.length && dO.test(e[t]);) t++;
		if (t > a) {
			for (; gO(e, t - 1) && t > 0;) t--;
			let r = e.slice(a, t);
			return n += r === "undefined" ? "null" : JSON.stringify(r), e[t] === "\"" && t++, !0;
		}
	}
	function x() {
		if (e[t] === "/") {
			let r = t;
			for (t++; t < e.length && (e[t] !== "/" || e[t - 1] === "\\");) t++;
			return t++, n += JSON.stringify(e.substring(r, t)), !0;
		}
	}
	function S(t) {
		let n = t;
		for (; n > 0 && gO(e, n);) n--;
		return n;
	}
	function C(t) {
		let n = t + 1;
		for (; n < e.length && gO(e, n);) n++;
		return n >= e.length || sO(e[n]);
	}
	function w() {
		return t >= e.length || sO(e[t]) || gO(e, t);
	}
	function T(e) {
		throw new vD(`Invalid character ${JSON.stringify(e)}`, t);
	}
	function ee() {
		throw new vD(`Unexpected character ${JSON.stringify(e[t])}`, t);
	}
	function te() {
		throw new vD("Object key expected", t);
	}
	function E() {
		throw new vD("Colon expected", t);
	}
	function ne() {
		throw new vD(`Invalid unicode character "${e.slice(t, t + 6)}"`, t);
	}
}
function ck(e, t) {
	return e[t] === "*" && e[t + 1] === "/";
}
// src/core/partial-json.ts
function lk(e) {
	let t = e.trim(), n = /```(?:json)?\s*([\s\S]*?)(?:```|$)/i.exec(t);
	n && !t.startsWith("{") && (t = n[1].trim());
	let r = t.indexOf("{");
	return r >= 0 ? t.slice(r) : "";
}
function uk(e, t) {
	let n = lk(e);
	if (!n) return { value: null };
	let r = null;
	try {
		r = JSON.parse(n);
	} catch {
		try {
			r = JSON.parse(sk(n));
		} catch {
			r = null;
		}
	}
	if (!r || typeof r != "object" || Array.isArray(r)) return { value: null };
	let i = r, a = Object.keys(i);
	return {
		value: i,
		openKey: t ? void 0 : a[a.length - 1]
	};
}
// src/core/transports/structured.ts
function dk(e, t, n, r, i = !0) {
	let a = x1(e.stages), o = e.stages.find((e) => e.kind === "text"), s = i ? n?.[t.envelopeKeys.thinking] : void 0;
	o && typeof s == "string" && (a.stages[o.id] = {
		text: s,
		status: r ? "done" : "streaming"
	});
	for (let t of e.stages) r && a.stages[t.id].status !== "done" && (a.stages[t.id].status = t.optional ? "pending" : "missing");
	return a.current = r ? null : o?.id ?? null, a;
}
function fk(e) {
	let { ctx: t, caller: n } = e, r = Sw(t), i = r.schema(), a = Cw(t), o = n.schema ? a ? r.envelope(n.schema.value) : n.schema.value : i.value, s = {
		text: "",
		reasoning: "",
		toolCalls: []
	}, c = null, l = (e) => e.text.trim() || e.toolCalls[0]?.arguments || "", u = (e, i) => {
		let o = uk(l(e), i);
		return c = o.value, n.schema ? dk(t, r, o.value, i, a) : E1(o.value, {
			stages: t.stages,
			structures: t.structures,
			final: i,
			openKey: o.openKey,
			fieldOf: r.fieldOf,
			structureFieldOf: r.structureFieldOf
		});
	}, d = n.schema ? {
		name: n.schema.name ?? i.name,
		value: o,
		strict: !1
	} : {
		name: i.name,
		...i.description ? { description: i.description } : {},
		value: o,
		strict: !1
	};
	return {
		body: () => eT(e, { json_schema: d }),
		progress: (e, t) => (s = e, u(e, t)),
		complete: () => ({ done: !0 }),
		result: () => u(s, !0),
		rawText: () => s.text,
		callerResult: () => a ? c?.[r.envelopeKeys.result] : c ?? void 0
	};
}
// src/core/transports/tools.ts
var pk = (e, t) => pw({
	role: "assistant",
	content: e.text || "",
	tool_calls: t.map((e) => ({
		id: e.id,
		type: "function",
		function: {
			name: e.name,
			arguments: e.arguments || "{}"
		},
		...e.signature ? { signature: e.signature } : {}
	}))
});
function mk(e) {
	let { ctx: t, caller: n } = e, r = Sw(t), i = Cw(t), a = r.submitTool(n.schema ? i ? r.envelope(n.schema.value) : n.schema.value : void 0), o = a.function.name, s = Ew(e, "single", o), c = [
		...s ? [s.tool] : [],
		...e.extraTools ?? [],
		a,
		...n.tools
	], l = [...e.messages, ...s?.messages ?? []], u = t.config.connection.forceTool && !n.tools.length, d = {
		text: "",
		reasoning: "",
		toolCalls: []
	}, f = null, p = (e, a) => {
		let s = uk((e.toolCalls.find((e) => e.name === o) ?? (e.toolCalls.length === 1 && !e.toolCalls[0].name ? e.toolCalls[0] : void 0))?.arguments ?? "", a);
		return f = s.value, n.schema ? dk(t, r, s.value, a, i) : E1(s.value, {
			stages: t.stages,
			structures: t.structures,
			final: a,
			openKey: s.openKey,
			fieldOf: r.fieldOf,
			structureFieldOf: r.structureFieldOf
		});
	};
	return {
		body: () => eT(e, {
			messages: l,
			tools: c,
			tool_choice: u ? {
				type: "function",
				function: { name: o }
			} : "auto"
		}),
		progress: (e, t) => (d = e, p(e, t)),
		complete: (e) => {
			let t = tT(e, n);
			return {
				done: !0,
				callerToolCalls: t.length ? t : void 0
			};
		},
		result: () => p(d, !0),
		rawText: () => d.text,
		callerResult: () => i ? f?.[r.envelopeKeys.result] : f ?? void 0
	};
}
function hk(e) {
	let { ctx: t, caller: n } = e, { stages: r, structures: i, preset: a } = t, o = t.config.connection.parallelTools, s = Sw(t), c = s.stageTools(), l = c[0]?.function.name ?? "", u = Ew(e, o ? "parallel" : "multi", l), d = [
		...u ? [u.tool] : [],
		...e.extraTools ?? [],
		...c,
		...n.tools
	], f = [...e.messages, ...u?.messages ?? []], p = new Map(r.map((e) => [s.toolOf(e), e])), m = {}, h = [], g = !1, _ = {
		text: "",
		reasoning: "",
		toolCalls: []
	}, v = () => r.find((e) => !e.optional && m[s.fieldOf(e)] === void 0), y = () => {
		let e = v();
		return e ? s.toolOf(e) : "";
	}, b = (e, t, n) => {
		let r = p.get(t.name);
		if (!r) return;
		let i = uk(t.arguments, n).value ?? {}, a = s.fieldOf(r), o = i[s.paramOf(r)];
		o !== void 0 && (e[a] = o);
		for (let t of s.layout.carriedBy(r)) {
			let n = s.structureFieldOf(t);
			i[n] !== void 0 && (e[n] = i[n]);
		}
		return a;
	}, x = (e, a, o) => n.schema ? dk(t, s, e, a) : E1(e, {
		stages: r,
		structures: i,
		final: a,
		openKey: o,
		fieldOf: s.fieldOf,
		structureFieldOf: s.structureFieldOf
	});
	return {
		body: () => {
			let r = !t.config.connection.forceTool || n.tools.length ? "auto" : o ? "required" : {
				type: "function",
				function: { name: y() || l }
			};
			return eT({
				...e,
				messages: f
			}, {
				messages: [...f],
				tools: d,
				tool_choice: r
			});
		},
		progress: (e, t) => {
			_ = e;
			let n = { ...m }, r;
			for (let i of e.toolCalls) r = b(n, i, t) ?? r;
			return x(n, t, t ? void 0 : r);
		},
		complete: (e, r) => {
			let i = function(e, t) {
				return e.forEach((e, n) => {
					e.id ||= `call_${t}_${n}`;
				}), e;
			}(e.toolCalls.filter((e) => e.name), r), o = tT(e, n);
			if (o.length) return {
				done: !0,
				callerToolCalls: o
			};
			e.text.trim() && h.push(e.text.trim());
			let s = i.filter((e) => p.has(e.name));
			if (s.length) {
				f.push(pk(e, i));
				for (let e of i) {
					b(m, e, !0);
					let n = p.has(e.name), r = y(), i = Tw(t, n ? r ? a.tools.results.next : a.tools.results.done : a.tools.results.unknown, {
						next: r,
						first: l,
						name: e.name
					});
					f.push({
						role: "tool",
						tool_call_id: e.id,
						content: i
					});
				}
			}
			if (!v()) return { done: !0 };
			if (!s.length) {
				if (g) return { done: !0 };
				g = !0, e.text.trim() && f.push({
					role: "assistant",
					content: e.text
				}), f.push({
					role: "user",
					content: Tw(t, a.tools.results.nudge, {
						next: y(),
						first: l
					})
				});
			}
			return { done: !1 };
		},
		result: () => x(m, !0),
		rawText: () => h.join("\n\n") || _.text
	};
}
// src/core/transports/index.ts
function gk(e) {
	switch (e.ctx.transport) {
		case "prefill":
		case "plaintext": return _D(e);
		case "structured": return fk(e);
		case "tool-single": return mk(e);
		case "tool-multi": return hk(e);
	}
}
// src/core/phases.ts
function _k(e, t, n) {
	if ((e.phases ?? [t]).length === 1) return n.id === "default" && n.transport === e.transport ? e : {
		...e,
		transport: n.transport,
		config: y9(e.config, n)
	};
	let r = t.index === 0 && n.transport === e.transport ? e.assembly : e.phaseAssembly?.(t, n.transport) ?? e.assembly;
	return {
		...e,
		transport: n.transport,
		config: y9(e.config, n),
		stages: t.stages,
		structures: t.structures,
		turn: {
			stages: e.stages,
			structures: e.structures
		},
		assembly: r
	};
}
var vk = (e, t, n) => t.index === 0 && n.transport === e.transport;
function yk(e, t, n) {
	if (!t.length) return {
		messages: [],
		tools: []
	};
	let { preset: r } = e, i = e.turn?.stages ?? e.stages;
	switch (e.transport) {
		case "prefill":
		case "plaintext": {
			let n = db(t, {
				prefixes: ww(e),
				format: e.transport === "prefill" ? "prefix" : r.plaintextFormat,
				contentMarker: r.contentMarker,
				stages: i
			});
			return e.transport === "prefill" ? {
				messages: [],
				prefill: n,
				tools: []
			} : {
				messages: [pw({
					role: "assistant",
					content: n
				})],
				tools: []
			};
		}
		case "structured": return {
			messages: [pw({
				role: "assistant",
				content: JSON.stringify(fb(t, Sw(e)))
			})],
			tools: []
		};
		case "tool-single":
		case "tool-multi": {
			let a = m1(r.tools, e.workflow, i, e.turn?.structures ?? e.structures, xw(e), {
				stages: t.map((e) => e.stage),
				structures: t.flatMap((e) => e.structures.map((e) => e.decl))
			}), o = pb(t, a), s = Sw(e), c = e.transport === "tool-multi" ? s.stageTools()[0]?.function.name ?? "" : r.tools.submit.name, l = n === "gemini" || n === "openai" && e.config.connection.openAiSignatures, u = o[0]?.name ?? "", d = [];
			return o.forEach((t, n) => {
				let i = `call_ap_phase_${t.stage.id}`;
				d.push(pw({
					role: "assistant",
					content: "",
					tool_calls: [{
						id: i,
						type: "function",
						function: {
							name: t.name,
							arguments: JSON.stringify(t.arguments)
						},
						...l ? { signature: lw } : {}
					}]
				}));
				let a = o[n + 1]?.name ?? c;
				d.push({
					role: "tool",
					tool_call_id: i,
					content: Tw(e, r.tools.results.next, {
						next: a,
						first: u
					})
				});
			}), {
				messages: d,
				tools: a.stageTools()
			};
		}
	}
}
function bk(t, n, r, i) {
	let a = (n) => {
		let r = e().substituteParams(n);
		return t.fillInput ? t.fillInput(r) : r;
	}, o = t.rerender(t.assembly), s = t.transport === "prefill" && o.historyAt >= 0, c = s ? CE(t, o.messages, o.historyAt) : o.messages, l = yk(t, r, i);
	if (s && l.prefill) {
		let e = c[c.length - 1], t = typeof e.content == "string" ? e.content : "";
		c = [...c.slice(0, -1), {
			...e,
			content: t ? `${t}

${l.prefill}` : l.prefill
		}];
	} else l.prefill && (c = [...c, pw({
		role: "assistant",
		content: l.prefill
	})]);
	c = [...c, ...l.messages];
	let u = vE(t, t.assembly, n.stages, a);
	return {
		messages: yE(c, u, s),
		tools: l.tools
	};
}
function xk(t, n, r) {
	if (!r || t.transport !== "prefill" && t.transport !== "plaintext") return;
	let { preset: i } = t, a = t.transport === "plaintext" && i.plaintextFormat === "tag", o = (e) => e.tag ?? (a ? e.id : void 0), s = Object.fromEntries(Object.entries(ww(t)).map(([t, n]) => [t, e().substituteParams(n).trimEnd()])), c = r.stages[0], l = o(c), u = l ? [`<${l}>`] : s[c.actor] ? [`
${s[c.actor]}`] : [], d = t.turn?.stages ?? t.stages, f = [];
	for (let [e, t] of Object.entries(s)) e !== n.actor && e !== i.user && t && f.push(RegExp(`(^|\\n)[ \\t]*${ph(t)}`));
	for (let e of d) {
		let t = o(e);
		t && !n.stages.includes(e) && f.push(RegExp(`<${ph(t)}(\\s[^<>]*)?>`));
	}
	let p = a1(d);
	return i.contentMarker && (p < 0 || !n.stages.includes(d[p])) && f.push(new RegExp(ph(i.contentMarker))), {
		stop: u,
		cut: (e) => {
			let t = e.length;
			for (let n of f) {
				let r = n.exec(e);
				r && r.index < t && (t = r.index);
			}
			return t < e.length ? e.slice(0, t) : e;
		}
	};
}
// src/core/encoder.ts
function Sk(e, t) {
	let n = t ? h({
		...t,
		chat_completion_source: e ?? t.chat_completion_source
	}) : { chatCompletionSource: String(e ?? "") };
	return t ? y(n) : _(n);
}
var Ck = (e) => `data: ${typeof e == "string" ? e : JSON.stringify(e)}

`;
function wk(e) {
	switch (e) {
		case "claude": {
			let e = !1, t = -1, n = null, r = !1, i = () => e ? "" : (e = !0, Ck({
				type: "message_start",
				message: {
					id: `msg_ap_${Date.now().toString(36)}`,
					type: "message",
					role: "assistant",
					content: [],
					model: "",
					stop_reason: null,
					stop_sequence: null,
					usage: {
						input_tokens: 0,
						output_tokens: 0
					}
				}
			})), a = () => n === null ? "" : (n = null, Ck({
				type: "content_block_stop",
				index: t
			})), o = (e) => {
				if (n === e) return i();
				let r = i() + a();
				return t++, n = e, r + Ck({
					type: "content_block_start",
					index: t,
					content_block: e === "text" ? {
						type: "text",
						text: ""
					} : {
						type: "thinking",
						thinking: "",
						signature: ""
					}
				});
			};
			return {
				text: (e) => e ? o("text") + Ck({
					type: "content_block_delta",
					index: t,
					delta: {
						type: "text_delta",
						text: e
					}
				}) : "",
				reasoning: (e) => e ? o("thinking") + Ck({
					type: "content_block_delta",
					index: t,
					delta: {
						type: "thinking_delta",
						thinking: e
					}
				}) : "",
				toolCalls: (e) => {
					if (!e.length) return "";
					let n = i() + a();
					for (let i of e) t++, r = !0, n += Ck({
						type: "content_block_start",
						index: t,
						content_block: {
							type: "tool_use",
							id: i.id,
							name: i.name,
							input: {}
						}
					}) + Ck({
						type: "content_block_delta",
						index: t,
						delta: {
							type: "input_json_delta",
							partial_json: i.arguments || "{}"
						}
					}) + Ck({
						type: "content_block_stop",
						index: t
					});
					return n;
				},
				error: (e) => Ck({
					type: "error",
					error: {
						type: "api_error",
						message: e
					}
				}),
				end: (e) => i() + a() + Ck({
					type: "message_delta",
					delta: {
						stop_reason: r ? "tool_use" : "end_turn",
						stop_sequence: null
					},
					usage: {
						output_tokens: 0,
						...e
					}
				}) + Ck({ type: "message_stop" })
			};
		}
		case "gemini": return {
			text: (e) => e ? Ck({ candidates: [{
				index: 0,
				content: {
					role: "model",
					parts: [{ text: e }]
				}
			}] }) : "",
			reasoning: (e) => e ? Ck({ candidates: [{
				index: 0,
				content: {
					role: "model",
					parts: [{
						text: e,
						thought: !0
					}]
				}
			}] }) : "",
			toolCalls: (e) => e.length ? Ck({ candidates: [{
				index: 0,
				content: {
					role: "model",
					parts: e.map((e) => ({
						functionCall: {
							name: e.name,
							args: Ek(e.arguments)
						},
						...e.signature ? { thoughtSignature: e.signature } : {}
					}))
				}
			}] }) : "",
			error: (e) => Ck({ error: { message: e } }),
			end: (e) => e ? Ck({ usageMetadata: e }) : ""
		};
		case "cohere": return {
			text: (e) => e ? Ck({
				type: "content-delta",
				index: 0,
				delta: { message: { content: { text: e } } }
			}) : "",
			reasoning: () => "",
			toolCalls: (e) => e.map((e, t) => Ck({
				type: "tool-call-start",
				index: t,
				delta: { message: { tool_calls: {
					id: e.id,
					type: "function",
					function: {
						name: e.name,
						arguments: e.arguments
					}
				} } }
			})).join(""),
			error: (e) => Ck({ error: { message: e } }),
			end: (e) => Ck({
				type: "message-end",
				...e ? {
					delta: { usage: e },
					usage: e
				} : {}
			})
		};
		default: return {
			text: (e) => e ? Ck({ choices: [{
				index: 0,
				delta: { content: e }
			}] }) : "",
			reasoning: (e) => e ? Ck({ choices: [{
				index: 0,
				delta: {
					reasoning_content: e,
					reasoning: e
				}
			}] }) : "",
			toolCalls: (e) => e.length ? Ck({ choices: [{
				index: 0,
				delta: {
					tool_calls: e.map((e, t) => ({
						index: t,
						id: e.id,
						type: "function",
						function: {
							name: e.name,
							arguments: e.arguments
						}
					})),
					...Tk(e)
				}
			}] }) : "",
			error: (e) => Ck({ error: { message: e } }),
			end: (e) => (e ? Ck({
				object: "chat.completion.chunk",
				choices: [],
				usage: e
			}) : "") + Ck("[DONE]")
		};
	}
}
function Tk(e) {
	let t = e.filter((e) => e.signature).map((e, t) => ({
		type: "reasoning.encrypted",
		data: e.signature,
		id: e.id,
		format: "google-gemini-v1",
		index: t
	}));
	return t.length ? { reasoning_details: t } : {};
}
function Ek(e) {
	try {
		return JSON.parse(e || "{}");
	} catch {
		return {};
	}
}
function eA(e, t) {
	let n = t.toolCalls?.length ? t.toolCalls.map((e) => ({
		id: e.id,
		type: "function",
		function: {
			name: e.name,
			arguments: e.arguments
		},
		...e.signature ? { signature: e.signature } : {}
	})) : void 0, r = { choices: [{
		index: 0,
		message: {
			role: "assistant",
			content: t.content,
			...t.reasoning ? {
				reasoning_content: t.reasoning,
				reasoning: t.reasoning
			} : {},
			...n ? {
				tool_calls: n,
				...Tk(t.toolCalls)
			} : {}
		},
		finish_reason: n ? "tool_calls" : "stop"
	}] };
	return t.usage && (r[e === "gemini" ? "usageMetadata" : "usage"] = t.usage), e === "claude" ? r.content = [
		...t.reasoning ? [{
			type: "thinking",
			thinking: t.reasoning
		}] : [],
		{
			type: "text",
			text: t.content
		},
		...(t.toolCalls ?? []).map((e) => ({
			type: "tool_use",
			id: e.id,
			name: e.name,
			input: Ek(e.arguments)
		}))
	] : e === "gemini" && (r.responseContent = {
		role: "model",
		parts: [
			...t.reasoning ? [{
				text: t.reasoning,
				thought: !0
			}] : [],
			{ text: t.content },
			...(t.toolCalls ?? []).map((e) => ({
				functionCall: {
					name: e.name,
					args: Ek(e.arguments)
				},
				...e.signature ? { thoughtSignature: e.signature } : {}
			}))
		]
	}), r;
}
function tA(e, t = 502) {
	return new Response(JSON.stringify({ error: { message: e } }), {
		status: t,
		statusText: e.slice(0, 100),
		headers: { "Content-Type": "application/json" }
	});
}
// src/core/partial-args.ts
function nA(e) {
	if (!e.startsWith("$")) return null;
	let t = [], n = /\.([^.[\]]+)|\[(\d+)\]|\[(['"])((?:\\.|(?!\3).)*)\3\]/gy;
	for (n.lastIndex = 1; n.lastIndex < e.length;) {
		let r = n.exec(e);
		if (!r) return null;
		r[1] === void 0 ? r[2] === void 0 ? t.push(r[4].replace(/\\(.)/g, "$1")) : t.push(Number(r[2])) : t.push(r[1]);
	}
	return t.length ? t : null;
}
function rA(e) {
	return e.stringValue === void 0 ? e.numberValue === void 0 ? e.boolValue === void 0 ? "nullValue" in e ? { value: null } : null : { value: e.boolValue } : { value: e.numberValue } : { value: e.stringValue };
}
var iA = class {
	value = {};
	open = /* @__PURE__ */ new Set();
	apply(e) {
		for (let t of e) {
			let e = t.jsonPath ?? "", n = nA(e);
			if (!n) {
				console.warn("[AP] ignoring a function-call fragment with an unsupported JSONPath", e);
				continue;
			}
			let r = rA(t);
			if (r) {
				let t = this.open.has(e) ? aA(this.value, n) : void 0;
				oA(this.value, n, typeof t == "string" && typeof r.value == "string" ? t + r.value : r.value);
			}
			t.willContinue ? this.open.add(e) : this.open.delete(e);
		}
	}
};
function aA(e, t) {
	let n = e;
	for (let e of t) {
		if (!n || typeof n != "object") return;
		n = n[e];
	}
	return n;
}
function oA(e, t, n) {
	let r = e;
	t.forEach((e, i) => {
		if (i === t.length - 1) {
			r[e] = n;
			return;
		}
		let a = t[i + 1], o = r[e];
		(typeof a == "number" ? Array.isArray(o) : o && typeof o == "object" && !Array.isArray(o)) || (r[e] = typeof a == "number" ? [] : {}), r = r[e];
	});
}
// src/core/usage.ts
var sA = (e) => typeof e == "object" && !!e && !Array.isArray(e);
function cA(e) {
	let t = e?.usage ?? e?.usageMetadata ?? e?.usage_metadata ?? e?.message?.usage;
	return sA(t) ? t : void 0;
}
function lA(e, t) {
	if (!sA(t)) return sA(e) ? e : void 0;
	if (!sA(e)) return { ...t };
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) r != null && (n[e] = sA(r) && sA(n[e]) ? lA(n[e], r) : r);
	return n;
}
function uA(e, t) {
	if (!sA(t)) return sA(e) ? e : void 0;
	if (!sA(e)) return { ...t };
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) {
		let t = n[e];
		typeof r == "number" && typeof t == "number" ? n[e] = t + r : sA(r) && sA(t) ? n[e] = uA(t, r) : r != null && (n[e] = r);
	}
	return n;
}
// src/core/reader.ts
var dA = class extends Error {
	status;
	body;
	constructor(e, t = 502, n) {
		super(e), this.status = t, this.body = n;
	}
};
function fA(e) {
	let t = e?.error ?? e?.detail?.error;
	return t ? typeof t == "string" ? t : String(t.message || t.code || t.type || "Unknown error") : null;
}
var pA = class {
	calls = [];
	claudeIndex = /* @__PURE__ */ new Map();
	geminiOpen = null;
	signatures = /* @__PURE__ */ new Map();
	get list() {
		return this.calls;
	}
	at(e) {
		for (; this.calls.length <= e;) this.calls.push({
			id: "",
			name: "",
			arguments: ""
		});
		return this.calls[e];
	}
	push(e) {
		for (let t of Array.isArray(e?.choices) ? e.choices : []) if ((t?.index ?? 0) === 0) {
			for (let [e, n] of (t?.delta?.tool_calls ?? t?.message?.tool_calls ?? []).entries()) {
				let t = this.at(typeof n?.index == "number" ? n.index : e);
				n?.id && !t.id && (t.id = n.id), n?.function?.name && !t.name && (t.name = n.function.name);
				let r = n?.function?.arguments;
				typeof r == "string" ? t.arguments += r : r && typeof r == "object" && (t.arguments = JSON.stringify(r));
				let i = mA(n);
				i && (t.signature = i);
			}
			this.reasoningDetails(t?.delta?.reasoning_details ?? t?.message?.reasoning_details);
		}
		if (e?.type === "content_block_start" && e?.content_block?.type === "tool_use") {
			let t = this.calls.length;
			this.claudeIndex.set(e.index ?? t, t);
			let n = this.at(t);
			n.id = e.content_block.id ?? "", n.name = e.content_block.name ?? "";
			let r = e.content_block.input;
			r && Object.keys(r).length && (n.arguments = JSON.stringify(r));
		}
		if (e?.type === "content_block_delta" && e?.delta?.type === "input_json_delta") {
			let t = this.claudeIndex.get(e.index ?? 0);
			t !== void 0 && (this.at(t).arguments += e.delta.partial_json ?? "");
		}
		for (let t of e?.candidates?.[0]?.content?.parts ?? []) t?.functionCall && this.pushGemini(t);
		if (["tool-call-start", "tool-call-delta"].includes(e?.type)) {
			let t = e?.delta?.message?.tool_calls, n = this.at(e.index ?? 0);
			t?.id && !n.id && (n.id = t.id), t?.function?.name && !n.name && (n.name = t.function.name), typeof t?.function?.arguments == "string" && (n.arguments += t.function.arguments);
		}
	}
	pushGemini(e) {
		let t = e.functionCall;
		if (t.name) {
			let e = this.at(this.calls.length);
			e.id = t.id || `call_${Math.random().toString(36).slice(2, 10)}`, e.name = t.name, e.arguments = JSON.stringify(t.args ?? {}), this.geminiOpen = {
				call: e,
				args: new iA()
			};
		}
		let n = this.geminiOpen;
		n && (e.thoughtSignature && (n.call.signature = e.thoughtSignature), Array.isArray(t.partialArgs) && t.partialArgs.length && (n.args.apply(t.partialArgs), n.call.arguments = JSON.stringify(n.args.value)), t.willContinue || (this.geminiOpen = null));
	}
	reasoningDetails(e) {
		if (Array.isArray(e)) for (let t of e) t?.type === "reasoning.encrypted" && typeof t.id == "string" && t.id && typeof t.data == "string" && t.data && this.signatures.set(t.id, t.data);
		if (this.signatures.size) for (let e of this.calls) !e.signature && e.id && this.signatures.has(e.id) && (e.signature = this.signatures.get(e.id));
	}
	fromBody(e) {
		let t = e?.responseContent?.parts;
		if (Array.isArray(t)) {
			this.push({ candidates: [{ content: { parts: t } }] });
			return;
		}
		let n = e?.choices?.[0]?.message;
		if (Array.isArray(n?.tool_calls)) n.tool_calls.forEach((e, t) => {
			let n = this.at(t);
			n.id = e.id ?? `call_${t}`, n.name = e.function?.name ?? "";
			let r = e.function?.arguments;
			n.arguments = typeof r == "string" ? r : JSON.stringify(r ?? {});
			let i = typeof e.signature == "string" && e.signature ? e.signature : mA(e);
			i && (n.signature = i);
		}), this.reasoningDetails(n.reasoning_details);
		else if (Array.isArray(e?.content)) {
			for (let t of e.content) if (t?.type === "tool_use") {
				let e = this.at(this.calls.length);
				e.id = t.id, e.name = t.name, e.arguments = JSON.stringify(t.input ?? {});
			}
		}
	}
};
function mA(e) {
	let t = e?.extra_content?.google?.thought_signature ?? e?.function?.extra_content?.google?.thought_signature;
	return typeof t == "string" && t ? t : void 0;
}
function hA(e) {
	if (typeof e == "string") return e;
	let t = (Array.isArray(e?.content) ? e.content.filter((e) => e?.type === "text").map((e) => e.text).join("\n\n") : void 0) || e?.choices?.[0]?.message?.content || e?.choices?.[0]?.text || e?.text || e?.message?.content?.[0]?.text || "";
	return Array.isArray(t) ? t.map((e) => e?.text ?? "").join("") : String(t ?? "");
}
function gA(e) {
	let t = e?.choices?.[0]?.message;
	return t?.reasoning_content || t?.reasoning ? String(t.reasoning_content ?? t.reasoning) : Array.isArray(e?.responseContent?.parts) ? e.responseContent.parts.filter((e) => e.thought).map((e) => e.text).join("\n\n") : Array.isArray(e?.content) ? e.content.filter((e) => e.type === "thinking").map((e) => e.thinking).join("\n\n") : "";
}
async function* _A(e, t) {
	let n = e.getReader(), r = new TextDecoder(), i = "", a = () => n.cancel().catch(() => void 0);
	t?.addEventListener("abort", a, { once: !0 });
	try {
		for (;;) {
			let { done: e, value: a } = await n.read(), o;
			if (t?.aborted) throw new DOMException("Aborted", "AbortError");
			if (e) break;
			for (i += r.decode(a, { stream: !0 }).replace(/\r\n?/g, "\n"); (o = i.indexOf("\n\n")) >= 0;) {
				let e = i.slice(0, o);
				i = i.slice(o + 2);
				let t = e.split("\n").filter((e) => e.startsWith("data:")).map((e) => e.slice(5).replace(/^ /, "")).join("\n");
				t && (yield t);
			}
		}
		let e = i.split("\n").filter((e) => e.startsWith("data:")).map((e) => e.slice(5).trim()).join("\n");
		e && (yield e);
	} finally {
		t?.removeEventListener("abort", a);
	}
}
async function* vA(e, t, n, r) {
	if (!e.ok) {
		let t = await e.text().catch(() => ""), n = `HTTP ${e.status}`;
		try {
			n = fA(JSON.parse(t)) ?? n;
		} catch {
			t && (n = t.slice(0, 500));
		}
		throw new dA(n, e.status, t);
	}
	let i = {
		text: "",
		reasoning: "",
		toolCalls: []
	}, a = new pA();
	if (!(n && e.body && !(e.headers.get("content-type") ?? "").includes("application/json")) || !e.body) {
		let t = await e.json(), n = fA(t);
		if (n) throw new dA(n);
		i.text = hA(t), i.reasoning = gA(t), a.fromBody(t), i.toolCalls = a.list, i.finishReason = t?.choices?.[0]?.finish_reason ?? t?.stop_reason, i.usage = cA(t), yield i;
		return;
	}
	let o = {
		reasoning: "",
		images: [],
		signature: "",
		toolSignatures: {}
	};
	for await (let n of _A(e.body, r)) {
		if (n === "[DONE]") break;
		let e;
		try {
			e = JSON.parse(n);
		} catch {
			continue;
		}
		let r = fA(e);
		if (r) throw new dA(r);
		i.text += g(e, o, t), i.reasoning = o.reasoning, a.push(e), i.toolCalls = a.list, o.signature && (i.signature = o.signature);
		let s = e?.choices?.[0]?.finish_reason ?? e?.delta?.stop_reason ?? e?.candidates?.[0]?.finishReason;
		s && (i.finishReason = s);
		let c = cA(e);
		c && (i.usage = lA(i.usage, c)), yield i;
	}
}
// src/core/live.ts
var yA = /* @__PURE__ */ yi({ current: null });
function bA(e, t) {
	return yA.current = {
		genId: e.id,
		presetId: e.preset.id,
		transport: e.transport,
		workflow: e.workflow?.id ?? "",
		stages: e.stages.map((e) => ({
			id: e.id,
			actor: e.actor,
			kind: e.kind,
			label: e.label,
			optional: !!e.optional,
			text: "",
			status: "pending"
		})),
		structures: {},
		reasoning: "",
		status: "running",
		streaming: t,
		step: 0,
		startedAt: Date.now(),
		mesId: null,
		swipeId: null
	}, yA.current;
}
function xA(e, t, n) {
	for (let n of e.stages) {
		let e = t.stages[n.id];
		e && (n.text = e.text ?? "", e.patches && (n.patches = e.patches), n.status = e.status);
	}
	e.structures = t.structures, e.reasoning = n;
}
function SA(t, n) {
	t.mesId = n, t.swipeId = e().chat[n]?.swipe_id ?? 0;
}
function CA(t, n = e().chat[t]) {
	let r = yA.current;
	return !r || r.mesId !== t || r.swipeId !== null && (n?.swipe_id ?? 0) !== r.swipeId ? null : r;
}
// src/core/orchestrator.ts
function wA(e) {
	let t = e.structures.find((e) => e.kind === "speech");
	if (t) return e.speechCleaner ??= rE(e.preset).cleaner ?? null, {
		tag: t.tag,
		...e.speechCleaner ? { cleaner: e.speechCleaner } : {}
	};
}
var TA = "/api/backends/chat-completions/generate", EA = { pending: null }, ej = (e) => e?.name === "AbortError";
async function tj(e, t) {
	let n = e.phases?.length ? e.phases : [{
		index: 0,
		actor: "",
		stages: e.stages,
		structures: e.structures
	}], r = [], i = [];
	for (let a of n) {
		let n = a.actor ? _9(e.preset, e.config, a.actor, r) : v9(e.config, r), o;
		try {
			o = await eS(t, n.target);
		} catch (e) {
			if (e instanceof b9) return e.message;
			throw e;
		}
		let s = tS(n, o);
		if (s) return s;
		i.push({
			phase: a,
			binding: n,
			base: o
		});
	}
	for (let t of new Set(r)) e.warnings.push(t);
	return i;
}
async function nj(e, t, n) {
	let r = Sk(String(t.chat_completion_source ?? ""), t), i = !!t.stream, a = await tj(e, t);
	if (typeof a == "string") return w("error", a, "Advanced Preset"), tA(a, 400);
	let o = e.origin === "task" ? bw(e.preset) : /* @__PURE__ */ new Set(), s = e.origin === "task" ? {
		tools: (t.tools ?? []).filter((e) => !o.has(e?.function?.name ?? "")),
		toolChoice: t.tool_choice,
		schema: t.json_schema ?? void 0
	} : { tools: [] }, c = bA(e, i);
	if (!i) {
		let t;
		try {
			t = await aj(e, a, s, c, n ?? void 0, () => void 0);
		} catch (e) {
			return ij(c, e);
		}
		if (n?.aborted) throw EA.pending?.ctx === e && (EA.pending = null), n.reason;
		return new Response(JSON.stringify(eA(r, t)), { headers: { "Content-Type": "application/json" } });
	}
	let l = wk(r), u = new TextEncoder(), d = new TransformStream(), f = d.writable.getWriter(), p = (e) => e ? f.write(u.encode(e)).catch(() => void 0) : Promise.resolve(), m = "";
	return (async () => {
		try {
			let t = await aj(e, a, s, c, n ?? void 0, (e) => {
				e.startsWith(m) && e.length > m.length && (p(l.text(e.slice(m.length))), m = e);
			});
			t.content.startsWith(m) && await p(l.text(t.content.slice(m.length))), t.reasoning && !(r === "claude" && t.toolCalls?.length) && await p(l.reasoning(t.reasoning)), t.toolCalls?.length && await p(l.toolCalls(t.toolCalls)), await p(l.end(t.usage));
		} catch (e) {
			ej(e) || (await p(l.error(rj(e))), ij(c, e));
		} finally {
			await f.close().catch(() => void 0);
		}
	})(), new Response(d.readable, { headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
}
var rj = (e) => e instanceof Error ? e.message : String(e);
function ij(e, t) {
	return e.status = ej(t) ? "aborted" : "error", e.error = rj(t), t instanceof dA ? new Response(t.body || JSON.stringify({ error: { message: t.message } }), {
		status: t.status,
		headers: { "Content-Type": "application/json" }
	}) : tA(rj(t));
}
async function aj(t, n, r, i, a, o) {
	let s = n.length > 1, c = a1(t.stages), l = c >= 0 ? t.stages[c].id : null, u = t.stages.some((e) => e.kind === "patch"), d = t.origin === "story" && !r.schema && !u && l !== null, f = t.structures.some((e) => e.kind === "annotations"), p = wA(t), m = f ? (e) => ng(e, { final: !1 }).text : (e) => e, g = p ? (e) => e_(m(e), {
		...p,
		final: !1
	}).text : m, _ = Date.now(), v = "", y, b = 0, x = 0, S = !1, C, ee, te = [], E = [], ne = [], re, ie = (e, n, r) => s ? ab(t.stages, [...te, {
		stages: n,
		turn: e
	}], r) : e;
	for (let { phase: c, binding: u, base: f } of n) {
		let p = _k(t, c, u), m = Sk(String(f.chat_completion_source ?? ""), f), _ = f.messages ?? [], ae;
		if (!vk(t, c, p)) {
			let e = bk(p, c, ob(n.slice(0, c.index).map((e) => e.phase), ab(t.stages, te, !0), Sw(p).layout), m);
			_ = e.messages, e.tools.length && (ae = e.tools);
		}
		let oe = s ? xk(p, c, n[c.index + 1]?.phase) : void 0, D = gk({
			ctx: p,
			base: f,
			messages: _,
			caller: r,
			family: m,
			...ae ? { extraTools: ae } : {},
			...oe ? { phaseEnd: oe } : {}
		});
		re = D;
		let se = p.transport === "tool-multi" ? Math.max(1, p.config.connection.maxSteps) : 1, ce = b;
		for (let n = 0; n < se; n++) {
			i.step = x;
			let r = D.body(n), s = eC({
				genId: t.id,
				step: x++,
				at: Date.now(),
				request: r
			});
			b++;
			let u = {
				text: "",
				reasoning: "",
				toolCalls: []
			};
			try {
				let n = await T(TA, {
					method: "POST",
					headers: e().getRequestHeaders(),
					body: JSON.stringify(r),
					signal: a
				}), f = 0;
				for await (let e of vA(n, h(r), !!r.stream, a)) {
					u = e;
					let t = Date.now();
					if (t - f < 50) continue;
					f = t;
					let n = ie(D.progress(e, !1), c.stages, !1);
					if (xA(i, n, v + e.reasoning), d && l) {
						let e = n.stages[l]?.text ?? "";
						e && o(g(e.slice(0, e.length - yh(e))).trimEnd());
					}
				}
				c.index === 0 && lT(t), s.response = u.text || JSON.stringify(u.toolCalls), s.durationMs = Date.now() - s.at, s.usage = u.usage;
			} catch (e) {
				if (s.error = rj(e), ej(e) || a?.aborted) {
					c.index === 0 && (u.text || u.reasoning || u.toolCalls.length) && lT(t), y = uA(y, u.usage), S = !0, ee = ie(D.progress(u, !1), c.stages, !1);
					break;
				}
				if (!u.text && !u.toolCalls.length && gw(e) && hw(p, m)) {
					t.signatureFallback = p.signatureFallback = !0, t.warnings.push("thought signature rejected: retried without the built-in signature"), w("warning", q("error.signatureFallback"), q("app.name")), n--;
					continue;
				}
				throw e;
			}
			v += u.reasoning, y = uA(y, u.usage), D.progress(u, !0);
			let f = D.complete(u, n);
			if (f.callerToolCalls) {
				C = f.callerToolCalls.map((e) => ({
					id: e.id || `call_${n}`,
					name: e.name,
					arguments: e.arguments || "{}",
					signature: e.signature
				}));
				break;
			}
			if (f.done) break;
		}
		if (E.push(D.rawText()), s && ne.push({
			index: c.index,
			actor: c.actor,
			binding: u.id,
			transport: p.transport,
			stages: c.stages.map((e) => e.id),
			requests: b - ce
		}), S || (te.push({
			stages: c.stages,
			turn: D.result()
		}), C)) break;
	}
	let ae = ee ?? (s ? ab(t.stages, te, !0) : te[0]?.turn ?? re.result());
	if (S) for (let e of Object.values(ae.stages)) e.status === "streaming" && (e.status = "interrupted");
	xA(i, ae, v);
	let oe = oj(t, ae, s ? E.filter((e) => e.trim()).join("\n\n") : E[0] ?? "", re?.callerResult?.(), v, {
		usage: y,
		requests: b,
		durationMs: Date.now() - _,
		interrupted: S,
		...s ? { phases: ne } : {}
	});
	return oe.toolCalls = C, oe.usage = y, C && (oe.content = ""), i.status = S ? "aborted" : "done", oe;
}
function oj(t, n, r, i, a, o) {
	let { preset: s, config: c } = t, l = [...t.warnings, ...n.warnings], u = n.content, d, f, p, m = t.stages.find((e) => e.kind === "patch"), h = m ? n.stages[m.id]?.patches : void 0, g, _;
	if (m && h?.length && u && !o.interrupted) {
		let e = r0(u, h);
		d = u, f = e.text, p = e.results, u = e.text;
		let t = e.results.filter((e) => e.status !== "applied").length;
		t && l.push(`patches: ${t}/${e.results.length} skipped`);
	}
	if (!u && t.origin === "story" && c.connection.finalFallback) {
		let e = bh(r).trim();
		e && !r.trim().startsWith("{") && (u = e, l.push("fallback: plain text used as content"));
	}
	if (t.structures.some((e) => e.kind === "annotations")) {
		let e = (e) => {
			let t = ng(e);
			return l.push(...t.warnings), t;
		};
		if (u) {
			let t = e(u);
			u = t.text, g = t.annotations;
		}
		if (d !== void 0 && f !== void 0) {
			let e = ng(d);
			d = e.text, f = u, _ = {
				draft: e.annotations,
				patched: g ?? []
			};
		}
	}
	let v, y, b = wA(t);
	if (b) {
		if (u) {
			let e = a_(u, g, b);
			l.push(...e.warnings), u = e.text, v = e.spans, g = e.anchors;
		}
		if (d !== void 0 && f !== void 0) {
			let e = a_(d, _?.draft, b);
			d = e.text, f = u, y = {
				draft: e.spans,
				patched: v ?? []
			}, _ &&= {
				draft: e.anchors ?? [],
				patched: g ?? []
			};
		}
	}
	let x = (e) => Object.values(s.structures).find((t) => t.kind === e), S = x("reply"), C = S ? n.structures[S.id] : void 0, w = x("impersonate"), T = x("recap"), ee = x("memory"), te = t.meta.mixed ? "meta-mixed" : "story", E = u;
	if (t.origin === "task" && (t.stType === "script" || t.stType === "quiet" ? E = i === void 0 ? u || bh(r).trim() : JSON.stringify(i) : u || (te = t.meta.task === "summary" ? "summary" : t.meta.task === "impersonate" ? "impersonate" : "meta-pure", !(E = C ? y_(C) : "") && w && typeof n.structures[w.id] == "string" && (E = "…"), !E && T && n.structures[T.id] && (E = "…"))), !E && !o.interrupted) throw Error(q("error.emptyTurn"));
	let ne = [], re = [], ie = t.interceptorRan && t.stType !== "quiet";
	if (ie && ee && Array.isArray(n.structures[ee.id])) {
		let e = t5(n.structures[ee.id]);
		ne.push(...e.events), re = e.global;
	}
	if (ie && T && typeof n.structures[T.id] == "string") {
		let r = t.inputIndex >= 0 ? t.inputIndex : e().chat.length - 1;
		ne.push({
			type: "recap.set",
			text: n.structures[T.id],
			coversUpTo: r - 1,
			source: "model"
		});
	}
	let ae = t.stages.map((e) => {
		let t = n.stages[e.id];
		return {
			id: e.id,
			actor: e.actor,
			kind: e.kind,
			label: e.label,
			...t?.text ? { text: t.text } : {},
			...e.kind === "patch" && (p || t?.patches) ? { patches: p ?? t.patches } : {},
			status: t?.status === "done" ? "done" : t?.status === "interrupted" ? "interrupted" : "missing"
		};
	}), oe = {
		v: 1,
		presetId: s.id,
		presetVersion: s.version,
		genId: t.id,
		origin: t.origin,
		transport: t.transport,
		workflow: t.workflow?.id ?? "",
		turn: te,
		stages: ae,
		...d === void 0 ? {} : {
			draft: d,
			patched: f
		},
		...g?.length ? { annotations: g } : {},
		..._ && (_.draft.length || _.patched.length) ? { annotationVersions: _ } : {},
		...v?.length ? { speech: v } : {},
		...y && (y.draft.length || y.patched.length) ? { speechVersions: y } : {},
		patchesApplied: d !== void 0,
		structures: n.structures,
		events: ne,
		...t.meta.segments.length ? { metaInput: t.meta.segments } : {},
		...a ? { reasoning: a } : {},
		diagnostics: {
			warnings: l,
			requests: o.requests,
			usage: o.usage,
			durationMs: o.durationMs,
			...o.phases ? { phases: o.phases } : {}
		}
	}, D = {
		content: E,
		reasoning: a,
		sidecar: oe,
		...re.length ? { global: re } : {}
	};
	return ie ? EA.pending = {
		ctx: t,
		outcome: D,
		at: Date.now()
	} : e().eventSource.emit("advanced_preset_generation_completed", {
		genId: t.id,
		sidecar: oe
	}), yA.current?.genId === t.id && (yA.current.structures = n.structures), D;
}
// src/app/updater.ts
var sj = "advancedPreset.reloadedFor";
async function cj() {
	try {
		let e = await T(`${m()}dist/build.json?t=${Date.now()}`, { cache: "no-store" });
		return e.ok ? (await e.json()).id ?? null : null;
	} catch {
		return null;
	}
}
function lj(e) {
	sessionStorage.setItem(sj, e), w("info", q("update.reloading")), setTimeout(() => location.reload(), 3e3);
}
async function uj() {
	let e = await cj();
	e && e !== "030c58dcaf842167" && sessionStorage.getItem(sj) !== e && lj(e);
}
var dj = "/api/extensions/switch", fj = (e) => e.replace(/^third-party/, "").replace(/^\/+|\/+$/g, "");
function pj(e, t, n) {
	if (!n.ok || typeof t.body != "string") return;
	let r;
	try {
		if (new URL(e, location.href).pathname !== dj) return;
		r = JSON.parse(t.body).extensionName;
	} catch {
		return;
	}
	typeof r == "string" && fj(r) === fj(p()) && uj();
}
async function mj() {
	let e = p().replace(/^third-party\//, ""), t = await vj(e, !1);
	if (t.status === 404 && (t = await vj(e, !0)), !t.ok) throw Error(await t.text() || t.statusText);
	let n = await t.json(), r = await cj();
	return r && r !== "030c58dcaf842167" ? (lj(r), {
		upToDate: !1,
		reloading: !0
	}) : {
		upToDate: !!n.isUpToDate,
		reloading: !1
	};
}
async function hj() {
	let e = await mj();
	return e.reloading || !e.upToDate ? "updated" : "current";
}
var gj = "advancedPreset.selfUpdateFor";
async function _j(e, t) {
	let n = `1.13.0>${e}`;
	if (sessionStorage.getItem(gj) === n) return !1;
	sessionStorage.setItem(gj, n), w("info", q("update.forPreset", {
		name: t,
		version: e
	}));
	try {
		return (await mj()).reloading;
	} catch (e) {
		return console.warn("[AP] self-update failed", e), !1;
	}
}
var vj = (t, n) => T("/api/extensions/update", {
	method: "POST",
	headers: e().getRequestHeaders(),
	body: JSON.stringify({
		extensionName: t,
		global: n
	})
}), yj = "__ap_gen_id";
function bj(e) {
	return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function xj() {
	let e = globalThis.fetch;
	if (e.__apGate) return;
	ee(e.bind(globalThis));
	let t = async function(t, n) {
		if (n?.method === "POST" && typeof n.body == "string" && n.body.includes("__ap_gen_id") && new URL(bj(t), location.href).pathname === "/api/backends/chat-completions/generate") {
			let e = null;
			try {
				e = JSON.parse(n.body);
			} catch {
				e = null;
			}
			let t = e?.[yj], r = typeof t == "string" ? _7.get(t) : void 0;
			if (e && r && !r.claimed) {
				delete e[yj], r.claimed = !0;
				try {
					return n.signal?.throwIfAborted(), await nj(r, e, n.signal);
				} finally {
					_7.release(t);
				}
			}
			e && (delete e[yj], n = {
				...n,
				body: JSON.stringify(e)
			});
		}
		let r = await e.call(globalThis, t, n);
		return n?.method === "POST" && pj(bj(t), n, r), r;
	};
	t.__apGate = !0, globalThis.fetch = t;
}
// src/app/storylines.ts
async function Sj(e) {
	let t = await CT(e);
	if (t === "invalid") return w("warning", q("storylines.invalidName"), q("app.name")), !1;
	let n = "";
	for (; t === "needs-name" || t === "taken" || t === "invalid";) {
		t === "taken" && w("warning", q("storylines.nameTaken", { name: n }), q("app.name")), t === "invalid" && w("warning", q("storylines.invalidName"), q("app.name"));
		let r = await C(`<h3>${x(q("storylines.switchTitle", { name: e }))}</h3><p>${x(q("storylines.askOldMain"))}</p>`, n, q("storylines.switch"), q("common.cancel"));
		if (r === null) return !1;
		n = r.trim(), t = my(n) ? await CT(e, n) : "invalid";
	}
	return t === "switched" && w("success", q("storylines.switched", { name: e }), q("app.name")), !0;
}
async function Cj(t, n, r) {
	let i = n.naming;
	if (!i.naming && !i.switching) {
		_T(t, n.current), i.hide && (ST(n.current, { hide: !0 }), await e().saveMetadata());
		return;
	}
	let a = r && typeof r == "object" ? r : {}, o = hT(), s = (e, t) => {
		let n = by(yy(e) || t, o);
		return o.add(n), n;
	};
	if (i.renameMain) {
		o.delete(fT().main ?? "");
		let e = s(a.name, q("storylines.fallback.side"));
		return e !== fT().main && !await yT(e) && console.warn("[AP] storylines: could not rename the main storyline to", e), _T(t, "");
	}
	if (!i.switching) {
		let n = s(a.name, q(i.ifLine ? "storylines.fallback.if" : "storylines.fallback.side"));
		ST(n, {
			ifLine: !!i.ifLine,
			hide: i.hide
		}), _T(t, n), await e().saveMetadata();
		return;
	}
	let c = i.target ?? s(a.name, q("storylines.fallback.side")), l = i.oldName ?? (i.namingMain ? s(a.previous_main, q("storylines.fallback.main")) : void 0), u = await CT(c, l);
	if (u !== "switched" && u !== "unchanged") return console.warn("[AP] storylines: main storyline not switched", u, {
		target: c,
		old: l
	}), w("warning", q("storylines.switchFailed", { name: c }), q("app.name")), _T(t, c);
	i.naming && n.input >= 0 && function(t) {
		let n = e().chat[t];
		n?.is_user && (n.extra ??= {}, n.extra[f8] = !0);
	}(n.input), _T(t, ""), u === "switched" && w("success", q("storylines.switched", { name: c }), q("app.name"));
}
function wj(e, t) {
	if (!J().enabled) return e;
	let n = x5(), r = n ? o8(n) : void 0;
	if (!r || !dT(r, a5(r)) || hy(e)) return e;
	let i = mT(), a = i[t ?? i.length - 1];
	return !a || m8(a) ? e : _y(e.trimEnd(), a);
}
// src/app/memory-sync.ts
var Tj = "\0";
function Ej(e, t) {
	let n = e;
	if (n && typeof n == "object" && n.v === 1 && Array.isArray(n.events)) for (let e of n.events) {
		let r = mx(e);
		r && t.add(`${n.presetId}${Tj}${r}`);
	}
}
function eM(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!r || r.is_user) continue;
		let e = Array.isArray(r.swipes) ? r.swipes.length : 0, i = r.swipe_id ?? 0;
		(!e || i < e) && Ej(r.extra?.[sx], t), r.swipe_info?.forEach((e, t) => {
			t !== i && Ej(e?.extra?.[sx], n);
		});
	}
	for (let e of t) n.delete(e);
	return {
		active: t,
		inactive: n
	};
}
var tM = null;
function nM(t = {}) {
	let n = e(), r = String(n.getCurrentChatId?.() ?? ""), { active: i, inactive: a } = eM(n.chat ?? []), o = new Set(a);
	if (tM && !t.reload && tM.chatId === r) for (let e of tM.active) i.has(e) || o.add(e);
	tM = {
		chatId: r,
		active: i
	};
	let s = /* @__PURE__ */ new Map(), c = (e, t) => {
		let [n, r] = e.split(Tj), i = s.get(n);
		i || s.set(n, i = {
			on: [],
			off: []
		}), (t ? i.on : i.off).push(r);
	};
	for (let e of o) c(e, !1);
	for (let e of i) c(e, !0);
	let l = !1, u = J().presets;
	for (let [e, t] of s) {
		let n = u[e];
		n?.globalMemory && (px(n.globalMemory.log) && (l = !0), n5(n, t.off, !1) && (l = !0), n5(n, t.on, !0) && (l = !0));
	}
	return l && Y(), l;
}
function rM() {
	let { eventSource: t, eventTypes: n } = e(), r = (e, n) => t.makeFirst ? t.makeFirst(e, n) : t.on(e, n);
	n.MESSAGE_SWIPED && r(n.MESSAGE_SWIPED, (e) => function(e) {
		ux(e), nM();
	}(Number(e)));
	for (let e of [n.MESSAGE_DELETED, n.MESSAGE_SWIPE_DELETED]) e && r(e, () => nM());
	n.CHAT_CHANGED && r(n.CHAT_CHANGED, () => nM({ reload: !0 }));
}
// src/store/media.ts
var iM = {
	openai: {
		baseUrl: "https://api.openai.com/v1",
		model: "gpt-image-2.6-flare",
		nsfwBlock: !0,
		promptType: ug("openai")
	},
	gemini: {
		baseUrl: "https://generativelanguage.googleapis.com/v1beta",
		model: "gemini-nano-banana-2.1",
		nsfwBlock: !0,
		promptType: ug("gemini")
	},
	novelai: {
		baseUrl: "https://image.novelai.net",
		model: "nai-diffusion-4-5-full",
		nsfwBlock: !1,
		promptType: ug("novelai")
	},
	openrouter: {
		baseUrl: "https://openrouter.ai/api/v1",
		model: "google/gemini-nano-banana-2.1",
		nsfwBlock: !0,
		promptType: ug("openrouter")
	}
}, aM = (e) => e !== "novelai", oM = () => ({
	cors: {
		mode: "auto",
		proxy: "host",
		customUrl: ""
	},
	image: {
		enabled: !1,
		auto: !0,
		active: null,
		connections: []
	},
	speech: {
		enabled: !1,
		auto: !1,
		narrator: !1,
		active: null,
		connections: []
	}
});
function sM() {
	let e = J(), t = oM();
	e.media && typeof e.media == "object" || (e.media = t);
	let n = e.media;
	for (let [e, r] of Object.entries(t)) {
		let t = n[e];
		if (!t || typeof t != "object" || Array.isArray(t)) n[e] = r;
		else for (let [e, n] of Object.entries(r)) e in t || (t[e] = n);
	}
	for (let t of e.media.image.connections) t.promptType ||= ug(t.api);
	return e.media;
}
var cM = Y, lM = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
function uM(e, t) {
	if (e.api === t) return;
	let n = iM[e.api], r = iM[t];
	e.baseUrl && e.baseUrl !== n.baseUrl || (e.baseUrl = r.baseUrl), e.model && e.model !== n.model || (e.model = r.model), e.nsfwBlock === n.nsfwBlock && (e.nsfwBlock = r.nsfwBlock), e.promptType === n.promptType && (e.promptType = r.promptType), e.api = t;
}
function dM(e) {
	return e.connections.find((t) => t.id === e.active) ?? e.connections[0];
}
function fM(e, t) {
	return {
		...JSON.parse(JSON.stringify(e)),
		id: lM(),
		name: t
	};
}
// src/store/media-db.ts
var pM = "advanced-preset-media", mM = "blobs", hM = null;
function gM() {
	return hM || ((hM = new Promise((e, t) => {
		let n = indexedDB.open(pM, 1);
		n.onupgradeneeded = () => {
			n.result.objectStoreNames.contains(mM) || n.result.createObjectStore(mM);
		}, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error);
	})).catch(() => {
		hM = null;
	}), hM);
}
function _M(e, t) {
	return gM().then((n) => new Promise((r, i) => {
		let a = n.transaction(mM, e), o = t(a.objectStore(mM));
		a.oncomplete = () => r(o ? o.result : void 0), a.onerror = () => i(a.error), a.onabort = () => i(a.error);
	}));
}
async function vM(e, t = {}) {
	let n = t.key ?? `${t.prefix ?? ""}${lM()}`;
	return await _M("readwrite", (t) => t.put({
		blob: e,
		at: Date.now()
	}, n)), n;
}
async function yM(e) {
	return (await _M("readonly", (t) => t.get(e)))?.blob;
}
async function bM(e) {
	return !!await _M("readonly", (t) => t.count(e));
}
async function xM(e) {
	(function(e) {
		let t = wM.get(e);
		t && (URL.revokeObjectURL(t), wM.delete(e));
	})(e), await _M("readwrite", (t) => t.delete(e));
}
async function SM(e = "") {
	let t = e ? IDBKeyRange.bound(e, `${e}￿`) : void 0;
	return (await _M("readonly", (e) => e.getAllKeys(t)) ?? []).map(String);
}
async function CM(e, t, n = 0) {
	let r = Date.now() - n, i = 0;
	for (let a of await SM(e)) if (!t.has(a)) {
		if (n) {
			let e = await _M("readonly", (e) => e.get(a));
			if (e && e.at > r) continue;
		}
		await xM(a), i++;
	}
	return i;
}
var wM = /* @__PURE__ */ new Map();
async function TM(e) {
	let t = wM.get(e);
	if (t) return t;
	let n = await yM(e);
	if (!n) return;
	let r = URL.createObjectURL(n);
	return wM.set(e, r), r;
}
async function EM(e) {
	let t = new Uint8Array(await e.arrayBuffer()), n = "";
	for (let e = 0; e < t.length; e += 32768) n += String.fromCharCode(...t.subarray(e, e + 32768));
	return btoa(n);
}
function eN(e, t) {
	let n = atob(e), r = new Uint8Array(n.length);
	for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
	return new Blob([r], { type: t });
}
// src/media/net.ts
var tN = class extends Error {
	issue;
	constructor(e, t = `CORS proxy: ${e}`) {
		super(t), this.issue = e, this.name = "ProxyError";
	}
}, nN = class extends Error {
	status;
	body;
	constructor(e, t, n = "") {
		super(t), this.status = e, this.body = n, this.name = "MediaHttpError";
	}
}, rN = /* @__PURE__ */ new Set(), iN = (e) => {
	try {
		return new URL(e).origin;
	} catch {
		return e;
	}
};
function aN(e, t) {
	if (t.proxy === "custom") {
		let n = t.customUrl.trim();
		if (!n) throw new tN("noCustomUrl");
		return n.includes("{url}") ? n.replace("{url}", encodeURIComponent(e)) : n + e;
	}
	return `/proxy/${encodeURIComponent(e)}`;
}
function oN(e = sM().cors) {
	return { multipart: e.proxy === "custom" || t() };
}
var sN = (e) => e == null || typeof e == "string";
async function cN(n, r, i) {
	let a = aN(n, i);
	if (i.proxy === "custom") return T(a, r);
	let o = t();
	if (!oN(i).multipart && !sN(r.body)) throw new tN("body");
	let s = new Headers(r.headers), c = e().getRequestHeaders?.()["X-CSRF-Token"];
	c && !s.has("X-CSRF-Token") && s.set("X-CSRF-Token", c);
	let l = await T(a, {
		...r,
		headers: s
	});
	if (l.status === 404) {
		let e = l.headers.get("content-type") ?? "", t = e.includes("json") ? "" : await l.clone().text().catch(() => "");
		if (/CORS proxy is disabled/i.test(t)) throw new tN("disabled");
		if (o && (e.includes("html") || !t)) throw new tN("unsupported");
	}
	return l;
}
var lN = (e) => e instanceof DOMException && e.name === "AbortError";
async function uN(e, t = {}, n = sM().cors) {
	if (n.mode === "on") return cN(e, t, n);
	if (n.mode === "off") return T(e, t);
	let r = iN(e);
	if (rN.has(r)) return cN(e, t, n);
	try {
		return await T(e, t);
	} catch (i) {
		if (lN(i) || !(i instanceof TypeError)) throw i;
		rN.add(r);
		try {
			return await cN(e, t, n);
		} catch (e) {
			throw e instanceof tN && rN.delete(r), e;
		}
	}
}
function dN(e, t) {
	let n = "";
	try {
		let e = JSON.parse(t), r = e?.error ?? e;
		n = typeof r == "string" ? r : String(r?.message ?? e?.message ?? e?.detail?.message ?? e?.detail ?? "");
	} catch {
		n = t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
	}
	return n ? `HTTP ${e}: ${n}` : `HTTP ${e}`;
}
async function fN(e) {
	if (e.ok) return e;
	let t = await e.text().catch(() => "");
	throw new nN(e.status, dN(e.status, t), t);
}
// src/media/request.ts
var pN = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function mN(e, t) {
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) r === null ? delete n[e] : n[e] = pN(r) && pN(n[e]) ? mN(n[e], r) : r;
	return n;
}
var hN = class extends Error {
	constructor(e) {
		super(e), this.name = "BodyOverrideError";
	}
};
function gN(e) {
	let t = e.body.trim(), n;
	if (!t) return {};
	try {
		n = JSON.parse(t);
	} catch (e) {
		throw new hN(e instanceof Error ? e.message : String(e));
	}
	if (!pN(n)) throw new hN("Not a JSON object");
	return n;
}
function _N(e, t) {
	let n = new Headers(e);
	for (let [e, r] of Object.entries(t.headers ?? {})) e.trim() && (r === "" ? n.delete(e) : n.set(e, r));
	return n;
}
var vN = (e, t) => `${e.replace(/\/+$/, "")}/${t.replace(/^\/+/, "")}`, yN = (e, t) => e.getUint16(t, !0), bN = (e, t) => e.getUint32(t, !0);
async function xN(e) {
	let t = new Blob([e]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
	return new Uint8Array(await new Response(t).arrayBuffer());
}
async function SN(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = -1;
	for (let r = e.length - 22; r >= Math.max(0, e.length - 22 - 65535); r--) if (bN(t, r) === 0x6054b50) {
		n = r;
		break;
	}
	if (n < 0) throw Error("Not a ZIP archive");
	let r = yN(t, n + 10), i = bN(t, n + 16), a = [], o = new TextDecoder();
	for (let n = 0; n < r; n++) {
		if (bN(t, i) !== 33639248) throw Error("Broken ZIP directory");
		let n = yN(t, i + 10), r = bN(t, i + 20), s = yN(t, i + 28), c = yN(t, i + 30), l = yN(t, i + 32), u = bN(t, i + 42), d = o.decode(e.subarray(i + 46, i + 46 + s));
		if (i += 46 + s + c + l, d.endsWith("/")) continue;
		let f = u + 30 + yN(t, u + 26) + yN(t, u + 28), p = e.subarray(f, f + r);
		if (n === 0) a.push({
			name: d,
			data: p
		});
		else if (n === 8) a.push({
			name: d,
			data: await xN(p)
		});
		else throw Error(`Unsupported ZIP compression ${n}`);
	}
	return a;
}
function CN(e) {
	if (e[0] === 137 && e[1] === 80 && e[2] === 78 && e[3] === 71) return "image/png";
	if (e[0] === 255 && e[1] === 216 && e[2] === 255) return "image/jpeg";
	if (e[0] === 82 && e[1] === 73 && e[2] === 70 && e[3] === 70 && e[8] === 87 && e[9] === 69 && e[10] === 66 && e[11] === 80) return "image/webp";
	if (e[0] === 71 && e[1] === 73 && e[2] === 70) return "image/gif";
	let t = new TextDecoder().decode(e.subarray(0, 256)).trimStart();
	if (t.startsWith("<svg") || t.startsWith("<?xml") && t.includes("<svg")) return "image/svg+xml";
}
// src/media/image/providers.ts
function wN(e, t) {
	let n = t.trim(), r = e.style.trim();
	return r ? e.promptType === "tags" ? `${n.replace(/[,\s]+$/, "")}, ${r.replace(/^[,\s]+/, "")}` : `${n}

${r}` : n;
}
var TN = {
	"1:1": "1024x1024",
	"3:4": "1024x1536",
	"9:16": "1024x1536",
	"4:3": "1536x1024",
	"16:9": "1536x1024"
}, EN = {
	"1:1": [1024, 1024],
	"3:4": [832, 1216],
	"9:16": [832, 1216],
	"4:3": [1216, 832],
	"16:9": [1216, 832]
}, eP = async (e) => `data:${e.type || "image/png"};base64,${await EM(e)}`, tP = (e) => e.baseUrl.trim() || iM[e.api].baseUrl, nP = (e) => e.model.trim() || iM[e.api].model, rP = (e, t) => ({
	method: "POST",
	headers: e,
	body: JSON.stringify(t)
});
async function iP(e, t) {
	let n = wN(e, t.prompt), r = {
		model: nP(e),
		prompt: n,
		n: 1,
		size: t.ratio ? TN[t.ratio] : "auto"
	};
	t.refs.length && (r.images = await Promise.all(t.refs.map(async (e) => ({ image_url: await eP(e.blob) }))));
	let i = _N({
		"Content-Type": "application/json",
		...e.apiKey ? { Authorization: `Bearer ${e.apiKey}` } : {}
	}, e);
	return {
		url: vN(tP(e), t.refs.length ? "images/edits" : "images/generations"),
		init: rP(i, mN(r, gN(e)))
	};
}
var aP = (e) => e.description ? `Reference image ${e.id}: ${e.description}` : `Reference image ${e.id}`;
async function oP(e, t) {
	let n = wN(e, t.prompt), r = await Promise.all(t.refs.map(async (e) => ({
		ref: e,
		mime: e.blob.type || "image/png",
		data: await EM(e.blob)
	}))), i = e.apiKey ? { "x-goog-api-key": e.apiKey } : {};
	if (e.endpoint === "generateContent") {
		let a = [];
		for (let e of r) a.push({ text: aP(e.ref) }, { inline_data: {
			mime_type: e.mime,
			data: e.data
		} });
		a.push({ text: n });
		let o = { responseModalities: ["IMAGE"] };
		t.ratio && (o.imageConfig = { aspectRatio: t.ratio });
		let s = _N({
			"Content-Type": "application/json",
			...i
		}, e), c = mN({
			contents: [{
				role: "user",
				parts: a
			}],
			generationConfig: o
		}, gN(e));
		return {
			url: vN(tP(e), `models/${encodeURIComponent(nP(e))}:generateContent`),
			init: rP(s, c)
		};
	}
	let a = [];
	for (let e of r) a.push({
		type: "text",
		text: aP(e.ref)
	}, {
		type: "image",
		mime_type: e.mime,
		data: e.data
	});
	a.push({
		type: "text",
		text: n
	});
	let o = { type: "image" };
	t.ratio && (o.aspect_ratio = t.ratio);
	let s = _N({
		"Content-Type": "application/json",
		"Api-Revision": "2026-05-20",
		...i
	}, e), c = mN({
		model: nP(e),
		input: a,
		response_format: o
	}, gN(e));
	return {
		url: vN(tP(e), "interactions"),
		init: rP(s, c)
	};
}
async function sP(e, t) {
	let n = wN(e, t.prompt), r = t.refs.length ? `${t.refs.map((e, t) => `Reference image ${t + 1} (${e.id})${e.description ? `: ${e.description}` : ""}`).join("\n")}

${n}` : n, i = {
		model: nP(e),
		prompt: r,
		n: 1,
		aspect_ratio: t.ratio ?? "auto"
	};
	t.refs.length && (i.input_references = await Promise.all(t.refs.map(async (e) => ({
		type: "image_url",
		image_url: { url: await eP(e.blob) }
	}))));
	let a = _N({
		"Content-Type": "application/json",
		...e.apiKey ? { Authorization: `Bearer ${e.apiKey}` } : {}
	}, e);
	return {
		url: vN(tP(e), "images"),
		init: rP(a, mN(i, gN(e)))
	};
}
function cP(e, t) {
	let n = wN(e, t.prompt), r = (e.negative ?? "").trim(), [i, a] = EN[t.ratio ?? "3:4"], o = {
		params_version: 3,
		width: i,
		height: a,
		scale: 5,
		sampler: "k_euler_ancestral",
		steps: 28,
		n_samples: 1,
		ucPreset: 0,
		qualityToggle: !0,
		sm: !1,
		sm_dyn: !1,
		dynamic_thresholding: !1,
		cfg_rescale: 0,
		noise_schedule: "karras",
		legacy: !1,
		legacy_v3_extend: !1,
		add_original_image: !0,
		use_coords: !1,
		seed: Math.floor(Math.random() * 0xffffffff),
		characterPrompts: [],
		v4_prompt: {
			caption: {
				base_caption: n,
				char_captions: []
			},
			use_coords: !1,
			use_order: !0
		},
		v4_negative_prompt: {
			caption: {
				base_caption: r,
				char_captions: []
			},
			legacy_uc: !1
		},
		negative_prompt: r,
		deliberate_euler_ancestral_bug: !1,
		prefer_brownian: !0
	}, s = _N({
		"Content-Type": "application/json",
		...e.apiKey ? { Authorization: `Bearer ${e.apiKey}` } : {}
	}, e), c = mN({
		input: n,
		model: nP(e),
		action: "generate",
		parameters: o
	}, gN(e));
	return {
		url: vN(tP(e), "ai/generate-image"),
		init: rP(s, c)
	};
}
async function lP(e, t) {
	switch (e.api) {
		case "openai": return iP(e, t);
		case "gemini": return oP(e, t);
		case "novelai": return cP(e, {
			...t,
			refs: []
		});
		case "openrouter": return sP(e, t);
	}
}
function uP(e) {
	let t = [], n = (e, r = "") => {
		if (!e || typeof e != "object" || r === "input" || r === "contents") return;
		if (Array.isArray(e)) {
			e.forEach((e) => n(e));
			return;
		}
		let i = e, a = i.inlineData ?? i.inline_data;
		if (a && typeof a.data == "string") t.push({
			mime: String(a.mimeType ?? a.mime_type ?? "image/png"),
			data: a.data
		});
		else if (i.type === "image" && typeof i.data == "string") t.push({
			mime: String(i.mime_type ?? i.mimeType ?? "image/png"),
			data: i.data
		});
		else for (let [e, t] of Object.entries(i)) n(t, e);
	}, r = e?.steps;
	Array.isArray(r) && r.filter((e) => e.type === "model_output").forEach((e) => n(e.content)), t.length || n(e);
	let i = /* @__PURE__ */ new Set();
	return t.filter((e) => !i.has(e.data) && (i.add(e.data), !0));
}
function dP(e) {
	let t = [], n = (e, r = "") => {
		if (!e || typeof e != "object" || r === "input" || r === "contents") return;
		if (Array.isArray(e)) {
			e.forEach((e) => n(e));
			return;
		}
		let i = e;
		typeof i.text == "string" && !i.thought && t.push(i.text);
		for (let [e, t] of Object.entries(i)) e !== "text" && n(t, e);
	};
	n(e);
	let r = e?.promptFeedback?.blockReason ?? e?.candidates?.[0]?.finishReason;
	return [t.join(" ").trim(), r && r !== "STOP" ? r : ""].filter(Boolean).join(" · ");
}
var fP = (e, t = "image/png") => new Blob([e], { type: CN(e) ?? t });
async function pP(e, t, n) {
	if (e.api === "novelai") {
		let e = new Uint8Array(await t.arrayBuffer());
		return CN(e) ? [fP(e)] : (await SN(e)).filter((e) => CN(e.data)).map((e) => fP(e.data));
	}
	let r = await t.json();
	if (e.api === "gemini") {
		let e = uP(r).map((e) => eN(e.data, e.mime));
		if (!e.length) throw Error(dP(r) || "No image in the response");
		return e;
	}
	let i = r?.data ?? [], a = [];
	for (let e of i) {
		let t = e.media_type || "image/png";
		if (e.b64_json) {
			let n = eN(e.b64_json, t);
			a.push(fP(new Uint8Array(await n.arrayBuffer()), t));
		} else e.url && a.push(await (await fN(await uN(e.url, { signal: n }))).blob());
	}
	if (!a.length) throw Error("No image in the response");
	return a;
}
async function mP(e, t, n) {
	let { url: r, init: i } = await lP(e, t);
	return pP(e, await fN(await uN(r, {
		...i,
		signal: n
	})), n);
}
// src/st/cards.ts
function hP() {
	let t = e(), n = t.characters ?? [], r = (e) => e ? {
		key: e,
		name: n.find((t) => t.avatar === e)?.name || e.replace(/\.[^.]+$/, "")
	} : null, i = [];
	return t.groupId ? i = (t.groups?.find((e) => e.id === t.groupId)?.members ?? []).map(r) : t.characterId !== void 0 && t.characterId !== null && t.characterId !== "" && (i = [r(n[Number(t.characterId)]?.avatar)]), i.filter((e) => !!e);
}
function gP(e, t = hP()) {
	return !e || t.some((t) => t.key === e);
}
// src/media/image/refs.ts
function _P(e) {
	let t = new Set(e.map((e) => e.id)), n = 1;
	for (; t.has(`ref${n}`);) n++;
	return `ref${n}`;
}
async function vP() {
	await CM("ref:", new Set(sM().image.connections.flatMap((e) => e.refs.map((e) => e.blob)))).catch((e) => console.warn("[AP] media gc failed", e));
}
function yP(e, t = hP()) {
	return e.refs.filter((e) => gP(e.card, t));
}
// src/ui/state.ts
var bP = /* @__PURE__ */ yi({
	chatRev: 0,
	presetId: null,
	panelOpen: !1,
	tab: "presets",
	storylineFocus: null
}), xP = () => {
	bP.chatRev++;
}, SP = () => {
	bP.presetId = x5();
}, CP = G(() => bP.presetId ? o8(bP.presetId) : void 0), wP = G(() => {
	let e = CP.value;
	if (!e) return { config: "" };
	let t = r5(e), n = t.active.ref;
	return { config: n.kind === "saved" ? t.saved.find((e) => e.id === n.id)?.name ?? "" : bb(e, "configurations", n.id, "name", e.configurations.find((e) => e.id === n.id)?.name ?? n.id) };
});
function TP(t) {
	return bP.chatRev, e().chat[t];
}
function EP(e) {
	return cx(TP(e));
}
function eF(e) {
	bP.storylineFocus = e, tF("storylines");
}
function tF(e) {
	e && (bP.tab = e), bP.panelOpen = !0;
}
// src/app/images.ts
var nF = /* @__PURE__ */ yi(/* @__PURE__ */ new Map()), rF = (e, t, n) => `${e}:${t}:${n}`;
function iF() {
	let e = sM().image;
	return e.enabled ? dM(e) : void 0;
}
function aF() {
	let e = sM().image, t = iF();
	if (!t) return {
		vars: { ...fg },
		refs: []
	};
	let n = aM(t.api) ? yP(t).map((e) => ({
		id: e.id,
		description: e.description
	})) : [];
	return {
		vars: {
			on: !0,
			auto: e.auto,
			api: t.api,
			prompt: t.promptType,
			style: !!t.style.trim(),
			sfw: t.nsfwBlock,
			refs: n.length > 0
		},
		refs: n
	};
}
var oF = (e) => e?.image ? Object.values(e.structures).filter((e) => e.kind === "image") : [], sF = (e, t) => yg(e?.structures?.[t])?.images ?? [], cF = [
	"prompt",
	"refs",
	"ratio",
	"caption"
];
function lF(e, t, n) {
	let r = sF(e, t)[n];
	if (!r) return;
	let i = e?.images?.[t]?.[n], a = {
		prompt: i?.prompt ?? r.prompt,
		refs: i?.refs ?? r.refs,
		ratio: i?.ratio ?? r.ratio,
		caption: i?.caption ?? r.caption
	};
	return a.refs?.length || delete a.refs, a.ratio || delete a.ratio, a.caption || delete a.caption, a;
}
var uF = (e, t, n) => cF.some((r) => e?.images?.[t]?.[n]?.[r] !== void 0);
function dF(t, n) {
	let r = e().chat, i = (e) => {
		let n = r[e];
		if (!n || n.is_user) return null;
		if (cx(n)?.genId === t) return {
			mesId: e,
			swipe: null
		};
		let i = n.swipe_info?.findIndex((e) => e?.extra?.advanced_preset?.genId === t) ?? -1;
		return i >= 0 && i !== (n.swipe_id ?? 0) ? {
			mesId: e,
			swipe: i
		} : null;
	}, a = i(n);
	if (a) return a;
	for (let e = r.length - 1; e >= 0; e--) {
		let t = i(e);
		if (t) return t;
	}
	return null;
}
async function fF(t, n, r) {
	let i = dF(t, n);
	if (!i) return !1;
	let a = e().chat[i.mesId];
	if (i.swipe === null) {
		let e = cx(a), t = structuredClone(e.images ?? {});
		r(t), lx(i.mesId, {
			...e,
			images: t
		});
	} else {
		let e = a.swipe_info[i.swipe].extra[sx], t = structuredClone(e.images ?? {});
		r(t), e.images = t;
	}
	return xP(), await e().saveChat(), !0;
}
var pF = (e, t, n) => {
	let r = e[t] ??= [];
	for (let e = r.length; e <= n; e++) r[e] = { keys: [] };
	return r[n];
};
async function mF(e, t) {
	if (!aM(e.api) || !t?.length) return [];
	let n = yP(e), r = [];
	for (let e of t) {
		let t = n.find((t) => t.id === e), i = t && await yM(t.blob);
		t && i && r.push({
			id: t.id,
			description: t.description,
			blob: i
		});
	}
	return r;
}
var hF = class extends Error {
	constructor() {
		super("No image connection"), this.name = "NoImageConnection";
	}
};
async function gF(t, n, r) {
	let i = cx(e().chat[t]);
	if (!i) return;
	let a = rF(i.genId, n, r);
	if (nF.get(a)?.status === "running") return;
	let o = new AbortController();
	nF.set(a, {
		status: "running",
		abort: o
	});
	try {
		let e = iF();
		if (!e) throw new hF();
		let s = lF(i, n, r);
		if (!s?.prompt.trim()) return;
		let c = await mP(e, {
			prompt: s.prompt,
			ratio: s.ratio,
			refs: await mF(e, s.refs)
		}, o.signal), l = [];
		for (let e of c) l.push(await vM(e, { prefix: "img:" }));
		if (!await fF(i.genId, t, (e) => {
			let t = pF(e, n, r);
			t.keys.push(...l), t.shown = t.keys.length - 1;
		})) for (let e of l) xM(e);
		nF.delete(a);
	} catch (e) {
		o.signal.aborted ? nF.delete(a) : (nF.set(a, {
			status: "error",
			error: e
		}), console.warn("[AP] image generation failed", e));
	} finally {
		nF.get(a)?.status === "running" && nF.delete(a);
	}
}
function _F(e, t, n) {
	let r = nF.get(rF(e, t, n));
	r?.status === "running" ? r.abort.abort() : nF.delete(rF(e, t, n));
}
var vF = (e, t) => {
	let n = e ?? [], r = t ?? [];
	return n.length === r.length && n.every((e) => r.includes(e));
};
async function yF(t, n, r, i) {
	let a = cx(e().chat[t]);
	if (!a) return;
	let o = sF(a, n)[r];
	o && await fF(a.genId, t, (e) => {
		let t = pF(e, n, r);
		for (let e of cF) delete t[e];
		i && (i.prompt !== void 0 && i.prompt.trim() && i.prompt.trim() !== o.prompt.trim() && (t.prompt = i.prompt.trim()), i.refs !== void 0 && !vF(i.refs, o.refs) && (t.refs = [...i.refs]), i.ratio !== void 0 && i.ratio !== o.ratio && (t.ratio = i.ratio), i.caption !== void 0 && i.caption.trim() !== (o.caption ?? "").trim() && (t.caption = i.caption.trim()));
	});
}
async function bF(t, n, r, i) {
	let a = cx(e().chat[t]);
	a && await fF(a.genId, t, (e) => {
		pF(e, n, r).shown = i;
	});
}
async function xF(t, n, r, i) {
	let a = cx(e().chat[t]);
	a && (await fF(a.genId, t, (e) => {
		let t = pF(e, n, r), a = t.keys.indexOf(i);
		a < 0 || (t.keys.splice(a, 1), t.shown !== void 0 && t.shown >= a && (t.shown = Math.max(0, t.shown - 1)));
	}), await xM(i));
}
async function SF(t) {
	let n = sM().image;
	if (!n.enabled || !n.auto || !iF()) return;
	let r = cx(e().chat[t]);
	if (r && r.origin === "story") for (let e of oF(o8(r.presetId))) {
		let n = sF(r, e.id);
		for (let i = 0; i < n.length; i++) {
			if (r.images?.[e.id]?.[i]?.keys.length) continue;
			let n = dF(r.genId, t);
			if (!n || n.swipe !== null) return;
			await gF(n.mesId, e.id, i);
		}
	}
}
// src/app/receive.ts
var CF = 6e5, wF = /* @__PURE__ */ new Set(["impersonate", "quiet"]);
async function TF(t, n) {
	let r = EA.pending;
	if (!r || Date.now() - r.at > CF || wF.has(n ?? "")) return;
	let i = e().chat[t];
	if (!i || i.is_user) return;
	EA.pending = null;
	let { outcome: a } = r;
	if (a.content && i.mes !== a.content && (i.mes = a.content, Array.isArray(i.swipes) && (i.swipes[i.swipe_id ?? 0] = a.content)), lx(t, a.sidecar), r.ctx.storylines) {
		let e = r.ctx.structures.find((e) => e.kind === "storyline");
		await Cj(t, r.ctx.storylines, e ? a.sidecar.structures?.[e.id] : void 0);
	}
	a.global?.length && function(e, t) {
		for (let n of t) hx(e, n.id) < 0 && Sx(e, n.op, n.key, n.content, "model", n.id);
	}(r5(r.ctx.preset), a.global), nM(), yA.current?.genId === r.ctx.id && SA(yA.current, t), e().updateMessageBlock(t, i), await e().saveChat(), await e().eventSource.emit("advanced_preset_message_updated", t), SF(t);
}
// src/app/annotations.ts
var EF = /* @__PURE__ */ new Set();
function eI(e) {
	for (let t of EF) try {
		t(e);
	} catch (e) {
		console.error("[AP] annotations listener failed", e);
	}
}
function tI(t) {
	let n = e().chat[t], r = cx(n)?.annotations;
	return !n || !r?.length ? [] : og(n.mes, r).annotations;
}
function nI(t) {
	let n = e().chat[t], r = cx(n);
	if (!n || !r?.annotations?.length) return !1;
	let i = og(n.mes, r.annotations);
	return i.changed ? (lx(t, {
		...r,
		annotations: i.annotations
	}), !0) : !1;
}
function rI() {
	let { eventSource: t, eventTypes: n } = e(), r = (t) => {
		let n = Number(t);
		Number.isNaN(n) || (nI(n) && e().saveChat(), eI(n));
	};
	for (let e of [n.MESSAGE_EDITED, n.MESSAGE_UPDATED]) e && t.on(e, r);
	for (let e of [n.MESSAGE_SWIPED, "advanced_preset_message_updated"]) e && t.on(e, (e) => eI(Number(e)));
}
var iI = {
	get: (e) => tI(e).filter((e) => !e.orphan).map((e) => ({ ...e })),
	on(e, t) {
		if (e !== "change") throw Error(`unknown event ${String(e)}`);
		return EF.add(t), () => EF.delete(t);
	}
}, aI = /* @__PURE__ */ new Set();
function oI(e) {
	for (let t of aI) try {
		t(e);
	} catch (e) {
		console.error("[AP] speech listener failed", e);
	}
}
function sI(t) {
	let n = e().chat[t], r = cx(n)?.speech;
	return !n || !r?.length ? [] : t_(n.mes, r).spans;
}
function cI(t) {
	let n = e().chat[t], r = cx(n);
	if (!n || !r?.speech?.length) return !1;
	let i = t_(n.mes, r.speech);
	return i.changed ? (lx(t, {
		...r,
		speech: i.spans
	}), !0) : !1;
}
function lI() {
	let { eventSource: t, eventTypes: n } = e(), r = (t) => {
		let n = Number(t);
		Number.isNaN(n) || (cI(n) && e().saveChat(), oI(n));
	};
	for (let e of [n.MESSAGE_EDITED, n.MESSAGE_UPDATED]) e && t.on(e, r);
	for (let e of [n.MESSAGE_SWIPED, "advanced_preset_message_updated"]) e && t.on(e, (e) => oI(Number(e)));
}
var uI = {
	get: (e) => sI(e).filter((e) => !e.orphan).map((e) => ({ ...e })),
	on(e, t) {
		if (e !== "change") throw Error(`unknown event ${String(e)}`);
		return aI.add(t), () => aI.delete(t);
	}
}, dI = (e) => !!e?.image, fI = (e) => !!e?.speech, pI = (e) => dI(e) || fI(e);
// src/ui/media/errors.ts
function mI(e) {
	return e instanceof tN ? q(`media.error.proxy.${e.issue}`) : e instanceof nN ? e.message : e instanceof Error && e.name === "NoImageConnection" ? q("media.error.noConnection") : e instanceof TypeError ? q("media.error.network") : e instanceof hN ? q("media.error.body", { error: e.message }) : e instanceof Error ? e.message : String(e);
}
// src/media/speech/clip.ts
var hI = class e {
	chunks = [];
	state = "loading";
	error = null;
	sampleRate = 24e3;
	waiters = [];
	ctrl = new AbortController();
	done;
	constructor(e, t) {
		this.done = (async () => {
			try {
				let t = await e(this.ctrl.signal);
				this.sampleRate = t.sampleRate;
				for await (let e of t.chunks) this.chunks.push(e), this.wake();
				if (!this.bytes()) throw Error("The provider returned no audio.");
				this.state = "ready";
			} catch (e) {
				this.state = "error", this.error = e;
			}
			this.wake(), t?.(this);
		})();
	}
	static of(t, n) {
		return new e(async () => ({
			sampleRate: n,
			chunks: (async function* () {
				yield t;
			})()
		}));
	}
	wake() {
		let e = this.waiters;
		this.waiters = [];
		for (let t of e) t();
	}
	bytes() {
		return this.chunks.reduce((e, t) => e + t.length, 0);
	}
	pcm() {
		let e = new Uint8Array(this.bytes()), t = 0;
		for (let n of this.chunks) e.set(n, t), t += n.length;
		return e;
	}
	async *read() {
		let e = 0;
		for (;;) {
			for (; e < this.chunks.length;) yield this.chunks[e++];
			if (this.state === "error") throw this.error;
			if (this.state === "ready") return;
			await new Promise((e) => this.waiters.push(e));
		}
	}
	abort() {
		this.state === "loading" && this.ctrl.abort();
	}
}, gI = null;
function _I() {
	return gI && gI.state !== "closed" || (gI = new AudioContext()), gI;
}
var vI = class {
	carry = null;
	push(e) {
		let t = this.carry === null ? 0 : 1, n = e.length + t >> 1, r = new Float32Array(n), i = 0, a = 0;
		for (this.carry !== null && e.length && (r[a++] = yI(this.carry | e[0] << 8), i = 1, this.carry = null); i + 1 < e.length; i += 2) r[a++] = yI(e[i] | e[i + 1] << 8);
		return i < e.length && (this.carry = e[i]), a === n ? r : r.subarray(0, a);
	}
}, yI = (e) => (e & 32768 ? e - 65536 : e) / 32768, bI = .15, xI = 1.2, SI = class {
	clip;
	sources = /* @__PURE__ */ new Set();
	stopped = !1;
	scheduled = 0;
	constructor(e) {
		this.clip = e;
	}
	async run() {
		let e = _I();
		e.state === "suspended" && await e.resume().catch(() => void 0);
		let t = this.clip.sampleRate, n = new vI(), r = [], i = 0, a = 0, o = bI, s = !1, c = null, l = () => {
			if (!i || this.stopped) return;
			let n = e.createBuffer(1, i, t), l = n.getChannelData(0), u = 0;
			for (let e of r) l.set(e, u), u += e.length;
			r = [], i = 0;
			let d = e.createBufferSource();
			d.buffer = n, d.connect(e.destination), s && a < e.currentTime && (o = Math.min(o * 2, xI)), s = !0, a = Math.max(a, e.currentTime + .05), d.start(a), a += n.duration, this.scheduled += n.duration, this.sources.add(d), d.onended = () => this.sources.delete(d), c = d;
		};
		for await (let e of this.clip.read()) {
			if (this.stopped) return;
			let a = n.push(e);
			a.length && (r.push(a), (i += a.length) >= t * o && l());
		}
		l();
		let u = c;
		u && !this.stopped && await new Promise((e) => {
			let t = () => e();
			if (!this.sources.has(u)) return t();
			u.addEventListener("ended", t, { once: !0 }), this.onStop = t;
		});
	}
	onStop = null;
	stop() {
		this.stopped = !0;
		for (let e of this.sources) try {
			e.stop();
		} catch {}
		this.sources.clear(), this.onStop?.();
	}
};
async function CI() {
	gI?.state === "running" && await gI.suspend();
}
async function wI() {
	gI?.state === "suspended" && await gI.resume();
}
// src/media/speech/util.ts
var TI = class extends Error {
	status;
	constructor(e, t) {
		super(e), this.status = t, this.name = "SpeechError";
	}
}, EI = (e, t) => e.baseUrl.trim() || t, eL = (e, t) => mN(t, gN(e));
function tL(e, t) {
	let n = {}, r = (e, t) => {
		for (let t of Object.keys(n)) t.toLowerCase() === e.toLowerCase() && delete n[t];
		t !== "" && (n[e] = t);
	};
	for (let [e, n] of Object.entries(t)) r(e, n);
	for (let [t, n] of Object.entries(e.headers ?? {})) t.trim() && r(t.trim(), n);
	return n;
}
async function* nL(e, t) {
	if (!e.body) {
		yield new Uint8Array(await e.arrayBuffer());
		return;
	}
	let n = e.body.getReader(), r = () => n.cancel().catch(() => void 0);
	t?.addEventListener("abort", r, { once: !0 });
	try {
		for (;;) {
			let { done: e, value: r } = await n.read();
			if (t?.aborted) throw new DOMException("Aborted", "AbortError");
			if (e) break;
			r?.length && (yield r);
		}
	} finally {
		t?.removeEventListener("abort", r);
	}
}
function rL(e, t) {
	if (!e.body) throw new TI("Empty response.");
	return _A(e.body, t);
}
function iL(e) {
	let t = atob(e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
function aL(e) {
	let t = e.length >> 1, n = new Uint8Array(t);
	for (let r = 0; r < t; r++) n[r] = parseInt(e.substr(r * 2, 2), 16);
	return n;
}
async function* oL(e) {
	let t = /* @__PURE__ */ new Uint8Array(), n = !1;
	for await (let r of e) {
		if (n) {
			yield r;
			continue;
		}
		let e = new Uint8Array(t.length + r.length);
		if (e.set(t), e.set(r, t.length), (t = e).length < 12) continue;
		let i = String.fromCharCode(...t.subarray(0, 4)) + String.fromCharCode(...t.subarray(8, 12)) === "RIFFWAVE" ? sL(t) : 0;
		i < 0 || (n = !0, t.length > i && (yield t.subarray(i)));
	}
	!n && t.length && (yield t);
}
function sL(e) {
	let t = 12;
	for (; t + 8 <= e.length;) {
		let n = String.fromCharCode(...e.subarray(t, t + 4)), r = e[t + 4] | e[t + 5] << 8 | e[t + 6] << 16 | e[t + 7] << 24;
		if (n === "data") return t + 8;
		t += 8 + r + (r & 1);
	}
	return -1;
}
// src/media/speech/providers/deepseek.ts
var cL = {
	api: "deepseek",
	defaults: {
		baseUrl: "https://api.deepseek.com/v1",
		model: ""
	},
	models: [],
	voices: [{
		id: "stella",
		name: "Stella",
		description: "海星"
	}, {
		id: "tide",
		name: "Tide",
		description: "暗潮"
	}],
	format: "",
	tags: null,
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		if (r?.kind === "clone") throw new TI("DeepSeek does not support voice cloning.");
		let a = eL(t, {
			text: n,
			voice_id: r?.id ?? this.voices[0].id,
			format: "pcm"
		});
		return {
			sampleRate: 24e3,
			chunks: oL(nL(await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "tools/tts"), {
				method: "POST",
				headers: tL(t, {
					"Content-Type": "application/json",
					Authorization: `Bearer ${t.apiKey}`
				}),
				body: JSON.stringify(a),
				signal: i
			})), i))
		};
	}
}, lL = 24e3, uL = [
	["JBFqnCBsd6RMkjVDRZzb", "George"],
	["21m00Tcm4TlvDq8ikWAM", "Rachel"],
	["EXAVITQu4vr4xnSDxMaL", "Sarah"],
	["pNInz6obpgDQGcFmaJgB", "Adam"],
	["nPczCjzI2devNBz1zQrb", "Brian"],
	["pFZP5JQG7iQjIQuC4Bku", "Lily"],
	["IKne3meq5aSn9XLyUdCD", "Charlie"],
	["XB0fDUnXU5powFXDhCwa", "Charlotte"]
], dL = (e) => ({ "xi-api-key": e }), fL = {
	api: "elevenlabs",
	defaults: {
		baseUrl: "https://api.elevenlabs.io",
		model: "eleven_v3"
	},
	models: [
		"eleven_v3",
		"eleven_v4",
		"eleven_v4_turbo",
		"eleven_multilingual_v2",
		"eleven_flash_v2_5"
	],
	voices: uL.map(([e, t]) => ({
		id: e,
		name: t
	})),
	format: "Inside a speech tag you may add ElevenLabs audio tags in square brackets right before the words they affect: emotions such as [excited] [sad] [angry] [nervous] [sarcastic] [curious], delivery such as [whispers] [shouts] [softly], and sounds such as [laughs] [sighs] [gasps] [crying] [clears throat]; use [pause] or an ellipsis for a pause. Example: <speech character=\"Mia\">[whispers] Don't move. [pause] Something is out there.</speech>",
	tags: /\[[^[\]\n]{1,60}\]/g,
	clone: { text: "none" },
	async search(e, t, n, r) {
		let i = EI(t, this.defaults.baseUrl), a = tL(t, dL(t.apiKey)), o = n.trim(), s = new URL(vN(i, "v2/voices"));
		s.searchParams.set("page_size", "30"), o && s.searchParams.set("search", o);
		let c = new URL(vN(i, "v1/shared-voices"));
		c.searchParams.set("page_size", "30"), o && c.searchParams.set("search", o);
		let l = async (t) => (await (await fN(await e.fetch(t.toString(), {
			headers: a,
			signal: r
		}))).json()).voices ?? [], [u, d] = await Promise.all([l(s), l(c).catch(() => [])]), f = new Set(u.map((e) => e.voice_id));
		return [...u, ...d.filter((e) => !f.has(e.voice_id))].map((e) => ({
			id: e.voice_id,
			name: e.name || e.voice_id,
			description: e.description || void 0,
			preview: e.preview_url || void 0,
			owner: e.public_owner_id || void 0
		}));
	},
	async adopt(e, t, n, r) {
		if (!n.owner) return n.id;
		let i = vN(EI(t, this.defaults.baseUrl), `v1/voices/add/${encodeURIComponent(n.owner)}/${encodeURIComponent(n.id)}`), a = await e.fetch(i, {
			method: "POST",
			headers: tL(t, {
				...dL(t.apiKey),
				"Content-Type": "application/json"
			}),
			body: JSON.stringify({ new_name: n.name }),
			signal: r
		});
		return a.status === 400 || a.status === 409 ? n.id : (await (await fN(a)).json()).voice_id || n.id;
	},
	async createClone(e, t, n, r) {
		let i = await e.blob(n.audio);
		if (!i) throw new TI("Reference audio is missing.");
		let a = new FormData();
		a.append("name", `AP ${n.audio.slice(-8)}`), a.append("files", i, "reference");
		let o = (await (await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "v1/voices/add"), {
			method: "POST",
			headers: tL(t, dL(t.apiKey)),
			body: a,
			signal: r
		}))).json()).voice_id;
		if (!o) throw new TI("No voice id returned.");
		return o;
	},
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		let a = r?.kind === "voice" ? r.id : r?.id;
		if (r?.kind === "clone" && !a) throw new TI("The cloned voice has not been created.");
		let o = new URL(vN(EI(t, this.defaults.baseUrl), `v1/text-to-speech/${encodeURIComponent(a || uL[0][0])}/stream`));
		o.searchParams.set("output_format", `pcm_${lL}`);
		let s = eL(t, {
			text: n,
			model_id: t.model || this.defaults.model
		});
		return {
			sampleRate: lL,
			chunks: nL(await fN(await e.fetch(o.toString(), {
				method: "POST",
				headers: tL(t, {
					...dL(t.apiKey),
					"Content-Type": "application/json"
				}),
				body: JSON.stringify(s),
				signal: i
			})), i)
		};
	}
};
// src/media/speech/msgpack.ts
function pL(e) {
	let t = [], n = (e) => {
		t.push(e & 255);
	}, r = (e) => {
		n(e >> 8), n(e);
	}, i = (e) => {
		n(e >>> 24), n(e >>> 16), n(e >>> 8), n(e);
	}, a = (e) => {
		for (let n = 0; n < e.length; n++) t.push(e[n]);
	}, o = (e) => {
		if (e == null) return n(192);
		if (e === !1) return n(194);
		if (e === !0) return n(195);
		if (typeof e == "number") {
			if (Number.isInteger(e) && e >= 0 && e < 2 ** 32) return e < 128 ? n(e) : e < 256 ? (n(204), n(e)) : e < 65536 ? (n(205), r(e)) : (n(206), i(e));
			if (Number.isInteger(e) && e < 0 && e >= -(2 ** 31)) return e >= -32 ? n(e) : (n(210), i(e));
			let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8));
			return t.setFloat64(0, e), n(203), a(new Uint8Array(t.buffer));
		}
		if (typeof e == "string") {
			let t = new TextEncoder().encode(e);
			return t.length < 32 ? n(160 | t.length) : t.length < 256 ? (n(217), n(t.length)) : t.length < 65536 ? (n(218), r(t.length)) : (n(219), i(t.length)), a(t);
		}
		if (e instanceof Uint8Array) return e.length < 256 ? (n(196), n(e.length)) : e.length < 65536 ? (n(197), r(e.length)) : (n(198), i(e.length)), a(e);
		if (Array.isArray(e)) {
			e.length < 16 ? n(144 | e.length) : e.length < 65536 ? (n(220), r(e.length)) : (n(221), i(e.length));
			for (let t of e) o(t);
			return;
		}
		let t = Object.entries(e).filter(([, e]) => e !== void 0);
		t.length < 16 ? n(128 | t.length) : t.length < 65536 ? (n(222), r(t.length)) : (n(223), i(t.length));
		for (let [e, n] of t) o(e), o(n);
	};
	return o(e), new Uint8Array(t);
}
// src/media/speech/providers/fish.ts
var mL = 24e3, hL = {
	api: "fish",
	defaults: {
		baseUrl: "https://api.fish.audio",
		model: "s2.1-pro"
	},
	models: [
		"s2.1-pro",
		"s2.1-pro-free",
		"s2-pro",
		"drama-3",
		"s3-pro"
	],
	voices: [],
	format: "Inside a speech tag you may add Fish Audio delivery cues in square brackets right before the words they affect: emotions such as [happy] [sad] [angry] [nervous] [sarcastic], tones such as [whispering] [shouting] [soft tone], sounds such as [laughing] [sighing] [gasping] [sobbing], pauses [break] [long-break], or a short free-form direction like [quietly, voice trembling]. Example: <speech character=\"Mia\">[whispering] Don't move. [break] Something is out there.</speech>",
	tags: /\[[^[\]\n]{1,60}\]/g,
	clone: { text: "optional" },
	async search(e, t, n, r) {
		let i = new URL(vN(EI(t, this.defaults.baseUrl), "model"));
		return i.searchParams.set("page_size", "20"), n.trim() && i.searchParams.set("title", n.trim()), ((await (await fN(await e.fetch(i.toString(), {
			headers: tL(t, t.apiKey ? { Authorization: `Bearer ${t.apiKey}` } : {}),
			signal: r
		}))).json()).items ?? []).map((e) => ({
			id: e._id,
			name: e.title?.trim() || e._id,
			description: e.description || void 0,
			preview: e.samples?.[0]?.audio || void 0
		}));
	},
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		let a = {
			text: n,
			format: "pcm",
			sample_rate: mL,
			latency: "balanced"
		};
		r?.kind === "voice" && (a.reference_id = r.id);
		let o = eL(t, a), s = {
			Authorization: `Bearer ${t.apiKey}`,
			model: t.model || this.defaults.model
		}, c;
		if (r?.kind === "clone") {
			let t = await e.blob(r.audio);
			if (!t) throw new TI("Reference audio is missing.");
			let n = {
				audio: new Uint8Array(await t.arrayBuffer()),
				text: r.text ?? ""
			};
			c = pL({
				...o,
				references: [n]
			}), s["Content-Type"] = "application/msgpack";
		} else c = JSON.stringify(o), s["Content-Type"] = "application/json";
		let l = await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "v1/tts"), {
			method: "POST",
			headers: tL(t, s),
			body: c,
			signal: i
		}));
		return {
			sampleRate: Number(o.sample_rate) || mL,
			chunks: nL(l, i)
		};
	}
}, gL = [
	["Kore", "Firm"],
	["Puck", "Upbeat"],
	["Zephyr", "Bright"],
	["Charon", "Informative"],
	["Fenrir", "Excitable"],
	["Leda", "Youthful"],
	["Orus", "Firm"],
	["Aoede", "Breezy"],
	["Callirrhoe", "Easy-going"],
	["Autonoe", "Bright"],
	["Enceladus", "Breathy"],
	["Iapetus", "Clear"],
	["Umbriel", "Easy-going"],
	["Algieba", "Smooth"],
	["Despina", "Smooth"],
	["Erinome", "Clear"],
	["Algenib", "Gravelly"],
	["Rasalgethi", "Informative"],
	["Laomedeia", "Upbeat"],
	["Achernar", "Soft"],
	["Alnilam", "Firm"],
	["Schedar", "Even"],
	["Gacrux", "Mature"],
	["Pulcherrima", "Forward"],
	["Achird", "Friendly"],
	["Zubenelgenubi", "Casual"],
	["Vindemiatrix", "Gentle"],
	["Sadachbia", "Lively"],
	["Sadaltager", "Knowledgeable"],
	["Sulafat", "Warm"]
], _L = /* @__PURE__ */ "argh.breath.heavy breath.exhales.cackle.cheer.chuckle.chuckles.cough.cry.gasp.giggle.groan.growl.grunt.grr.hiss.laugh.laughter.moan.pant.pff.phew.scream.shout.shriek.sigh.sighs.sneeze.snicker.snort.sob.throat-clearing.tsk.whimper.whispers.whispering.yawn.short pause.long pause".split("."), vL = (e) => tL(e, {
	"Content-Type": "application/json",
	"x-goog-api-key": e.apiKey
});
function yL(e) {
	if (!e) return gL[0][0];
	if (e.kind === "voice" || e.id) return e.id;
	throw new TI("The replicated voice has not been created yet.");
}
var bL = {
	api: "gemini",
	defaults: {
		baseUrl: "https://generativelanguage.googleapis.com/v1beta",
		model: "gemini-3.8-flash-tts"
	},
	models: ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"],
	voices: gL.map(([e, t]) => ({
		id: e,
		name: e,
		description: t
	})),
	format: "Inside a speech tag you may add vocal sounds and pauses in angle brackets exactly where they happen: <sigh> <laugh> <chuckle> <giggle> <gasp> <cough> <breath> <sob> <yawn> <whispering> <short pause> <long pause>. Use these English tags in any language. Example: Wait... <short pause> did you hear that? <gasp>",
	tags: RegExp(`<(?:${_L.join("|")})>`, "gi"),
	clone: {
		text: "none",
		consent: !0
	},
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		let a = eL(t, {
			model: t.model || this.defaults.model,
			input: [{
				type: "user_input",
				content: [{
					type: "text",
					text: n
				}]
			}],
			response_format: {
				type: "audio",
				mime_type: "audio/l16",
				sample_rate: 24e3
			},
			generation_config: { speech_config: [{ voice: yL(r) }] },
			stream: !0
		}), o = await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "interactions"), {
			method: "POST",
			headers: vL(t),
			body: JSON.stringify(a),
			signal: i
		}));
		return {
			sampleRate: Number(a.response_format?.sample_rate) || 24e3,
			chunks: oL(xL(o, i))
		};
	},
	async createClone(e, t, n, r) {
		let [i, a] = await Promise.all([e.blob(n.audio), n.consent ? e.blob(n.consent) : void 0]);
		if (!i) throw new TI("Reference audio not found.");
		if (!a) throw new TI("Gemini voice replication needs a consent recording.");
		let o = async (e) => ({
			mime_type: e.type.split(";")[0].trim() || "audio/wav",
			data: await EM(e)
		}), s = await (await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "voices"), {
			method: "POST",
			headers: vL(t),
			body: JSON.stringify({
				store: !0,
				voice: {
					model: t.model || this.defaults.model,
					type: "replicated",
					display_name: `Advanced Preset ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`,
					replicated: {
						source_audio: await o(i),
						consent_audio: await o(a)
					}
				}
			}),
			signal: r
		}))).json(), c = s.id ?? s.voice?.id ?? s.key ?? s.voice?.key ?? s.name?.replace(/^voices\//, "");
		if (!c) throw new TI("Gemini did not return a voice id.");
		return c;
	},
	async search(e, t, n, r) {
		let i = new URL(vN(EI(t, this.defaults.baseUrl), "voices"));
		return n.trim() && i.searchParams.set("search", n.trim()), i.searchParams.set("page_size", "100"), ((await (await fN(await e.fetch(i.toString(), {
			method: "GET",
			headers: tL(t, { "x-goog-api-key": t.apiKey }),
			signal: r
		}))).json()).voices ?? []).flatMap((e) => {
			let t = e.id ?? e.name?.replace(/^voices\//, "");
			if (!t) return [];
			let n = [e.language_code, e.accent].filter(Boolean).join(", ");
			return [{
				id: t,
				name: e.display_name || t,
				description: [n && `(${n})`, e.description].filter(Boolean).join(" ") || void 0
			}];
		});
	}
};
async function* xL(e, t) {
	if (/json/i.test(e.headers.get("content-type") ?? "")) {
		let t = ((await e.json()).steps ?? []).flatMap((e) => e.content ?? []).filter((e) => e.type === "audio" && e.data);
		if (!t.length) throw new TI("Gemini returned no audio.");
		yield iL(t[t.length - 1].data);
		return;
	}
	let n = !1;
	for await (let r of rL(e, t)) {
		if (r === "[DONE]") break;
		let e = JSON.parse(r);
		if (e.event_type === "error" || e.error) throw new TI(`Gemini: ${e.error?.message ?? "stream error"}`);
		e.event_type === "step.delta" && e.delta?.type === "audio" && e.delta.data && (n = !0, yield iL(e.delta.data));
	}
	if (!n) throw new TI("Gemini returned no audio.");
}
// src/media/speech/providers/minimax.ts
var SL = [
	"laughs",
	"chuckle",
	"coughs",
	"clear-throat",
	"groans",
	"breath",
	"pant",
	"inhale",
	"exhale",
	"gasps",
	"sniffs",
	"sighs",
	"snorts",
	"burps",
	"lip-smacking",
	"humming",
	"hissing",
	"emm",
	"sneezes"
], CL = [
	{
		id: "English_expressive_narrator",
		name: "Expressive Narrator"
	},
	{
		id: "English_Graceful_Lady",
		name: "Graceful Lady"
	},
	{
		id: "English_Insightful_Speaker",
		name: "Insightful Speaker"
	},
	{
		id: "English_radiant_girl",
		name: "Radiant Girl"
	},
	{
		id: "English_Persuasive_Man",
		name: "Persuasive Man"
	},
	{
		id: "English_Lucky_Robot",
		name: "Lucky Robot"
	},
	{
		id: "Chinese (Mandarin)_Lyrical_Voice",
		name: "Lyrical Voice (Mandarin)"
	},
	{
		id: "Chinese (Mandarin)_Reliable_Executive",
		name: "Reliable Executive (Mandarin)"
	},
	{
		id: "Chinese (Mandarin)_News_Anchor",
		name: "News Anchor (Mandarin)"
	},
	{
		id: "Chinese (Mandarin)_HK_Flight_Attendant",
		name: "HK Flight Attendant (Mandarin)"
	},
	{
		id: "Japanese_Whisper_Belle",
		name: "Whisper Belle (Japanese)"
	},
	{
		id: "Cantonese_GentleLady",
		name: "Gentle Lady (Cantonese)"
	}
];
function wL(e) {
	let t = e?.base_resp?.status_code;
	if (t) throw new TI(`MiniMax ${t}: ${e.base_resp?.status_msg || "error"}`);
	return e;
}
var TL = (e, t = !0) => tL(e, {
	...t ? { "Content-Type": "application/json" } : {},
	Authorization: `Bearer ${e.apiKey}`
});
function EL(e) {
	if (!e) return CL[0].id;
	if (e.kind === "voice" || e.id) return e.id;
	throw new TI("The cloned voice has not been created yet.");
}
var eR = {
	"audio/mpeg": "mp3",
	"audio/mp3": "mp3",
	"audio/mp4": "m4a",
	"audio/x-m4a": "m4a",
	"audio/m4a": "m4a",
	"audio/wav": "wav",
	"audio/x-wav": "wav",
	"audio/wave": "wav"
}, tR = {
	api: "minimax",
	defaults: {
		baseUrl: "https://api.minimax.io/v1",
		model: "speech-2.8-hd"
	},
	models: [
		"speech-2.8-hd",
		"speech-2.8-turbo",
		"speech-2.6-hd",
		"speech-2.6-turbo",
		"speech-02-hd",
		"speech-02-turbo"
	],
	voices: CL,
	format: `Inside a speech tag you may add MiniMax voice tags: a pause as <#seconds#> between words (e.g. <#0.5#>), and interjections in parentheses: ${SL.map((e) => `(${e})`).join(" ")}. Example: (sighs) Fine.<#0.4#> Let's go.`,
	tags: RegExp(`<#\\d+(?:\\.\\d+)?#>|\\((?:${SL.join("|")})\\)`, "g"),
	clone: { text: "none" },
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		let a = eL(t, {
			model: t.model || this.defaults.model,
			text: n,
			stream: !0,
			stream_options: { exclude_aggregated_audio: !0 },
			language_boost: "auto",
			voice_setting: { voice_id: EL(r) },
			audio_setting: {
				format: "pcm",
				sample_rate: 24e3,
				channel: 1
			}
		}), o = await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "t2a_v2"), {
			method: "POST",
			headers: TL(t),
			body: JSON.stringify(a),
			signal: i
		}));
		return {
			sampleRate: Number(a.audio_setting?.sample_rate) || 24e3,
			chunks: nR(o, i)
		};
	},
	async createClone(e, t, n, r) {
		let i = await e.blob(n.audio);
		if (!i) throw new TI("Reference audio not found.");
		let a = EI(t, this.defaults.baseUrl), o = new FormData();
		o.append("purpose", "voice_clone"), o.append("file", i, `reference.${eR[i.type.split(";")[0].trim()] ?? "wav"}`);
		let s = await (await fN(await e.fetch(vN(a, "files/upload"), {
			method: "POST",
			headers: TL(t, !1),
			body: o,
			signal: r
		}))).text();
		wL(JSON.parse(s));
		let c = /"file_id"\s*:\s*"?(\d+)/.exec(s)?.[1];
		if (!c) throw new TI("MiniMax did not return a file id.");
		let l = `AP${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, u = JSON.stringify({
			file_id: 0,
			voice_id: l
		}).replace("\"file_id\":0", `"file_id":${c}`);
		return wL(await (await fN(await e.fetch(vN(a, "voice_clone"), {
			method: "POST",
			headers: TL(t),
			body: u,
			signal: r
		}))).json()), l;
	},
	async search(e, t, n, r) {
		let i = wL(await (await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "get_voice"), {
			method: "POST",
			headers: TL(t),
			body: JSON.stringify({ voice_type: "all" }),
			signal: r
		}))).json()), a = n.trim().toLowerCase();
		return [
			...i.voice_cloning ?? [],
			...i.voice_generation ?? [],
			...i.system_voice ?? []
		].filter((e) => !!e.voice_id).map((e) => ({
			id: e.voice_id,
			name: e.voice_name || e.voice_id,
			description: e.description?.filter(Boolean).join(" ") || void 0
		})).filter((e) => !a || `${e.id} ${e.name} ${e.description ?? ""}`.toLowerCase().includes(a));
	}
};
async function* nR(e, t) {
	if (/json/i.test(e.headers.get("content-type") ?? "")) {
		let t = wL(await e.json());
		t.data?.audio && (yield aL(t.data.audio));
		return;
	}
	let n = !1;
	for await (let r of rL(e, t)) {
		let e = wL(JSON.parse(r)), t = e.data?.audio;
		t && (e.data?.status === 2 && n || (n = !0, yield aL(t)));
	}
}
// src/media/speech/providers/openai.ts
var rR = [
	"marin",
	"cedar",
	"alloy",
	"ash",
	"ballad",
	"coral",
	"echo",
	"fable",
	"nova",
	"onyx",
	"sage",
	"shimmer",
	"verse"
], iR = {
	api: "openai",
	defaults: {
		baseUrl: "https://api.openai.com/v1",
		model: "gpt-4o-mini-tts"
	},
	models: [
		"gpt-4o-mini-tts",
		"tts-1-hd",
		"tts-1"
	],
	voices: rR.map((e) => ({
		id: e,
		name: e[0].toUpperCase() + e.slice(1)
	})),
	format: "",
	tags: null,
	async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
		let a = r?.kind === "voice" ? r.id : rR[0], o = eL(t, {
			model: t.model || this.defaults.model,
			input: n,
			voice: a.startsWith("voice_") ? { id: a } : a,
			response_format: "pcm"
		});
		return {
			sampleRate: 24e3,
			chunks: nL(await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "audio/speech"), {
				method: "POST",
				headers: tL(t, {
					"Content-Type": "application/json",
					Authorization: `Bearer ${t.apiKey}`
				}),
				body: JSON.stringify(o),
				signal: i
			})), i)
		};
	}
};
// src/media/speech/decode.ts
async function aR(e, t) {
	let n = await new OfflineAudioContext(1, 1, t).decodeAudioData(e.slice().buffer), r = n.length, i = new Float32Array(r);
	for (let e = 0; e < n.numberOfChannels; e++) {
		let t = n.getChannelData(e);
		for (let e = 0; e < r; e++) i[e] += t[e] / n.numberOfChannels;
	}
	let a = new DataView(new ArrayBuffer(r * 2));
	for (let e = 0; e < r; e++) {
		let t = Math.max(-1, Math.min(1, i[e]));
		a.setInt16(e * 2, t < 0 ? t * 32768 : t * 32767, !0);
	}
	return {
		sampleRate: n.sampleRate,
		pcm: new Uint8Array(a.buffer)
	};
}
// src/media/speech/providers/openrouter.ts
var oR = (e) => e.map((e) => ({
	id: e,
	name: e[0].toUpperCase() + e.slice(1)
})), sR = {
	elevenlabs: {
		format: fL.format,
		tags: fL.tags,
		voices: oR([
			"george",
			"sarah",
			"adam",
			"alice",
			"bella",
			"brian",
			"charlie",
			"daniel",
			"jessica",
			"laura",
			"liam",
			"lily",
			"matilda",
			"river",
			"roger",
			"will"
		])
	},
	"fish-audio": {
		format: hL.format,
		tags: hL.tags,
		clone: { text: "optional" }
	},
	minimax: {
		format: tR.format,
		tags: tR.tags
	},
	google: {
		format: bL.format,
		tags: bL.tags,
		voices: bL.voices,
		pcm: 24e3
	},
	heygen: {
		format: `Inside a speech tag you may add HeyGen audio tags in square brackets, in lower-case English, right before the words they affect: ${[
			"sad",
			"happy",
			"excited",
			"angry",
			"whispers",
			"shouts",
			"slowly",
			"quickly",
			"laughs",
			"sighs",
			"gasps",
			"clears throat"
		].map((e) => `[${e}]`).join(" ")}. A delivery tag lasts for a sentence or two; a sound tag plays once. Example: <speech character="Mia">[sad] I walked past our old house today. [sighs] The garden is gone.</speech>`,
		tags: hL.tags,
		clone: { text: "none" },
		voices: oR([
			"nadine",
			"tabitha",
			"bram",
			"gareth",
			"noelle",
			"meredith",
			"sabrina",
			"lucian",
			"weston",
			"vincent"
		]),
		pcm: 44100
	},
	"bytedance-seed": { clone: { text: "none" } }
}, cR = (e) => e.trim().split("/")[0].toLowerCase(), lR = {
	format: "",
	tags: null,
	voices: []
}, uR = (e) => ({
	...lR,
	...sR[cR(e)]
}), dR = 24e3, fR = "elevenlabs/eleven-v3", pR = (e) => e.trim() || fR, mR = /* @__PURE__ */ new Map(), hR = {
	fish: hL,
	elevenlabs: fL,
	minimax: tR,
	gemini: bL,
	openai: iR,
	deepseek: cL,
	openrouter: {
		api: "openrouter",
		defaults: {
			baseUrl: "https://openrouter.ai/api/v1",
			model: fR
		},
		models: [
			"elevenlabs/eleven-v3",
			"elevenlabs/eleven-v4",
			"elevenlabs/eleven-flash-v2.5",
			"google/gemini-3.8-flash-tts",
			"google/gemini-2.5-pro-tts",
			"fish-audio/s2.1-pro",
			"heygen/heygen-voice-1",
			"bytedance-seed/seed-audio-1-0",
			"microsoft/mai-voice-2.1",
			"mistralai/voxtral-mini-tts-2603",
			"qwen/qwen3-tts-1.7b",
			"x-ai/grok-voice-tts-1.0",
			"deepgram/aura-2",
			"hexgrad/kokoro-82m"
		],
		...lR,
		forModel(e) {
			let { pcm: t, ...n } = uR(pR(e));
			return {
				clone: void 0,
				...n
			};
		},
		async search(e, t, n, r) {
			let i = pR(t.model), a = EI(t, this.defaults.baseUrl), o = `${a}|${i}`, s = mR.get(o);
			if (!s) {
				let n = vN(a, `audio/speech/models/${i.split("/").map(encodeURIComponent).join("/")}`);
				s = e.fetch(n, {
					headers: tL(t, t.apiKey ? { Authorization: `Bearer ${t.apiKey}` } : {}),
					signal: r
				}).then(fN).then(async (e) => {
					let t = await e.json(), n = ((t.data && typeof t.data == "object" ? t.data : t).output_modalities ?? []).flatMap((e) => Array.isArray(e.supported_parameters?.voice?.values) ? e.supported_parameters.voice.values : []);
					return [...new Set(n.filter((e) => typeof e == "string"))].map((e) => ({
						id: e,
						name: e
					}));
				}), mR.set(o, s), s.catch(() => mR.delete(o));
			}
			let c = n.trim().toLowerCase();
			return (await s).filter((e) => !c || e.id.toLowerCase().includes(c));
		},
		async synthesize(e, { conn: t, text: n, voice: r, signal: i }) {
			let a = pR(t.model), o = uR(a), s = {
				model: a,
				input: n,
				response_format: o.pcm ? "pcm" : "mp3"
			};
			if (r?.kind === "clone") {
				let t = await e.blob(r.audio);
				if (!t) throw new TI("Reference audio is missing.");
				s.input_references = [{
					type: "input_audio",
					input_audio: { data: `data:${t.type || "audio/wav"};base64,${await EM(t)}` }
				}, ...r.text?.trim() ? [{
					type: "text",
					text: r.text.trim()
				}] : []];
			} else {
				let e = r?.id ?? o.voices[0]?.id;
				e && (s.voice = e);
			}
			let c = await fN(await e.fetch(vN(EI(t, this.defaults.baseUrl), "audio/speech"), {
				method: "POST",
				headers: tL(t, {
					"Content-Type": "application/json",
					Authorization: `Bearer ${t.apiKey}`
				}),
				body: JSON.stringify(eL(t, s)),
				signal: i
			})), l = c.headers.get("content-type") ?? "";
			if (/pcm|l16/i.test(l) || !l && o.pcm) return {
				sampleRate: function(e, t) {
					let n = /rate=(\d+)/i.exec(e);
					return n && Number(n[1]) || uR(t).pcm || dR;
				}(l, a),
				chunks: nL(c, i)
			};
			let u = await aR(new Uint8Array(await c.arrayBuffer()), dR);
			return {
				sampleRate: u.sampleRate,
				chunks: (async function* () {
					yield u.pcm;
				})()
			};
		}
	}
};
function gR(e) {
	return hR[e];
}
function _R(e) {
	let t = hR[e.api];
	return t?.forModel ? {
		...t,
		...t.forModel(e.model || t.defaults.model)
	} : t;
}
var vR = (e) => e && _R(e)?.format || "", yR = (e) => e && _R(e)?.tags || null, bR = (e) => e.global ? e : new RegExp(e.source, `${e.flags}g`);
function xR(e, t, n) {
	let r = yR(e);
	if (!r || t === n) return r ? t : n;
	let i = RegExp(`^(?:${r.source})$`, r.flags.replace("g", "")), a = t;
	for (let e of [Cg, ...Object.values(hR).map((e) => e.tags)]) e && e !== r && (a = a.replace(bR(e), (e) => i.test(e) ? e : ""));
	return a === t ? t : a.replace(/[ \t]{2,}/g, " ").trim();
}
// src/media/speech/segments.ts
function SR(e) {
	let t = e.replace(/<[^>]*>/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_~`#>|]+/g, "").replace(/\s+/g, " ").trim();
	return /[\p{L}\p{N}]/u.test(t) ? t : "";
}
function CR(e, t, n, r = (e) => e, i = {}) {
	let a = t.filter((e) => !e.orphan && e.end > e.start).sort((e, t) => e.start - t.start), o = [], s = 0, c = (t, r) => {
		if (!n || r <= t) return;
		let i = t;
		for (let n of e.slice(t, r).split(/(\n\s*\n)/)) {
			let e = SR(n);
			e && o.push({
				id: `n${i}`,
				kind: "narration",
				character: "",
				text: e,
				display: e,
				start: i,
				end: i + n.length
			}), i += n.length;
		}
	};
	for (let e of a) {
		if (e.start < s) continue;
		c(s, e.start);
		let t = r(e.text ?? e.quote, e.quote).trim();
		t && o.push({
			id: e.id,
			kind: "speech",
			character: e.character,
			text: t,
			display: e.quote,
			start: e.start,
			end: e.end
		}), s = e.end;
	}
	c(s, e.length);
	for (let e of o) {
		let t = i[e.id]?.trim();
		t && t !== e.text && (e.original = e.text, e.text = t);
	}
	return o;
}
var wR = (e) => e.normalize("NFKC").trim().toLowerCase();
function TR(e, t) {
	return e.bindings.filter((e) => !e.card || t.includes(e.card));
}
function ER(e, t) {
	let n = wR(t), r = e.filter((e) => e.voice && wR(e.character) === n);
	return r.find((e) => e.card) ?? r[0];
}
function ez(e, t, n) {
	return t.kind === "narration" || !t.character.trim() ? e.narrator : ER(TR(e, n), t.character)?.voice ?? void 0;
}
function tz(e) {
	let t = 14695981039346656037n, n = new TextEncoder().encode(e);
	for (let e of n) t = BigInt.asUintN(64, (t ^ BigInt(e)) * 1099511628211n);
	return t.toString(16).padStart(16, "0");
}
function nz(e, t, n) {
	return `tts:${tz(JSON.stringify([
		e.api,
		e.baseUrl.trim(),
		e.model,
		e.body.trim(),
		t ? t.kind === "voice" ? `v:${t.id}` : `c:${t.audio}:${t.text ?? ""}` : "-",
		n
	]))}`;
}
// src/media/speech/wav.ts
function rz(e, t) {
	let n = e.length & -2, r = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(44)), i = (e, t) => {
		for (let n = 0; n < t.length; n++) r.setUint8(e + n, t.charCodeAt(n));
	};
	return i(0, "RIFF"), r.setUint32(4, 36 + n, !0), i(8, "WAVE"), i(12, "fmt "), r.setUint32(16, 16, !0), r.setUint16(20, 1, !0), r.setUint16(22, 1, !0), r.setUint32(24, t, !0), r.setUint32(28, t * 2, !0), r.setUint16(32, 2, !0), r.setUint16(34, 16, !0), i(36, "data"), r.setUint32(40, n, !0), new Blob([r.buffer, e.slice(0, n)], { type: "audio/wav" });
}
function iz(e) {
	let t = new DataView(e);
	if (e.byteLength < 44) return null;
	let n = (e) => String.fromCharCode(t.getUint8(e), t.getUint8(e + 1), t.getUint8(e + 2), t.getUint8(e + 3));
	if (n(0) !== "RIFF" || n(8) !== "WAVE") return null;
	let r = 12, i = 0;
	for (; r + 8 <= e.byteLength;) {
		let a = n(r), o = t.getUint32(r + 4, !0);
		if (a === "fmt ") {
			if (t.getUint16(r + 8, !0) !== 1 || t.getUint16(r + 10, !0) !== 1 || t.getUint16(r + 22, !0) !== 16) return null;
			i = t.getUint32(r + 12, !0);
		} else if (a === "data") return i ? {
			sampleRate: i,
			pcm: new Uint8Array(e, r + 8, Math.min(o, e.byteLength - r - 8))
		} : null;
		r += 8 + o + (o & 1);
	}
	return null;
}
// src/media/speech/service.ts
var az = {
	fetch: (e, t) => uN(e, t),
	blob: yM
}, X = /* @__PURE__ */ yi({
	clips: {},
	playing: null,
	paused: !1,
	generating: {}
});
function oz() {
	let e = sM().speech;
	return e.enabled ? dM(e) : void 0;
}
function sz(t) {
	let n = e().chat[t], r = oz();
	if (!n || n.is_user || !r) return [];
	let i = cx(n);
	return !i || !fI(o8(i.presetId)) ? [] : CR(n.mes, sI(t), sM().speech.narrator, (e, t) => xR(r, e, t), i.speechText);
}
async function cz(t, n, r) {
	let i = sz(t).find((e) => e.id === n), a = cx(e().chat[t]);
	if (!i || !a) return;
	let o = r.trim();
	if (o === i.text) return;
	await mB(t, [n]);
	let s = { ...a.speechText };
	!o || o === (i.original ?? i.text) ? delete s[n] : s[n] = o;
	let { speechText: c, ...l } = a;
	lx(t, Object.keys(s).length ? {
		...l,
		speechText: s
	} : l), xP(), await e().saveChat();
}
var lz = /* @__PURE__ */ new Map();
async function uz(e, t, n) {
	if (t?.kind !== "clone" || t.id) return t;
	let r = _R(e);
	if (!r?.createClone) return t;
	let i = `${e.id}:${t.audio}:${t.consent ?? ""}`, a = lz.get(i);
	return a || (a = r.createClone(az, e, t, n), lz.set(i, a), a.catch(() => lz.delete(i))), t.id = await a, cM(), t;
}
var dz = async () => null, fz = (e) => {
	dz = e;
}, pz = () => hP().map((e) => e.key), mz = /* @__PURE__ */ new Map(), hz = Promise.resolve();
function gz(e, t) {
	let n = `${e.id}
${wR(t)}`, r = mz.get(n);
	return r || (r = hz.then(async () => {
		if (ez(e, {
			kind: "speech",
			character: t
		}, pz()) !== void 0) return !0;
		let n = hP(), r = await dz(e, t, n);
		if (!r) return !1;
		let i = e.bindings.find((e) => wR(e.character) === wR(t) && (e.card ?? "") === (r.card ?? ""));
		return i ? i.voice = r.voice : e.bindings.push({
			character: t,
			voice: r.voice,
			...r.card ? { card: r.card } : {}
		}), cM(), !0;
	}).finally(() => mz.delete(n)), hz = r.catch(() => void 0), mz.set(n, r), r);
}
async function _z(e, t) {
	let n = pz(), r = /* @__PURE__ */ new Map();
	for (let i of t) ez(e, i, n) === void 0 && r.set(wR(i.character), i.character);
	for (let t of r.values()) await gz(e, t);
	let i = pz();
	return t.filter((t) => ez(e, t, i) !== void 0);
}
var vz = 48, yz = /* @__PURE__ */ new Map();
function bz(e, t) {
	yz.delete(e), yz.set(e, t);
	for (let e of yz.keys()) {
		if (yz.size <= vz) break;
		if (yz.get(e).state !== "loading") yz.delete(e);
		else break;
	}
	return t;
}
function xz(e, t) {
	let n = ez(e, t, pz());
	return n === void 0 ? void 0 : nz(e, n, t.text);
}
function Sz(e, t) {
	let n = ez(e, t, pz());
	return n === void 0 ? Promise.reject(/* @__PURE__ */ Error(`No voice for ${t.character}`)) : wz(e, n, t.text);
}
var Cz = /* @__PURE__ */ new Map();
function wz(e, t, n) {
	let r = nz(e, t, n), i = yz.get(r);
	if (i && i.state !== "error") return Promise.resolve(bz(r, i));
	let a = Cz.get(r);
	return a || (a = Tz(e, t, n, r).finally(() => Cz.delete(r)), Cz.set(r, a)), a;
}
async function Tz(e, t, n, r) {
	let i = await yM(r).catch(() => void 0), a = i ? iz(await i.arrayBuffer()) : null;
	if (a) return X.clips[r] = "ready", bz(r, hI.of(a.pcm, a.sampleRate));
	let o = _R(e);
	if (!o) throw Error(`Unknown speech API ${e.api}`);
	return X.clips[r] = "loading", bz(r, new hI(async (r) => {
		let i = await uz(e, t, r);
		return o.synthesize(az, {
			conn: e,
			text: n,
			voice: i,
			signal: r
		});
	}, (e) => {
		yz.get(r) === e && (X.clips[r] = e.state, e.state === "ready" && vM(rz(e.pcm(), e.sampleRate), { key: r }).catch((e) => console.warn("[AP] speech cache write failed", e)));
	}));
}
function Ez(e) {
	let t = oz(), n = t && xz(t, e);
	return n ? X.clips[n] : void 0;
}
async function eB(e) {
	let t = oz();
	if (t) for (let n of e) {
		let e = xz(t, n);
		e && !X.clips[e] && await bM(e).catch(() => !1) && (X.clips[e] ??= "ready");
	}
}
function tB(e) {
	e instanceof DOMException && e.name === "AbortError" || (console.error("[AP] speech synthesis failed", e), w("error", mI(e), q("media.speech")));
}
var nB = null;
function rB() {
	nB && (nB.cancelled = !0, nB.playback?.stop()), nB = null, X.playing = null, X.paused = !1, wI();
}
async function iB() {
	X.playing && (X.paused ? (await wI(), X.paused = !1) : (await CI(), X.paused = !0));
}
async function aB(e, t, n, r) {
	rB();
	let i = oz();
	if (!i || !t[n]) return;
	let a = {
		playback: null,
		cancelled: !1
	};
	nB = a;
	try {
		let o = await _z(i, r ? t.slice(n) : [t[n]]);
		if (a.cancelled || !o.length) return;
		let s = o.length - 1, c = Sz(i, o[0]);
		for (let t = 0; t <= s && !a.cancelled; t++) {
			let n = await c;
			if (c = t < s ? Sz(i, o[t + 1]) : null, a.cancelled) break;
			X.playing = {
				mesId: e,
				segId: o[t].id,
				all: r
			}, a.playback = new SI(n), await a.playback.run();
		}
	} catch (e) {
		a.cancelled || tB(e);
	} finally {
		nB === a && (nB = null, X.playing = null, X.paused = !1);
	}
}
function oB(e, t) {
	let n = X.playing;
	if (n && n.mesId === e && n.segId === t) {
		iB();
		return;
	}
	let r = sz(e), i = r.findIndex((e) => e.id === t);
	i >= 0 && aB(e, r, i, !1);
}
function sB(e, t) {
	let n = sz(e);
	aB(e, n, t ? Math.max(0, n.findIndex((e) => e.id === t)) : 0, !0);
}
async function cB(e, t) {
	rB();
	let n = {
		playback: null,
		cancelled: !1
	};
	nB = n;
	try {
		let r = await wz(e, t, q("media.speech.sample"));
		if (n.cancelled) return;
		n.playback = new SI(r), await n.playback.run();
	} catch (e) {
		n.cancelled || tB(e);
	} finally {
		nB === n && (nB = null);
	}
}
var lB = /* @__PURE__ */ new Set();
async function uB() {
	let e = /* @__PURE__ */ new Set();
	for (let t of sM().speech.connections) for (let n of [
		t.narrator,
		...t.bindings.map((e) => e.voice),
		...[...lB].flatMap((e) => e())
	]) n?.kind === "clone" && (e.add(n.audio), n.consent && e.add(n.consent));
	await CM("voice:", e).catch(() => void 0);
}
async function dB(e) {
	let t = oz();
	if (t && !X.generating[e] && sz(e).length) {
		X.generating[e] = !0;
		try {
			let n = await _z(t, sz(e));
			for (let e of n) {
				let n = await Sz(t, e);
				if (await n.done, n.state === "error") throw n.error;
			}
		} catch (e) {
			tB(e);
		} finally {
			delete X.generating[e];
		}
	}
}
async function fB(e, t) {
	let n = oz(), r = sz(e).find((e) => e.id === t);
	if (n && r) try {
		let [e] = await _z(n, [r]);
		if (!e) return;
		let t = await Sz(n, e);
		if (await t.done, t.state === "error") throw t.error;
	} catch (e) {
		tB(e);
	}
}
async function pB(e) {
	let t = oz();
	if (!t) return null;
	let n = [], r = 0;
	for (let i of await _z(t, sz(e))) {
		let e = await Sz(t, i);
		await e.done, e.state === "ready" && (r && e.sampleRate !== r || (r = e.sampleRate, n.push(e.pcm())));
	}
	if (!r) return null;
	let i = new Uint8Array(n.reduce((e, t) => e + t.length, 0)), a = 0;
	for (let e of n) i.set(e, a), a += e.length;
	return rz(i, r);
}
async function mB(e, t) {
	let n = oz();
	if (!n) return;
	let r = X.playing;
	r && r.mesId === e && (!t || t.includes(r.segId)) && rB();
	for (let r of sz(e)) {
		if (t && !t.includes(r.id)) continue;
		let e = xz(n, r);
		e && (yz.get(e)?.abort(), yz.delete(e), delete X.clips[e], await xM(e).catch(() => void 0));
	}
}
async function hB(e, t) {
	await mB(e, t ? [t] : void 0), t ? oB(e, t) : await dB(e);
}
function gB(e) {
	let t = TR(e, pz()), n = /* @__PURE__ */ new Map();
	for (let e of t) {
		let r = wR(e.character);
		if (!e.character.trim() || n.has(r)) continue;
		let i = ER(t, e.character);
		i && n.set(r, i.character);
	}
	return [...n.values()];
}
function _B() {
	let e = sM().speech, t = oz(), n = t?.api ?? "", r = yR(t);
	return {
		vars: {
			on: !!t,
			auto: e.auto,
			api: n,
			narrator: e.narrator,
			characters: !1
		},
		format: vR(t),
		characters: t ? gB(t) : [],
		...r ? { cleaner: r } : {}
	};
}
var vB = 30;
function yB() {
	ET({ speech: _B }), CM("tts:", /* @__PURE__ */ new Set(), vB * 864e5).catch(() => void 0);
	let { eventSource: t, eventTypes: n } = e();
	t.on("advanced_preset_message_updated", (e) => {
		let t = Number(e);
		!Number.isNaN(t) && sM().speech.auto && dB(t);
	});
	for (let e of [n.CHAT_CHANGED]) e && t.on(e, rB);
}
// src/store/bundled-modules.ts
function bB(e, t, n, r) {
	return x3({
		...K(t6(t, n, (n ? e.locales?.[n] ?? e.locales?.[n.split("-")[0]] : void 0)?.userModules?.[t.id])),
		id: t.id,
		enabled: r
	});
}
var xB = (e, t, n) => (t ? e.locales?.[t] ?? e.locales?.[t.split("-")[0]] : void 0)?.userModuleGroups?.[n];
function SB(e, t, n, r, i = { list: [] }) {
	let a = {
		add: [],
		groups: [],
		groupRecords: [],
		conflicts: [],
		records: {},
		incomingCopy: {}
	};
	for (let t of T3(e)) {
		if (!t || typeof t.id != "string" || !t.id || a.groupRecords.includes(t.id) || (a.groupRecords.push(t.id), i.list.some((e) => e.id === t.id) || i.records?.includes(t.id))) continue;
		let n = {
			id: t.id,
			name: t.name,
			mode: t.mode === "single" ? "single" : "multi",
			...t.collapsed ? { collapsed: !0 } : {},
			...t.enabled === !1 ? { enabled: !1 } : {}
		};
		a.groups.push(E3(n, xB(e, r, t.id)));
	}
	let o = new Set([...i.list, ...a.groups].map((e) => e.id)), s = /* @__PURE__ */ new Set();
	for (let i of e6(e)) {
		if (!i || typeof i.id != "string" || !i.id || s.has(i.id)) continue;
		s.add(i.id);
		let c = t.find((e) => e.id === i.id), l = bB(e, i, r, c?.enabled ?? i.enabled !== !1);
		if (!l) continue;
		let u = o6(i), d = a6(l), f = n?.[i.id];
		if (f?.source === u) {
			a.records[i.id] = f;
			continue;
		}
		if (!c) {
			f ? a.records[i.id] = {
				source: u,
				copy: f.copy
			} : (a.add.push(typeof i.group == "string" && o.has(i.group) ? {
				...l,
				group: i.group
			} : l), a.records[i.id] = {
				source: u,
				copy: d
			});
			continue;
		}
		let p = a6(c);
		p === d ? a.records[i.id] = {
			source: u,
			copy: d
		} : (a.conflicts.push({
			id: i.id,
			incoming: l,
			installed: c,
			modified: !f || p !== f.copy
		}), a.records[i.id] = {
			source: u,
			copy: f?.copy ?? ""
		}, a.incomingCopy[i.id] = d);
	}
	return a;
}
function CB(e, t, n = []) {
	if (e.add.length || e.groups.length || e.conflicts.length || e.groupRecords.length !== n.length || e.groupRecords.some((e) => !n.includes(e))) return !1;
	let r = t ?? {};
	return [.../* @__PURE__ */ new Set([...Object.keys(r), ...Object.keys(e.records)])].every((t) => r[t]?.source === e.records[t]?.source && r[t]?.copy === e.records[t]?.copy);
}
function wB(e, t, n = []) {
	let r = r5(e), i = rS(e), a = { ...t.records }, o = [...i];
	for (let e of n) {
		let n = t.conflicts.find((t) => t.id === e), r = o.findIndex((t) => t.id === e);
		if (!n || r < 0) continue;
		let { enabled: i, group: s } = o[r];
		o.splice(r, 1, {
			...n.incoming,
			enabled: i,
			...s === void 0 ? {} : { group: s }
		}), a[e] = {
			source: a[e].source,
			copy: t.incomingCopy[e]
		};
	}
	let s = e3([...o, ...t.add], [...r.userModuleGroups ?? [], ...t.groups]);
	r.userModules = s.modules, r.userModuleGroups = s.groups, r.bundledModules = a, t.groupRecords.length ? r.bundledGroups = t.groupRecords : delete r.bundledGroups, Y();
}
function TB(e, t, n, r = []) {
	let i = e6(e), a = t.map((t) => {
		let r = i.find((e) => e.id === t.id), a = r && bB(e, r, n, t.enabled);
		if (r && a && a6(a) === a6(t)) {
			let { enabled: e, group: n, ...i } = K(r);
			return {
				...i,
				...t.enabled ? {} : { enabled: !1 },
				...t.group === void 0 ? {} : { group: t.group }
			};
		}
		return r6(t);
	}), o = T3(e), s = K(e.locales ?? {}), c = r.filter((e) => t.some((t) => t.group === e.id)).map((t) => {
		let r = o.find((e) => e.id === t.id), i = (e, t) => e.name === t.name && e.mode === t.mode && !!e.collapsed == !!t.collapsed, a = t.enabled === !1 ? { enabled: !1 } : {};
		if (r && i(E3(r, xB(e, n, r.id)), t)) {
			let { enabled: e, ...t } = K(r);
			return {
				...t,
				...a
			};
		}
		for (let e of Object.values(s)) e?.userModuleGroups && delete e.userModuleGroups[t.id];
		return {
			id: t.id,
			name: t.name,
			mode: t.mode,
			...t.collapsed ? { collapsed: !0 } : {},
			...a
		};
	}), { userModuleGroups: l, ...u } = e;
	return {
		...u,
		locales: s,
		userModules: a,
		...c.length ? { userModuleGroups: c } : {}
	};
}
// src/ui/download.ts
function EB(e, t) {
	let n = URL.createObjectURL(new Blob([`${JSON.stringify(t, null, 2)}
`], { type: "application/json" })), r = document.createElement("a");
	r.href = n, r.download = e, document.body.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
function eV(e, t) {
	let n = URL.createObjectURL(e), r = document.createElement("a");
	r.href = n, r.download = t, document.body.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
var tV = (e) => e.trim().replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "untitled";
// src/app/bundled-modules.ts
function nV(e, t, n) {
	let r = document.createElement("div");
	r.style.textAlign = "start";
	let i = document.createElement("h3");
	i.textContent = e;
	let a = document.createElement("p");
	a.textContent = t;
	let o = document.createElement("div");
	o.style.cssText = "display:flex;flex-direction:column;gap:0.4em;max-height:50vh;overflow:auto";
	let s = /* @__PURE__ */ new Map();
	for (let e of n) {
		let t = document.createElement("label");
		t.className = "checkbox_label", t.dataset.apItem = e.id;
		let n = document.createElement("input");
		n.type = "checkbox", n.checked = e.checked;
		let r = document.createElement("span");
		if (r.textContent = e.label, t.append(n, r), e.note) {
			let n = document.createElement("small");
			n.className = "text_muted", n.textContent = e.note, t.append(" ", n);
		}
		s.set(e.id, n), o.append(t);
	}
	return r.append(i, a, o), {
		root: r,
		checked: () => [...s].filter(([, e]) => e.checked).map(([e]) => e)
	};
}
async function rV(e, t) {
	let { root: n, checked: r } = nV(q("um.bundled.conflictTitle"), q("um.bundled.conflictBody", { name: xb(e) }), t.map((e) => ({
		id: e.id,
		label: e.installed.name || e.incoming.name || e.id,
		note: q(e.modified ? "um.bundled.modified" : "um.bundled.unmodified"),
		checked: !e.modified
	})));
	return await S(n, q("um.bundled.apply"), q("um.bundled.keepAll")) ? r() : [];
}
async function iV(e, t) {
	let n = r5(e), r = SB(e, rS(e), n.bundledModules, vb(), {
		list: iS(e),
		records: n.bundledGroups
	});
	if (CB(r, n.bundledModules, n.bundledGroups)) return;
	let i = t.auto ? r.conflicts.filter((e) => !e.modified).map((e) => e.id) : [], a = r.conflicts.filter((e) => !i.includes(e.id));
	a.length && i.push(...await rV(e, a)), wB(e, r, i), r.add.length && w("info", q("um.bundled.added", {
		n: r.add.length,
		names: r.add.map((e) => e.name).join(", ")
	}), xb(e));
}
var aV = /* @__PURE__ */ new Map();
function oV(e, t = {}) {
	let n = e.id, r = (aV.get(n) ?? Promise.resolve()).then(() => iV(o8(n) ?? e, t)).catch((e) => console.error("[AP] bundled module sync failed", n, e));
	return aV.set(n, r), r;
}
function sV(e, t, n) {
	let r = document.createElement("label");
	r.className = "checkbox_label", r.dataset.apOption = "installer", r.style.marginTop = "0.8em";
	let i = document.createElement("input");
	i.type = "checkbox", i.checked = n;
	let a = document.createElement("span");
	a.textContent = e, r.append(i, a);
	let o = document.createElement("small");
	o.className = "text_muted", o.style.display = "block", o.textContent = t;
	let s = document.createElement("div");
	return s.style.textAlign = "start", s.append(r, o), {
		root: s,
		box: i
	};
}
async function cV(e) {
	let t = rS(e), n = sV(q("presetFile.installer"), q("presetFile.installerHint"), !0), r, i = () => [];
	if (t.length) {
		let a = nV(q("um.bundled.exportTitle", { name: xb(e) }), q("um.bundled.exportBody"), t.map((e) => ({
			id: e.id,
			label: e.name || q("um.untitled"),
			...e.enabled ? {} : { note: q("um.bundled.disabled") },
			checked: !0
		})));
		a.root.append(n.root), r = a.root, i = a.checked;
	} else {
		r = document.createElement("div"), r.style.textAlign = "start";
		let t = document.createElement("h3");
		t.textContent = q("um.bundled.exportTitle", { name: xb(e) }), r.append(t, n.root);
	}
	if (!await S(r, q("um.bundled.export"), q("common.cancel"))) return !1;
	let a = i(), o = TB(e, t.filter((e) => a.includes(e.id)), vb(), iS(e)), s = function(e, t, n) {
		return _v(e.configurationDefaults, Cv(e, t)?.diff, n);
	}(o, o.defaultConfiguration, void 0).sampling;
	return EB(`${tV(e.id)}.apreset.json`, i4(o, {
		installer: n.box.checked,
		sampling: s
	})), !0;
}
// src/app/dev-source.ts
var lV = /* @__PURE__ */ yi({
	status: "off",
	presetId: "",
	hash: "",
	error: "",
	at: 0
}), uV = 1500, dV = null;
async function fV() {
	let { url: e, enabled: t } = J().dev;
	if (!t || !e) return;
	let n = e.replace(/\/+$/, "");
	try {
		let e = await (await T(`${n}/`, { cache: "no-store" })).json();
		if (lV.status = "online", lV.error = e.ok === !1 ? "build failed" : "", lV.at = Date.now(), !e.hash || e.hash === lV.hash) return;
		let t = n8(await (await T(`${n}/preset`, { cache: "no-store" })).json());
		if (!t) throw Error("not an Advanced Preset artifact");
		lV.presetId && lV.presetId !== t.id && c8(null, lV.presetId), c8(t), lV.presetId = t.id, lV.hash = t.hash, u5(t), await E5(t), oV(t, { auto: !0 }), ES("dev", {
			id: t.id,
			version: t.version,
			hash: t.hash
		});
	} catch (e) {
		lV.status = "error", lV.error = e instanceof Error ? e.message : String(e);
	}
}
function pV() {
	if (dV && clearTimeout(dV), dV = null, !J().dev.enabled) return lV.presetId && c8(null, lV.presetId), Object.assign(lV, {
		status: "off",
		presetId: "",
		hash: "",
		error: ""
	}), Promise.resolve();
	lV.status === "off" && (lV.status = "connecting");
	let e = async () => {
		await fV(), J().dev.enabled && (dV = setTimeout(e, uV));
	};
	return e();
}
// src/app/impersonate.ts
var mV = "#option_impersonate, #mes_impersonate", hV = () => document.querySelector("#send_textarea");
function gV(e, t = !1, n) {
	let r = hV();
	r && (r.value = n === void 0 ? e : wj(e, n), r.dispatchEvent(new Event("input", { bubbles: !0 })), r.focus(), t && document.querySelector("#send_but")?.click());
}
function _V() {
	if (!J().enabled) return null;
	let t = x5(), n = t ? o8(t) : void 0;
	if (!n?.meta.impersonatePrompt) return null;
	let r = a5(n);
	if (!c7(r)) return null;
	let i = fh(n.meta.impersonatePrompt, (e) => e[0] === "name" ? t2(n, r, e[1]) : void 0);
	try {
		return e().substituteParams(i);
	} catch {
		return i;
	}
}
function vV(e) {
	if (!e.target?.closest?.(mV)) return;
	let t = _V();
	if (!t) return;
	e.preventDefault(), e.stopImmediatePropagation(), document.querySelector("#options")?.style.setProperty("display", "none");
	let n = hV()?.value.trim();
	gV(wj(n ? `${t}
${n}` : t), !0);
}
// src/store/custom-ui.ts
function yV(e) {
	let t = b1(e);
	if (!t) return !1;
	let n = J().presets[e.id]?.customUi, r = i8(e.id)?.source;
	return r === "builtin" || r === "dev" ? n && n.hash === t ? n.enabled : !0 : !!(n?.enabled && n.hash === t);
}
function bV(e, t) {
	r5(e).customUi = {
		enabled: t,
		hash: b1(e)
	}, Y();
}
// src/app/trust.ts
var xV = class extends Error {
	constructor() {
		super(q("trust.declined")), this.name = "TrustDeclined";
	}
}, SV = (e) => e instanceof xV, CV = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
function wV(e, t, n, r) {
	return [
		`<h3>${x(e)}</h3>`,
		`<p>${x(q("trust.body", {
			what: t,
			n
		}))}</p>`,
		`<p>${x(q("trust.risk"))}</p>`,
		`<pre style="text-align:start;max-height:12em;overflow:auto;white-space:pre-wrap;font-size:0.85em">${x(r)}</pre>`
	].join("");
}
var TV = (e) => {
	let t = e.join("\n\n────────\n\n");
	return t.length > 1200 ? `${t.slice(0, 1200)}
…` : t;
};
async function EV(e, t) {
	let n = ov(e);
	if (!n.length || t && CV(n, ov(t))) return;
	let r = xb(e);
	if (!await S(wV(q("trust.presetTitle"), q("trust.preset", { name: r }), n.length, TV(n)), q("trust.install"), q("common.cancel"))) throw new xV();
}
async function eH(e, t) {
	let n = tb(e);
	if (!(!n.length || t && CV(n, tb(t))) && !await S([
		`<h3>${x(q("trust.qrTitle"))}</h3>`,
		`<p>${x(q("trust.qrBody", {
			name: xb(e),
			n: n.length
		}))}</p>`,
		`<p>${x(q("trust.risk"))}</p>`,
		`<pre style="text-align:start;max-height:12em;overflow:auto;white-space:pre-wrap;font-size:0.85em">${x(TV(n))}</pre>`
	].join(""), q("trust.install"), q("common.cancel"))) throw new xV();
}
async function tH(e) {
	let t = e.flatMap((e) => e.entries.flatMap((e) => av(rv(e.text, e.role).content)));
	if (t.length && !await S(wV(q("trust.modulesTitle"), q("trust.modules", { n: e.length }), t.length, TV(t)), q("trust.import"), q("common.cancel"))) throw new xV();
}
async function nH(e) {
	let t = v1(e);
	if (!t.length) return !1;
	let n = t.map((t) => bb(e, "structures", t.id, "title", e.structures[t.id]?.title || t.id)).join(q("common.listSeparator")), r = await S([
		`<h3>${x(q("trust.uiTitle"))}</h3>`,
		`<p>${x(q("trust.uiBody", {
			name: xb(e),
			n: t.length,
			list: n
		}))}</p>`,
		`<p>${x(q("trust.uiRisk"))}</p>`,
		`<pre style="text-align:start;max-height:12em;overflow:auto;white-space:pre-wrap;font-size:0.85em">${x(TV(t.map((e) => [e.code, e.style ?? ""].filter(Boolean).join("\n\n"))))}</pre>`
	].join(""), q("trust.enableUi"), q("trust.notNow"));
	return bV(e, r), r;
}
async function rH(e) {
	v1(e).length && !function(e) {
		let t = J().presets[e.id]?.customUi;
		return !!(t && t.hash === b1(e));
	}(e) && await nH(e);
}
// src/app/install.ts
var iH = class extends Error {
	constructor(e) {
		super(q("presets.apUpdating", { name: xb(e) })), this.name = "ApUpdating";
	}
}, aH = (e) => e instanceof iH, oH = "advancedPreset.pendingInstall";
async function sH(e, t) {
	let n = n8(e);
	if (!n) throw Error(q("presets.invalid"));
	if (n.minAdvancedPreset && cv("1.13.0", n.minAdvancedPreset) < 0) throw await _j(n.minAdvancedPreset, xb(n)) ? (function(e, t) {
		try {
			sessionStorage.setItem(oH, JSON.stringify({
				artifact: e,
				...t ? { source: t } : {}
			}));
		} catch (e) {
			console.warn("[AP] could not keep the preset for after the update", e);
		}
	}(n, t), new iH(n)) : Error(q("presets.tooNew", { version: n.minAdvancedPreset }));
	await EV(n, o8(n.id)), await eH(n, o8(n.id)), function(e) {
		J().installed[e.id] = e, Y();
	}(n), t && (J().sources[n.id] = t), J().declinedUpdates?.[n.id] && delete J().declinedUpdates[n.id], Y();
	let r = o8(n.id) ?? n;
	return u5(r), i8(r.id)?.source === "installed" && await rH(r), await E5(r), await oV(r), r;
}
async function cH(e) {
	let t = await T(function(e) {
		let t = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/.exec(e.trim());
		return t ? `https://raw.githubusercontent.com/${t[1]}/${t[2]}/${t[3]}` : e.trim();
	}(e), { cache: "no-store" });
	if (!t.ok) throw Error(`${t.status} ${t.statusText}`);
	return t.json();
}
async function lH(e, t = !0) {
	return sH(await cH(e), t ? e.trim() : void 0);
}
async function uH(e) {
	return sH(JSON.parse(await e.text()));
}
function dH(e) {
	if (i8(e)?.source !== "installed") return;
	let t = J().sources[e];
	if (t) return {
		url: t,
		remembered: !0
	};
	let n = o8(e)?.updateUrl;
	return x2(n) ? {
		url: n.trim(),
		remembered: !1
	} : void 0;
}
async function fH(e) {
	let t = dH(e);
	if (!t) throw Error(q("presets.noSource"));
	return lH(t.url, t.remembered);
}
async function pH() {
	for (let { preset: e } of r8()) {
		let t = dH(e.id), n;
		if (t) {
			try {
				n = n8(await cH(t.url));
			} catch (n) {
				console.warn("[AP] preset update check failed", e.id, t.url, n);
				continue;
			}
			if (!n || n.id !== e.id) console.warn("[AP] the update source does not hold this preset", e.id, t.url);
			else if (!(cv(n.version, e.version) <= 0 || J().declinedUpdates?.[n.id] === n.hash)) try {
				let e = await sH(n, t.remembered ? t.url : void 0);
				w("success", q("presets.autoUpdated", { version: e.version }), xb(e));
			} catch (t) {
				if (aH(t)) return;
				SV(t) ? (J().declinedUpdates = {
					...J().declinedUpdates,
					[n.id]: n.hash
				}, Y(), w("info", t.message, xb(n))) : console.warn("[AP] preset update failed", e.id, t);
			}
		}
	}
}
async function mH() {
	let e = sessionStorage.getItem(oH), t;
	if (e) {
		sessionStorage.removeItem(oH);
		try {
			t = JSON.parse(e);
		} catch {
			return;
		}
		try {
			let e = await sH(t.artifact, t.source);
			w("success", q("presets.installed"), xb(e));
		} catch (e) {
			if (aH(e)) return;
			SV(e) ? w("info", e.message, q("app.name")) : w("error", e instanceof Error ? e.message : String(e), q("app.name"));
		}
	}
}
function hH() {
	let e = [];
	for (let [t, n] of Object.entries(J().installed)) {
		let r = u8(t), i = n8(n);
		!r || !i || cv(r.version, i.version) <= 0 || (s8(t), delete J().sources[t], J().declinedUpdates?.[t] && delete J().declinedUpdates[t], e.push(r));
	}
	return e;
}
async function gH(t) {
	if (s8(t), delete J().sources[t], J().declinedUpdates?.[t] && delete J().declinedUpdates[t], Y(), l8(t)) {
		let e = o8(t);
		e && (u5(e), await E5(e), await oV(e));
		return;
	}
	let n = w5(t);
	n && await e().getPresetManager("openai")?.deletePreset(n);
}
// src/app/st-preset-io.ts
var _H = "openai_preset_import_file", vH = "export_oai_preset", yH = /* @__PURE__ */ new WeakSet();
async function bH(e, t) {
	let n;
	try {
		n = JSON.parse(await t.text());
	} catch {
		n = void 0;
	}
	if (function(e) {
		let t = e4(e);
		return typeof t == "object" && !!t && typeof t.id == "string" && Array.isArray(t.entries);
	}(n)) {
		e.value = "";
		try {
			let e = await sH(n);
			await t7(e), SP(), w("success", q("presets.installed"), xb(e)), tF("presets");
		} catch (e) {
			SV(e) || aH(e) ? w("info", e.message, q("app.name")) : w("error", e instanceof Error ? e.message : String(e), q("app.name"));
		}
	} else {
		let t = new Event("input", { bubbles: !0 });
		yH.add(t), e.dispatchEvent(t);
	}
}
function xH() {
	window.addEventListener("input", (e) => {
		let t = e.target;
		if (!(t instanceof HTMLInputElement) || t.id !== _H || yH.has(e)) return;
		let n = t.files?.[0];
		n && (e.stopImmediatePropagation(), bH(t, n));
	}, !0), window.addEventListener("click", (e) => {
		e.target instanceof Element && e.target.closest(`#${vH}`) && function() {
			let e = x5(), t = e ? o8(e) : void 0;
			return t ? (cV(t).catch((e) => w("error", e instanceof Error ? e.message : String(e), q("app.name"))), !0) : !1;
		}() && (e.stopImmediatePropagation(), e.preventDefault());
	}, !0);
}
// src/app/preset-files.ts
var SH = () => e().getPresetManager("openai");
function CH() {
	let e = SH()?.getPresetList();
	return e ? Object.entries(e.preset_names).flatMap(([t, n]) => {
		let r = E2(e.presets[n]);
		return r ? [{
			name: t,
			artifact: r.artifact
		}] : [];
	}) : [];
}
async function wH(e, t) {
	let n = d4(t);
	if (!n) {
		console.warn("[AP] preset file in an unsupported format", e);
		return;
	}
	if (n.minAdvancedPreset && cv("1.13.0", n.minAdvancedPreset) < 0) {
		await _j(n.minAdvancedPreset, xb(n)) || console.warn("[AP] preset file needs a newer Advanced Preset", e, n.minAdvancedPreset);
		return;
	}
	let r = J().declinedPresetFiles ?? {};
	if (r[e] === n.hash) return;
	let i = o8(n.id);
	if (!i || i.hash !== n.hash && cv(n.version, i.version) >= 0) try {
		await sH(n);
	} catch (t) {
		SV(t) ? (J().declinedPresetFiles = {
			...r,
			[e]: n.hash
		}, Y(), w("info", t.message, xb(n))) : w("error", t instanceof Error ? t.message : String(t), e);
		return;
	}
	let a = o8(n.id), o = SH();
	if (!a || !o) return;
	let s = await E5(a, { select: o.getSelectedPresetName() === e });
	if (s !== e && await o.deletePreset(e), r[e]) {
		let { [e]: t, ...n } = r;
		J().declinedPresetFiles = n, Y();
	}
	SP(), w("success", q("presetFile.adopted", {
		file: e,
		carrier: s
	}), xb(a));
}
var TH = Promise.resolve();
function EH(e) {
	return TH = TH.then(async () => {
		for (let { name: t, artifact: n } of CH()) if (e === void 0 || t === e) try {
			await wH(t, n);
		} catch (e) {
			console.error("[AP] preset file adoption failed", t, e);
		}
	});
}
function eU() {
	let e = SH()?.getSelectedPresetName();
	e && CH().some((t) => t.name === e) && EH(e);
}
function tU(e) {
	let t = JSON.stringify(e), n = 0x811c9dc5;
	for (let e = 0; e < t.length; e++) n = Math.imul(n ^ t.charCodeAt(e), 16777619) >>> 0;
	return n.toString(16);
}
function nU(e, t) {
	let n = e.getSetByName(t.name);
	if (n) {
		n.disableSend = t.disableSend, n.placeBeforeInput = t.placeBeforeInput, n.injectInput = t.injectInput, n.color = t.color, n.onlyBorderColor = t.onlyBorderColor;
		for (let e of n.qrList) e.unrender?.(), e.unrenderSettings?.();
		n.qrList.splice(0);
		for (let e of t.qrList) n.addQuickReply(K(e));
		n.updateColor?.(), n.rerender?.(), n.save();
	}
}
var rU = /* @__PURE__ */ new Set();
async function iU(e, t, n) {
	let r = J().quickReplies ??= {}, i = (t) => e.listGlobalSets().includes(t), a = (t) => {
		try {
			i(t) && e.removeGlobalSet(t);
		} catch {}
	}, o = !1;
	for (let [t, i] of Object.entries(r)) if (!n.find((e) => e.id === i.presetId)?.quickReplySets?.some((e) => e.name === t)) {
		if (e.getSetByName(t)) {
			a(t);
			try {
				await e.deleteSet(t);
			} catch (e) {
				console.warn("[AP] could not delete Quick Reply set", t, e);
			}
		}
		delete r[t], o = !0;
	}
	for (let [e, n] of Object.entries(r)) n.presetId !== t?.presetId && a(e);
	if (t) {
		let n = t.sets.filter(({ st: t }) => !e.getSetByName(t.name) || r[t.name] ? !0 : (rU.has(t.name) || (rU.add(t.name), w("warning", q("quickReplies.conflict", { name: t.name }), q("app.name"))), !1)), a = /* @__PURE__ */ new Set();
		for (let { st: t } of n) e.getSetByName(t.name) || (await e.createSet(t.name, {
			disableSend: t.disableSend,
			placeBeforeInput: t.placeBeforeInput,
			injectInput: t.injectInput
		}), a.add(t.name));
		for (let { st: i } of n) {
			let n = tU(i);
			(a.has(i.name) || r[i.name]?.hash !== n) && (nU(e, i), r[i.name] = {
				presetId: t.presetId,
				hash: n
			}, o = !0);
		}
		for (let { decl: t, st: r } of n) t.global && !i(r.name) && e.addGlobalSet(r.name, t.visible);
	}
	o && Y();
}
function aU() {
	let e = G(() => {
		let e = J().enabled ? CP.value : void 0, t = e ? function(e) {
			let t = a5(e), n = (n) => e.actors[n] ? t2(e, t, n) : void 0, r = yb(e)?.quickReplySets;
			return (e.quickReplySets ?? []).map((e) => ({
				decl: e,
				st: E6(e, n, r?.[e.id])
			}));
		}(e) : [], n = r8().map((e) => e.preset);
		return {
			active: e ? {
				presetId: e.id,
				sets: t
			} : null,
			known: n,
			key: JSON.stringify([
				e?.id ?? null,
				t.map((e) => e.st),
				n.map((e) => [e.id, (e.quickReplySets ?? []).map((e) => e.name)])
			])
		};
	}), t = Promise.resolve();
	bo(() => e.value.key, () => {
		let n = b();
		if (!n) return;
		let { active: r, known: i } = e.value;
		t = t.then(() => iU(n, r, i)).catch((e) => console.error("[AP] Quick Reply sync failed", e));
	}, { immediate: !0 });
}
// src/ui/theme.ts
var oU = /* @__PURE__ */ yi({ mode: "light" }), sU = new CSSStyleSheet();
sU.replaceSync(":host{--ap-primary-50:#fdf4ff;--ap-primary-100:#fae8ff;--ap-primary-200:#f5d0fe;--ap-primary-300:#f0abfc;--ap-primary-400:#e879f9;--ap-primary-500:#d946ef;--ap-primary-600:#c026d3;--ap-primary-700:#a21caf;--ap-primary-800:#86198f;--ap-primary-900:#701a75;--ap-accent-50:#faf5ff;--ap-accent-100:#f3e8ff;--ap-accent-200:#e9d5ff;--ap-accent-300:#d8b4fe;--ap-accent-400:#c084fc;--ap-accent-500:#a855f7;--ap-accent-600:#9333ea;--ap-accent-700:#7e22ce;--ap-accent-800:#6b21a8;--ap-accent-900:#581c87;--ap-radius-sm:6px;--ap-radius-md:10px;--ap-radius-lg:14px;--ap-radius-pill:999px;--ap-space-1:4px;--ap-space-2:8px;--ap-space-3:12px;--ap-space-4:16px;--ap-space-5:24px;--ap-font-size-xs:.75em;--ap-font-size-sm:.875em;--ap-font-size-md:1em;--ap-font-size-lg:1.125em;--ap-text:var(--SmartThemeBodyColor,#1f1724);--ap-muted:color-mix(in srgb, var(--ap-text) 58%, transparent);--ap-faint:color-mix(in srgb, var(--ap-text) 36%, transparent);--ap-border:color-mix(in srgb, var(--ap-text) 14%, transparent);--ap-surface:color-mix(in srgb, var(--ap-text) 4%, transparent);--ap-surface-2:color-mix(in srgb, var(--ap-text) 8%, transparent);--ap-primary:var(--ap-primary-600);--ap-accent:var(--ap-accent-600);--ap-on-primary:#fff;--ap-tint:color-mix(in srgb, var(--ap-primary-500) 10%, transparent);--ap-danger:#dc2626;--ap-success:#16a34a;--ap-warning:#d97706;--ap-panel-bg:var(--SmartThemeBlurTintColor,#faf5fceb);--ap-panel-bg-solid:#faf5fc;--ap-shadow:0 8px 28px #0f05142e;--ap-ring:0 0 0 2px color-mix(in srgb, var(--ap-primary-500) 45%, transparent);color:var(--ap-text);font:inherit;line-height:1.5}:host([data-ap-theme=dark]){--ap-text:var(--SmartThemeBodyColor,#f3eaf6);--ap-primary:var(--ap-primary-400);--ap-accent:var(--ap-accent-400);--ap-on-primary:#1a0b1f;--ap-tint:color-mix(in srgb, var(--ap-primary-400) 14%, transparent);--ap-danger:#f87171;--ap-success:#4ade80;--ap-warning:#fbbf24;--ap-panel-bg:var(--SmartThemeBlurTintColor,#1c1420eb);--ap-panel-bg-solid:#1c1420;--ap-shadow:0 8px 28px #00000073}@supports (color:rgb(from red r g b)){:host,:host([data-ap-theme=dark]){--ap-panel-bg-solid:rgb(from var(--ap-panel-bg) r g b / 1)}}\n*,:before,:after{box-sizing:border-box}:host{display:block}:host([hidden]){display:none}svg.lucide{stroke-width:2px;flex:none;width:1.1em;height:1.1em}button,input,select,textarea{font:inherit;color:inherit}p{margin:0}.muted{color:var(--ap-muted)}.faint{color:var(--ap-faint)}.row{align-items:center;gap:var(--ap-space-2);display:flex}.col{gap:var(--ap-space-2);flex-direction:column;display:flex}.grow{flex:auto;min-width:0}.wrap{flex-wrap:wrap}.ellipsis{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.mono{font-family:var(--monoFontFamily,ui-monospace, SFMono-Regular, Menlo, monospace);font-size:var(--ap-font-size-xs)}.pre{white-space:pre-wrap;word-break:break-word}.small{font-size:var(--ap-font-size-sm)}.xs{font-size:var(--ap-font-size-xs)}.btn{border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface);cursor:pointer;white-space:nowrap;justify-content:center;align-items:center;gap:6px;min-height:2em;padding:0 .8em;transition:background .15s,border-color .15s,color .15s;display:inline-flex}.btn:hover:not(:disabled){background:var(--ap-surface-2);border-color:color-mix(in srgb, var(--ap-primary) 40%, var(--ap-border))}.btn:focus-visible,.icon-btn:focus-visible,.input:focus-visible{box-shadow:var(--ap-ring);outline:none}.btn:disabled,.icon-btn:disabled{opacity:.45;cursor:default}.btn.primary{background:var(--ap-primary);color:var(--ap-on-primary);border-color:#0000}.btn.primary:hover:not(:disabled){background:color-mix(in srgb, var(--ap-primary) 88%, var(--ap-text))}.btn.ghost{background:0 0;border-color:#0000}.btn.danger:hover:not(:disabled){color:var(--ap-danger);border-color:color-mix(in srgb, var(--ap-danger) 50%, transparent)}.icon-btn{border-radius:var(--ap-radius-sm);width:2em;height:2em;color:var(--ap-muted);cursor:pointer;background:0 0;border:0;flex:none;justify-content:center;align-items:center;transition:background .15s,color .15s;display:inline-flex}.icon-btn:hover:not(:disabled){background:var(--ap-surface-2);color:var(--ap-text)}.icon-btn.active{color:var(--ap-primary)}.icon-btn.danger:hover:not(:disabled){color:var(--ap-danger)}.icon-btn.sm{width:1.6em;height:1.6em}.input{border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface);outline:none;width:100%;min-height:2em;padding:.3em .6em;transition:border-color .15s}.input:hover{border-color:color-mix(in srgb, var(--ap-text) 24%, transparent)}.input:focus{border-color:var(--ap-primary)}textarea.input{resize:vertical;min-height:4.5em;line-height:1.45}select.input{appearance:none;cursor:pointer;background-image:linear-gradient(45deg,#0000 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,#0000 50%);background-position:calc(100% - 13px) 55%,calc(100% - 8px) 55%;background-repeat:no-repeat;background-size:5px 5px;padding-right:1.8em}select.input option{background:var(--ap-panel-bg-solid);color:var(--ap-text)}input[type=number].input{font-variant-numeric:tabular-nums}input[type=range]{width:100%;accent-color:var(--ap-primary)}.switch{cursor:pointer;flex:none;width:2.2em;height:1.25em;display:inline-flex;position:relative}.switch input{opacity:0;cursor:pointer;margin:0;position:absolute;inset:0}.switch .track{border-radius:var(--ap-radius-pill);background:var(--ap-surface-2);border:1px solid var(--ap-border);width:100%;height:100%;transition:background .15s}.switch .thumb{background:var(--ap-muted);border-radius:50%;width:.9em;height:.9em;transition:transform .18s,background .15s;position:absolute;top:.18em;left:.18em}.switch input:checked+.track{background:var(--ap-primary);border-color:#0000}.switch input:checked~.thumb{background:var(--ap-on-primary);transform:translate(.95em)}.switch input:focus-visible+.track{box-shadow:var(--ap-ring)}.switch.sm{width:1.8em;height:1.05em}.switch.sm .thumb{width:.75em;height:.75em;top:.15em;left:.15em}.switch.sm input:checked~.thumb{transform:translate(.75em)}.segmented{border-radius:var(--ap-radius-md);background:var(--ap-surface-2);grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:2px;padding:2px;display:grid}.segmented button{border-radius:calc(var(--ap-radius-md) - 2px);min-width:0;min-height:1.9em;color:var(--ap-muted);cursor:pointer;white-space:nowrap;text-overflow:ellipsis;background:0 0;border:0;justify-content:center;align-items:center;gap:6px;padding:0 .4em;display:inline-flex;overflow:hidden}.segmented.dense button{font-size:var(--ap-font-size-sm);padding:0 2px}.segmented button:hover{color:var(--ap-text)}.segmented button.on{background:var(--ap-panel-bg);color:var(--ap-primary);font-weight:600;box-shadow:0 1px 3px #0000001f}.card{border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);background:var(--ap-surface)}.card-head{align-items:center;gap:var(--ap-space-2);min-height:2.25em;padding:0 var(--ap-space-2) 0 var(--ap-space-3);display:flex}.card-head.clickable{cursor:pointer;-webkit-user-select:none;user-select:none}.card-title{text-overflow:ellipsis;white-space:nowrap;flex:auto;min-width:0;font-weight:600;overflow:hidden}.card-body{padding:0 var(--ap-space-3) var(--ap-space-3)}.card>.card-body:empty{display:none}.chip{border:1px solid var(--ap-border);border-radius:var(--ap-radius-pill);background:var(--ap-surface);max-width:100%;min-height:1.75em;font-size:var(--ap-font-size-sm);white-space:nowrap;cursor:default;align-items:center;gap:5px;padding:0 .65em;display:inline-flex}button.chip{cursor:pointer}.chip:is(button):hover{background:var(--ap-surface-2)}.badge{border-radius:var(--ap-radius-pill);min-height:1.45em;font-size:var(--ap-font-size-xs);background:var(--ap-tint);color:var(--ap-primary);white-space:nowrap;align-items:center;padding:0 .5em;font-weight:600;display:inline-flex}.badge.neutral{background:var(--ap-surface-2);color:var(--ap-muted)}.badge.icon-badge{gap:.3em}.badge.icon-badge svg{width:1.1em;height:1.1em}.badge.warn{background:color-mix(in srgb, var(--ap-warning) 16%, transparent);color:var(--ap-warning)}.dot{background:currentColor;border-radius:50%;flex:none;width:.5em;height:.5em}.divider{background:var(--ap-border);height:1px;margin:var(--ap-space-2) 0}.empty{align-items:center;gap:var(--ap-space-2);padding:var(--ap-space-5) var(--ap-space-3);color:var(--ap-faint);text-align:center;flex-direction:column;display:flex}.empty svg.lucide{width:1.8em;height:1.8em}.tip{display:inline-flex;position:relative}.tip-bubble{z-index:2147483000;border-radius:var(--ap-radius-sm);background:color-mix(in srgb, var(--ap-text) 92%, transparent);width:max-content;max-width:min(280px,100vw - 16px);color:var(--ap-panel-bg-solid,#fff);font-size:var(--ap-font-size-xs);white-space:pre-line;overflow-wrap:anywhere;text-align:left;pointer-events:none;box-shadow:var(--ap-shadow);border:0;margin:0;padding:.45em .7em;font-weight:400;line-height:1.45;position:fixed;inset:0 auto auto 0;overflow:visible}:host([data-ap-theme=dark]) .tip-bubble{color:#160d1a}@keyframes ap-spin{to{transform:rotate(360deg)}}@keyframes ap-pulse{50%{opacity:.45}}.spin{animation:1s linear infinite ap-spin}.pulse{animation:1.4s ease-in-out infinite ap-pulse}@media (prefers-reduced-motion:reduce){.spin,.pulse{animation:none}}.scroll{scrollbar-width:thin;scrollbar-color:var(--ap-border) transparent;overflow:auto}\n:host(ap-cards),:host(ap-top-cards),:host(ap-stages){padding-right:var(--mes-right-spacing,30px)}.stages{--actor:var(--ap-primary);gap:var(--ap-space-2);margin:2px 0 var(--ap-space-2);flex-direction:column;display:flex}.stage-bar{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.stage-chip{--c:var(--actor);max-width:16em;color:var(--ap-muted);border-color:color-mix(in srgb, var(--c) 28%, var(--ap-border))}.stage-chip svg.lucide{color:var(--c)}.stage-chip:hover{color:var(--ap-text)}.stage-chip.open{color:var(--ap-text);background:color-mix(in srgb, var(--c) 14%, transparent);border-color:color-mix(in srgb, var(--c) 55%, transparent)}.stage-chip.pending{opacity:.5}.stage-chip.streaming{color:var(--ap-text)}.stage-chip.missing{opacity:.55;border-style:dashed}.stage-chip.interrupted{border-style:dashed}.stage-chip.error{--c:var(--ap-danger);color:var(--ap-danger);max-width:100%}.stage-body{border-left:2px solid color-mix(in srgb, var(--actor) 65%, transparent);padding:2px 0 2px var(--ap-space-3);background:linear-gradient(90deg, color-mix(in srgb, var(--actor) 7%, transparent), transparent 70%);border-radius:0 var(--ap-radius-sm) var(--ap-radius-sm) 0}.stage-text{max-height:18em;font-size:var(--ap-font-size-sm);color:color-mix(in srgb, var(--ap-text) 86%, transparent);padding:var(--ap-space-1) var(--ap-space-2) var(--ap-space-1) 0}.stage-empty{padding:var(--ap-space-1) 0}.patches{gap:var(--ap-space-2);padding:var(--ap-space-1) var(--ap-space-2) var(--ap-space-1) 0;flex-direction:column;display:flex}.patch{font-size:var(--ap-font-size-sm);gap:2px;display:grid}.patch-old{border-radius:var(--ap-radius-sm);background:color-mix(in srgb, var(--ap-danger) 10%, transparent);text-decoration:line-through;-webkit-text-decoration-color:color-mix(in srgb, var(--ap-danger) 60%, transparent);text-decoration-color:color-mix(in srgb, var(--ap-danger) 60%, transparent);padding:2px 6px}.patch-new{border-radius:var(--ap-radius-sm);background:color-mix(in srgb, var(--ap-success) 11%, transparent);padding:2px 6px}.patch-arrow{width:.9em;height:.9em;color:var(--ap-faint);margin-left:6px}.patch.failed{opacity:.5}.patch.failed .patch-old,.patch.failed .patch-new{background:var(--ap-surface-2);text-decoration:none}.patch-status{color:var(--ap-muted);align-items:center;gap:4px;display:inline-flex}.cards{gap:var(--ap-space-2);margin:var(--ap-space-2) 0 2px;flex-direction:column;display:flex}.cards.cards-top{margin:0 0 var(--ap-space-2);gap:4px}.section-icon{color:var(--ap-primary)}.chevron{color:var(--ap-faint);transition:transform .18s}.chevron.flipped{transform:rotate(180deg)}.mini-card .card-body{font-size:var(--ap-font-size-sm)}.sm-btn{min-height:1.8em;font-size:var(--ap-font-size-sm);padding:0 .65em}.reply-card{--actor:var(--ap-primary);padding:var(--ap-space-2) var(--ap-space-3) var(--ap-space-2) calc(var(--ap-space-3) + 4px);border-radius:var(--ap-radius-md);background:color-mix(in srgb, var(--actor) 7%, transparent);position:relative}.reply-card:before{content:\"\";background:var(--actor);border-radius:3px;width:3px;position:absolute;top:8px;bottom:8px;left:0}.reply-name{color:var(--actor);letter-spacing:.02em;margin-bottom:2px;font-weight:700}.rich p{margin:0 0 .6em}.rich p:last-child{margin-bottom:0}.rich p.special{border-radius:var(--ap-radius-sm);background:color-mix(in srgb, var(--ap-accent) 12%, transparent);color:var(--ap-text);padding:.35em .7em}.rich blockquote{border-left:2px solid var(--ap-border);color:var(--ap-muted);margin:0 0 .6em;padding:.1em 0 .1em .8em}.rich ul,.rich ol{margin:0 0 .6em;padding-left:1.3em}.rich code{font-family:var(--monoFontFamily,ui-monospace, monospace);background:var(--ap-surface-2);border-radius:4px;padding:0 .3em;font-size:.9em}.options-grid{gap:var(--ap-space-2);grid-template-columns:repeat(2,minmax(0,1fr));display:grid}@media (max-width:560px){.options-grid{grid-template-columns:1fr}}.option{padding:var(--ap-space-2) var(--ap-space-3);text-align:left;cursor:pointer;border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);background:var(--ap-surface);flex-direction:column;gap:2px;transition:border-color .15s,background .15s;display:flex}.option:hover{border-color:color-mix(in srgb, var(--ap-primary) 50%, transparent);background:var(--ap-tint)}.option-label{font-weight:600}.option-content{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.memory-ops{flex-wrap:wrap;gap:6px;display:flex}.memory-chip{max-width:20em;padding-right:.3em}.memory-chip .op-icon{width:.9em;height:.9em;color:var(--ap-primary)}.memory-chip.delete .op-icon{color:var(--ap-danger)}.memory-chip.undone{opacity:.45;text-decoration:line-through}.memory-chip .icon-btn.sm{width:1.4em;height:1.4em}.synopsis{padding:4px var(--ap-space-3);border-radius:var(--ap-radius-sm);cursor:pointer;color:var(--ap-muted)}.synopsis:hover{background:var(--ap-surface)}.synopsis-head{align-items:flex-start;gap:var(--ap-space-2);display:flex}.synopsis-line{align-items:center;gap:2px var(--ap-space-3);flex-wrap:wrap;flex:auto;min-width:0;display:flex}.synopsis-line>.row{text-overflow:ellipsis;max-width:100%;overflow:hidden}.synopsis-event{color:var(--ap-text)}.synopsis-summary{margin-top:4px}.synopsis-edit{opacity:0;flex:none;margin:-2px -6px -4px 0;transition:opacity .15s;display:inline-flex}.synopsis:hover .synopsis-edit,.synopsis-edit:focus-within{opacity:1}@media (hover:none){.synopsis-edit{opacity:.7}}.synopsis-editor{padding:var(--ap-space-2) var(--ap-space-3);font-size:var(--ap-font-size-sm);border:1px solid color-mix(in srgb, var(--ap-primary) 32%, var(--ap-border));border-radius:var(--ap-radius-md);background:var(--ap-surface);flex-direction:column;gap:6px;display:flex}.synopsis-fields{grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:6px;display:grid}.synopsis-field{min-width:0;display:block;position:relative}.synopsis-field svg.lucide{pointer-events:none;width:1em;height:1em;position:absolute;top:50%;left:.6em;transform:translateY(-50%)}.synopsis-field .input{padding-left:2em}.synopsis-event-input{font-weight:600}.synopsis-editor textarea.input{resize:none;min-height:3.4em;max-height:18em;overflow-y:auto}.synopsis-actions{align-items:center;gap:6px;margin-top:2px;display:flex}.synopsis-actions .btn svg.lucide{width:1em;height:1em}@media (hover:none){.synopsis-keys{visibility:hidden}}.row.tight{white-space:nowrap;gap:4px}.structure-component{flex-direction:column;gap:2px;display:flex}.structure-component .xs{color:var(--ap-danger)}.status-bar{align-items:flex-start;gap:var(--ap-space-2);padding:3px var(--ap-space-3);color:var(--ap-muted);border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface);display:flex}.status-line{align-items:center;gap:2px var(--ap-space-3);flex-wrap:wrap;flex:auto;min-width:0;display:flex}.status-line>.row{max-width:100%}.status-location{min-width:0;overflow:hidden}.status-bar:hover .synopsis-edit{opacity:1}.status-editor{padding:var(--ap-space-2) var(--ap-space-3);font-size:var(--ap-font-size-sm);border:1px solid color-mix(in srgb, var(--ap-primary) 32%, var(--ap-border));border-radius:var(--ap-radius-md);background:var(--ap-surface);flex-direction:column;gap:6px;display:flex}.status-fields{grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;display:grid}.status-fields>:nth-child(-n+3),.status-fields>:nth-child(5){grid-column:span 2}.status-fields>:nth-child(4){grid-column:span 4}@media (max-width:480px){.status-fields>*{grid-column:span 3!important}.status-fields>:nth-child(4){grid-column:span 6!important}}.row.end{justify-content:flex-end}.kv-list{gap:4px var(--ap-space-3);grid-template-columns:max-content 1fr;margin:0;display:grid}.kv-list dt{color:var(--ap-muted)}.kv-list dd{margin:0}.dock{margin:var(--ap-space-2) var(--ap-space-3);padding:var(--ap-space-2) var(--ap-space-3);border-radius:var(--ap-radius-md);background:var(--ap-panel-bg);border:1px solid var(--ap-border);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.anno-bubble{--actor:var(--ap-primary);z-index:2147483000;width:max-content;max-width:min(320px,100vw - 16px);max-height:min(50vh,24em);padding:var(--ap-space-2) var(--ap-space-3);border:1px solid color-mix(in srgb, var(--actor) 30%, var(--ap-border));border-radius:var(--ap-radius-md);background:var(--ap-panel-bg);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:var(--ap-text);box-shadow:var(--ap-shadow);font-size:var(--ap-font-size-sm);text-align:left;overflow-wrap:anywhere;margin:0;line-height:1.55;position:fixed;inset:0 auto auto 0;overflow:auto}.anno-author{font-weight:700;font-size:var(--ap-font-size-xs);color:var(--actor);letter-spacing:.02em;margin-bottom:2px}:host(ap-storyline){padding-right:var(--mes-right-spacing,30px);display:block}.storyline-badge{border:1px solid color-mix(in srgb, var(--ap-primary) 30%, var(--ap-border));border-radius:var(--ap-radius-pill);background:color-mix(in srgb, var(--ap-primary) 8%, transparent);max-width:100%;min-height:1.6em;color:var(--ap-muted);font-size:var(--ap-font-size-xs);cursor:pointer;align-items:center;gap:4px;margin:2px 0 4px;padding:1px 8px;display:inline-flex}.storyline-badge:hover{color:var(--ap-text);border-color:color-mix(in srgb, var(--ap-primary) 55%, transparent)}.storyline-badge svg.lucide{width:1.1em;height:1.1em;color:var(--ap-primary);flex:none}.storyline-badge .storyline-name{text-overflow:ellipsis;white-space:nowrap;font-weight:600;overflow:hidden}.storyline-badge .storyline-if{border-radius:var(--ap-radius-pill);background:color-mix(in srgb, var(--ap-warning) 18%, transparent);color:var(--ap-warning);padding:0 5px;font-weight:600}.storyline-badge.if-line{border-style:dashed}.storyline-badge svg.lucide.storyline-hidden{color:var(--ap-muted)}\n:host(ap-panel){border-radius:inherit}.panel{z-index:100;border-radius:inherit;color:var(--ap-text);background:0 0;flex-direction:column;display:flex;position:absolute;inset:0;overflow:hidden;container:ap-panel/inline-size}:host(ap-panel[data-ap-standalone]) .panel{--ap-blur:blur(var(--SmartThemeBlurStrength,10px));background:var(--ap-panel-bg-solid);-webkit-backdrop-filter:var(--ap-blur);backdrop-filter:var(--ap-blur)}.panel-enter-active,.panel-leave-active{transition:transform .2s,opacity .2s}.panel-enter-from,.panel-leave-to{opacity:0;transform:translateY(8px)}.panel-head{align-items:center;gap:var(--ap-space-2);padding:var(--ap-space-3) var(--ap-space-3) var(--ap-space-2) var(--ap-space-4);flex:none;display:flex}.panel-logo{border-radius:var(--ap-radius-md);background:linear-gradient(135deg, var(--ap-primary-500), var(--ap-accent-500));color:#fff;flex:none;place-items:center;width:2.1em;height:2.1em;display:grid}.panel-title{font-weight:700;font-size:var(--ap-font-size-lg);line-height:1.2}.panel-sub{font-size:var(--ap-font-size-xs);color:var(--ap-muted)}.tabs{padding:0 var(--ap-space-3);border-bottom:1px solid var(--ap-border);scrollbar-width:none;flex:none;gap:2px;display:flex;overflow-x:auto}.tab{min-width:3.6em;padding:var(--ap-space-2) 4px;color:var(--ap-muted);cursor:pointer;font-size:var(--ap-font-size-xs);background:0 0;border:0;flex-direction:column;flex:1 1 0;align-items:center;gap:2px;display:flex;position:relative}.tab:hover{color:var(--ap-text)}.tab.on{color:var(--ap-primary);font-weight:600}.tab.on:after{content:\"\";background:var(--ap-primary);border-radius:2px;height:2px;position:absolute;bottom:-1px;left:20%;right:20%}.tab svg.lucide{width:1.25em;height:1.25em}.tab span{text-overflow:ellipsis;white-space:nowrap;max-width:100%;overflow:hidden}.panel-body{min-height:0;padding:var(--ap-space-3) var(--ap-space-4) var(--ap-space-5);gap:var(--ap-space-3);flex-direction:column;flex:auto;display:flex}.section .card-body{gap:var(--ap-space-3);flex-direction:column;display:flex}.toolbar{align-items:center;gap:var(--ap-space-2);flex-wrap:wrap;display:flex}.field{flex-direction:column;gap:4px;min-width:0;display:flex}.field.inline{justify-content:space-between;align-items:center;gap:var(--ap-space-3);flex-direction:row}.field.inline .field-control{flex:none;justify-content:flex-end;display:flex}.field.inline .field-control .input{width:8em}.field-label{min-width:0;font-size:var(--ap-font-size-sm);color:var(--ap-muted);align-items:center;gap:4px;display:flex}.field.inline .field-label{color:var(--ap-text);font-size:var(--ap-font-size-md)}.field-label .icon-btn.sm{width:1.4em;height:1.4em;color:var(--ap-faint)}.dot.modified{color:var(--ap-primary)}.field-grid{gap:var(--ap-space-3);grid-template-columns:repeat(auto-fill,minmax(150px,1fr));display:grid}.slider{align-items:center;gap:var(--ap-space-2);grid-template-columns:1fr 5.2em;display:grid}.slider .input{text-align:right;padding:.2em .4em}.unit{align-items:center;gap:6px;display:flex}.preset-list{gap:var(--ap-space-2);flex-direction:column;display:flex}.preset-item{gap:var(--ap-space-3);padding:var(--ap-space-3);text-align:left;border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);background:var(--ap-surface);cursor:pointer;align-items:flex-start;width:100%;transition:border-color .15s,background .15s;display:flex}.preset-item:hover{border-color:color-mix(in srgb, var(--ap-primary) 40%, var(--ap-border))}.preset-item.on{border-color:var(--ap-primary);background:var(--ap-tint)}.preset-mark{border:1.5px solid var(--ap-border);width:1.3em;height:1.3em;color:var(--ap-on-primary);border-radius:50%;flex:none;place-items:center;margin-top:2px;display:grid}.preset-item.on .preset-mark{background:var(--ap-primary);border-color:var(--ap-primary)}.preset-mark svg.lucide{stroke-width:3px;width:.85em;height:.85em}.preset-name{font-weight:600}.preset-desc{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.module-row{align-items:center;gap:var(--ap-space-2);min-height:2em;display:flex}.module-row .grow{align-items:center;gap:4px;display:flex}.module-row .icon-btn.sm{width:1.4em;height:1.4em;color:var(--ap-faint)}.choice-list{flex-direction:column;gap:4px;display:flex}.choice-list.nested{padding-left:var(--ap-space-2);border-left:1px solid var(--ap-border);margin-left:.5em}.choice{align-items:center;gap:var(--ap-space-2);padding:6px var(--ap-space-2);border-radius:var(--ap-radius-sm);text-align:left;cursor:pointer;background:0 0;border:1px solid #0000;width:100%;display:flex}.choice:hover{background:var(--ap-surface-2)}.choice.on{border-color:color-mix(in srgb, var(--ap-primary) 55%, transparent);background:var(--ap-tint)}.choice .radio{border:1.5px solid var(--ap-faint);border-radius:50%;flex:none;place-items:center;width:1em;height:1em;display:grid}.choice.on .radio{border-color:var(--ap-primary)}.choice.on .radio:after{content:\"\";background:var(--ap-primary);border-radius:50%;width:.5em;height:.5em}.kv{flex-direction:column;gap:2px;display:flex}.kv-row{gap:var(--ap-space-2);border-bottom:1px solid var(--ap-border);grid-template-columns:minmax(5em,32%) 1fr auto;align-items:start;padding:6px 0;display:grid}.kv-row:last-of-type{border-bottom:0}.kv-key{font-weight:600;font-size:var(--ap-font-size-sm);padding-top:2px}.kv-actions{opacity:.4;transition:opacity .15s;display:flex}.kv-row:hover .kv-actions,.kv-row:focus-within .kv-actions{opacity:1}.kv-edit,.kv-empty{padding:var(--ap-space-2) 0}.btn.add{color:var(--ap-primary);align-self:flex-start;padding-left:.3em}.region{border-bottom:1px solid var(--ap-border)}.region:last-child{border-bottom:0}.region-head{align-items:center;gap:var(--ap-space-2);cursor:pointer;padding:6px 0;display:flex}.region-msg{padding:4px 0 8px}.region-msg .pre{border-radius:var(--ap-radius-sm);background:var(--ap-surface-2);max-height:14em;padding:6px 8px}.req{border-bottom:1px solid var(--ap-border);padding:6px 0}.req:last-child{border-bottom:0}.req pre{border-radius:var(--ap-radius-sm);background:var(--ap-surface-2);max-height:18em;margin:6px 0 0;padding:6px 8px}.status-dot.online{color:var(--ap-success)}.status-dot.error{color:var(--ap-danger)}.status-dot.connecting{color:var(--ap-warning)}.status-dot.off{color:var(--ap-faint)}.swatches{align-items:center;gap:6px;display:flex}.swatch{border:2px solid var(--ap-border);cursor:pointer;border-radius:50%;width:1.6em;height:1.6em;padding:0;overflow:hidden}.swatch input{opacity:0;cursor:pointer;width:100%;height:100%}.preset-info{gap:2px}.preset-head{gap:6px}.preset-actions{gap:0}.text-danger{color:var(--ap-danger)}.text-warning{color:var(--ap-warning)}.clickable{cursor:pointer}.caret{transition:transform .15s}.caret.open{transform:rotate(90deg)}.build{text-align:center;padding-top:var(--ap-space-2)}.tab-col{gap:var(--ap-space-3)}.input.bare{background-color:#0000;border-color:#0000;width:auto;min-width:0;padding-left:.35em}.input.bare:hover{border-color:var(--ap-border)}.input.bare:focus{border-color:var(--ap-primary)}.chip.on{border-color:color-mix(in srgb, var(--ap-primary) 55%, transparent);background:var(--ap-tint);color:var(--ap-primary)}.um-list{margin:0 calc(-1 * var(--ap-space-2));flex-direction:column;gap:2px;display:flex}.um-row{min-height:2.6em;padding:0 var(--ap-space-2);border-radius:var(--ap-radius-sm);align-items:center;gap:4px;transition:background .15s,opacity .15s;display:flex}.um-row:hover{background:var(--ap-surface-2)}.um-row.dragging{background:var(--ap-tint)}.um-row.off .um-open{opacity:.55}.um-grip{color:var(--ap-faint);cursor:grab;touch-action:none;margin-left:-4px;display:inline-flex}.um-row.dragging .um-grip{cursor:grabbing;color:var(--ap-primary)}.um-open{text-align:left;cursor:pointer;background:0 0;border:0;flex-direction:column;flex:auto;align-items:flex-start;gap:0;min-width:0;padding:4px 0;display:flex}.um-row-name{max-width:100%}.um-row-meta{max-width:100%;line-height:1.3}.um-flag{width:1em;height:1em;margin:0 2px}.um-zap{color:var(--ap-primary)}.um-new{border:1px dashed var(--ap-border);border-radius:var(--ap-radius-md);width:100%;min-height:2.6em;color:var(--ap-muted);cursor:pointer;background:0 0;justify-content:center;align-items:center;gap:6px;transition:color .15s,border-color .15s,background .15s;display:flex}.um-picker{margin-bottom:var(--ap-space-2);padding:4px var(--ap-space-2) var(--ap-space-2);border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);background:var(--ap-surface-2);flex-direction:column;gap:2px;display:flex}.um-picker-head{justify-content:space-between;align-items:center;gap:var(--ap-space-2);display:flex}.um-choice{align-items:flex-start;gap:var(--ap-space-2);width:100%;padding:6px var(--ap-space-2);border-radius:var(--ap-radius-sm);color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;transition:background .15s;display:flex}.um-choice:hover,.um-choice:focus-visible{background:var(--ap-tint)}.um-choice>svg.lucide{width:1.1em;height:1.1em;color:var(--ap-primary);flex:none;margin-top:.15em}.um-choice-text{flex-direction:column;min-width:0;line-height:1.35;display:flex}.um-choice-desc{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.um-new:hover{color:var(--ap-primary);border-color:color-mix(in srgb, var(--ap-primary) 50%, transparent);background:var(--ap-tint)}.um-groups{gap:var(--ap-space-2);flex-direction:column;display:flex}.um-groups.um-dragging,.um-groups.um-dragging *{cursor:grabbing;-webkit-user-select:none;user-select:none}.um-group{padding:2px var(--ap-space-2) 4px;border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);background:var(--ap-surface);flex-direction:column;gap:2px;transition:background .15s,border-color .15s;display:flex}.um-group.collapsed{padding-bottom:2px}.um-group.dragging{border-color:color-mix(in srgb, var(--ap-primary) 55%, transparent);background:var(--ap-tint)}.um-group-head{align-items:center;gap:2px;min-height:2.2em;margin-left:-4px;display:flex}.um-group-head>.um-grip{margin-left:0}.um-chevron svg.lucide{transition:transform .15s}.um-chevron.open svg.lucide{transform:rotate(90deg)}.um-group-name{text-overflow:ellipsis;flex:6em;font-weight:600}.um-group-count{background:var(--ap-surface-2);text-align:center;border-radius:999px;flex:none;min-width:1.6em;padding:0 .4em;line-height:1.6}.um-group-switch{flex:none;margin-left:4px}.um-group.off .um-group-name,.um-group.off .um-group-count,.um-group.off .um-list{opacity:.55}.um-group-confirm{align-items:center;gap:2px var(--ap-space-2);padding:4px var(--ap-space-2);border-radius:var(--ap-radius-sm);background:color-mix(in srgb, var(--ap-danger) 8%, transparent);flex-wrap:wrap;display:flex}.um-group-confirm>span{flex:100%}.um-group-confirm .btn.danger{color:var(--ap-danger)}.um-group .um-list{margin:0 calc(-1 * var(--ap-space-2) + 1px)}.um-group .um-picker{margin:2px 0 4px}.um-drop{min-height:2.4em;margin:0 var(--ap-space-2);border:1px dashed var(--ap-border);border-radius:var(--ap-radius-sm);justify-content:center;align-items:center;display:flex}.um-radio{cursor:pointer;background:0 0;border:0;place-items:center;width:2.2em;height:1.6em;padding:0;display:inline-grid}.um-radio .radio{border:1.5px solid var(--ap-faint);border-radius:50%;place-items:center;width:1.05em;height:1.05em;transition:border-color .15s;display:grid}.um-radio:hover .radio,.um-radio.on .radio{border-color:var(--ap-primary)}.um-radio.on .radio:after{content:\"\";background:var(--ap-primary);border-radius:50%;width:.52em;height:.52em}.um-move{max-width:12em;position:relative;overflow:hidden}.um-move select{opacity:0;cursor:pointer;width:100%;position:absolute;inset:0}.um-editor{gap:var(--ap-space-3);flex-direction:column;display:flex}.um-head{align-items:center;gap:var(--ap-space-2);margin-left:-6px;display:flex}.um-name{font-size:var(--ap-font-size-lg);flex:auto;font-weight:600}.um-entry{flex-direction:column;gap:6px;display:flex}.um-entry>*,.um-entry-head>*{transition:opacity .15s}.um-entry+.um-entry{padding-top:var(--ap-space-3);border-top:1px solid var(--ap-border)}.um-entry-head{flex-wrap:wrap;align-items:center;gap:2px;min-width:0;display:flex}.um-entry-head>.switch{margin-right:6px}.um-entry.off .um-entry-head>:not(.switch),.um-entry.off>:not(.um-entry-head){opacity:.55}.um-entry-head select.grow{text-overflow:ellipsis;flex:8em;min-width:0;font-weight:600}.um-entry.lost .um-entry-head select.grow{color:var(--ap-warning)}.um-role{field-sizing:content;text-overflow:ellipsis;min-width:0;color:var(--ap-muted);font-size:var(--ap-font-size-sm);flex:none}.um-text,.um-var-key,.um-var-value{font-family:var(--monoFontFamily,ui-monospace, SFMono-Regular, Menlo, monospace);font-size:var(--ap-font-size-sm)}.um-text{field-sizing:content;min-height:5.5em;max-height:24em}.um-warn{color:var(--ap-warning);align-items:center;gap:6px;display:flex}.um-warn svg.lucide{width:1.1em;height:1.1em}.um-var-label{flex:8em;min-width:0;padding:0 .35em;font-weight:600}.um-entry.lost .um-var-label{color:var(--ap-warning)}.um-var-row{grid-template-columns:auto 1fr auto;align-items:start;gap:4px;display:grid}.um-var-row>.switch{margin:calc(.375em + 1px) 4px 0 0}.um-var-pair{padding:2px var(--ap-space-2) var(--ap-space-2);border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface);flex-direction:column;gap:2px;display:flex}.um-var-pair-head{align-items:center;gap:2px;margin-right:-6px;display:flex}.um-var-key{text-overflow:ellipsis;flex:auto;min-width:0;font-weight:600}.um-var-row>*,.um-var-pair>*,.um-var-pair-head>*{transition:opacity .15s}.um-var-row.off>:not(.switch),.um-var-pair.off>:not(.um-var-pair-head),.um-var-pair.off .um-var-pair-head>:not(.switch){opacity:.55}.um-var-key::-webkit-calendar-picker-indicator{display:none!important}textarea.input.um-var-value{field-sizing:content;resize:none;min-width:0;min-height:0;max-height:12em}.um-var-add{align-self:flex-start}.um-foot{flex-wrap:wrap;align-items:center;gap:2px;margin:0 -.5em;display:flex}.um-foot .btn{color:var(--ap-muted)}.um-foot .btn:hover:not(:disabled){color:var(--ap-text);background:var(--ap-surface-2)}.um-foot .btn.danger:hover:not(:disabled),.um-foot .btn.armed{color:var(--ap-danger)}.um-foot .btn.armed{background:color-mix(in srgb, var(--ap-danger) 10%, transparent)}.trigger{gap:var(--ap-space-2);flex-direction:column;display:flex}.always{padding:2px 0}.rule{padding:6px var(--ap-space-2) var(--ap-space-2);border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface);flex-direction:column;gap:6px;display:flex}.rule-head{align-items:center;gap:2px;min-width:0;margin-left:-.35em;display:flex}.rule-subject{field-sizing:content;text-overflow:ellipsis;flex:none;min-width:0;max-width:60%;font-weight:600}.rule-target{text-overflow:ellipsis;flex:auto;min-width:0}.rule-body{flex-direction:column;gap:6px;display:flex}.rule-op{color:var(--ap-muted);align-self:flex-start;margin-left:-.35em}.rule-cmp{flex:none;width:4.2em}.rule-scope{flex:10em}.rule-join{text-transform:uppercase;letter-spacing:.04em;align-self:center;margin:-4px 0}.rule-error{color:var(--ap-danger)}.option-chips{gap:4px}.option-chips .chip{cursor:pointer}.depth{width:3.6em;padding-right:.2em}.kw-words{align-items:flex-start;gap:4px}.chips-input{cursor:text;flex-wrap:wrap;align-items:center;gap:4px;min-height:2.1em;padding:3px 4px;display:flex}.chips-input .chip{background:var(--ap-tint);color:var(--ap-primary);border-color:#0000;gap:2px;padding-right:2px}.chips-input .chip.mono{font-family:var(--monoFontFamily,ui-monospace, SFMono-Regular, Menlo, monospace)}.chip-x{width:1.3em;height:1.3em;color:inherit;cursor:pointer;opacity:.7;background:0 0;border:0;border-radius:50%;place-items:center;padding:0;display:inline-grid}.chip-x:hover{opacity:1;background:color-mix(in srgb, var(--ap-primary) 16%, transparent)}.chip-x svg.lucide{width:.85em;height:.85em}.chips-draft{background:0 0;border:0;outline:none;flex:5em;min-width:5em;padding:2px 4px}.btn.add.picker{position:relative;overflow:hidden}.btn.add.picker select{opacity:0;cursor:pointer;width:100%;position:absolute;inset:0}@container ap-panel (width<=420px){.tabs.many .tab span{display:none}.tabs.many .tab{min-width:2.4em;padding:var(--ap-space-2) 2px}.tabs.many .tab svg.lucide{width:1.35em;height:1.35em}}@container ap-panel (width<=340px){.tab span{display:none}.tab{min-width:2.4em;padding:var(--ap-space-2) 2px}.tab svg.lucide{width:1.35em;height:1.35em}.panel-head{padding-left:var(--ap-space-3)}.panel-body{padding-left:var(--ap-space-3);padding-right:var(--ap-space-3)}.segmented{grid-template-columns:repeat(auto-fit,minmax(4.6em,1fr));grid-auto-flow:row}.segmented.dense button{padding:0 .4em}.um-foot .btn:not(.armed)>span{display:none}.um-role{order:1;margin-left:calc(2.51429em + 8px)}}.preset-banner{align-items:center;gap:6px var(--ap-space-2);border-radius:var(--ap-radius-sm);background:var(--ap-tint);border:1px solid color-mix(in srgb, var(--ap-primary) 28%, transparent);font-size:var(--ap-font-size-sm);flex-wrap:wrap;margin-top:6px;margin-bottom:4px;padding:5px 5px 5px 10px;line-height:1.35;display:flex}.preset-banner-icon{color:var(--ap-primary)}.preset-banner-text{flex:11em;min-width:0}.preset-banner .btn{min-height:1.8em;margin-left:auto;padding:0 .7em}.custom-ui-list{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.custom-ui-list .grow{flex:auto;min-width:0}.storylines-head{gap:var(--ap-space-2);min-height:1.6em;padding:0 var(--ap-space-1) 0 var(--ap-space-3)}.storyline-card.current{border-color:color-mix(in srgb, var(--ap-primary) 45%, var(--ap-border))}.storyline-card.hidden .card-title{color:var(--ap-muted)}.storyline-dot{background:var(--ap-primary);border-radius:50%;flex:none;width:.5em;height:.5em}.storyline-flag{width:1.05em;height:1.05em;color:var(--ap-faint);flex:none}.storyline-toolbar{margin-bottom:var(--ap-space-1);border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-surface-2);align-self:flex-start;align-items:center;gap:2px;padding:2px;display:flex}.storyline-toolbar .icon-btn[aria-pressed=true]{background:var(--ap-tint)}.storyline-toolbar.solo{padding:0}.storyline-toolbar.solo .icon-btn.sm{width:calc(1.6em - 2px);height:calc(1.6em - 2px)}.storyline-toolbar-sep{background:var(--ap-border);align-self:stretch;width:1px;margin:3px 2px}.storyline-floors{flex-direction:column;gap:2px;max-height:22em;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.storyline-floors li{border-radius:var(--ap-radius-sm);padding:2px 4px}.storyline-floors li:hover{background:var(--ap-surface-2)}\n.media-conn{gap:var(--ap-space-3)}.media-advanced{gap:var(--ap-space-3);flex-direction:column;display:flex}.media-advanced-toggle{color:var(--ap-muted);align-self:flex-start;gap:4px}.media-refs{gap:var(--ap-space-2)}.media-ref{align-items:center;gap:var(--ap-space-2);min-width:0;display:flex}.media-ref-group{gap:var(--ap-space-2)}.media-ref-group-title{color:var(--ap-muted);font-size:.85em;font-weight:600}.media-ref-thumb{object-fit:cover;border-radius:var(--ap-radius-sm);background:var(--ap-surface-2);flex:none;width:2.6em;height:2.6em}.blob-placeholder{background:var(--ap-surface-2);display:inline-block}.image-card{gap:var(--ap-space-2);display:grid}.image-card.multi{grid-template-columns:repeat(auto-fill,minmax(min(100%,14em),1fr))}.image-figure{flex-direction:column;gap:4px;min-width:0;margin:0;display:flex}.image-frame{border-radius:var(--ap-radius-md);background:var(--ap-surface-2);position:relative;overflow:hidden}.image-frame.empty{border:1px dashed var(--ap-border);background:0 0;max-height:22em}.image-open{cursor:zoom-in;background:0 0;border:0;width:100%;padding:0;display:block}.image-open img{object-fit:contain;width:100%;height:auto;max-height:70vh;display:block}.image-empty{justify-content:center;align-items:center;gap:var(--ap-space-2);padding:var(--ap-space-3);text-align:center;flex-direction:column;display:flex;position:absolute;inset:0}.image-empty>svg.lucide{width:1.6em;height:1.6em}.image-prompt{-webkit-line-clamp:6;white-space:pre-wrap;-webkit-box-orient:vertical;max-height:100%;margin:0;display:-webkit-box;overflow:hidden}.image-busy{justify-content:center;align-items:center;gap:var(--ap-space-2);color:var(--ap-text);background:color-mix(in srgb, var(--ap-panel-bg-solid) 70%, transparent);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);display:flex;position:absolute;inset:0}.image-pager{border-radius:var(--ap-radius-pill);color:#fff;background:#00000073;align-items:center;gap:2px;padding:0 4px;display:flex;position:absolute;bottom:6px;right:6px}.image-pager .icon-btn{color:inherit}.image-foot{align-items:center;gap:var(--ap-space-2);min-height:1.9em;display:flex}.image-error{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.image-tools{flex:none}.image-panel{gap:var(--ap-space-3)}@media (max-width:600px){.image-panel{gap:var(--ap-space-2)}.image-versions{grid-template-columns:repeat(auto-fill,minmax(5.5em,1fr))}}.image-panel-prompt{resize:vertical;field-sizing:content;min-height:5em;max-height:40vh}.image-panel-ref{cursor:pointer}.image-panel-row{align-items:flex-start;gap:var(--ap-space-2);flex-wrap:nowrap}.image-panel-row>.field:first-child{flex:none}.image-panel-row>.field.grow{flex:auto;min-width:0}.image-versions{gap:var(--ap-space-2);grid-template-columns:repeat(auto-fill,minmax(7em,1fr));display:grid}.image-version{flex-direction:column;gap:2px;min-width:0;display:flex}.image-version-pick{border-radius:var(--ap-radius-md);background:var(--ap-surface-2);cursor:pointer;aspect-ratio:1;border:2px solid #0000;padding:0;display:block;overflow:hidden}.image-version-pick img,.image-version-pick .blob-placeholder{object-fit:cover;width:100%;height:100%;display:block}.image-version.on .image-version-pick{border-color:var(--ap-primary)}.image-version-tools{justify-content:space-between;display:flex}.image-panel-status{align-items:center}.image-panel-actions{flex-wrap:nowrap}.image-panel-actions>.btn{white-space:nowrap;flex:none}.image-panel-restore{margin-inline-end:auto}.image-viewer{color:#fff;background:0 0;border:0;flex-direction:column;justify-content:center;align-items:center;width:100vw;max-width:100vw;height:100vh;max-height:100vh;margin:0;padding:0;display:flex}.image-viewer:not([open]){display:none}.image-viewer::backdrop{background:#000000d1}.image-viewer-img{object-fit:contain;-webkit-user-select:none;user-select:none;max-width:96vw;max-height:calc(100vh - 4.5em)}.image-viewer-bar{align-items:center;gap:var(--ap-space-2);width:min(96vw,60em);padding:var(--ap-space-2);display:flex}.image-viewer-bar .icon-btn{color:#fff}.image-viewer-caption{opacity:.85}.media-dialog-layer{top:var(--topBarBlockSize,0px);height:calc(100dvh - var(--topBarBlockSize,0px));z-index:2147481000;overscroll-behavior:contain;background:#00000073;place-items:center;padding:1em;display:grid;position:fixed;left:0;right:0}.media-dialog{border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);width:min(44em,100%);max-height:100%;color:var(--ap-text);background:var(--ap-panel-bg-solid);box-shadow:var(--ap-shadow);outline:none;flex-direction:column;display:flex;overflow:hidden}.media-dialog-head{align-items:center;gap:var(--ap-space-2);padding:var(--ap-space-2) var(--ap-space-2) var(--ap-space-2) var(--ap-space-3);border-bottom:1px solid var(--ap-border);display:flex}.media-dialog-body{min-height:0;padding:var(--ap-space-3);flex:auto;overflow:auto}@media (max-width:600px){.media-dialog-layer{padding:0}.media-dialog{border:0;border-top:1px solid var(--ap-border);width:100%;height:100%;box-shadow:none;border-radius:0}}.speech-card{align-items:center;gap:var(--ap-space-2);min-height:2em;padding:0 var(--ap-space-1,4px);border-radius:var(--ap-radius-md);background:color-mix(in srgb, var(--ap-primary) 5%, transparent);display:flex}.speech-track{flex:auto;align-items:center;gap:2px;min-width:3em;height:1.4em;display:flex}.speech-seg{background:var(--ap-border);cursor:pointer;border:0;border-radius:2px;flex:1 1 0;min-width:3px;height:4px;padding:0;transition:height .12s,background .12s}.speech-seg.narration{opacity:.6}.speech-seg.ready{background:color-mix(in srgb, var(--ap-primary) 45%, transparent)}.speech-seg.loading{background:color-mix(in srgb, var(--ap-primary) 30%, transparent);animation:1.2s ease-in-out infinite ap-pulse}.speech-seg.error{background:var(--ap-danger)}.speech-seg.on{background:var(--ap-primary);opacity:1;height:8px}.speech-seg:hover{height:8px}.speech-who{flex:0 auto;max-width:8em}.speech-panel{gap:var(--ap-space-2);flex-direction:column;display:flex}.speech-panel-bar{flex-wrap:wrap;align-items:center;gap:4px;display:flex}.speech-panel-bar>.btn{margin-right:4px}.speech-panel-format{align-items:center;gap:4px;margin:0;display:flex}.speech-panel-list{gap:var(--ap-space-2);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.speech-panel-seg{padding:4px var(--ap-space-2) var(--ap-space-2);border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);flex-direction:column;gap:4px;transition:border-color .15s,background .15s;display:flex}.speech-panel-seg.narration{background:var(--ap-surface-2)}.speech-panel-seg.playing{border-color:color-mix(in srgb, var(--ap-primary) 55%, transparent);background:var(--ap-tint)}.speech-panel-seg.error{border-color:color-mix(in srgb, var(--ap-danger) 45%, transparent)}.speech-panel-head{align-items:center;gap:var(--ap-space-2);min-width:0;margin-left:-4px;display:flex}.speech-panel-who{flex:0 auto;max-width:12em}.speech-panel-state{flex:none}.speech-panel-display{white-space:pre-wrap;margin:0}.speech-panel-text{field-sizing:content;min-height:2.6em;max-height:14em;font-family:var(--monoFontFamily,ui-monospace, SFMono-Regular, Menlo, monospace)}.speech-panel-seg.edited .speech-panel-text{border-color:color-mix(in srgb, var(--ap-primary) 40%, var(--ap-border))}.speech-panel-actions{justify-content:flex-end;align-items:center;gap:4px;min-height:1.9em;display:flex}.speech-panel-head>.icon-btn:last-child{margin-right:-4px}.speech-panel-edited{background:var(--ap-primary);border-radius:50%;flex:none;width:6px;height:6px}@media (max-width:600px){.speech-panel-voice{display:none}.speech-panel-head>.speech-panel-who{flex:auto;max-width:none}}.speech-panel-actions .btn{min-height:1.9em;font-size:var(--ap-font-size-sm);padding:0 .8em}.voice-ask{width:min(26em,100vw - 2em);padding:var(--ap-space-3);border:1px solid var(--ap-border);border-radius:var(--ap-radius-md);color:var(--ap-text);background:var(--ap-panel-bg-solid);box-shadow:var(--ap-shadow)}.voice-ask::backdrop{background:#0006}.speech-binding{align-items:flex-start;gap:var(--ap-space-2);min-width:0;display:flex}.speech-binding>.input:first-child{flex:0 9em;min-width:5em}.speech-voice{flex:auto;align-items:center;gap:4px;min-width:0;display:flex}.speech-voice>.input{flex:auto;min-width:0}.voice-menu{z-index:2147482000;border:1px solid var(--ap-border);border-radius:var(--ap-radius-sm);background:var(--ap-panel-bg-solid);max-height:min(16em,50vh);color:var(--ap-text);box-shadow:var(--ap-shadow);margin:0;padding:4px;position:fixed;inset:0 auto auto 0;overflow:auto}.voice-option{align-items:center;gap:var(--ap-space-2);min-height:2em;padding:2px var(--ap-space-2);border-radius:var(--ap-radius-sm);cursor:pointer;display:flex}.voice-option.on{background:var(--ap-surface-2)}.voice-option .col{gap:0;line-height:1.3}.voice-menu-note{padding:4px var(--ap-space-2);align-items:center;display:flex}.image-open .blob-placeholder{width:100%;min-height:8em;display:block}");
var cU = new CSSStyleSheet(), lU = [sU, cU], uU = [
	[50, "white 92%"],
	[100, "white 84%"],
	[200, "white 68%"],
	[300, "white 48%"],
	[400, "white 24%"],
	[600, "black 14%"],
	[700, "black 28%"],
	[800, "black 42%"],
	[900, "black 54%"]
];
function dU(e, t) {
	let n = [`--ap-${e}-500: ${t};`];
	for (let [r, i] of uU) n.push(`--ap-${e}-${r}: color-mix(in oklab, ${t}, ${i});`);
	return n.join(" ");
}
function fU(e) {
	let t = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(e);
	if (t) return [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	];
	let n = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());
	if (!n) return null;
	let r = n[1].length === 3 ? [...n[1]].map((e) => e + e).join("") : n[1];
	return [
		0,
		2,
		4
	].map((e) => parseInt(r.slice(e, e + 2), 16));
}
function pU() {
	let e = fU(getComputedStyle(document.documentElement).getPropertyValue("--SmartThemeBodyColor") || getComputedStyle(document.body).color);
	if (!e) return "dark";
	let [t, n, r] = e.map((e) => e / 255);
	return .2126 * t + .7152 * n + .0722 * r > .5 ? "dark" : "light";
}
var mU = /* @__PURE__ */ new Set();
function hU(e) {
	return mU.add(e), e.dataset.apTheme = oU.mode, () => mU.delete(e);
}
function gU() {
	let e = pU();
	if (e !== oU.mode) {
		oU.mode = e;
		for (let t of mU) t.dataset.apTheme = e;
	}
}
function _U() {
	oU.mode = pU();
	let e, t = () => {
		cancelAnimationFrame(e), e = requestAnimationFrame(gU);
	};
	new MutationObserver(t).observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), new MutationObserver(t).observe(document.body, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), document.addEventListener("visibilitychange", t), yo(() => {
		let e = CP.value?.theme?.[oU.mode] ?? {}, t = J().ui, n = [];
		for (let [t, r] of Object.entries(e)) t === "primary" || t === "accent" ? n.push(dU(t, r)) : n.push(`--ap-${t}: ${r};`);
		t.primary && n.push(dU("primary", t.primary)), t.accent && n.push(dU("accent", t.accent)), cU.replaceSync(`:host { ${n.join(" ")} }`);
	});
}
function vU(e, t = "accent") {
	let n = e || t;
	return n === "primary" || n === "accent" ? `var(--ap-${n})` : n;
}
// src/ui/host.ts
function yU(e, t, n = []) {
	if (customElements.get(e)) return;
	class r extends HTMLElement {
		static observedAttributes = n;
		app = null;
		unregister = null;
		connectedCallback() {
			this.mount();
		}
		disconnectedCallback() {
			this.unmount();
		}
		attributeChangedCallback(e, t, n) {
			this.app && t !== n && (this.unmount(), this.mount());
		}
		mount() {
			if (this.app) return;
			let e = this.shadowRoot ?? this.attachShadow({ mode: "open" });
			e.adoptedStyleSheets = lU, e.replaceChildren();
			let r = document.createElement("div");
			r.className = "ap-root", e.append(r);
			let i = {};
			for (let e of n) {
				let t = this.getAttribute(e);
				i[e] = t !== null && /^-?\d+$/.test(t) ? Number(t) : t;
			}
			this.unregister = hU(this), this.app = hm(t, i), this.app.mount(r);
		}
		unmount() {
			this.app?.unmount(), this.app = null, this.unregister?.(), this.unregister = null;
		}
	}
	customElements.define(e, r);
}
// src/ui/annotations/match.ts
var bU = /[\u200B-\u200D\u2060\uFEFF\u00AD*_~`]/, xU = /\s/, SU = /[“”„‟〝〞＂「」]/, CU = /[‘’‚‛『』＇]/;
function wU(e) {
	let t = "", n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (!bU.test(i)) {
			if (xU.test(i)) {
				if (t.endsWith(" ")) continue;
				i = " ";
			} else SU.test(i) ? i = "\"" : CU.test(i) && (i = "'");
			t += i, n.push(r);
		}
	}
	return {
		text: t,
		map: n
	};
}
var TU = (e) => wU(e).text;
function EU(e, t) {
	let n = [];
	if (!t) return n;
	for (let r = e.indexOf(t); r >= 0; r = e.indexOf(t, r + 1)) n.push(r);
	return n;
}
function eW(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[e.length - 1 - n] === t[t.length - 1 - n];) n++;
	return n;
}
function tW(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n];) n++;
	return n;
}
function nW(e, t, n, r = wU(e)) {
	let i = TU(n.quote).trim();
	if (!i) return null;
	let a = EU(r.text, i), o;
	if (!a.length) return null;
	if (a.length === 1) o = a[0];
	else {
		let e = TU(n.prefix), s = TU(n.suffix), c = 0, l = a.map((t) => {
			let n = eW(e, r.text.slice(Math.max(0, t - e.length), t)) + tW(s, r.text.slice(t + i.length, t + i.length + s.length));
			return c = Math.max(c, n), {
				at: t,
				score: n
			};
		}), u = EU(TU(t.slice(0, n.start)), i).length;
		if (c > 0) {
			let e = l.filter((e) => e.score === c);
			o = (e.length > 1 ? e[Math.min(u, e.length - 1)] : e[0]).at;
		} else i.length >= 4 && a[u] !== void 0 && (o = a[u]);
	}
	return o === void 0 ? null : [r.map[o], r.map[o + i.length - 1] + 1];
}
function rW(e, t, n = !1) {
	let r = 0;
	for (let i = 0; i < e.length; i++) {
		let a = e[i].length;
		if (t < r + a || n && t === r + a) return [i, t - r];
		r += a;
	}
	return [e.length - 1, e[e.length - 1]?.length ?? 0];
}
// src/ui/annotations/surface.ts
var iW = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"TEMPLATE",
	"TEXTAREA",
	"NOSCRIPT",
	"IFRAME",
	"OBJECT",
	"AP-STAGES",
	"AP-CARDS",
	"AP-TOP-CARDS",
	"AP-ANNO-BUBBLE"
]);
function aW(e, t) {
	let n = t.get(e);
	if (n !== void 0) return n;
	if (iW.has(e.tagName.toUpperCase())) n = !1;
	else if (typeof e.checkVisibility == "function") n = e.checkVisibility();
	else {
		let r = e.ownerDocument.defaultView;
		(n = !e.hidden && (!r || r.getComputedStyle(e).display !== "none")) && e.parentElement && (n = aW(e.parentElement, t));
	}
	return t.set(e, n), n;
}
function oW(e) {
	let t = e.ownerDocument, n = /* @__PURE__ */ new Map(), r = [], i = t.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode(e) {
		return e.nodeType === Node.ELEMENT_NODE ? iW.has(e.tagName.toUpperCase()) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : e.data && e.parentElement && aW(e.parentElement, n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (let e = i.nextNode(); e; e = i.nextNode()) r.push(e);
	return r;
}
function sW(e, t, n, r = oW(e)) {
	let i = r.map((e) => e.data), a = i.join(""), o = wU(a), s = [];
	for (let e of n) {
		let n = nW(a, t, e, o);
		n && s.push({
			item: e,
			start: rW(i, n[0]),
			end: rW(i, n[1], !0)
		});
	}
	return {
		nodes: r,
		located: s
	};
}
function cW(e, t) {
	let n = e.nodes[0].ownerDocument.createRange();
	return n.setStart(e.nodes[t.start[0]], t.start[1]), n.setEnd(e.nodes[t.end[0]], t.end[1]), n;
}
var lW = (e, t) => e[0] < t[0] || e[0] === t[0] && e[1] < t[1];
function uW(e, t, n) {
	let r = [...e.located].sort((e, t) => lW(e.start, t.start) ? 1 : lW(t.start, e.start) ? -1 : 0), i = null;
	for (let a of r) if (!(i && lW(i, a.end))) {
		i = a.start;
		for (let r = a.end[0]; r >= a.start[0]; r--) {
			let i = e.nodes[r], o = r === a.start[0] ? a.start[1] : 0, s = r === a.end[0] ? a.end[1] : i.length;
			if (o >= s || !i.parentNode || i.parentElement?.namespaceURI !== "http://www.w3.org/1999/xhtml") continue;
			s < i.length && i.splitText(s);
			let c = o > 0 ? i.splitText(o) : i, l = i.ownerDocument.createElement(t);
			c.parentNode.insertBefore(l, c), l.append(c), n(l, a);
		}
	}
}
function dW(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.parentNode && (t.add(n.parentNode), n.replaceWith(...n.childNodes));
	for (let e of t) e.normalize();
}
// src/ui/annotations/layer.ts
var fW = 0;
function pW(e, t) {
	let n = e.left, r = e.top, i = t.defaultView;
	for (; i && i !== window;) {
		let e = i.frameElement;
		if (!e) break;
		let t = e.getBoundingClientRect();
		n += t.left + e.clientLeft, r += t.top + e.clientTop, i = e.ownerDocument.defaultView;
	}
	return {
		left: n,
		top: r,
		width: e.width,
		height: e.height
	};
}
var mW = (e, t, n) => t >= e.left - 1 && t <= e.right + 1 && n >= e.top - 1 && n <= e.bottom + 1;
function hW(e) {
	let t = e.defaultView;
	return !!(t?.CSS?.highlights && t.Highlight);
}
var gW = class {
	spec;
	states = /* @__PURE__ */ new Map();
	marked = null;
	constructor(e) {
		this.spec = e;
	}
	get styleId() {
		return `${this.spec.name}-style`;
	}
	injectStyle(e) {
		let t = e.getElementById(this.styleId);
		t || (t = e.createElement("style"), t.id = this.styleId, (e.head ?? e.documentElement).append(t));
		let n = this.spec.css();
		t.textContent !== n && (t.textContent = n);
	}
	restyle() {
		for (let e of this.live()) this.injectStyle(e.doc);
	}
	hitTest(e, t) {
		let n = t.target instanceof e.doc.defaultView.Node ? t.target : null;
		if (!n) return null;
		let r = (n.nodeType === Node.ELEMENT_NODE ? n : n.parentElement)?.closest(this.spec.name);
		if (r) {
			let n = e.byWrap.get(r);
			if (n) {
				let i = [...r.getClientRects()].find((e) => mW(e, t.clientX, t.clientY)) ?? r.getBoundingClientRect();
				return {
					key: n.key,
					mesId: n.mesId,
					item: n.item,
					rect: pW(i, e.doc),
					doc: e.doc
				};
			}
		}
		for (let r of e.owners.values()) for (let i of r) {
			let r = i.range;
			if (r && !r.collapsed && r.intersectsNode(n)) {
				for (let n of r.getClientRects()) if (mW(n, t.clientX, t.clientY)) return {
					key: i.key,
					mesId: i.mesId,
					item: i.item,
					rect: pW(n, e.doc),
					doc: e.doc
				};
			}
		}
		return null;
	}
	attach(e) {
		let { doc: t } = e, n = this.spec, r = (e) => !!n.ignore?.(e), i = 0, a = null, o = "mouse", s = (o) => {
			o.pointerType === "mouse" && (a = o, i ||= requestAnimationFrame(() => {
				i = 0, a && !r(a) && n.move?.(this.hitTest(e, a), t);
			}));
		}, c = (e) => {
			o = e.pointerType || "mouse";
		}, l = (t) => {
			r(t) || n.click?.(this.hitTest(e, t), o, t);
		}, u = (e) => {
			r(e) || n.scroll?.();
		}, d = () => n.leave?.();
		return n.move && t.addEventListener("pointermove", s, { passive: !0 }), t.addEventListener("pointerdown", c, {
			passive: !0,
			capture: !0
		}), n.click && t.addEventListener("click", l, !0), n.scroll && t.addEventListener("scroll", u, {
			passive: !0,
			capture: !0
		}), n.leave && t.documentElement.addEventListener("mouseleave", d), () => {
			cancelAnimationFrame(i), t.removeEventListener("pointermove", s), t.removeEventListener("pointerdown", c, !0), t.removeEventListener("click", l, !0), t.removeEventListener("scroll", u, !0), t.documentElement?.removeEventListener("mouseleave", d);
		};
	}
	stateOf(e) {
		let t = this.states.get(e);
		if (t) return t;
		let n = e.defaultView, r = n?.CSS?.highlights, i = n?.Highlight, a = null, o = null;
		if (r && i) {
			let e = (e) => {
				let t = r.get(e) ?? new i();
				return this.spec.priority !== void 0 && (t.priority = this.spec.priority), r.set(e, t), t;
			};
			a = e(this.spec.name), o = e(`${this.spec.name}-on`);
		}
		return this.injectStyle(e), t = {
			doc: e,
			serial: ++fW,
			highlight: a,
			on: o,
			owners: /* @__PURE__ */ new Map(),
			byWrap: /* @__PURE__ */ new WeakMap(),
			detach: () => {}
		}, t.detach = this.attach(t), this.states.set(e, t), t;
	}
	live() {
		for (let [e, t] of this.states) e.defaultView || (t.detach(), this.states.delete(e));
		return [...this.states.values()];
	}
	watch(e) {
		this.stateOf(e);
	}
	paint(e, t, n, r, i) {
		let a = this.drop(e, t, !!r), o = r?.() ?? null;
		if (!o?.located.length) this.release(t);
		else {
			let r = this.stateOf(t), s = (e) => `${r.serial}:${n}:${this.spec.id(e)}`, c = [];
			if (r.highlight) for (let e of o.located) {
				let t = cW(o, e);
				r.highlight.add(t), c.push({
					key: s(e.item),
					mesId: n,
					item: e.item,
					range: t
				});
			}
			else if (i) {
				let e = /* @__PURE__ */ new Map();
				uW(o, this.spec.name, (t, i) => {
					let a = e.get(i);
					a || (a = {
						key: s(i.item),
						mesId: n,
						item: i.item,
						wraps: []
					}, e.set(i, a), c.push(a)), a.wraps.push(t), r.byWrap.set(t, a);
				});
			}
			c.length && r.owners.set(e, c);
			for (let e of c) a.delete(e.key);
			if (this.marked) for (let e of c) this.emphasise(r, e, this.marked(e.mesId, e.item));
		}
		a.size && this.spec.forget?.(a);
	}
	emphasise(e, t, n) {
		t.range && e.on && (n ? e.on.add(t.range) : e.on.delete(t.range));
		for (let e of t.wraps ?? []) e.toggleAttribute("data-on", n);
	}
	mark(e) {
		this.marked = e;
		for (let t of this.live()) for (let n of t.owners.values()) for (let r of n) this.emphasise(t, r, !!e?.(r.mesId, r.item));
	}
	drop(e, t, n = !1) {
		let r = /* @__PURE__ */ new Set();
		for (let i of t ? [this.states.get(t)].filter((e) => !!e) : this.live()) {
			let t = i.owners.get(e);
			if (t) {
				i.owners.delete(e);
				for (let e of t) r.add(e.key), e.range && (i.highlight?.delete(e.range), i.on?.delete(e.range)), e.wraps && dW(e.wraps);
				!n && !i.owners.size && i.doc !== document && (i.detach(), this.states.delete(i.doc));
			}
		}
		return r;
	}
	release(e) {
		let t = this.states.get(e);
		t && !t.owners.size && e !== document && (t.detach(), this.states.delete(e));
	}
	clear(e, t) {
		let n = this.drop(e, t);
		n.size && this.spec.forget?.(n);
	}
}, _W = /* @__PURE__ */ new Set([
	"P",
	"BLOCKQUOTE",
	"UL",
	"OL",
	"LI",
	"BR",
	"HR"
]), vW = /* @__PURE__ */ new Set([
	"EM",
	"STRONG",
	"I",
	"B",
	"U",
	"S",
	"DEL",
	"CODE",
	"SPAN",
	"SMALL",
	"MARK"
]), yW = (e) => e.replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]);
function bW(e) {
	return yW(e).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
}
function xW(e) {
	return e.trim().split(/\n{2,}/).map((e) => /^>\s?/.test(e) ? `<blockquote>${bW(e.replace(/^>\s?/gm, "")).replace(/\n/g, "<br>")}</blockquote>` : /^[-*]\s/.test(e) ? `<ul>${e.split(/\n/).map((e) => `<li>${bW(e.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>` : `<p>${bW(e).replace(/\n/g, "<br>")}</p>`).join("");
}
function SW(e, t) {
	if (e.nodeType === Node.TEXT_NODE) return t.createTextNode(e.textContent ?? "");
	if (e.nodeType !== Node.ELEMENT_NODE) return null;
	let n = e, r = n.tagName, i = t.createDocumentFragment(), a = () => {
		for (let e of [...n.childNodes]) {
			let n = SW(e, t);
			n && i.appendChild(n);
		}
	};
	if (!_W.has(r) && !vW.has(r)) return a(), i;
	let o = t.createElement(r.toLowerCase());
	r === "P" && n.hasAttribute("special") && (o.className = "special");
	for (let e of [...n.childNodes]) {
		let n = SW(e, t);
		n && o.appendChild(n);
	}
	return o;
}
function CW(e) {
	if (!e) return "";
	if (!/<\/?[a-z][^>]*>/i.test(e)) return xW(e);
	let t = new DOMParser().parseFromString(`<body>${e}</body>`, "text/html"), n = document.implementation.createHTMLDocument(""), r = n.createElement("div");
	for (let e of [...t.body.childNodes]) {
		if (e.nodeType === Node.TEXT_NODE && e.textContent?.trim()) {
			r.insertAdjacentHTML("beforeend", xW(e.textContent));
			continue;
		}
		let t = SW(e, n);
		t && r.appendChild(t);
	}
	return r.innerHTML;
}
// src/ui/message/model.ts
function wW(e, t, n, r) {
	return e && yb(e)?.workflows?.[t]?.stages?.[n] || r;
}
function TW(e, t) {
	let n = e && t === e.narrator ? "primary" : "accent";
	return vU(e?.actors[t]?.color, n);
}
function EW(e) {
	return G(() => {
		let t = e(), n = EP(t), r = CA(t, TP(t));
		if (r && (r.status === "running" || !n || n.genId !== r.genId)) {
			let e = o8(r.presetId);
			return {
				live: !0,
				running: r.status === "running",
				genId: r.genId,
				preset: e,
				workflow: r.workflow,
				transport: r.transport,
				error: r.error,
				stages: r.stages.map((t) => ({
					...t,
					label: wW(e, r.workflow, t.id, t.label),
					color: TW(e, t.actor)
				}))
			};
		}
		if (!n) return null;
		let i = o8(n.presetId);
		return {
			live: !1,
			running: !1,
			genId: n.genId,
			preset: i,
			workflow: n.workflow,
			transport: n.transport,
			sidecar: n,
			stages: n.stages.map((e) => ({
				id: e.id,
				actor: e.actor,
				kind: e.kind,
				label: wW(i, n.workflow, e.id, e.label),
				text: e.text ?? "",
				status: e.status,
				patches: e.patches,
				color: TW(i, e.actor)
			}))
		};
	});
}
// src/ui/annotations/bubble.ts
var eG = /* @__PURE__ */ yi({
	open: !1,
	pinned: !1,
	rev: 0,
	key: null,
	author: "",
	color: "",
	html: "",
	rect: {
		left: 0,
		top: 0,
		width: 0,
		height: 0
	}
}), tG, nG, rG = null;
function iG(t) {
	let n = o8(cx(e().chat[t])?.presetId ?? "");
	if (!n) return {
		author: "",
		color: ""
	};
	let r = t2(n, a5(n), n.narrator);
	try {
		r = e().substituteParams(r);
	} catch {}
	return {
		author: r,
		color: TW(n, n.narrator)
	};
}
function aG(e, t) {
	clearTimeout(tG), clearTimeout(nG), nG = void 0, rG = null, eG.key !== e.key && Object.assign(eG, iG(e.mesId), { html: CW(e.ann.comment) }), Object.assign(eG, {
		open: !0,
		pinned: t,
		key: e.key,
		rect: e.rect
	}), eG.rev++;
}
function oG() {
	clearTimeout(tG), clearTimeout(nG), nG = void 0, rG = null, eG.open && (eG.open = !1, eG.pinned = !1, eG.key = null);
}
function sG(e) {
	if (!eG.pinned) {
		if (e) {
			if (eG.open && eG.key === e.key) {
				clearTimeout(nG), nG = void 0;
				return;
			}
			if (rG === e.key) return;
			clearTimeout(tG), rG = e.key, tG = setTimeout(() => aG(e, !1), 150);
		} else clearTimeout(tG), rG = null, lG();
	}
}
function cG() {
	clearTimeout(nG), nG = void 0;
}
function lG() {
	!eG.open || eG.pinned || nG || (nG = setTimeout(oG, 200));
}
// src/ui/annotations/paint.ts
var uG = "#a855f7", dG = () => null, fG = "ap-anno", pG = new gW({
	name: fG,
	priority: 1,
	css() {
		let e = "text-decoration-line: underline; text-decoration-style: dashed; text-decoration-color: var(--ap-anno-color); text-decoration-thickness: max(1px, 0.08em); text-underline-offset: 0.25em;";
		return `:root { --ap-anno-color: ${uG}; }
::highlight(${fG}) { ${e} }
${fG} { ${e} text-decoration-skip-ink: none; cursor: help; }`;
	},
	id: (e) => e.id,
	move: (e) => sG(e && {
		key: e.key,
		mesId: e.mesId,
		ann: e.item,
		rect: e.rect
	}),
	click(e, t) {
		t === "mouse" ? e || oG() : function(e) {
			e && !(eG.open && eG.key === e.key) ? aG(e, !0) : oG();
		}(e && {
			key: e.key,
			mesId: e.mesId,
			ann: e.item,
			rect: e.rect
		});
	},
	scroll: oG,
	leave: () => sG(null),
	ignore: function(e) {
		let t = dG();
		return !!(t && e.composedPath().includes(t));
	},
	forget: function(e) {
		eG.key && e.has(eG.key) && oG(), rG && e.has(rG) && (clearTimeout(tG), rG = null);
	}
}), mG = () => uG, hG = (e) => pG.watch(e), gG = "ap-speech", _G = "data-ap-speech-hover", vG = new gW({
	name: gG,
	priority: 0,
	css() {
		let e = mG(), t = `text-decoration-line: underline; text-decoration-style: solid; text-decoration-color: color-mix(in srgb, ${e} 60%, transparent); text-decoration-thickness: max(1px, 0.07em); text-underline-offset: 0.3em;`, n = `background-color: color-mix(in srgb, ${e} 16%, transparent);`;
		return `::highlight(${gG}) { ${t} }
::highlight(${gG}-on) { ${n} }
${gG} { ${t} text-decoration-skip-ink: none; cursor: pointer; }
${gG}[data-on] { ${n} }
html[${_G}], html[${_G}] * { cursor: pointer !important; }`;
	},
	id: (e) => e.id,
	move(e, t) {
		t.documentElement.toggleAttribute(_G, !!e);
	},
	leave() {
		document.documentElement.removeAttribute(_G);
	},
	click(e, t, n) {
		e && (e.doc.getSelection()?.toString() || (n.preventDefault(), oB(e.mesId, e.item.id)));
	}
}), yG = 6, bG = 8;
function xG(e, t, n, r = "center", i = !1) {
	let a = e.top - yG - t.height >= bG, o = e.bottom + yG + t.height <= n.height - bG, s = i ? "bottom" : "top";
	s === "top" && !a && (o || e.top < n.height - e.bottom) ? s = "bottom" : s === "bottom" && !o && (a || e.top > n.height - e.bottom) && (s = "top");
	let c = s === "top" ? e.top - yG - t.height : e.bottom + yG;
	c = Math.max(bG, Math.min(c, n.height - bG - t.height));
	let l = r === "start" ? e.left : r === "end" ? e.right - t.width : e.left + e.width / 2 - t.width / 2;
	return l = Math.max(bG, Math.min(l, n.width - bG - t.width)), {
		left: Math.round(l),
		top: Math.round(c),
		side: s
	};
}
function SG(e) {
	let t = !1, n = !1, r = !1, i = () => {
		e.value = t || n || r;
	};
	return {
		onPointerenter: (e) => {
			e.pointerType === "mouse" && (t = !0, i());
		},
		onPointerleave: () => {
			t = !1, i();
		},
		onFocusin: (e) => {
			n = e.target?.matches?.(":focus-visible") === !0, i();
		},
		onFocusout: () => {
			n = !1, r = !1, i();
		},
		toggle: () => {
			r = !e.value, i();
		}
	};
}
function CG(e, t) {
	let n = /* @__PURE__ */ M(!1), r = /* @__PURE__ */ M(null);
	function i() {
		let n = e.value, i = r.value;
		if (!n || !i) return;
		let a = {
			width: document.documentElement.clientWidth || innerWidth,
			height: innerHeight
		};
		i.style.maxWidth = `${Math.min(280, a.width - 16)}px`, i.style.left = "0px", i.style.top = "0px";
		let o = i.getBoundingClientRect(), s = xG(n.getBoundingClientRect(), o, a, t().align, t().below);
		i.style.left = `${s.left - o.left}px`, i.style.top = `${s.top - o.top}px`, i.dataset.side = s.side;
	}
	let a = () => {
		n.value && i();
	};
	return bo(n, async (e) => {
		if (!e) {
			removeEventListener("scroll", a, !0), removeEventListener("resize", a);
			return;
		}
		await eo();
		let t = r.value;
		if (t) {
			try {
				t.matches(":popover-open") || t.showPopover?.();
			} catch {}
			i(), addEventListener("scroll", a, !0), addEventListener("resize", a);
		}
	}), Ts(() => {
		n.value = !1, removeEventListener("scroll", a, !0), removeEventListener("resize", a);
	}), {
		open: n,
		bubble: r
	};
}
// src/ui/annotations/AnnoBubble.vue?vue&type=script&setup=true&lang.ts
var wG = {
	key: 0,
	class: "anno-author"
}, TG = ["innerHTML"], EG = /* @__PURE__ */ I({
	__name: "AnnoBubble",
	setup(e) {
		let t = /* @__PURE__ */ M(null);
		function n() {
			let e = t.value;
			if (!e) return;
			let n = {
				width: document.documentElement.clientWidth || innerWidth,
				height: innerHeight
			};
			e.style.maxWidth = `${Math.min(320, n.width - 16)}px`, e.style.left = "0px", e.style.top = "0px";
			let r = e.getBoundingClientRect(), i = eG.rect, a = xG(DOMRect.fromRect({
				x: i.left,
				y: i.top,
				width: i.width,
				height: i.height
			}), r, n, "center");
			e.style.left = `${a.left - r.left}px`, e.style.top = `${a.top - r.top}px`, e.dataset.side = a.side;
		}
		return bo(() => eG.open && eG.rev, async (e) => {
			if (!e) return;
			await eo();
			let r = t.value;
			if (r) {
				try {
					r.matches(":popover-open") || r.showPopover?.();
				} catch {}
				n();
			}
		}), Ts(() => {
			eG.open = !1;
		}), (e, n) => N(eG).open ? (z(), B("div", {
			key: 0,
			ref_key: "el",
			ref: t,
			class: "anno-bubble",
			popover: "manual",
			role: "tooltip",
			style: ft({ "--actor": N(eG).color || "var(--ap-primary)" }),
			onMouseenter: n[0] ||= (...e) => N(cG) && N(cG)(...e),
			onMouseleave: n[1] ||= (...e) => N(lG) && N(lG)(...e)
		}, [N(eG).author ? (z(), B("div", wG, j(N(eG).author), 1)) : W("", !0), H("div", {
			class: "rich anno-text",
			innerHTML: N(eG).html
		}, null, 8, TG)], 36)) : W("", !0);
	}
}), eK = /* @__PURE__ */ new Set();
function tK(e) {
	return sz(e).length ? sI(e).filter((e) => !e.orphan) : [];
}
function nK(e) {
	let t = e.documentElement?.dataset.apAnnotations ?? e.body?.dataset.apAnnotations;
	return t === "off" || t === "manual";
}
var rK = () => J().ui.annotations?.show !== !1, iK = class {
	el;
	fallbackId;
	observer;
	frames = /* @__PURE__ */ new Map();
	timer;
	disposed = !1;
	constructor(e, t) {
		this.el = e, this.fallbackId = t, this.observer = new MutationObserver(() => this.schedule()), this.observer.observe(e, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}), eK.add(this), this.schedule(0);
	}
	get mesId() {
		let e = this.el.closest(".mes")?.getAttribute("mesid"), t = e == null ? NaN : Number(e);
		return Number.isNaN(t) ? this.fallbackId ?? NaN : t;
	}
	get hasFrames() {
		return this.frames.size > 0;
	}
	schedule(e = 60) {
		this.disposed || (clearTimeout(this.timer), this.timer = setTimeout(() => this.refresh(), e));
	}
	syncFrames() {
		let e = new Set(this.el.querySelectorAll("iframe"));
		for (let [t, n] of this.frames) e.has(t) || (t.removeEventListener("load", n.onLoad), n.observer?.disconnect(), n.doc && this.clear(n.doc), this.frames.delete(t));
		for (let t of e) {
			let e = this.frames.get(t);
			e || (e = {
				doc: null,
				observer: null,
				onLoad: () => this.schedule(0)
			}, t.addEventListener("load", e.onLoad), this.frames.set(t, e));
			let n = null;
			try {
				n = t.contentDocument;
			} catch {}
			n !== e.doc && (e.observer?.disconnect(), e.doc && this.clear(e.doc), e.doc = n, e.observer = null, n?.documentElement && (e.observer = new MutationObserver(() => this.schedule(120)), e.observer.observe(n.documentElement, {
				childList: !0,
				subtree: !0,
				characterData: !0,
				attributes: !0,
				attributeFilter: [
					"class",
					"hidden",
					"data-ap-annotations"
				]
			})));
		}
	}
	clear(e) {
		pG.clear(this, e), vG.clear(this, e);
	}
	refresh() {
		if (this.disposed) return;
		if (!this.el.isConnected) {
			this.clear();
			return;
		}
		this.syncFrames();
		let t = this.mesId, n = e().chat[t], r = yA.current, i = r?.status === "running" && r.mesId === t, a = !(!n || n.is_user || i), o = a && rK() ? tI(t).filter((e) => !e.orphan) : [], s = a ? tK(t) : [], c = n?.mes ?? "", l = (e, n, r, i, a) => e.paint(this, r, t, n.length ? () => sW(i, c, n) : null, a);
		l(pG, o, document, this.el, !hW(document)), l(vG, s, document, this.el, !hW(document));
		for (let e of this.frames.values()) {
			let t = e.doc;
			if (!t?.body || !t.defaultView) continue;
			let n = nK(t);
			l(pG, n ? [] : o, t, t.body, !1), l(vG, n ? [] : s, t, t.body, !1), e.observer?.takeRecords();
		}
		this.observer.takeRecords();
	}
	dispose() {
		if (!this.disposed) {
			this.disposed = !0, clearTimeout(this.timer), this.observer.disconnect();
			for (let [e, t] of this.frames) e.removeEventListener("load", t.onLoad), t.observer?.disconnect();
			this.frames.clear(), this.clear(), eK.delete(this);
		}
	}
};
function aK(e, t) {
	for (let n of eK) (e === void 0 || n.mesId === e) && n.schedule(t);
}
function oK() {
	for (let e of eK) e.el.isConnected || e.dispose();
}
var sK = /* @__PURE__ */ new WeakMap(), cK = () => window.__TAURITAVERN__?.api?.chatSurface, lK = (() => {
	let e;
	return () => e ??= (() => {
		try {
			return cK()?.isManagedOwnershipRequired?.() === !0;
		} catch {
			return !1;
		}
	})();
})(), uK = !1, dK = null;
function fK() {
	yU("ap-anno-bubble", EG), dK && dK.isConnected || (dK = document.createElement("ap-anno-bubble"), document.body.append(dK)), function(e) {
		dG = e;
	}(() => dK), hG(document), yo(() => {
		let e = J().ui, t = CP.value?.theme?.[oU.mode]?.accent;
		(function(e) {
			e !== uG && (uG = e, pG.restyle());
		})(e.annotations?.color || e.accent || t || (oU.mode === "dark" ? "#c084fc" : "#9333ea")), vG.restyle();
	}), bo(() => {
		let e = sM().speech;
		return [
			e.enabled,
			e.active,
			e.narrator,
			e.connections.length
		];
	}, () => aK(void 0, 0)), bo(() => X.playing && `${X.playing.mesId}:${X.playing.segId}`, () => {
		let e = X.playing;
		vG.mark(e ? (t, n) => t === e.mesId && n.id === e.segId : null);
	}), uI.on("change", (e) => aK(e)), bo(rK, () => {
		oG(), aK(void 0, 0);
	}), bo(() => yA.current?.status, () => aK()), iI.on("change", (e) => aK(e));
	let { eventSource: t, eventTypes: n } = e();
	for (let e of [n.CHAT_CHANGED, n.MORE_MESSAGES_LOADED]) e && t.on(e, () => {
		oG(), oK();
	});
	t.on("message_iframe_render_ended", () => function() {
		for (let e of eK) e.hasFrames && e.schedule(0);
	}()), addEventListener("resize", () => oG());
}
// src/ui/storylines.ts
var pK = G(() => {
	bP.chatRev;
	let e = CP.value;
	return !!(e && dT(e, a5(e)));
}), mK = null;
function hK() {
	let t = e().chat ?? [];
	return mK && mK.rev === bP.chatRev && mK.chat === t && mK.len === t.length || (mK = {
		rev: bP.chatRev,
		chat: t,
		len: t.length,
		keys: mT(t)
	}), mK.keys;
}
var gK = () => {
	mK = null;
}, _K = 60, vK = (e) => {
	let t = e.replace(/\s+/g, " ").trim();
	return t.length > _K ? `${t.slice(0, _K)}…` : t;
};
function yK(t) {
	bP.chatRev;
	let n = e().chat ?? [], r = hK(), i = fT(), a = ["", ...r.filter((e, t) => e && r.indexOf(e) === t)], o = r.length ? r[r.length - 1] : "";
	return a.map((e) => {
		let a = [];
		return r.forEach((r, i) => {
			let o = n[i];
			if (r !== e || o.is_system && !o.is_user) return;
			let s = t && !o.is_user ? cx(o)?.structures?.[t] : void 0;
			a.push({
				index: i,
				user: o.is_user,
				title: vK(s?.event || T8(o))
			});
		}), {
			key: e,
			name: b8(e, i),
			main: e === "",
			if: v8(e, i),
			hidden: y8(e, i),
			pending: m8(e),
			current: e === o,
			floors: a
		};
	}).filter((e) => e.main || e.floors.length);
}
async function bK(t) {
	let n = e(), r = document.querySelector(`#chat > .mes[mesid="${t}"]`);
	r ? r.scrollIntoView({
		behavior: "smooth",
		block: "start"
	}) : n.executeSlashCommandsWithOptions && await n.executeSlashCommandsWithOptions(`/chat-jump ${t}`, { handleExecutionErrors: !0 });
}
// src/ui/storyline-tag.ts
var xK = "data-ap-storyline-tag", SK = "ap-storyline-tag-hidden";
function CK(e, t, n) {
	let r = e.querySelectorAll(`[${xK}]`);
	if (r.length) {
		for (let e of r) e.classList.toggle(SK, n);
		return;
	}
	if (!n || !t?.is_user) return;
	let i = hy(t.mes);
	if (!i) return;
	let a = t.mes.slice(i.at).trim(), o = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), s = null;
	for (; o.nextNode();) o.currentNode.textContent?.trim() && (s = o.currentNode);
	if (!s) return;
	let c = s.parentElement, l = s.textContent ?? "", u = a.slice(1);
	if (c && c !== e && /^H[1-6]$/.test(c.tagName) && c.textContent?.trim() === u) {
		c.setAttribute(xK, ""), c.classList.add(SK);
		return;
	}
	let d = l.trimEnd();
	if (!d.endsWith(a)) return;
	let f = d.length - a.length, p = s.splitText(f), m = document.createElement("span");
	m.setAttribute(xK, ""), m.className = SK, p.replaceWith(m), m.append(p);
}
// src/ui/mounts.ts
var wK = "ap-hidden", TK = [
	"meta-pure",
	"impersonate",
	"summary"
];
function EK(e, t) {
	let n = document.createElement(e);
	return n.setAttribute("mesid", String(t)), n;
}
function eq(t) {
	let n = Number(t.getAttribute("mesid")), r = t.querySelector(":scope > .mes_block"), i = r?.querySelector(":scope > .mes_text");
	if (!r || !i || Number.isNaN(n)) return;
	let a = e().chat[n], o = cx(a), s = !!CA(n, a);
	a && !a.is_user && function(e, t) {
		t && !lK() && function(e) {
			let t = sK.get(e);
			(!t || t.disposed) && sK.set(e, new iK(e));
		}(e);
	}(i, !!(o?.annotations?.length || o?.speech?.length || s));
	let c = pK.value;
	CK(i, a, c);
	let l = !(!a || a.is_user || !o && !s), u = r.querySelector(":scope > ap-stages"), d = r.querySelector(":scope > ap-top-cards"), f = r.querySelector(":scope > ap-cards");
	l ? (d && d.nextElementSibling === i || (d?.remove(), (d = EK("ap-top-cards", n)).setAttribute("position", "top"), i.before(d)), u && u.nextElementSibling === d || (u?.remove(), u = EK("ap-stages", n), d.before(u)), f && f.previousElementSibling === i || (f?.remove(), f = EK("ap-cards", n), i.after(f)), u.getAttribute("mesid") !== String(n) && u.setAttribute("mesid", String(n)), d.getAttribute("mesid") !== String(n) && d.setAttribute("mesid", String(n)), f.getAttribute("mesid") !== String(n) && f.setAttribute("mesid", String(n)), i.classList.toggle(wK, !!(!s && o && TK.includes(o.turn))), tq(r, i, n, c)) : (u?.remove(), d?.remove(), f?.remove(), i.classList.remove(wK), tq(r, i, n, c));
}
function tq(e, t, n, r) {
	let i = e.querySelector(":scope > ap-storyline");
	if (!r || !hK()[n]) {
		i?.remove();
		return;
	}
	let a = e.querySelector(":scope > ap-stages") ?? e.querySelector(":scope > ap-top-cards") ?? t;
	(i ||= EK("ap-storyline", n)).nextElementSibling !== a && a.before(i), i.getAttribute("mesid") !== String(n) && i.setAttribute("mesid", String(n));
}
function nq(e = document) {
	for (let t of e.querySelectorAll("#chat > .mes[mesid]")) eq(t);
}
function rq() {
	let e = document.getElementById("chat");
	if (!e) return;
	let t = e.querySelector(":scope > ap-dock");
	t ? t.nextElementSibling && e.append(t) : (t = document.createElement("ap-dock"), e.append(t));
}
var iq = 0, aq = /* @__PURE__ */ new Set(), oq = !1;
function sq(e) {
	e ? aq.add(e) : oq = !0, iq ||= requestAnimationFrame(() => {
		if (iq = 0, gK(), oq) nq();
		else for (let e of aq) e.isConnected && eq(e);
		aq.clear(), oq = !1, rq(), oK();
	});
}
function cq() {
	xP(), sq();
}
function lq() {
	let { eventSource: t, eventTypes: n } = e();
	for (let e of [
		n.CHAT_CHANGED,
		n.GROUP_UPDATED,
		n.MORE_MESSAGES_LOADED,
		n.MESSAGE_UPDATED,
		n.MESSAGE_EDITED,
		n.MESSAGE_SWIPED,
		n.MESSAGE_DELETED,
		n.CHARACTER_MESSAGE_RENDERED,
		n.USER_MESSAGE_RENDERED,
		"advanced_preset_message_updated"
	]) e && t.on(e, cq);
	let r = () => {
		let e = document.getElementById("chat");
		if (!e) return void setTimeout(r, 500);
		new MutationObserver((t) => {
			for (let n of t) {
				if (n.target === e) {
					for (let e of n.addedNodes) e instanceof Element && e.matches(".mes[mesid]") && sq(e);
					continue;
				}
				let t = n.target.closest?.("#chat > .mes[mesid]");
				t && n.target === t.querySelector(":scope > .mes_block") && sq(t);
			}
		}).observe(e, {
			childList: !0,
			subtree: !0
		}), sq();
	};
	r(), bo(() => pK.value, () => cq());
	let i;
	bo(() => yA.current && yA.current.status === "running" && yA.current.streaming && yA.current.mesId === null, (t) => {
		clearInterval(i), t && (i = setInterval(() => {
			let t = yA.current, n = e().streamingProcessor?.messageId;
			if (!t || t.status !== "running") return clearInterval(i);
			typeof n == "number" && n >= 0 && (SA(t, n), clearInterval(i), cq());
		}, 100));
	}), bo(() => yA.current?.status, () => sq());
}
// node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.48_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/shared/src/utils/hasA11yProp.js
var uq = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, dq = (e) => e === "", fq = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), pq = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), mq = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()), hq = (e) => {
	let t = mq(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, gq = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, _q = ({ name: e, iconNode: t, absoluteStrokeWidth: n, "absolute-stroke-width": r, strokeWidth: i, "stroke-width": a, size: o = gq.width, color: s = gq.stroke, ...c }, { slots: l }) => gd("svg", {
	...gq,
	...c,
	width: o,
	height: o,
	stroke: s,
	"stroke-width": dq(n) || dq(r) || n === !0 || r === !0 ? Number(i || a || gq["stroke-width"]) * 24 / Number(o) : i || a || gq["stroke-width"],
	class: fq("lucide", c.class, ...e ? [`lucide-${pq(hq(e))}-icon`, `lucide-${pq(e)}`] : ["lucide-icon"]),
	...!l.default && !uq(c) && { "aria-hidden": "true" }
}, [...t.map((e) => gd(...e)), ...l.default ? [l.default()] : []]), Z = (e, t) => (n, { slots: r, attrs: i }) => gd(_q, {
	...i,
	...n,
	iconNode: t,
	name: e
}, r), vq = Z("arrow-down", [["path", {
	d: "M12 5v14",
	key: "s699le"
}], ["path", {
	d: "m19 12-7 7-7-7",
	key: "1idqje"
}]]), yq = Z("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]), bq = Z("audio-lines", [
	["path", {
		d: "M2 10v3",
		key: "1fnikh"
	}],
	["path", {
		d: "M6 6v11",
		key: "11sgs0"
	}],
	["path", {
		d: "M10 3v18",
		key: "yhl04a"
	}],
	["path", {
		d: "M14 8v7",
		key: "3a1oy3"
	}],
	["path", {
		d: "M18 5v13",
		key: "123xd1"
	}],
	["path", {
		d: "M22 10v3",
		key: "154ddg"
	}]
]), xq = Z("ban", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["path", {
	d: "M4.929 4.929 19.07 19.071",
	key: "196cmz"
}]]), Sq = Z("blocks", [["path", {
	d: "M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2",
	key: "1ah6g2"
}], ["rect", {
	x: "14",
	y: "2",
	width: "8",
	height: "8",
	rx: "1",
	key: "88lufb"
}]]), Cq = Z("brain", [
	["path", {
		d: "M12 18V5",
		key: "adv99a"
	}],
	["path", {
		d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
		key: "1e3is1"
	}],
	["path", {
		d: "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5",
		key: "1gqd8o"
	}],
	["path", {
		d: "M17.997 5.125a4 4 0 0 1 2.526 5.77",
		key: "iwvgf7"
	}],
	["path", {
		d: "M18 18a4 4 0 0 0 2-7.464",
		key: "efp6ie"
	}],
	["path", {
		d: "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517",
		key: "1gq6am"
	}],
	["path", {
		d: "M6 18a4 4 0 0 1-2-7.464",
		key: "k1g0md"
	}],
	["path", {
		d: "M6.003 5.125a4 4 0 0 0-2.526 5.77",
		key: "q97ue3"
	}]
]), wq = Z("bug", [
	["path", {
		d: "M12 20v-9",
		key: "1qisl0"
	}],
	["path", {
		d: "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z",
		key: "uouzyp"
	}],
	["path", {
		d: "M14.12 3.88 16 2",
		key: "qol33r"
	}],
	["path", {
		d: "M21 21a4 4 0 0 0-3.81-4",
		key: "1b0z45"
	}],
	["path", {
		d: "M21 5a4 4 0 0 1-3.55 3.97",
		key: "5cxbf6"
	}],
	["path", {
		d: "M22 13h-4",
		key: "1jl80f"
	}],
	["path", {
		d: "M3 21a4 4 0 0 1 3.81-4",
		key: "1fjd4g"
	}],
	["path", {
		d: "M3 5a4 4 0 0 0 3.55 3.97",
		key: "1d7oge"
	}],
	["path", {
		d: "M6 13H2",
		key: "82j7cp"
	}],
	["path", {
		d: "m8 2 1.88 1.88",
		key: "fmnt4t"
	}],
	["path", {
		d: "M9 7.13V6a3 3 0 1 1 6 0v1.13",
		key: "1vgav8"
	}]
]), Tq = Z("cable", [
	["path", {
		d: "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z",
		key: "trhst0"
	}],
	["path", {
		d: "M17 21v-2",
		key: "ds4u3f"
	}],
	["path", {
		d: "M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10",
		key: "1mo9zo"
	}],
	["path", {
		d: "M21 21v-2",
		key: "eo0ou"
	}],
	["path", {
		d: "M3 5V3",
		key: "1k5hjh"
	}],
	["path", {
		d: "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z",
		key: "1dd30t"
	}],
	["path", {
		d: "M7 5V3",
		key: "1t1388"
	}]
]), Eq = Z("calendar-days", [
	["path", {
		d: "M8 2v4",
		key: "1cmpym"
	}],
	["path", {
		d: "M16 2v4",
		key: "4m81vk"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "4",
		rx: "2",
		key: "1hopcy"
	}],
	["path", {
		d: "M3 10h18",
		key: "8toen8"
	}],
	["path", {
		d: "M8 14h.01",
		key: "6423bh"
	}],
	["path", {
		d: "M12 14h.01",
		key: "1etili"
	}],
	["path", {
		d: "M16 14h.01",
		key: "1gbofw"
	}],
	["path", {
		d: "M8 18h.01",
		key: "lrp35t"
	}],
	["path", {
		d: "M12 18h.01",
		key: "mhygvu"
	}],
	["path", {
		d: "M16 18h.01",
		key: "kzsmim"
	}]
]), eJ = Z("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]), tJ = Z("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]), nJ = Z("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]), rJ = Z("chevron-right", [["path", {
	d: "m9 18 6-6-6-6",
	key: "mthhwq"
}]]), iJ = Z("circle-dashed", [
	["path", {
		d: "M10.1 2.182a10 10 0 0 1 3.8 0",
		key: "5ilxe3"
	}],
	["path", {
		d: "M13.9 21.818a10 10 0 0 1-3.8 0",
		key: "11zvb9"
	}],
	["path", {
		d: "M17.609 3.721a10 10 0 0 1 2.69 2.7",
		key: "1iw5b2"
	}],
	["path", {
		d: "M2.182 13.9a10 10 0 0 1 0-3.8",
		key: "c0bmvh"
	}],
	["path", {
		d: "M20.279 17.609a10 10 0 0 1-2.7 2.69",
		key: "1ruxm7"
	}],
	["path", {
		d: "M21.818 10.1a10 10 0 0 1 0 3.8",
		key: "qkgqxc"
	}],
	["path", {
		d: "M3.721 6.391a10 10 0 0 1 2.7-2.69",
		key: "1mcia2"
	}],
	["path", {
		d: "M6.391 20.279a10 10 0 0 1-2.69-2.7",
		key: "1fvljs"
	}]
]), aJ = Z("circle-dot", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "1",
	key: "41hilf"
}]]), oJ = Z("circle-question-mark", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",
		key: "1u773s"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]), sJ = Z("circle-slash", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["line", {
	x1: "9",
	x2: "15",
	y1: "15",
	y2: "9",
	key: "1dfufj"
}]]), cJ = Z("clapperboard", [
	["path", {
		d: "m12.296 3.464 3.02 3.956",
		key: "qash78"
	}],
	["path", {
		d: "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z",
		key: "1h7j8b"
	}],
	["path", {
		d: "M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
		key: "4lm6w1"
	}],
	["path", {
		d: "m6.18 5.276 3.1 3.899",
		key: "zjj9t3"
	}]
]), lJ = Z("clock", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["path", {
	d: "M12 6v6l4 2",
	key: "mmk7yg"
}]]), uJ = Z("cloud-fog", [
	["path", {
		d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
		key: "1pljnt"
	}],
	["path", {
		d: "M16 17H7",
		key: "pygtm1"
	}],
	["path", {
		d: "M17 21H9",
		key: "1u2q02"
	}]
]), dJ = Z("cloud-lightning", [["path", {
	d: "M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973",
	key: "1cez44"
}], ["path", {
	d: "m13 12-3 5h4l-3 5",
	key: "1t22er"
}]]), fJ = Z("cloud-rain", [
	["path", {
		d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
		key: "1pljnt"
	}],
	["path", {
		d: "M16 14v6",
		key: "1j4efv"
	}],
	["path", {
		d: "M8 14v6",
		key: "17c4r9"
	}],
	["path", {
		d: "M12 16v6",
		key: "c8a4gj"
	}]
]), pJ = Z("cloud-sun", [
	["path", {
		d: "M12 2v2",
		key: "tus03m"
	}],
	["path", {
		d: "m4.93 4.93 1.41 1.41",
		key: "149t6j"
	}],
	["path", {
		d: "M20 12h2",
		key: "1q8mjw"
	}],
	["path", {
		d: "m19.07 4.93-1.41 1.41",
		key: "1shlcs"
	}],
	["path", {
		d: "M15.947 12.65a4 4 0 0 0-5.925-4.128",
		key: "dpwdj0"
	}],
	["path", {
		d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z",
		key: "s09mg5"
	}]
]), mJ = Z("cloud", [["path", {
	d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
	key: "p7xjir"
}]]), hJ = Z("code-xml", [
	["path", {
		d: "m18 16 4-4-4-4",
		key: "1inbqp"
	}],
	["path", {
		d: "m6 8-4 4 4 4",
		key: "15zrgr"
	}],
	["path", {
		d: "m14.5 4-5 16",
		key: "e7oirm"
	}]
]), gJ = Z("code", [["path", {
	d: "m16 18 6-6-6-6",
	key: "eg8j8"
}], ["path", {
	d: "m8 6-6 6 6 6",
	key: "ppft3o"
}]]), _J = Z("coins", [
	["path", {
		d: "M13.744 17.736a6 6 0 1 1-7.48-7.48",
		key: "bq4yh3"
	}],
	["path", {
		d: "M15 6h1v4",
		key: "11y1tn"
	}],
	["path", {
		d: "m6.134 14.768.866-.5 2 3.464",
		key: "17snzx"
	}],
	["circle", {
		cx: "16",
		cy: "8",
		r: "6",
		key: "14bfc9"
	}]
]), vJ = Z("copy-plus", [
	["line", {
		x1: "15",
		x2: "15",
		y1: "12",
		y2: "18",
		key: "1p7wdc"
	}],
	["line", {
		x1: "12",
		x2: "18",
		y1: "15",
		y2: "15",
		key: "1nscbv"
	}],
	["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}],
	["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]
]), yJ = Z("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]), bJ = Z("crown", [["path", {
	d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z",
	key: "1vdc57"
}], ["path", {
	d: "M5 21h14",
	key: "11awu3"
}]]), xJ = Z("database-zap", [
	["ellipse", {
		cx: "12",
		cy: "5",
		rx: "9",
		ry: "3",
		key: "msslwz"
	}],
	["path", {
		d: "M3 5V19A9 3 0 0 0 15 21.84",
		key: "14ibmq"
	}],
	["path", {
		d: "M21 5V8",
		key: "1marbg"
	}],
	["path", {
		d: "M21 12L18 17H22L19 22",
		key: "zafso"
	}],
	["path", {
		d: "M3 12A9 3 0 0 0 14.59 14.87",
		key: "1y4wr8"
	}]
]), SJ = Z("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]), CJ = Z("drama", [
	["path", {
		d: "M10 11h.01",
		key: "d2at3l"
	}],
	["path", {
		d: "M14 6h.01",
		key: "k028ub"
	}],
	["path", {
		d: "M18 6h.01",
		key: "1v4wsw"
	}],
	["path", {
		d: "M6.5 13.1h.01",
		key: "1748ia"
	}],
	["path", {
		d: "M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3",
		key: "172yzv"
	}],
	["path", {
		d: "M17.4 9.9c-.8.8-2 .8-2.8 0",
		key: "1obv0w"
	}],
	["path", {
		d: "M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7",
		key: "rqjl8i"
	}],
	["path", {
		d: "M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4",
		key: "1mr6wy"
	}]
]), wJ = Z("eye-off", [
	["path", {
		d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
		key: "ct8e1f"
	}],
	["path", {
		d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
		key: "151rxh"
	}],
	["path", {
		d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
		key: "13bj9a"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]), TJ = Z("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]), EJ = Z("feather", [
	["path", {
		d: "M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z",
		key: "18jl4k"
	}],
	["path", {
		d: "M16 8 2 22",
		key: "vp34q"
	}],
	["path", {
		d: "M17.5 15H9",
		key: "1oz8nu"
	}]
]), eY = Z("file-down", [
	["path", {
		d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
		key: "1oefj6"
	}],
	["path", {
		d: "M14 2v5a1 1 0 0 0 1 1h5",
		key: "wfsgrz"
	}],
	["path", {
		d: "M12 18v-6",
		key: "17g6i2"
	}],
	["path", {
		d: "m9 15 3 3 3-3",
		key: "1npd3o"
	}]
]), tY = Z("file-headphone", [
	["path", {
		d: "M4 6.835V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-.343",
		key: "1vfytu"
	}],
	["path", {
		d: "M14 2v5a1 1 0 0 0 1 1h5",
		key: "wfsgrz"
	}],
	["path", {
		d: "M2 19a2 2 0 0 1 4 0v1a2 2 0 0 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 0 1-4 0v-1a2 2 0 0 1 4 0",
		key: "1etmh7"
	}]
]), nY = Z("file-plus", [
	["path", {
		d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
		key: "1oefj6"
	}],
	["path", {
		d: "M14 2v5a1 1 0 0 0 1 1h5",
		key: "wfsgrz"
	}],
	["path", {
		d: "M9 15h6",
		key: "cctwl0"
	}],
	["path", {
		d: "M12 18v-6",
		key: "17g6i2"
	}]
]), rY = Z("file-stack", [
	["path", {
		d: "M11 21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1",
		key: "likhh7"
	}],
	["path", {
		d: "M16 16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1",
		key: "17ky3x"
	}],
	["path", {
		d: "M21 6a2 2 0 0 0-.586-1.414l-2-2A2 2 0 0 0 17 2h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1z",
		key: "1hyeo0"
	}]
]), iY = Z("folder-plus", [
	["path", {
		d: "M12 10v6",
		key: "1bos4e"
	}],
	["path", {
		d: "M9 13h6",
		key: "1uhe8q"
	}],
	["path", {
		d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
		key: "1kt360"
	}]
]), aY = Z("folder", [["path", {
	d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
	key: "1kt360"
}]]), oY = Z("gauge", [["path", {
	d: "m12 14 4-4",
	key: "9kzdfg"
}], ["path", {
	d: "M3.34 19a10 10 0 1 1 17.32 0",
	key: "19p75a"
}]]), sY = Z("git-branch", [
	["path", {
		d: "M15 6a9 9 0 0 0-9 9V3",
		key: "1cii5b"
	}],
	["circle", {
		cx: "18",
		cy: "6",
		r: "3",
		key: "1h7g24"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3",
		key: "fqmcym"
	}]
]), cY = Z("git-compare-arrows", [
	["circle", {
		cx: "5",
		cy: "6",
		r: "3",
		key: "1qnov2"
	}],
	["path", {
		d: "M12 6h5a2 2 0 0 1 2 2v7",
		key: "1yj91y"
	}],
	["path", {
		d: "m15 9-3-3 3-3",
		key: "1lwv8l"
	}],
	["circle", {
		cx: "19",
		cy: "18",
		r: "3",
		key: "1qljk2"
	}],
	["path", {
		d: "M12 18H7a2 2 0 0 1-2-2V9",
		key: "16sdep"
	}],
	["path", {
		d: "m9 15 3 3-3 3",
		key: "1m3kbl"
	}]
]), lY = Z("globe", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
		key: "13o1zl"
	}],
	["path", {
		d: "M2 12h20",
		key: "9i4pu4"
	}]
]), uY = Z("grip-vertical", [
	["circle", {
		cx: "9",
		cy: "12",
		r: "1",
		key: "1vctgf"
	}],
	["circle", {
		cx: "9",
		cy: "5",
		r: "1",
		key: "hp0tcf"
	}],
	["circle", {
		cx: "9",
		cy: "19",
		r: "1",
		key: "fkjjf6"
	}],
	["circle", {
		cx: "15",
		cy: "12",
		r: "1",
		key: "1tmaij"
	}],
	["circle", {
		cx: "15",
		cy: "5",
		r: "1",
		key: "19l28e"
	}],
	["circle", {
		cx: "15",
		cy: "19",
		r: "1",
		key: "f4zoj3"
	}]
]), dY = Z("hard-drive", [
	["path", {
		d: "M10 16h.01",
		key: "1bzywj"
	}],
	["path", {
		d: "M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
		key: "18tbho"
	}],
	["path", {
		d: "M21.946 12.013H2.054",
		key: "zqlbp7"
	}],
	["path", {
		d: "M6 16h.01",
		key: "1pmjb7"
	}]
]), fY = Z("image-off", [
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22",
		key: "a6p6uj"
	}],
	["path", {
		d: "M10.41 10.41a2 2 0 1 1-2.83-2.83",
		key: "1bzlo9"
	}],
	["line", {
		x1: "13.5",
		x2: "6",
		y1: "13.5",
		y2: "21",
		key: "1q0aeu"
	}],
	["line", {
		x1: "18",
		x2: "21",
		y1: "12",
		y2: "15",
		key: "5mozeu"
	}],
	["path", {
		d: "M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",
		key: "mmje98"
	}],
	["path", {
		d: "M21 15V5a2 2 0 0 0-2-2H9",
		key: "43el77"
	}]
]), pY = Z("image-plus", [
	["path", {
		d: "M16 5h6",
		key: "1vod17"
	}],
	["path", {
		d: "M19 2v6",
		key: "4bpg5p"
	}],
	["path", {
		d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",
		key: "1ue2ih"
	}],
	["path", {
		d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
		key: "1xmnt7"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2",
		key: "af1f0g"
	}]
]), mY = Z("images", [
	["path", {
		d: "m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16",
		key: "9kzy35"
	}],
	["path", {
		d: "M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2",
		key: "1t0f0t"
	}],
	["circle", {
		cx: "13",
		cy: "7",
		r: "1",
		fill: "currentColor",
		key: "1obus6"
	}],
	["rect", {
		x: "8",
		y: "2",
		width: "14",
		height: "14",
		rx: "2",
		key: "1gvhby"
	}]
]), hY = Z("info", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M12 16v-4",
		key: "1dtifu"
	}],
	["path", {
		d: "M12 8h.01",
		key: "e9boi3"
	}]
]), gY = Z("layers", [
	["path", {
		d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
		key: "zw3jo"
	}],
	["path", {
		d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
		key: "1wduqc"
	}],
	["path", {
		d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
		key: "kqbvx6"
	}]
]), _Y = Z("layout-template", [
	["rect", {
		width: "18",
		height: "7",
		x: "3",
		y: "3",
		rx: "1",
		key: "f1a2em"
	}],
	["rect", {
		width: "9",
		height: "7",
		x: "3",
		y: "14",
		rx: "1",
		key: "jqznyg"
	}],
	["rect", {
		width: "5",
		height: "7",
		x: "16",
		y: "14",
		rx: "1",
		key: "q5h2i8"
	}]
]), vY = Z("link", [["path", {
	d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
	key: "1cjeqo"
}], ["path", {
	d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
	key: "19qd67"
}]]), yY = Z("list-music", [
	["path", {
		d: "M16 5H3",
		key: "m91uny"
	}],
	["path", {
		d: "M11 12H3",
		key: "51ecnj"
	}],
	["path", {
		d: "M11 19H3",
		key: "zflm78"
	}],
	["path", {
		d: "M21 16V5",
		key: "yxg4q8"
	}],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3",
		key: "1hluhg"
	}]
]), bY = Z("loader-circle", [["path", {
	d: "M21 12a9 9 0 1 1-6.219-8.56",
	key: "13zald"
}]]), xY = Z("map-pin", [["path", {
	d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
	key: "1r0f0z"
}], ["circle", {
	cx: "12",
	cy: "10",
	r: "3",
	key: "ilqhr7"
}]]), SY = Z("message-circle", [["path", {
	d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
	key: "1sd12s"
}]]), CY = Z("message-square-dashed", [
	["path", {
		d: "M14 3h2",
		key: "1d12a5"
	}],
	["path", {
		d: "M16 19h-2",
		key: "1agirb"
	}],
	["path", {
		d: "M2 12v-2",
		key: "1ey295"
	}],
	["path", {
		d: "M2 16v5.286a.71.71 0 0 0 1.212.502l1.149-1.149",
		key: "120k8q"
	}],
	["path", {
		d: "M20 19a2 2 0 0 0 2-2v-1",
		key: "ior8tn"
	}],
	["path", {
		d: "M22 10v2",
		key: "rmlecy"
	}],
	["path", {
		d: "M22 6V5a2 2 0 0 0-2-2",
		key: "sp3k6r"
	}],
	["path", {
		d: "M4 3a2 2 0 0 0-2 2v1",
		key: "11zt7s"
	}],
	["path", {
		d: "M8 19h2",
		key: "jnunrx"
	}],
	["path", {
		d: "M8 3h2",
		key: "ysbsee"
	}]
]), wY = Z("messages-square", [["path", {
	d: "M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
	key: "1n2ejm"
}], ["path", {
	d: "M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1",
	key: "1qfcsi"
}]]), TY = Z("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]), EY = Z("network", [
	["rect", {
		x: "16",
		y: "16",
		width: "6",
		height: "6",
		rx: "1",
		key: "4q2zg0"
	}],
	["rect", {
		x: "2",
		y: "16",
		width: "6",
		height: "6",
		rx: "1",
		key: "8cvhb9"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "6",
		rx: "1",
		key: "1egb70"
	}],
	["path", {
		d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3",
		key: "1jsf9p"
	}],
	["path", {
		d: "M12 12V8",
		key: "2874zd"
	}]
]), eX = Z("notebook-pen", [
	["path", {
		d: "M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4",
		key: "re6nr2"
	}],
	["path", {
		d: "M2 6h4",
		key: "aawbzj"
	}],
	["path", {
		d: "M2 10h4",
		key: "l0bgd4"
	}],
	["path", {
		d: "M2 14h4",
		key: "1gsvsf"
	}],
	["path", {
		d: "M2 18h4",
		key: "1bu2t1"
	}],
	["path", {
		d: "M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",
		key: "pqwjuv"
	}]
]), tX = Z("package", [
	["path", {
		d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",
		key: "1a0edw"
	}],
	["path", {
		d: "M12 22V12",
		key: "d0xqtd"
	}],
	["polyline", {
		points: "3.29 7 12 12 20.71 7",
		key: "ousv84"
	}],
	["path", {
		d: "m7.5 4.27 9 5.15",
		key: "1c824w"
	}]
]), nX = Z("palette", [
	["path", {
		d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
		key: "e79jfc"
	}],
	["circle", {
		cx: "13.5",
		cy: "6.5",
		r: ".5",
		fill: "currentColor",
		key: "1okk4w"
	}],
	["circle", {
		cx: "17.5",
		cy: "10.5",
		r: ".5",
		fill: "currentColor",
		key: "f64h9f"
	}],
	["circle", {
		cx: "6.5",
		cy: "12.5",
		r: ".5",
		fill: "currentColor",
		key: "qy21gx"
	}],
	["circle", {
		cx: "8.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor",
		key: "fotxhn"
	}]
]), rX = Z("pause", [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "kaeet6"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "1wsw3u"
}]]), iX = Z("pen-line", [["path", {
	d: "M13 21h8",
	key: "1jsn5i"
}], ["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}]]), aX = Z("pencil", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}], ["path", {
	d: "m15 5 4 4",
	key: "1mk7zo"
}]]), oX = Z("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]), sX = Z("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), cX = Z("puzzle", [["path", {
	d: "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z",
	key: "w46dr5"
}]]), lX = Z("redo-2", [["path", {
	d: "m15 14 5-5-5-5",
	key: "12vg1m"
}], ["path", {
	d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
	key: "6uklza"
}]]), uX = Z("refresh-cw", [
	["path", {
		d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
		key: "v9h5vc"
	}],
	["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}],
	["path", {
		d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
		key: "3uifl3"
	}],
	["path", {
		d: "M8 16H3v5",
		key: "1cv678"
	}]
]), dX = Z("regex", [
	["path", {
		d: "M17 3v10",
		key: "15fgeh"
	}],
	["path", {
		d: "m12.67 5.5 8.66 5",
		key: "1gpheq"
	}],
	["path", {
		d: "m12.67 10.5 8.66-5",
		key: "1dkfa6"
	}],
	["path", {
		d: "M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z",
		key: "swwfx4"
	}]
]), fX = Z("rotate-ccw", [["path", {
	d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
	key: "1357e3"
}], ["path", {
	d: "M3 3v5h5",
	key: "1xhq8a"
}]]), pX = Z("save", [
	["path", {
		d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
		key: "1c8476"
	}],
	["path", {
		d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
		key: "1ydtos"
	}],
	["path", {
		d: "M7 3v4a1 1 0 0 0 1 1h7",
		key: "t51u73"
	}]
]), mX = Z("scroll-text", [
	["path", {
		d: "M15 12h-5",
		key: "r7krc0"
	}],
	["path", {
		d: "M15 8h-5",
		key: "1khuty"
	}],
	["path", {
		d: "M19 17V5a2 2 0 0 0-2-2H4",
		key: "zz82l3"
	}],
	["path", {
		d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3",
		key: "1ph1d7"
	}]
]), hX = Z("server", [
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "2",
		rx: "2",
		ry: "2",
		key: "ngkwjq"
	}],
	["rect", {
		width: "20",
		height: "8",
		x: "2",
		y: "14",
		rx: "2",
		ry: "2",
		key: "iecqi9"
	}],
	["line", {
		x1: "6",
		x2: "6.01",
		y1: "6",
		y2: "6",
		key: "16zg32"
	}],
	["line", {
		x1: "6",
		x2: "6.01",
		y1: "18",
		y2: "18",
		key: "nzw8ys"
	}]
]), gX = Z("shapes", [
	["path", {
		d: "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z",
		key: "1bo67w"
	}],
	["rect", {
		x: "3",
		y: "14",
		width: "7",
		height: "7",
		rx: "1",
		key: "1bkyp8"
	}],
	["circle", {
		cx: "17.5",
		cy: "17.5",
		r: "3.5",
		key: "w3z12y"
	}]
]), _X = Z("sliders-horizontal", [
	["path", {
		d: "M10 5H3",
		key: "1qgfaw"
	}],
	["path", {
		d: "M12 19H3",
		key: "yhmn1j"
	}],
	["path", {
		d: "M14 3v4",
		key: "1sua03"
	}],
	["path", {
		d: "M16 17v4",
		key: "1q0r14"
	}],
	["path", {
		d: "M21 12h-9",
		key: "1o4lsq"
	}],
	["path", {
		d: "M21 19h-5",
		key: "1rlt1p"
	}],
	["path", {
		d: "M21 5h-7",
		key: "1oszz2"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M8 12H3",
		key: "a7s4jb"
	}]
]), vX = Z("sliders-vertical", [
	["path", {
		d: "M10 8h4",
		key: "1sr2af"
	}],
	["path", {
		d: "M12 21v-9",
		key: "17s77i"
	}],
	["path", {
		d: "M12 8V3",
		key: "13r4qs"
	}],
	["path", {
		d: "M17 16h4",
		key: "h1uq16"
	}],
	["path", {
		d: "M19 12V3",
		key: "o1uvq1"
	}],
	["path", {
		d: "M19 21v-5",
		key: "qua636"
	}],
	["path", {
		d: "M3 14h4",
		key: "bcjad9"
	}],
	["path", {
		d: "M5 10V3",
		key: "cb8scm"
	}],
	["path", {
		d: "M5 21v-7",
		key: "1w1uti"
	}]
]), yX = Z("snowflake", [
	["path", {
		d: "m10 20-1.25-2.5L6 18",
		key: "18frcb"
	}],
	["path", {
		d: "M10 4 8.75 6.5 6 6",
		key: "7mghy3"
	}],
	["path", {
		d: "m14 20 1.25-2.5L18 18",
		key: "1chtki"
	}],
	["path", {
		d: "m14 4 1.25 2.5L18 6",
		key: "1b4wsy"
	}],
	["path", {
		d: "m17 21-3-6h-4",
		key: "15hhxa"
	}],
	["path", {
		d: "m17 3-3 6 1.5 3",
		key: "11697g"
	}],
	["path", {
		d: "M2 12h6.5L10 9",
		key: "kv9z4n"
	}],
	["path", {
		d: "m20 10-1.5 2 1.5 2",
		key: "1swlpi"
	}],
	["path", {
		d: "M22 12h-6.5L14 15",
		key: "1mxi28"
	}],
	["path", {
		d: "m4 10 1.5 2L4 14",
		key: "k9enpj"
	}],
	["path", {
		d: "m7 21 3-6-1.5-3",
		key: "j8hb9u"
	}],
	["path", {
		d: "m7 3 3 6h4",
		key: "1otusx"
	}]
]), bX = Z("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]), xX = Z("split", [
	["path", {
		d: "M16 3h5v5",
		key: "1806ms"
	}],
	["path", {
		d: "M8 3H3v5",
		key: "15dfkv"
	}],
	["path", {
		d: "M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3",
		key: "1qrqzj"
	}],
	["path", {
		d: "m15 9 6-6",
		key: "ko1vev"
	}]
]), SX = Z("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]), CX = Z("sun", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4",
		key: "4exip2"
	}],
	["path", {
		d: "M12 2v2",
		key: "tus03m"
	}],
	["path", {
		d: "M12 20v2",
		key: "1lh1kg"
	}],
	["path", {
		d: "m4.93 4.93 1.41 1.41",
		key: "149t6j"
	}],
	["path", {
		d: "m17.66 17.66 1.41 1.41",
		key: "ptbguv"
	}],
	["path", {
		d: "M2 12h2",
		key: "1t8f8n"
	}],
	["path", {
		d: "M20 12h2",
		key: "1q8mjw"
	}],
	["path", {
		d: "m6.34 17.66-1.41 1.41",
		key: "1m8zz5"
	}],
	["path", {
		d: "m19.07 4.93-1.41 1.41",
		key: "1shlcs"
	}]
]), wX = Z("text-cursor-input", [
	["path", {
		d: "M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6",
		key: "1528k5"
	}],
	["path", {
		d: "M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7",
		key: "13ksps"
	}],
	["path", {
		d: "M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1",
		key: "1n9rhb"
	}],
	["path", {
		d: "M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1",
		key: "1mj8rg"
	}],
	["path", {
		d: "M9 6v12",
		key: "velyjx"
	}]
]), TX = Z("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]), EX = Z("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]), eZ = Z("undo-2", [["path", {
	d: "M9 14 4 9l5-5",
	key: "102s5s"
}], ["path", {
	d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
	key: "f3b9sd"
}]]), tZ = Z("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]), nZ = Z("user-pen", [
	["path", {
		d: "M11.5 15H7a4 4 0 0 0-4 4v2",
		key: "15lzij"
	}],
	["path", {
		d: "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",
		key: "1817ys"
	}],
	["circle", {
		cx: "10",
		cy: "7",
		r: "4",
		key: "e45bow"
	}]
]), rZ = Z("user-round", [["circle", {
	cx: "12",
	cy: "8",
	r: "5",
	key: "1hypcn"
}], ["path", {
	d: "M20 21a8 8 0 0 0-16 0",
	key: "rfgkzh"
}]]), iZ = Z("volume-2", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["path", {
		d: "M16 9a5 5 0 0 1 0 6",
		key: "1q6k2b"
	}],
	["path", {
		d: "M19.364 18.364a9 9 0 0 0 0-12.728",
		key: "ijwkga"
	}]
]), aZ = Z("wand-sparkles", [
	["path", {
		d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
		key: "ul74o6"
	}],
	["path", {
		d: "m14 7 3 3",
		key: "1r5n42"
	}],
	["path", {
		d: "M5 6v4",
		key: "ilb8ba"
	}],
	["path", {
		d: "M19 14v4",
		key: "blhpug"
	}],
	["path", {
		d: "M10 2v2",
		key: "7u0qdc"
	}],
	["path", {
		d: "M7 8H3",
		key: "zfb6yr"
	}],
	["path", {
		d: "M21 16h-4",
		key: "1cnmox"
	}],
	["path", {
		d: "M11 3H9",
		key: "1obp7u"
	}]
]), oZ = Z("wind", [
	["path", {
		d: "M12.8 19.6A2 2 0 1 0 14 16H2",
		key: "148xed"
	}],
	["path", {
		d: "M17.5 8a2.5 2.5 0 1 1 2 4H2",
		key: "1u4tom"
	}],
	["path", {
		d: "M9.8 4.4A2 2 0 1 1 11 8H2",
		key: "75valh"
	}]
]), sZ = Z("workflow", [
	["rect", {
		width: "8",
		height: "8",
		x: "3",
		y: "3",
		rx: "2",
		key: "by2w9f"
	}],
	["path", {
		d: "M7 11v4a2 2 0 0 0 2 2h4",
		key: "xkn7yn"
	}],
	["rect", {
		width: "8",
		height: "8",
		x: "13",
		y: "13",
		rx: "2",
		key: "1cgmvn"
	}]
]), cZ = Z("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]), lZ = Z("zap", [["path", {
	d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
	key: "1xq2db"
}]]), uZ = /* @__PURE__ */ I({
	__name: "Tip",
	props: {
		text: {},
		align: {},
		below: { type: Boolean }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ M(null), { open: r, bubble: i } = CG(n, () => t), a = SG(r);
		return (t, o) => (z(), B("span", {
			ref_key: "anchor",
			ref: n,
			class: "tip",
			onPointerenter: o[0] ||= (...e) => N(a).onPointerenter && N(a).onPointerenter(...e),
			onPointerleave: o[1] ||= (...e) => N(a).onPointerleave && N(a).onPointerleave(...e),
			onFocusin: o[2] ||= (...e) => N(a).onFocusin && N(a).onFocusin(...e),
			onFocusout: o[3] ||= (...e) => N(a).onFocusout && N(a).onFocusout(...e)
		}, [ac(t.$slots, "default"), N(r) && e.text ? (z(), B("span", {
			key: 0,
			ref_key: "bubble",
			ref: i,
			class: "tip-bubble",
			popover: "manual",
			role: "tooltip"
		}, j(e.text), 513)) : W("", !0)], 544));
	}
}), dZ = [
	"disabled",
	"aria-label",
	"aria-pressed"
], Q = /* @__PURE__ */ I({
	__name: "IconButton",
	props: {
		icon: { type: [Object, Function] },
		label: {},
		active: { type: Boolean },
		pressed: { type: Boolean },
		danger: { type: Boolean },
		disabled: { type: Boolean },
		small: { type: Boolean },
		align: {},
		below: { type: Boolean }
	},
	emits: ["click"],
	setup(e) {
		return (t, n) => (z(), V(uZ, {
			text: e.label,
			align: e.align,
			below: e.below
		}, {
			default: P(() => [H("button", {
				type: "button",
				class: A(["icon-btn", {
					active: e.active || e.pressed,
					danger: e.danger,
					sm: e.small
				}]),
				disabled: e.disabled,
				"aria-label": e.label,
				"aria-pressed": e.pressed === void 0 ? void 0 : e.pressed,
				onClick: n[0] ||= (e) => t.$emit("click", e)
			}, [(z(), V(tc(e.icon)))], 10, dZ)]),
			_: 1
		}, 8, [
			"text",
			"align",
			"below"
		]));
	}
}), fZ = { class: "col tight" }, pZ = { class: "speech-voice" }, mZ = ["title"], hZ = { class: "ellipsis" }, gZ = [
	"value",
	"aria-label",
	"aria-expanded",
	"aria-activedescendant",
	"placeholder"
], _Z = ["aria-label"], vZ = [
	"id",
	"aria-selected",
	"onMouseenter",
	"onClick"
], yZ = { class: "col grow" }, bZ = { class: "ellipsis" }, xZ = {
	key: 0,
	class: "xs faint ellipsis"
}, SZ = {
	key: 0,
	class: "voice-menu-note faint"
}, CZ = {
	key: 1,
	class: "voice-menu-note xs text-danger"
}, wZ = {
	key: 2,
	class: "voice-menu-note faint small"
}, TZ = ["value", "placeholder"], EZ = {
	key: 1,
	class: "speech-voice"
}, eQ = 0, tQ = /* @__PURE__ */ I({
	__name: "VoicePicker",
	props: {
		connection: {},
		modelValue: {},
		placeholder: {},
		label: {}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = G(() => _R(n.connection)), a = G(() => n.modelValue), o = G(() => a.value?.kind === "voice" ? a.value.name || i.value?.voices.find((e) => e.id === a.value.id)?.name || a.value.id : "");
		function s(e) {
			let t = e.trim();
			if (!t) return r("update:modelValue", null);
			let n = i.value?.voices.find((e) => e.id === t || e.name.toLowerCase() === t.toLowerCase());
			(a.value?.kind !== "voice" || t !== o.value) && r("update:modelValue", {
				kind: "voice",
				id: n?.id ?? t
			});
		}
		let c = `ap-voice-menu-${++eQ}`, l = /* @__PURE__ */ M(null), u = /* @__PURE__ */ M(null), d = /* @__PURE__ */ M(!1), f = /* @__PURE__ */ M(null), p = /* @__PURE__ */ M(-1), m = G(() => (f.value ?? "").trim()), h = /* @__PURE__ */ M(!1), g = /* @__PURE__ */ M(null), _ = /* @__PURE__ */ M(""), v = null, y = null, b;
		async function x(e) {
			let t = i.value;
			if (!t?.search || e === v) return;
			y?.abort();
			let r = y = new AbortController();
			v = e, h.value = !0, _.value = "";
			try {
				g.value = await t.search(az, n.connection, e, r.signal);
			} catch (e) {
				if (e instanceof DOMException && e.name === "AbortError") return;
				v = null, _.value = mI(e);
			} finally {
				y === r && (h.value = !1);
			}
		}
		bo(() => [
			n.connection.api,
			n.connection.model,
			n.connection.baseUrl,
			n.connection.apiKey
		], () => {
			y?.abort(), v = null, g.value = null, _.value = "", h.value = !1;
		});
		let S = G(() => {
			let e = m.value.toLowerCase(), t = (i.value?.voices ?? []).filter((t) => !e || `${t.id} ${t.name} ${t.description ?? ""}`.toLowerCase().includes(e)), n = g.value ?? [], r = new Set(n.map((e) => e.id));
			return [...n, ...t.filter((e) => !r.has(e.id))];
		}), C = G(() => !!i.value?.search), w = G(() => d.value && (S.value.length > 0 || C.value));
		bo(S, () => {
			p.value = -1;
		});
		function T() {
			d.value || (d.value = !0, x(m.value));
		}
		function ee(e) {
			f.value = e.target.value, d.value = !0, clearTimeout(b), b = setTimeout(() => void x(m.value), 300);
		}
		function te() {
			if (f.value === null) return;
			let e = f.value;
			f.value = null, s(e);
		}
		function E() {
			d.value = !1, clearTimeout(b);
		}
		function ne() {
			E(), te();
		}
		function re(e) {
			if (!d.value) {
				T();
				return;
			}
			let t = S.value.length;
			t && (p.value = (p.value + 1 + e + t + 1) % (t + 1) - 1, eo(() => u.value?.querySelector(".voice-option.on")?.scrollIntoView({ block: "nearest" })));
		}
		function ie(e) {
			if (!e.isComposing) {
				if (e.key === "ArrowDown") e.preventDefault(), re(1);
				else if (e.key === "ArrowUp") e.preventDefault(), re(-1);
				else if (e.key === "Enter") {
					e.preventDefault();
					let t = w.value ? S.value[p.value] : void 0;
					t ? ae(t) : (E(), te());
				} else e.key === "Escape" && (d.value || f.value !== null) && (e.preventDefault(), e.stopPropagation(), d.value ? E() : f.value = null);
			}
		}
		async function ae(e) {
			let t = e.id, a = i.value;
			if (f.value = null, e.owner && a?.adopt) {
				h.value = !0;
				try {
					t = await a.adopt(az, n.connection, e);
				} catch (e) {
					_.value = mI(e);
					return;
				} finally {
					h.value = !1;
				}
			}
			E(), r("update:modelValue", {
				kind: "voice",
				id: t,
				name: e.name
			});
		}
		let oe = null;
		function D() {
			let e = l.value, t = u.value;
			if (!e || !t) return;
			let n = e.getBoundingClientRect(), r = {
				width: document.documentElement.clientWidth || innerWidth,
				height: innerHeight
			};
			t.style.width = `${Math.min(Math.max(n.width, 240), r.width - 16)}px`, t.style.left = "0px", t.style.top = "0px";
			let i = t.getBoundingClientRect(), a = xG(n, i, r, "start", !0);
			t.style.left = `${a.left - i.left}px`, t.style.top = `${a.top - i.top}px`;
		}
		let se = (e) => {
			u.value?.contains(e.target) || D();
		};
		function ce() {
			removeEventListener("scroll", se, !0), removeEventListener("resize", se);
		}
		bo(w, async (e) => {
			if (!e) return ce();
			await eo();
			try {
				u.value && !u.value.matches(":popover-open") && u.value.showPopover?.();
			} catch {}
			D(), addEventListener("scroll", se, !0), addEventListener("resize", se);
		}), bo([
			S,
			h,
			_
		], () => {
			w.value && eo(D);
		}), Ts(() => {
			ce(), clearTimeout(b), y?.abort(), oe?.pause();
		});
		let O = /* @__PURE__ */ M(null), k = /* @__PURE__ */ M(null);
		async function le(e, t) {
			let n = e.target, i = n.files?.[0];
			if (n.value = "", !i) return;
			let o = await vM(i, { prefix: "voice:" }), s = a.value?.kind === "clone" ? a.value : null;
			if (t === "consent" && !s) return;
			let c = t === "audio" || !s ? {
				kind: "clone",
				audio: o,
				name: i.name,
				...s?.text ? { text: s.text } : {},
				...s?.consent ? { consent: s.consent } : {}
			} : {
				...s,
				consent: o,
				id: void 0
			};
			r("update:modelValue", c), uB();
		}
		function ue(e) {
			if (a.value?.kind !== "clone") return;
			let { id: t, ...n } = a.value;
			r("update:modelValue", {
				...n,
				text: e.trim() || void 0
			});
		}
		function de() {
			r("update:modelValue", null), uB();
		}
		return (t, n) => (z(), B("div", fZ, [H("div", pZ, [
			a.value?.kind === "clone" ? (z(), B(R, { key: 0 }, [H("span", {
				class: "chip grow",
				title: a.value.audio
			}, [U(N(tY), { class: "faint" }), H("span", hZ, j(a.value.name || N(q)("media.speech.clone")), 1)], 8, mZ), U(Q, {
				icon: N(cZ),
				label: N(q)("common.delete"),
				small: "",
				onClick: de
			}, null, 8, ["icon", "label"])], 64)) : (z(), B(R, { key: 1 }, [H("input", {
				ref_key: "input",
				ref: l,
				class: "input",
				role: "combobox",
				autocomplete: "off",
				spellcheck: "false",
				value: f.value ?? o.value,
				"aria-label": e.label,
				"aria-expanded": w.value,
				"aria-controls": c,
				"aria-activedescendant": w.value && p.value >= 0 ? `${c}-${p.value}` : void 0,
				placeholder: e.placeholder ?? (i.value?.voices[0]?.name || N(q)(C.value ? "media.speech.voiceSearch" : "media.speech.voiceId")),
				onClick: T,
				onBlur: ne,
				onInput: ee,
				onChange: te,
				onKeydown: ie
			}, null, 40, gZ), w.value ? (z(), B("div", {
				key: 0,
				id: c,
				ref_key: "menu",
				ref: u,
				class: "voice-menu",
				popover: "manual",
				role: "listbox",
				"aria-label": e.label,
				onMousedown: n[0] ||= um(() => {}, ["prevent"])
			}, [(z(!0), B(R, null, L(S.value, (e, t) => (z(), B("div", {
				id: `${c}-${t}`,
				key: e.id,
				class: A(["voice-option", { on: t === p.value }]),
				role: "option",
				"aria-selected": t === p.value,
				onMouseenter: (e) => p.value = t,
				onClick: (t) => ae(e)
			}, [H("span", yZ, [H("span", bZ, j(e.name), 1), e.description ? (z(), B("span", xZ, j(e.description), 1)) : W("", !0)]), e.preview ? (z(), V(Q, {
				key: 0,
				icon: N(iZ),
				label: N(q)("media.speech.test"),
				small: "",
				align: "end",
				onClick: um((t) => function(e) {
					oe?.pause(), e.preview && (oe = new Audio(e.preview), oe.play().catch(() => void 0));
				}(e), ["stop"])
			}, null, 8, [
				"icon",
				"label",
				"onClick"
			])) : W("", !0)], 42, vZ))), 128)), h.value ? (z(), B("div", SZ, [U(N(bY), { class: "spin" })])) : _.value ? (z(), B("div", CZ, j(_.value), 1)) : S.value.length ? W("", !0) : (z(), B("div", wZ, j(N(q)("media.speech.search.none")), 1))], 40, _Z)) : W("", !0)], 64)),
			i.value?.clone && a.value?.kind !== "clone" ? (z(), V(Q, {
				key: 2,
				icon: N(bq),
				label: N(q)("media.speech.clone"),
				small: "",
				onClick: n[1] ||= (e) => O.value?.click()
			}, null, 8, ["icon", "label"])) : W("", !0),
			U(Q, {
				icon: N(iZ),
				label: N(q)("media.speech.test"),
				small: "",
				align: "end",
				onClick: n[2] ||= (t) => N(cB)(e.connection, e.modelValue)
			}, null, 8, ["icon", "label"]),
			ac(t.$slots, "default"),
			H("input", {
				ref_key: "audioInput",
				ref: O,
				type: "file",
				accept: "audio/*",
				hidden: "",
				onChange: n[3] ||= (e) => le(e, "audio")
			}, null, 544)
		]), a.value?.kind === "clone" ? (z(), B(R, { key: 0 }, [i.value?.clone?.text === "none" ? W("", !0) : (z(), B("input", {
			key: 0,
			class: "input",
			value: a.value.text ?? "",
			placeholder: N(q)("media.speech.clone.text"),
			onChange: n[4] ||= (e) => ue(e.target.value)
		}, null, 40, TZ)), i.value?.clone?.consent ? (z(), B("div", EZ, [H("button", {
			type: "button",
			class: "btn ghost sm-btn",
			onClick: n[5] ||= (e) => k.value?.click()
		}, [U(N(tY)), vu(j(a.value.consent ? N(q)("media.speech.clone.consentSet") : N(q)("media.speech.clone.consent")), 1)]), H("input", {
			ref_key: "consentInput",
			ref: k,
			type: "file",
			accept: "audio/*",
			hidden: "",
			onChange: n[6] ||= (e) => le(e, "consent")
		}, null, 544)])) : W("", !0)], 64)) : W("", !0)]));
	}
}), nQ = ["aria-label"], rQ = { class: "col" }, iQ = ["aria-label"], aQ = ["value"], oQ = { value: "" }, sQ = { class: "row end" }, cQ = ["disabled"], lQ = /* @__PURE__ */ I({
	__name: "VoiceAsk",
	setup(e) {
		let t = /* @__PURE__ */ M(), n = /* @__PURE__ */ M(null), r = /* @__PURE__ */ M("");
		bo(() => uQ.request, async (e) => {
			n.value = null, r.value = (e?.cards.find((t) => wR(t.name) === wR(e.character)) ?? e?.cards[0])?.key ?? "", e && (await eo(), t.value?.open || t.value?.showModal());
		}, { immediate: !0 }), Ts(function(e) {
			return lB.add(e), () => {
				lB.delete(e);
			};
		}(() => [n.value]));
		function i(e) {
			let i = uQ.request;
			if (!i) return;
			t.value?.close();
			let a = n.value ? /* @__PURE__ */ Ei(n.value) : null;
			i.done(e && a ? {
				voice: a,
				...r.value ? { card: r.value } : {}
			} : null);
		}
		return (e, a) => N(uQ).request ? (z(), B("dialog", {
			key: 0,
			ref_key: "dialog",
			ref: t,
			class: "voice-ask",
			"aria-label": N(q)("media.speech.ask", { name: N(uQ).request.character }),
			onCancel: a[4] ||= um((e) => i(!1), ["prevent"]),
			onKeydown: a[5] ||= um(() => {}, ["stop"])
		}, [H("div", rQ, [
			H("strong", null, j(N(q)("media.speech.ask", { name: N(uQ).request.character })), 1),
			U(tQ, {
				connection: N(uQ).request.conn,
				"model-value": n.value,
				label: N(uQ).request.character,
				"onUpdate:modelValue": a[0] ||= (e) => n.value = e
			}, null, 8, [
				"connection",
				"model-value",
				"label"
			]),
			N(uQ).request.cards.length ? F((z(), B("select", {
				key: 0,
				"onUpdate:modelValue": a[1] ||= (e) => r.value = e,
				class: "input",
				"aria-label": N(q)("media.speech.scope")
			}, [(z(!0), B(R, null, L(N(uQ).request.cards, (e) => (z(), B("option", {
				key: e.key,
				value: e.key
			}, j(e.name), 9, aQ))), 128)), H("option", oQ, j(N(q)("media.speech.global")), 1)], 8, iQ)), [[rm, r.value]]) : W("", !0),
			H("div", sQ, [H("button", {
				type: "button",
				class: "btn",
				onClick: a[2] ||= (e) => i(!1)
			}, j(N(q)("common.cancel")), 1), H("button", {
				type: "button",
				class: "btn primary",
				disabled: !n.value,
				onClick: a[3] ||= (e) => i(!0)
			}, j(N(q)("common.save")), 9, cQ)])
		])], 40, nQ)) : W("", !0);
	}
}), uQ = /* @__PURE__ */ yi({ request: null }), dQ = (e, t, n) => (document.querySelector("ap-voice-ask") || document.body.append(document.createElement("ap-voice-ask")), new Promise((r) => {
	uQ.request = {
		conn: e,
		character: t,
		cards: n,
		done: (e) => {
			uQ.request = null, r(e);
		}
	};
})), fQ = ["aria-label"], pQ = { class: "media-dialog-head" }, mQ = { class: "grow ellipsis" }, hQ = { class: "media-dialog-body" }, gQ = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])", _Q = /* @__PURE__ */ I({
	__name: "MediaDialog",
	setup(e) {
		let t = /* @__PURE__ */ M();
		function n(e) {
			let n = t.value;
			if (!n) return;
			let r = [...n.querySelectorAll(gQ)].filter((e) => e.getClientRects().length > 0);
			if (!r.length) {
				e.preventDefault(), n.focus();
				return;
			}
			let i = n.getRootNode().activeElement, a = r[0], o = r[r.length - 1];
			e.shiftKey && (i === a || i === n) ? (e.preventDefault(), o.focus()) : !e.shiftKey && i === o && (e.preventDefault(), a.focus());
		}
		function r(e) {
			e.stopPropagation(), e.isComposing || (e.key === "Escape" && !e.defaultPrevented ? (e.preventDefault(), CQ()) : e.key === "Tab" && n(e));
		}
		function i(e) {
			e.target !== document.body && e.target !== document.documentElement || e.isComposing || (e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), CQ()) : e.key === "Tab" && (e.preventDefault(), t.value?.focus()));
		}
		function a(e) {
			e.composedPath().some((e) => e instanceof Element && (e.localName === "ap-media-dialog" || e.localName === "dialog" || e.id === "toast-container")) || CQ(!1);
		}
		function o(e) {
			let t = e ? addEventListener : removeEventListener;
			t("keydown", i, !0), t("click", a, !0);
		}
		bo(() => vQ.current?.id, async (e) => {
			o(e !== void 0), e !== void 0 && (await eo(), t.value?.focus({ preventScroll: !0 }));
		}, { immediate: !0 }), Ts(() => o(!1));
		let s = !1, c = (e) => {
			s = e.target === e.currentTarget;
		}, l = (e) => {
			s && e.target === e.currentTarget && CQ(), s = !1;
		};
		return (e, n) => N(vQ).current ? (z(), B("div", {
			key: 0,
			class: "media-dialog-layer",
			onPointerdown: c,
			onClick: l
		}, [H("div", {
			ref_key: "box",
			ref: t,
			class: "media-dialog",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": N(vQ).current.title,
			tabindex: "-1",
			onKeydown: r,
			onKeyup: n[2] ||= um(() => {}, ["stop"])
		}, [H("header", pQ, [H("strong", mQ, j(N(vQ).current.title), 1), U(Q, {
			icon: N(cZ),
			label: N(q)("common.close"),
			align: "end",
			onClick: n[0] ||= (e) => N(CQ)()
		}, null, 8, ["icon", "label"])]), H("div", hQ, [(z(), V(tc(N(vQ).current.component), Su({ key: N(vQ).current.id }, N(vQ).current.props ?? {}, { onClose: n[1] ||= (e) => N(CQ)() }), null, 16))])], 40, fQ)], 32)) : W("", !0);
	}
}), vQ = /* @__PURE__ */ yi({ current: null }), yQ = 0, bQ = null;
function xQ() {
	let e = document.activeElement;
	for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
	return e instanceof HTMLElement ? e : null;
}
function SQ(e) {
	document.querySelector("ap-media-dialog") || document.body.append(document.createElement("ap-media-dialog")), vQ.current || (bQ = xQ()), vQ.current = {
		...e,
		component: ea(e.component),
		id: ++yQ
	};
}
function CQ(e = !0) {
	if (!vQ.current) return;
	vQ.current = null;
	let t = bQ;
	bQ = null, e && t?.isConnected && t.focus({ preventScroll: !0 });
}
// src/ui/entry.ts
var wQ = "left-nav-panel", TQ = "ap-preset-banner";
function EQ() {
	return document.getElementById(wQ);
}
var e$ = ["[data-preset-manager-rename=\"openai\"]", "#new_oai_preset"];
function t$(e) {
	let t = EQ();
	t && t.querySelector(":scope > ap-panel") && t.classList.toggle("ap-panel-covering", e);
}
function n$() {
	let e = EQ();
	if (!e) {
		if (!document.querySelector("ap-panel")) {
			let e = document.createElement("ap-panel");
			e.dataset.apStandalone = "", document.body.append(e);
		}
		return;
	}
	let t = document.querySelector("ap-panel");
	t?.parentElement !== e && (t?.remove(), e.append(document.createElement("ap-panel")));
}
function r$() {
	(function() {
		let e = document.getElementById("settings_preset_openai")?.parentElement;
		e && e.nextElementSibling?.localName !== TQ && e.after(document.createElement(TQ));
	})(), bo(() => bP.presetId, (e) => {
		for (let t of document.querySelectorAll(e$.join(","))) t.classList.toggle("ap-carrier-hidden", !!e);
	}, { immediate: !0 }), n$(), bo(() => bP.panelOpen, (e) => {
		e && function() {
			let e = EQ();
			e && !e.classList.contains("openDrawer") && (e.parentElement?.querySelector(":scope > .drawer-toggle"))?.click();
		}();
	});
	let e = EQ();
	e && new MutationObserver(() => {
		e.classList.contains("openDrawer") || (bP.panelOpen = !1);
	}).observe(e, {
		attributes: !0,
		attributeFilter: ["class"]
	});
}
// src/ui/message/StageBody.vue?vue&type=script&setup=true&lang.ts
var i$ = {
	key: 0,
	class: "patches"
}, a$ = { class: "patch-old pre" }, o$ = { class: "patch-new pre" }, s$ = {
	key: 0,
	class: "patch-status xs"
}, c$ = {
	key: 2,
	class: "faint small stage-empty"
}, l$ = /* @__PURE__ */ I({
	__name: "StageBody",
	props: {
		stage: {},
		follow: { type: Boolean }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ M(null);
		bo(() => t.stage.text, async () => {
			if (!t.follow) return;
			await eo();
			let e = n.value;
			e && (e.scrollTop = e.scrollHeight);
		});
		let r = (e) => e !== void 0 && e !== "applied";
		return (t, i) => (z(), B("div", {
			class: "stage-body",
			style: ft({ "--actor": e.stage.color })
		}, [e.stage.kind === "patch" && e.stage.patches?.length ? (z(), B("div", i$, [(z(!0), B(R, null, L(e.stage.patches, (e, t) => (z(), B("div", {
			key: t,
			class: A(["patch", { failed: r(e.status) }])
		}, [
			H("div", a$, j(e.old_string), 1),
			U(N(vq), { class: "patch-arrow" }),
			H("div", o$, j(e.new_string), 1),
			r(e.status) ? (z(), B("div", s$, [U(N(xq)), vu(j(N(q)(`patch.${e.status}`)), 1)])) : W("", !0)
		], 2))), 128))])) : e.stage.text ? (z(), B("div", {
			key: 1,
			ref_key: "box",
			ref: n,
			class: "stage-text pre scroll"
		}, j(e.stage.text), 513)) : (z(), B("div", c$, j(N(q)(`stage.${e.stage.status}`)), 1))], 4));
	}
});
// src/ui/actions.ts
async function u$(t) {
	let n = e().chat[t], r = cx(n);
	if (!n || !r || r.draft === void 0 || r.patched === void 0) return;
	let i = !r.patchesApplied;
	n.mes = i ? r.patched : r.draft, Array.isArray(n.swipes) && (n.swipes[n.swipe_id ?? 0] = n.mes);
	let a = {
		...r,
		patchesApplied: i
	};
	r.annotationVersions && (a.annotations = i ? r.annotationVersions.patched : r.annotationVersions.draft), r.speechVersions && (a.speech = i ? r.speechVersions.patched : r.speechVersions.draft), lx(t, a), e().updateMessageBlock(t, n), await e().saveChat(), await e().eventSource.emit(e().eventTypes.MESSAGE_EDITED, t), xP();
}
async function d$(t, n, r) {
	let i = e().chat[t], a = cx(i);
	return !i || !a ? !1 : (lx(t, function(e, t, n) {
		return {
			...e,
			structures: {
				...e.structures,
				[t]: K(n)
			}
		};
	}(a, n, r)), xP(), await e().saveChat(), !0);
}
// src/ui/message/Stages.vue?vue&type=script&setup=true&lang.ts
var f$ = { class: "stage-bar" }, p$ = ["onClick"], m$ = { class: "ellipsis" }, h$ = {
	key: 0,
	class: "chip stage-chip error"
}, g$ = { class: "ellipsis" }, _$ = { class: "badge warn" }, v$ = {
	class: "icon-btn sm faint",
	tabindex: "0"
}, y$ = /* @__PURE__ */ I({
	__name: "Stages",
	props: { mesid: {} },
	setup(e) {
		let t = e, n = EW(() => t.mesid), r = /* @__PURE__ */ M(null), i = /* @__PURE__ */ M(!1), a = G(() => {
			let e = n.value;
			if (!e?.running) return null;
			let t = e.stages.find((e) => e.status === "streaming");
			return t ? t.id : [...e.stages].reverse().find((e) => e.status === "done")?.id ?? null;
		}), o = G(() => (n.value?.stages ?? []).filter((e) => e.kind !== "content" || e.status === "interrupted" || n.value?.running)), s = G(() => i.value || !n.value?.running ? r.value : o.value.find((e) => e.id === a.value && e.kind !== "content")?.id ?? null), c = G(() => o.value.find((e) => e.id === s.value) ?? null);
		bo(() => n.value?.running, (e, t) => {
			t && !e && (i.value = !1, r.value = J().ui.collapseStages ? null : r.value);
		});
		let l = {
			text: eX,
			content: EJ,
			patch: cY
		}, u = (e) => e.status === "streaming" ? bY : e.status === "interrupted" ? sJ : e.status === "missing" ? iJ : l[e.kind], d = G(() => n.value?.sidecar?.diagnostics?.warnings ?? []), f = G(() => n.value?.sidecar?.draft === void 0 ? null : n.value.sidecar), p = G(() => {
			let e = n.value;
			if (!e) return "";
			let t = e.sidecar?.diagnostics, r = [`${q(`transport.${e.transport}`)} · ${e.workflow}`];
			return t && r.push(q("stages.requests", { n: t.requests }) + (t.durationMs ? ` · ${(t.durationMs / 1e3).toFixed(1)}s` : "")), r.join("\n");
		});
		return (t, a) => N(n) && (o.value.length || N(n).error) ? (z(), B("div", {
			key: 0,
			class: A(["stages", { live: N(n).running }])
		}, [H("div", f$, [
			(z(!0), B(R, null, L(o.value, (e) => (z(), B("button", {
				key: e.id,
				type: "button",
				class: A(["chip stage-chip", [e.status, { open: s.value === e.id }]]),
				style: ft({ "--actor": e.color }),
				onClick: (t) => function(e) {
					i.value = !0, r.value = s.value === e.id ? null : e.id;
				}(e)
			}, [(z(), V(tc(u(e)), { class: A({ spin: e.status === "streaming" }) }, null, 8, ["class"])), H("span", m$, j(e.label), 1)], 14, p$))), 128)),
			N(n).error ? (z(), B("span", h$, [U(N(EX)), H("span", g$, j(N(n).error), 1)])) : W("", !0),
			a[1] ||= H("span", { class: "grow" }, null, -1),
			d.value.length ? (z(), V(uZ, {
				key: 1,
				text: d.value.join("\n"),
				align: "end"
			}, {
				default: P(() => [H("span", _$, [U(N(EX)), vu(j(d.value.length), 1)])]),
				_: 1
			}, 8, ["text"])) : W("", !0),
			f.value ? (z(), V(Q, {
				key: 2,
				small: "",
				align: "end",
				icon: f.value.patchesApplied ? N(eZ) : N(lX),
				label: f.value.patchesApplied ? N(q)("stages.revertDraft") : N(q)("stages.reapplyPatches"),
				onClick: a[0] ||= (t) => N(u$)(e.mesid)
			}, null, 8, ["icon", "label"])) : W("", !0),
			N(n).running ? W("", !0) : (z(), V(uZ, {
				key: 3,
				text: p.value,
				align: "end"
			}, {
				default: P(() => [H("span", v$, [U(N(hY))])]),
				_: 1
			}, 8, ["text"]))
		]), c.value ? (z(), V(l$, {
			key: c.value.id,
			stage: c.value,
			follow: N(n).running && !i.value
		}, null, 8, ["stage", "follow"])) : W("", !0)], 2)) : W("", !0);
	}
}), b$ = {
	status: {
		position: "top",
		order: 100
	},
	reply: {
		position: "bottom",
		order: 100
	},
	impersonate: {
		position: "bottom",
		order: 200
	},
	options: {
		position: "bottom",
		order: 300
	},
	synopsis: {
		position: "bottom",
		order: 400
	},
	memory: {
		position: "bottom",
		order: 500
	},
	recap: {
		position: "bottom",
		order: 600
	},
	custom: {
		position: "bottom",
		order: 700
	},
	storyline: null,
	annotations: null,
	image: {
		position: "bottom",
		order: 50
	},
	speech: null
};
function x$(e, t) {
	return e.flatMap((e, n) => {
		let r = function(e) {
			let t = b$[e.kind];
			return t ? {
				position: e.ui?.position ?? t.position,
				order: e.ui?.order ?? t.order
			} : null;
		}(e);
		return r && r.position === t ? [{
			decl: e,
			...r,
			index: n
		}] : [];
	}).sort((e, t) => e.order - t.order || e.index - t.index);
}
// src/ui/message/cards/ReplyCard.vue?vue&type=script&setup=true&lang.ts
var S$ = { class: "reply-name xs" }, C$ = ["innerHTML"], w$ = /* @__PURE__ */ I({
	__name: "ReplyCard",
	props: {
		text: {},
		name: {},
		color: {}
	},
	setup(e) {
		let t = e, n = G(() => CW(t.text));
		return (t, r) => (z(), B("div", {
			class: "reply-card",
			style: ft({ "--actor": e.color })
		}, [H("div", S$, j(e.name), 1), H("div", {
			class: "rich",
			innerHTML: n.value
		}, null, 8, C$)], 4));
	}
}), T$ = { class: "card mini-card" }, E$ = { class: "card-head" }, De = { class: "card-title" }, Oe = { class: "card-body pre" }, ke = /* @__PURE__ */ I({
	__name: "ImpersonateCard",
	props: {
		text: {},
		mesid: {}
	},
	setup(e) {
		return (t, n) => (z(), B("div", T$, [H("header", E$, [
			U(N(nZ), { class: "section-icon" }),
			H("span", De, j(N(q)("cards.impersonate")), 1),
			H("button", {
				type: "button",
				class: "btn primary sm-btn",
				onClick: n[0] ||= (t) => N(gV)(e.text, !1, e.mesid)
			}, [U(N(wX)), vu(j(N(q)("cards.fillInput")), 1)])
		]), H("div", Oe, j(e.text), 1)]));
	}
}), Ae = ["aria-label"], je = ["title", "onClick"], Me = { class: "option-label" }, Ne = { class: "option-content small muted" }, Pe = /* @__PURE__ */ I({
	__name: "OptionsCard",
	props: {
		options: {},
		mesid: {}
	},
	setup(e) {
		let t = e, n = (e, n) => gV(e.content, n.ctrlKey || n.metaKey || n.shiftKey || n.altKey, t.mesid);
		return (t, r) => (z(), B("div", {
			class: "options-grid",
			role: "list",
			"aria-label": N(q)("cards.options")
		}, [(z(!0), B(R, null, L(e.options, (e, t) => (z(), B("button", {
			key: t,
			type: "button",
			role: "listitem",
			class: "option",
			title: N(q)("cards.optionHint"),
			onClick: (t) => n(e, t)
		}, [H("span", Me, j(e.label), 1), H("span", Ne, j(e.content), 1)], 8, je))), 128))], 8, Ae));
	}
}), Fe = {
	key: 0,
	class: "memory-ops"
}, Ie = { class: "ellipsis" }, Le = ["aria-label", "onClick"], Re = /* @__PURE__ */ I({
	__name: "MemoryCard",
	props: {
		events: {},
		preset: {}
	},
	setup(e) {
		let t = e, n = G(() => {
			let e = r5(t.preset), n = e.globalMemory.log;
			return t.events.flatMap((t) => {
				if (t.type === "memory.replace") return [{
					scope: "chat",
					op: "replace",
					key: t.key,
					content: t.content
				}];
				if (t.type === "memory.delete") return [{
					scope: "chat",
					op: "delete",
					key: t.key
				}];
				if (t.type === "global.ref") {
					let r = mx(t), i = r ? hx(e, r) : -1, a = n[i];
					if (!a) return [];
					let o = !!a.inactive || i >= e.globalMemory.cursor || n.slice(i + 1, e.globalMemory.cursor).some((e) => e.key === a.key && e.source === "undo");
					return [{
						scope: "global",
						op: a.op,
						key: a.key,
						content: a.content,
						id: a.id,
						undone: o
					}];
				}
				return [];
			});
		});
		return (e, r) => n.value.length ? (z(), B("div", Fe, [(z(!0), B(R, null, L(n.value, (e, n) => (z(), V(uZ, {
			key: n,
			text: e.op === "delete" ? N(q)("memory.deleted") : e.content,
			align: "start"
		}, {
			default: P(() => [H("span", { class: A(["chip memory-chip", [e.op, { undone: e.undone }]]) }, [
				(z(), V(tc(e.scope === "global" ? N(lY) : N(SY)), { class: "faint" })),
				H("span", Ie, j(e.key), 1),
				(z(), V(tc(e.op === "delete" ? N(TX) : N(aX)), { class: "op-icon" })),
				e.scope === "global" && !e.undone ? (z(), B("button", {
					key: 0,
					type: "button",
					class: "icon-btn sm",
					"aria-label": N(q)("common.undo"),
					onClick: (n) => function(e) {
						e.id !== void 0 && e5(r5(t.preset), e.id);
					}(e)
				}, [U(N(eZ))], 8, Le)) : W("", !0)
			], 2)]),
			_: 2
		}, 1032, ["text"]))), 128))])) : W("", !0);
	}
}), ze = ["aria-label"], Be = /* @__PURE__ */ I({
	__name: "Help",
	props: {
		text: {},
		align: {},
		below: { type: Boolean }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ M(null), { open: r, bubble: i } = CG(n, () => t), a = SG(r);
		return (t, o) => e.text ? (z(), B("span", {
			key: 0,
			ref_key: "anchor",
			ref: n,
			class: "tip help",
			onPointerenter: o[1] ||= (...e) => N(a).onPointerenter && N(a).onPointerenter(...e),
			onPointerleave: o[2] ||= (...e) => N(a).onPointerleave && N(a).onPointerleave(...e),
			onFocusin: o[3] ||= (...e) => N(a).onFocusin && N(a).onFocusin(...e),
			onFocusout: o[4] ||= (...e) => N(a).onFocusout && N(a).onFocusout(...e)
		}, [H("button", {
			type: "button",
			class: "icon-btn sm",
			"aria-label": e.text,
			onClick: o[0] ||= um((...e) => N(a).toggle && N(a).toggle(...e), ["stop"])
		}, [U(N(oJ))], 8, ze), N(r) ? (z(), B("span", {
			key: 0,
			ref_key: "bubble",
			ref: i,
			class: "tip-bubble",
			popover: "manual",
			role: "tooltip"
		}, j(e.text), 513)) : W("", !0)], 544)) : W("", !0);
	}
}), Ve = { class: "card-title" }, He = {
	key: 0,
	class: "card-body"
}, Ue = /* @__PURE__ */ I({
	__name: "Section",
	props: {
		title: {},
		icon: { type: [Object, Function] },
		help: {},
		collapsible: { type: Boolean },
		open: { type: Boolean },
		tone: {}
	},
	setup(e) {
		let t = /* @__PURE__ */ M(e.open ?? !0);
		return (n, r) => (z(), B("section", { class: A(["card section", [e.tone, { closed: e.collapsible && !t.value }]]) }, [H("header", {
			class: A(["card-head", { clickable: e.collapsible }]),
			onClick: r[1] ||= (n) => e.collapsible && (t.value = !t.value)
		}, [
			e.icon ? (z(), V(tc(e.icon), {
				key: 0,
				class: "section-icon"
			})) : W("", !0),
			H("span", Ve, j(e.title), 1),
			U(Be, {
				text: e.help,
				align: "end"
			}, null, 8, ["text"]),
			H("span", {
				class: "row",
				onClick: r[0] ||= um(() => {}, ["stop"])
			}, [ac(n.$slots, "actions")]),
			e.collapsible ? (z(), V(N(tJ), {
				key: 1,
				class: A(["chevron", { flipped: t.value }])
			}, null, 8, ["class"])) : W("", !0)
		], 2), !e.collapsible || t.value ? (z(), B("div", He, [ac(n.$slots, "default")])) : W("", !0)], 2));
	}
}), We = {
	key: 0,
	class: "badge neutral"
}, Ge = { class: "pre small" }, Ke = /* @__PURE__ */ I({
	__name: "RecapCard",
	props: {
		text: {},
		coversUpTo: {}
	},
	setup(e) {
		return (t, n) => (z(), V(Ue, {
			title: N(q)("cards.recap"),
			icon: N(mX),
			collapsible: "",
			open: !1
		}, {
			actions: P(() => [e.coversUpTo === void 0 ? W("", !0) : (z(), B("span", We, "#0–" + j(e.coversUpTo), 1))]),
			default: P(() => [H("div", Ge, j(e.text), 1)]),
			_: 1
		}, 8, ["title", "icon"]));
	}
}), qe = { class: "synopsis-fields" }, Je = { class: "synopsis-field" }, Ye = ["placeholder", "aria-label"], Xe = { class: "synopsis-field" }, Ze = ["placeholder", "aria-label"], Qe = ["placeholder", "aria-label"], $e = ["placeholder", "aria-label"], Dt = { class: "synopsis-actions" }, Ot = { class: "xs faint grow synopsis-keys" }, kt = {
	type: "submit",
	class: "btn primary sm-btn"
}, At = { class: "synopsis-head" }, jt = { class: "synopsis-line small" }, Mt = {
	key: 0,
	class: "row tight"
}, Nt = {
	key: 1,
	class: "row tight"
}, Pt = { class: "synopsis-event ellipsis" }, Ft = {
	key: 0,
	class: "small muted pre synopsis-summary"
}, It = /* @__PURE__ */ I({
	__name: "SynopsisCard",
	props: {
		synopsis: {},
		editable: { type: Boolean }
	},
	emits: ["save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M(!1), a = /* @__PURE__ */ M(!1), o = /* @__PURE__ */ yi({
			time: "",
			location: "",
			event: "",
			summary: ""
		}), s = /* @__PURE__ */ M(), c = /* @__PURE__ */ M(), l = [
			"time",
			"location",
			"event",
			"summary"
		], u = () => ({
			time: o.time.trim(),
			location: o.location.trim(),
			event: o.event.trim(),
			summary: o.summary.trim()
		}), d = G(() => l.some((e) => u()[e] !== (n.synopsis[e] ?? "")));
		function f() {
			let e = c.value;
			e && (e.style.height = "auto", e.style.height = `${e.scrollHeight + 2}px`);
		}
		async function p() {
			for (let e of l) o[e] = n.synopsis[e] ?? "";
			a.value = !0, await eo(), f(), s.value?.focus();
		}
		function m() {
			a.value = !1;
		}
		function h() {
			d.value && r("save", u()), a.value = !1;
		}
		function g(e) {
			e.stopPropagation(), e.isComposing || (e.key === "Escape" ? (e.preventDefault(), m()) : e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target.tagName === "INPUT") && (e.preventDefault(), h()));
		}
		return (t, n) => a.value ? (z(), B("form", {
			key: 0,
			class: "synopsis-editor",
			onSubmit: um(h, ["prevent"]),
			onKeydown: g,
			onClick: n[4] ||= um(() => {}, ["stop"]),
			onTouchstartPassive: n[5] ||= um(() => {}, ["stop"]),
			onTouchmovePassive: n[6] ||= um(() => {}, ["stop"]),
			onTouchendPassive: n[7] ||= um(() => {}, ["stop"])
		}, [
			H("div", qe, [H("label", Je, [U(N(lJ), { class: "faint" }), F(H("input", {
				"onUpdate:modelValue": n[0] ||= (e) => o.time = e,
				class: "input",
				placeholder: N(q)("cards.synopsis.time"),
				"aria-label": N(q)("cards.synopsis.time")
			}, null, 8, Ye), [[em, o.time]])]), H("label", Xe, [U(N(xY), { class: "faint" }), F(H("input", {
				"onUpdate:modelValue": n[1] ||= (e) => o.location = e,
				class: "input",
				placeholder: N(q)("cards.synopsis.location"),
				"aria-label": N(q)("cards.synopsis.location")
			}, null, 8, Ze), [[em, o.location]])])]),
			F(H("input", {
				ref_key: "eventInput",
				ref: s,
				"onUpdate:modelValue": n[2] ||= (e) => o.event = e,
				class: "input synopsis-event-input",
				placeholder: N(q)("cards.synopsis.event"),
				"aria-label": N(q)("cards.synopsis.event")
			}, null, 8, Qe), [[em, o.event]]),
			F(H("textarea", {
				ref_key: "summaryInput",
				ref: c,
				"onUpdate:modelValue": n[3] ||= (e) => o.summary = e,
				class: "input",
				rows: "2",
				placeholder: N(q)("cards.synopsis.summary"),
				"aria-label": N(q)("cards.synopsis.summary"),
				onInput: f
			}, null, 40, $e), [[em, o.summary]]),
			H("div", Dt, [
				H("span", Ot, j(N(q)("cards.synopsis.keys")), 1),
				H("button", {
					type: "button",
					class: "btn ghost sm-btn",
					onClick: m
				}, j(N(q)("common.cancel")), 1),
				H("button", kt, [U(N(eJ)), vu(j(N(q)("common.save")), 1)])
			])
		], 32)) : (z(), B("div", {
			key: 1,
			class: A(["synopsis", { open: i.value }]),
			onClick: n[9] ||= (e) => i.value = !i.value
		}, [H("div", At, [H("div", jt, [
			e.synopsis.time ? (z(), B("span", Mt, [U(N(lJ), { class: "faint" }), vu(j(e.synopsis.time), 1)])) : W("", !0),
			e.synopsis.location ? (z(), B("span", Nt, [U(N(xY), { class: "faint" }), vu(j(e.synopsis.location), 1)])) : W("", !0),
			H("span", Pt, j(e.synopsis.event), 1)
		]), e.editable ? (z(), B("span", {
			key: 0,
			class: "synopsis-edit",
			onClick: n[8] ||= um(() => {}, ["stop"])
		}, [U(Q, {
			icon: N(aX),
			label: N(q)("cards.synopsis.edit"),
			small: "",
			align: "end",
			onClick: p
		}, null, 8, ["icon", "label"])])) : W("", !0)]), i.value && e.synopsis.summary ? (z(), B("div", Ft, j(e.synopsis.summary), 1)) : W("", !0)], 2));
	}
}), Lt = { class: "status-fields" }, Rt = [
	"onUpdate:modelValue",
	"placeholder",
	"aria-label"
], zt = { class: "synopsis-actions" }, Bt = { class: "xs faint grow synopsis-keys" }, Vt = {
	type: "submit",
	class: "btn primary sm-btn"
}, Ht = {
	key: 1,
	class: "status-bar small",
	role: "status"
}, Ut = { class: "status-line" }, Wt = {
	key: 0,
	class: "row tight"
}, Gt = {
	key: 1,
	class: "row tight"
}, Kt = {
	key: 2,
	class: "row tight status-location"
}, qt = { class: "ellipsis" }, Jt = {
	key: 3,
	class: "row tight"
}, Yt = /* @__PURE__ */ I({
	__name: "StatusCard",
	props: {
		status: {},
		editable: { type: Boolean }
	},
	emits: ["save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M(!1), a = /* @__PURE__ */ yi({
			date: "",
			weekday: "",
			time: "",
			location: "",
			weather: ""
		}), o = /* @__PURE__ */ M(), s = (e) => (n.status[e] ?? "").trim(), c = G(() => [s("date"), s("weekday")].filter(Boolean).join(" ")), l = [
			[/雷|thunder|storm|lightning/i, dJ],
			[/雪|snow|sleet|blizzard/i, yX],
			[/雨|rain|drizzle|shower/i, fJ],
			[/雾|霾|fog|mist|haze|smog/i, uJ],
			[/风|wind|gale|breez/i, oZ],
			[/阴|云|cloud|overcast/i, mJ],
			[/夜|月|night|moon/i, TY],
			[/晴|sun|clear|fair/i, CX]
		], u = G(() => l.find(([e]) => e.test(s("weather")))?.[1] ?? pJ), d = () => Object.fromEntries(o_.map((e) => [e, a[e].trim()])), f = G(() => o_.some((e) => d()[e] !== s(e)));
		async function p() {
			for (let e of o_) a[e] = n.status[e] ?? "";
			i.value = !0, await eo(), o.value?.querySelector("input")?.focus();
		}
		function m() {
			i.value = !1;
		}
		function h() {
			f.value && r("save", d()), i.value = !1;
		}
		function g(e) {
			e.stopPropagation(), e.isComposing || (e.key === "Escape" ? (e.preventDefault(), m()) : e.key === "Enter" && (e.preventDefault(), h()));
		}
		let _ = {
			date: Eq,
			weekday: Eq,
			time: lJ,
			location: xY,
			weather: pJ
		};
		return (t, n) => i.value ? (z(), B("form", {
			key: 0,
			ref_key: "form",
			ref: o,
			class: "status-editor",
			onSubmit: um(h, ["prevent"]),
			onKeydown: g,
			onClick: n[0] ||= um(() => {}, ["stop"]),
			onTouchstartPassive: n[1] ||= um(() => {}, ["stop"]),
			onTouchmovePassive: n[2] ||= um(() => {}, ["stop"]),
			onTouchendPassive: n[3] ||= um(() => {}, ["stop"])
		}, [H("div", Lt, [(z(!0), B(R, null, L(N(o_), (e) => (z(), B("label", {
			key: e,
			class: "synopsis-field"
		}, [(z(), V(tc(_[e]), { class: "faint" })), F(H("input", {
			"onUpdate:modelValue": (t) => a[e] = t,
			class: "input",
			placeholder: N(q)(`cards.status.${e}`),
			"aria-label": N(q)(`cards.status.${e}`)
		}, null, 8, Rt), [[em, a[e]]])]))), 128))]), H("div", zt, [
			H("span", Bt, j(N(q)("cards.status.keys")), 1),
			H("button", {
				type: "button",
				class: "btn ghost sm-btn",
				onClick: m
			}, j(N(q)("common.cancel")), 1),
			H("button", Vt, [U(N(eJ)), vu(j(N(q)("common.save")), 1)])
		])], 544)) : (z(), B("div", Ht, [H("div", Ut, [
			c.value ? (z(), B("span", Wt, [U(N(Eq), { class: "faint" }), vu(j(c.value), 1)])) : W("", !0),
			s("time") ? (z(), B("span", Gt, [U(N(lJ), { class: "faint" }), vu(j(s("time")), 1)])) : W("", !0),
			s("location") ? (z(), B("span", Kt, [U(N(xY), { class: "faint" }), H("span", qt, j(s("location")), 1)])) : W("", !0),
			s("weather") ? (z(), B("span", Jt, [(z(), V(tc(u.value), { class: "faint" })), vu(j(s("weather")), 1)])) : W("", !0)
		]), e.editable ? (z(), B("span", {
			key: 0,
			class: "synopsis-edit",
			onClick: n[4] ||= um(() => {}, ["stop"])
		}, [U(Q, {
			icon: N(aX),
			label: N(q)("cards.status.edit"),
			small: "",
			align: "end",
			onClick: p
		}, null, 8, ["icon", "label"])])) : W("", !0)]));
	}
}), Xt = ["innerHTML"], Zt = {
	key: 1,
	class: "kv-list small"
}, Qt = { class: "pre" }, $t = /* @__PURE__ */ I({
	__name: "CustomCard",
	props: {
		title: {},
		value: {}
	},
	setup(e) {
		let t = e, n = G(() => typeof t.value == "string" ? CW(t.value) : "");
		return (t, r) => (z(), V(Ue, {
			title: e.title,
			icon: N(gX),
			collapsible: "",
			open: !1
		}, {
			default: P(() => [typeof e.value == "string" ? (z(), B("div", {
				key: 0,
				class: "rich small",
				innerHTML: n.value
			}, null, 8, Xt)) : (z(), B("dl", Zt, [(z(!0), B(R, null, L(e.value, (e, t) => (z(), B(R, { key: t }, [H("dt", null, j(t), 1), H("dd", Qt, j(e), 1)], 64))), 128))]))]),
			_: 1
		}, 8, ["title", "icon"]));
	}
}), Dn = /* @__PURE__ */ new Map();
function On(e) {
	let t = Dn.get(e);
	if (!t) {
		let n = URL.createObjectURL(new Blob([e], { type: "text/javascript" }));
		(t = import(
			/* @vite-ignore */
			n
).finally(() => URL.revokeObjectURL(n))).catch(() => Dn.delete(e)), Dn.set(e, t);
	}
	return t;
}
function kn(e) {
	let t = e.default;
	if (typeof e.mount == "function") return e.mount;
	if (typeof t == "function") return t;
	if (t && typeof t == "object" && typeof t.mount == "function") return t.mount.bind(t);
}
function An(e) {
	if (!e) return null;
	let t = document.createElement("style");
	return t.textContent = e, t;
}
var jn = (e) => ({
	value: e.value,
	structure: e.structure,
	structures: e.structures,
	message: e.message,
	preset: e.preset,
	lang: e.lang
});
async function Mn(e, t, n) {
	let r = n;
	if (e.mode === "template") {
		let n = () => {
			let n = _0(e.code, jn(r));
			t.replaceChildren(...[An(e.style)].filter((e) => !!e));
			let i = document.createElement("div");
			i.className = "ap-component", i.innerHTML = n, t.append(i);
		}, i = (e) => {
			let t = e.target?.closest?.("[data-ap-fill]");
			if (!t) return;
			let n = e;
			r.fillInput(t.getAttribute("data-ap-fill") ?? "", n.ctrlKey || n.metaKey || n.shiftKey || n.altKey);
		};
		return t.addEventListener("click", i), n(), {
			update: async (e) => {
				r = e, n();
			},
			unmount: () => {
				t.removeEventListener("click", i), t.replaceChildren();
			}
		};
	}
	let i = kn(await On(e.code));
	if (!i) throw Error("the module exports no mount(root, context)");
	let a, o = async () => {
		t.replaceChildren(...[An(e.style)].filter((e) => !!e)), a = await i(t, r);
	}, s = () => {
		try {
			typeof a == "function" ? a() : a?.unmount?.();
		} finally {
			a = void 0;
		}
	};
	return await o(), {
		update: async (e) => {
			if (r = e, a && typeof a == "object" && typeof a.update == "function") return void a.update(r);
			s(), await o();
		},
		unmount: () => {
			s(), t.replaceChildren();
		}
	};
}
// src/ui/message/cards/ComponentCard.vue?vue&type=script&setup=true&lang.ts
var Nn = { class: "structure-component" }, Pn = ["data-structure"], Fn = {
	key: 0,
	class: "xs"
}, In = /* @__PURE__ */ I({
	__name: "ComponentCard",
	props: {
		component: {},
		context: {}
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ M(), r = /* @__PURE__ */ M(""), i = null, a = Promise.resolve(), o = !0, s = (e) => {
			a = a.then(async () => {
				if (o) try {
					await e(), r.value = "";
				} catch (e) {
					r.value = e instanceof Error ? e.message : String(e), console.error("[Advanced Preset] structure component", t.component.id, e);
				}
			});
		};
		return Cs(() => {
			let e = n.value;
			if (!e) return;
			let r = e.shadowRoot ?? e.attachShadow({ mode: "open" });
			s(async () => {
				i = await Mn(t.component, r, t.context);
			});
		}), bo(() => t.context, (e) => s(async () => {
			await i?.update(e);
		})), bo(() => t.component, (e) => s(async () => {
			i?.unmount(), i = null;
			let r = n.value?.shadowRoot;
			r && (i = await Mn(e, r, t.context));
		})), Ts(() => {
			o = !1;
			try {
				i?.unmount();
			} catch (e) {
				console.error("[Advanced Preset] structure component", t.component.id, e);
			}
			i = null;
		}), (t, i) => (z(), B("div", Nn, [H("div", {
			ref_key: "host",
			ref: n,
			class: "structure-component-host",
			"data-structure": e.component.id
		}, null, 8, Pn), r.value ? (z(), B("div", Fn, j(N(q)("cards.custom.error", { error: r.value })), 1)) : W("", !0)]));
	}
}), Ln = { class: "speech-panel" }, Rn = {
	key: 0,
	class: "muted small"
}, zn = {
	key: 1,
	class: "muted small"
}, Bn = { class: "speech-panel-bar" }, Vn = { class: "grow xs muted ellipsis speech-panel-meta" }, Hn = {
	key: 0,
	class: "speech-panel-format xs muted"
}, Un = { class: "speech-panel-list" }, Wn = ["data-seg"], Gn = { class: "speech-panel-head" }, Kn = ["title"], qn = ["title", "aria-label"], Jn = ["title"], Yn = {
	key: 0,
	class: "speech-panel-display small muted"
}, Xn = [
	"value",
	"aria-label",
	"onInput",
	"onKeydown"
], Zn = {
	key: 1,
	class: "speech-panel-actions"
}, Qn = ["onClick"], $n = ["onClick"], Dr = /* @__PURE__ */ I({
	__name: "SpeechPanel",
	props: { mesid: {} },
	setup(e) {
		let t = e, n = G(() => oz()), r = G(() => (bP.chatRev, sz(t.mesid))), i = G(() => n.value ? _R(n.value) : void 0), a = G(() => i.value?.format ?? "");
		bo(() => r.value.map((e) => e.id + e.text).join("\n"), () => {
			eB(r.value);
		}, { immediate: !0 });
		let o = G(() => r.value.map((e) => Ez(e))), s = G(() => !!X.generating[t.mesid]), c = G(() => o.value.length > 0 && o.value.every((e) => e === "ready")), l = G(() => o.value.some((e) => e === "ready" || e === "error")), u = G(() => X.playing?.mesId === t.mesid ? X.playing : null), d = G(() => !!u.value?.all), f = (e) => u.value?.segId === e.id, p = (e, t) => f(e) ? "playing" : o.value[t] ?? "none";
		function m(e) {
			return e === void 0 ? q("media.speech.panel.noVoice") : e === null ? i.value?.voices[0]?.name ?? q("media.speech.providerDefault") : e.kind === "voice" ? e.name || i.value?.voices.find((t) => t.id === e.id)?.name || e.id : e.name || q("media.speech.clone");
		}
		let h = (e) => n.value ? m(ez(n.value, e, hP().map((e) => e.key))) : "", g = (e) => e.character || q("media.speech.narration"), _ = /* @__PURE__ */ yi({});
		bo(() => r.value.map((e) => e.id), (e) => {
			for (let t of Object.keys(_)) e.includes(t) || delete _[t];
		});
		let v = (e) => _[e.id] ?? e.text, y = (e) => e.id in _ && _[e.id].trim() !== e.text;
		async function b(e) {
			let n = _[e.id];
			delete _[e.id], n !== void 0 && await cz(t.mesid, e.id, n);
		}
		let x = (e) => {
			delete _[e.id];
		};
		async function S(e) {
			delete _[e.id], await cz(t.mesid, e.id, "");
		}
		async function C(e) {
			await mB(t.mesid, [e.id]), await fB(t.mesid, e.id);
		}
		function w(e, t) {
			t.key === "Enter" && (t.ctrlKey || t.metaKey) ? (t.preventDefault(), b(e)) : t.key === "Escape" && y(e) && (t.preventDefault(), t.stopPropagation(), x(e));
		}
		function T() {
			d.value ? iB() : sB(t.mesid);
		}
		async function ee() {
			let e = await pB(t.mesid);
			e && eV(e, `speech-${t.mesid}.wav`);
		}
		return (t, i) => (z(), B("div", Ln, [n.value ? r.value.length ? (z(), B(R, { key: 2 }, [
			H("div", Bn, [
				H("button", {
					type: "button",
					class: A(["btn", { primary: !d.value }]),
					onClick: T
				}, [(z(), V(tc(d.value && !N(X).paused ? N(rX) : N(oX)))), H("span", null, j(d.value && !N(X).paused ? N(q)("media.speech.pause") : N(q)("media.speech.panel.playAll")), 1)], 2),
				u.value ? (z(), V(Q, {
					key: 0,
					icon: N(SX),
					label: N(q)("media.speech.stop"),
					small: "",
					onClick: i[0] ||= (e) => N(rB)()
				}, null, 8, ["icon", "label"])) : W("", !0),
				H("span", Vn, j(n.value.name) + " · " + j(N(q)("media.speech.panel.count", { n: r.value.length })), 1),
				c.value ? W("", !0) : (z(), V(Q, {
					key: 1,
					icon: s.value ? N(bY) : N(bX),
					class: A({ spin: s.value }),
					label: N(q)("media.speech.generateAll"),
					disabled: s.value,
					small: "",
					onClick: i[1] ||= (t) => N(dB)(e.mesid)
				}, null, 8, [
					"icon",
					"class",
					"label",
					"disabled"
				])),
				l.value ? (z(), V(Q, {
					key: 2,
					icon: N(fX),
					label: N(q)("media.speech.regenerateAll"),
					disabled: s.value,
					small: "",
					onClick: i[2] ||= (t) => N(hB)(e.mesid)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])) : W("", !0),
				l.value ? (z(), V(Q, {
					key: 3,
					icon: N(TX),
					label: N(q)("media.speech.deleteAll"),
					disabled: s.value,
					danger: "",
					small: "",
					onClick: i[3] ||= (t) => N(mB)(e.mesid)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])) : W("", !0),
				U(Q, {
					icon: N(SJ),
					label: N(q)("media.speech.download"),
					disabled: s.value,
					small: "",
					align: "end",
					onClick: ee
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])
			]),
			a.value ? (z(), B("p", Hn, [H("span", null, j(N(q)("media.speech.panel.tags")), 1), U(Be, {
				text: a.value,
				align: "start"
			}, null, 8, ["text"])])) : W("", !0),
			H("ol", Un, [(z(!0), B(R, null, L(r.value, (t, n) => (z(), B("li", {
				key: t.id,
				class: A(["speech-panel-seg", [
					t.kind,
					p(t, n),
					{ edited: t.original !== void 0 }
				]]),
				"data-seg": t.id
			}, [
				H("div", Gn, [
					U(Q, {
						icon: f(t) && !N(X).paused ? N(rX) : p(t, n) === "loading" ? N(bY) : N(oX),
						class: A([{ spin: p(t, n) === "loading" && !f(t) }, "speech-panel-play"]),
						label: f(t) && !N(X).paused ? N(q)("media.speech.pause") : N(q)("media.speech.play"),
						active: f(t),
						small: "",
						align: "start",
						onClick: (n) => N(oB)(e.mesid, t.id)
					}, null, 8, [
						"icon",
						"class",
						"label",
						"active",
						"onClick"
					]),
					H("strong", {
						class: "speech-panel-who ellipsis",
						title: h(t)
					}, j(g(t)), 9, Kn),
					t.original === void 0 ? W("", !0) : (z(), B("span", {
						key: 0,
						class: "speech-panel-edited",
						title: N(q)("media.speech.panel.edited"),
						"aria-label": N(q)("media.speech.panel.edited")
					}, null, 8, qn)),
					H("span", {
						class: "xs muted ellipsis grow speech-panel-voice",
						title: N(q)("media.speech.panel.voice")
					}, j(h(t)), 9, Jn),
					H("span", { class: A(["badge speech-panel-state", {
						neutral: p(t, n) === "none" || p(t, n) === "loading",
						warn: p(t, n) === "error"
					}]) }, j(N(q)(`media.speech.state.${p(t, n)}`)), 3),
					y(t) ? W("", !0) : (z(), B(R, { key: 1 }, [
						t.original === void 0 ? W("", !0) : (z(), V(Q, {
							key: 0,
							icon: N(eZ),
							label: N(q)("media.speech.panel.revert"),
							small: "",
							class: "speech-panel-revert",
							onClick: (e) => S(t)
						}, null, 8, [
							"icon",
							"label",
							"onClick"
						])),
						U(Q, {
							icon: o.value[n] ? N(fX) : N(bX),
							label: o.value[n] ? N(q)("media.speech.regenerateLine") : N(q)("media.speech.panel.generate"),
							disabled: p(t, n) === "loading",
							small: "",
							class: "speech-panel-regen",
							onClick: (r) => o.value[n] ? C(t) : N(fB)(e.mesid, t.id)
						}, null, 8, [
							"icon",
							"label",
							"disabled",
							"onClick"
						]),
						o.value[n] === "ready" || o.value[n] === "error" ? (z(), V(Q, {
							key: 1,
							icon: N(TX),
							label: N(q)("media.speech.deleteLine"),
							danger: "",
							small: "",
							align: "end",
							class: "speech-panel-delete",
							onClick: (n) => N(mB)(e.mesid, [t.id])
						}, null, 8, [
							"icon",
							"label",
							"onClick"
						])) : W("", !0)
					], 64))
				]),
				t.kind === "speech" && t.display !== v(t) ? (z(), B("p", Yn, j(t.display), 1)) : W("", !0),
				H("textarea", {
					class: "input small speech-panel-text",
					rows: "2",
					value: v(t),
					"aria-label": N(q)("media.speech.panel.text", { who: g(t) }),
					spellcheck: "false",
					onInput: (e) => function(e, t) {
						_[e.id] = t.target.value;
					}(t, e),
					onKeydown: (e) => w(t, e)
				}, null, 40, Xn),
				y(t) ? (z(), B("div", Zn, [H("button", {
					type: "button",
					class: "btn ghost",
					onClick: (e) => x(t)
				}, j(N(q)("common.cancel")), 9, Qn), H("button", {
					type: "button",
					class: "btn primary speech-panel-save",
					onClick: (e) => b(t)
				}, j(N(q)("media.speech.panel.save")), 9, $n)])) : W("", !0)
			], 10, Wn))), 128))])
		], 64)) : (z(), B("div", zn, j(N(q)("media.speech.panel.empty")), 1)) : (z(), B("div", Rn, j(N(q)("media.speech.panel.off")), 1))]));
	}
}), Or = { class: "speech-card" }, kr = ["aria-label"], Ar = [
	"aria-label",
	"title",
	"onClick"
], jr = {
	key: 0,
	class: "speech-who xs muted ellipsis"
}, Mr = /* @__PURE__ */ I({
	__name: "SpeechCard",
	props: {
		mesid: {},
		segments: {}
	},
	setup(e) {
		let t = e, n = G(() => X.playing?.mesId === t.mesid && X.playing.all ? X.playing : null), r = G(() => X.playing?.mesId === t.mesid ? X.playing.segId : null), i = G(() => t.segments.map((e) => Ez(e))), a = G(() => i.value.every((e) => e === "ready")), o = G(() => !!X.generating[t.mesid]), s = G(() => i.value.some((e) => e === "ready" || e === "error")), c = G(() => t.segments.find((e) => e.id === r.value)), l = G(() => c.value ? c.value.character || q("media.speech.narration") : "");
		bo(() => t.segments.map((e) => e.id + e.text).join("\n"), () => {
			eB(t.segments);
		}, { immediate: !0 });
		function u() {
			n.value ? iB() : sB(t.mesid);
		}
		let d = () => SQ({
			component: Dr,
			props: { mesid: t.mesid },
			title: q("media.speech.panel.title")
		});
		async function f() {
			let e = await pB(t.mesid);
			e && eV(e, `speech-${t.mesid}.wav`);
		}
		return (t, p) => (z(), B("div", Or, [
			U(Q, {
				icon: n.value && !N(X).paused ? N(rX) : N(oX),
				label: n.value && !N(X).paused ? N(q)("media.speech.pause") : N(q)("media.speech.play"),
				active: !!n.value,
				onClick: u
			}, null, 8, [
				"icon",
				"label",
				"active"
			]),
			H("div", {
				class: "speech-track",
				role: "group",
				"aria-label": N(q)("media.speech.lines")
			}, [(z(!0), B(R, null, L(e.segments, (t, n) => (z(), B("button", {
				key: t.id,
				type: "button",
				class: A(["speech-seg", [
					i.value[n],
					t.kind,
					{ on: t.id === r.value }
				]]),
				style: ft({ flexGrow: Math.max(4, Math.min(t.display.length, 160)) }),
				"aria-label": `${t.character || N(q)("media.speech.narration")}: ${t.display}`,
				title: `${t.character || N(q)("media.speech.narration")}: ${t.display}`,
				onClick: (n) => N(sB)(e.mesid, t.id)
			}, null, 14, Ar))), 128))], 8, kr),
			l.value ? (z(), B("span", jr, j(l.value), 1)) : W("", !0),
			c.value && !o.value ? (z(), B(R, { key: 1 }, [U(Q, {
				icon: N(fX),
				label: N(q)("media.speech.regenerateLine"),
				small: "",
				onClick: p[0] ||= (t) => N(hB)(e.mesid, c.value.id)
			}, null, 8, ["icon", "label"]), U(Q, {
				icon: N(TX),
				label: N(q)("media.speech.deleteLine"),
				small: "",
				danger: "",
				onClick: p[1] ||= (t) => N(mB)(e.mesid, [c.value.id])
			}, null, 8, ["icon", "label"])], 64)) : W("", !0),
			N(X).playing?.mesId === e.mesid ? (z(), V(Q, {
				key: 2,
				icon: N(SX),
				label: N(q)("media.speech.stop"),
				small: "",
				onClick: p[2] ||= (e) => N(rB)()
			}, null, 8, ["icon", "label"])) : (z(), B(R, { key: 3 }, [a.value ? (z(), V(Q, {
				key: 1,
				icon: N(SJ),
				label: N(q)("media.speech.download"),
				small: "",
				onClick: f
			}, null, 8, ["icon", "label"])) : (z(), V(Q, {
				key: 0,
				icon: o.value ? N(bY) : N(bX),
				class: A({ spin: o.value }),
				label: N(q)("media.speech.generateAll"),
				disabled: o.value,
				small: "",
				onClick: p[3] ||= (t) => N(dB)(e.mesid)
			}, null, 8, [
				"icon",
				"class",
				"label",
				"disabled"
			])), s.value && !o.value ? (z(), B(R, { key: 2 }, [U(Q, {
				icon: N(fX),
				label: N(q)("media.speech.regenerateAll"),
				small: "",
				onClick: p[4] ||= (t) => N(hB)(e.mesid)
			}, null, 8, ["icon", "label"]), U(Q, {
				icon: N(TX),
				label: N(q)("media.speech.deleteAll"),
				small: "",
				danger: "",
				align: "end",
				onClick: p[5] ||= (t) => N(mB)(e.mesid)
			}, null, 8, ["icon", "label"])], 64)) : W("", !0)], 64)),
			U(Q, {
				icon: N(yY),
				label: N(q)("media.speech.panel.open"),
				small: "",
				align: "end",
				class: "speech-open",
				onClick: d
			}, null, 8, ["icon", "label"])
		]));
	}
}), Nr = { class: "field-label" }, Pr = { class: "ellipsis" }, Fr = {
	key: 0,
	class: "dot modified"
}, Ir = { class: "field-control" }, $ = /* @__PURE__ */ I({
	__name: "Field",
	props: {
		label: {},
		help: {},
		inline: { type: Boolean },
		modified: { type: Boolean }
	},
	setup(e) {
		return (t, n) => (z(), B("div", { class: A(["field", { inline: e.inline }]) }, [H("div", Nr, [
			H("span", Pr, j(e.label), 1),
			e.modified ? (z(), B("span", Fr)) : W("", !0),
			U(Be, {
				text: e.help,
				align: "start"
			}, null, 8, ["text"])
		]), H("div", Ir, [ac(t.$slots, "default")])], 2));
	}
}), Lr = ["src", "alt"], Rr = {
	key: 1,
	class: "blob-placeholder",
	"aria-hidden": "true"
}, zr = /* @__PURE__ */ I({
	__name: "BlobImage",
	props: {
		blobKey: {},
		alt: {}
	},
	emits: ["missing"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M();
		return bo(() => n.blobKey, async (e) => {
			i.value = void 0;
			let t = await TM(e).catch(() => void 0);
			e === n.blobKey && (i.value = t, t || r("missing"));
		}, { immediate: !0 }), (t, n) => i.value ? (z(), B("img", {
			key: 0,
			src: i.value,
			alt: e.alt ?? "",
			draggable: "false"
		}, null, 8, Lr)) : (z(), B("span", Rr));
	}
}), Br = ["aria-label"], Vr = { class: "image-viewer-bar" }, Hr = { class: "small" }, Ur = {
	key: 1,
	class: "small grow ellipsis image-viewer-caption"
}, Wr = /* @__PURE__ */ I({
	__name: "ImageViewer",
	props: {
		keys: {},
		start: {},
		caption: {}
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M(), a = /* @__PURE__ */ M(n.start), o = (e) => {
			let t = n.keys.length;
			a.value = (a.value + e + t) % t;
		};
		Cs(() => i.value?.showModal());
		function s(e) {
			e.stopPropagation(), e.key === "ArrowLeft" ? o(-1) : e.key === "ArrowRight" && o(1);
		}
		let c = null, l = (e) => {
			let t = e.changedTouches[0]?.clientX;
			c !== null && t !== void 0 && Math.abs(t - c) > 40 && n.keys.length > 1 && o(t < c ? 1 : -1), c = null;
		};
		return (t, n) => (z(), B("dialog", {
			ref_key: "dialog",
			ref: i,
			class: "image-viewer",
			"aria-label": e.caption,
			onClose: n[3] ||= (e) => r("close"),
			onClick: n[4] ||= um((e) => i.value?.close(), ["self"]),
			onKeydown: s,
			onTouchstartPassive: n[5] ||= (e) => /* @__PURE__ */ ra(c) ? c.value = e.touches[0]?.clientX ?? null : c = e.touches[0]?.clientX ?? null,
			onTouchend: l
		}, [U(zr, {
			"blob-key": e.keys[a.value],
			alt: e.caption,
			class: "image-viewer-img"
		}, null, 8, ["blob-key", "alt"]), H("div", Vr, [
			e.keys.length > 1 ? (z(), B(R, { key: 0 }, [
				U(Q, {
					icon: N(nJ),
					label: N(q)("media.image.previous"),
					onClick: n[0] ||= (e) => o(-1)
				}, null, 8, ["icon", "label"]),
				H("span", Hr, j(a.value + 1) + " / " + j(e.keys.length), 1),
				U(Q, {
					icon: N(rJ),
					label: N(q)("media.image.next"),
					onClick: n[1] ||= (e) => o(1)
				}, null, 8, ["icon", "label"])
			], 64)) : W("", !0),
			e.caption ? (z(), B("span", Ur, j(e.caption), 1)) : W("", !0),
			U(Q, {
				icon: N(cZ),
				label: N(q)("common.close"),
				align: "end",
				onClick: n[2] ||= (e) => i.value?.close()
			}, null, 8, ["icon", "label"])
		])], 40, Br));
	}
}), Gr = {
	key: 0,
	class: "image-panel muted small"
}, Kr = [
	"value",
	"aria-label",
	"disabled"
], qr = ["value"], Jr = {
	key: 0,
	class: "xs muted"
}, Yr = {
	key: 1,
	class: "col media-refs"
}, Xr = {
	key: 0,
	class: "xs muted"
}, Zr = ["data-ref"], Qr = ["checked", "onChange"], $r = { class: "badge neutral mono" }, Di = { class: "small grow ellipsis" }, Oi = ["data-ref"], ki = ["onChange"], Ai = { class: "badge neutral mono" }, ji = { class: "xs muted grow" }, Mi = { class: "row image-panel-row" }, Ni = ["value"], Pi = {
	key: 0,
	class: "xs muted"
}, Fi = {
	key: 1,
	class: "image-versions"
}, Ii = [
	"aria-label",
	"aria-pressed",
	"onClick"
], Li = { class: "image-version-tools" }, Ri = {
	key: 1,
	class: "row tight image-panel-status",
	role: "status"
}, zi = { class: "small grow" }, Bi = {
	key: 2,
	class: "xs text-danger image-panel-status"
}, Vi = { class: "row end tight image-panel-actions" }, Hi = ["disabled"], Ui = ["disabled"], Wi = ["disabled"], Gi = /* @__PURE__ */ I({
	__name: "ImagePanel",
	props: {
		mesid: {},
		structure: {},
		index: {}
	},
	emits: ["close"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = G(() => EP(n.mesid)), a = i.value?.genId, o = G(() => i.value && i.value.genId === a ? i.value : void 0), s = G(() => {
			let e = o.value;
			return e ? oF(o8(e.presetId)).flatMap((t) => sF(e, t.id).map((e, n) => ({
				structure: t.id,
				index: n
			}))) : [];
		}), c = /* @__PURE__ */ M({
			structure: n.structure,
			index: n.index
		}), l = G(() => `${c.value.structure}:${c.value.index}`), u = (e) => {
			let t = s.value.find((t) => `${t.structure}:${t.index}` === e);
			t && (c.value = t);
		}, d = G(() => sF(o.value, c.value.structure)[c.value.index]), f = G(() => lF(o.value, c.value.structure, c.value.index)), p = G(() => o.value?.images?.[c.value.structure]?.[c.value.index]), m = G(() => uF(o.value, c.value.structure, c.value.index)), h = /* @__PURE__ */ yi({
			prompt: "",
			refs: [],
			ratio: "",
			caption: ""
		}), g = (e) => {
			h.prompt = e?.prompt ?? "", h.refs = [...e?.refs ?? []], h.ratio = e?.ratio ?? "", h.caption = e?.caption ?? "";
		};
		bo(l, () => g(f.value), { immediate: !0 });
		let _ = G(() => {
			let e = f.value;
			if (!e) return !1;
			let t = e.refs ?? [];
			return h.prompt.trim() !== e.prompt.trim() || h.ratio !== (e.ratio ?? "") || h.caption.trim() !== (e.caption ?? "").trim() || h.refs.length !== t.length || h.refs.some((e) => !t.includes(e));
		}), v = G(() => {
			let e = d.value;
			if (!e) return !1;
			let t = e.refs ?? [];
			return h.prompt.trim() !== e.prompt.trim() || h.ratio !== (e.ratio ?? "") || h.caption.trim() !== (e.caption ?? "").trim() || h.refs.length !== t.length || h.refs.some((e) => !t.includes(e));
		}), y = () => g(d.value), b = G(() => iF()), x = G(() => !!(b.value && aM(b.value.api))), S = G(() => b.value && x.value ? yP(b.value) : []), C = G(() => h.refs.filter((e) => !S.value.some((t) => t.id === e))), w = (e, t) => {
			h.refs = t ? [...h.refs, e] : h.refs.filter((t) => t !== e);
		}, T = G(() => d.value?.ratio ? [...hg] : ["", ...hg]), ee = /* @__PURE__ */ yi(/* @__PURE__ */ new Set()), te = G(() => (p.value?.keys ?? []).filter((e) => !ee.has(e))), E = G(() => {
			let e = (p.value?.keys ?? [])[p.value?.shown ?? -1];
			return e && !ee.has(e) ? e : te.value.at(-1);
		}), ne = (e) => void bF(n.mesid, c.value.structure, c.value.index, (p.value?.keys ?? []).indexOf(e)), re = (e) => void xF(n.mesid, c.value.structure, c.value.index, e), ie = /* @__PURE__ */ M(null), ae = G(() => a ? nF.get(rF(a, c.value.structure, c.value.index)) : void 0), oe = G(() => ae.value?.status === "running"), D = G(() => ae.value?.status === "error" ? mI(ae.value.error) : "");
		async function se() {
			_.value && (await yF(n.mesid, c.value.structure, c.value.index, {
				prompt: h.prompt,
				refs: h.refs,
				ratio: h.ratio || void 0,
				caption: h.caption
			}), g(f.value));
		}
		async function ce() {
			await se(), r("close");
		}
		async function O() {
			await se(), gF(n.mesid, c.value.structure, c.value.index);
		}
		let k = () => {
			a && _F(a, c.value.structure, c.value.index);
		};
		function le(e) {
			e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing && (e.preventDefault(), O());
		}
		return (e, t) => !o.value || !d.value ? (z(), B("div", Gr, j(N(q)("media.image.gone")), 1)) : (z(), B("form", {
			key: 1,
			class: "image-panel col",
			onSubmit: um(ce, ["prevent"]),
			onKeydown: le
		}, [
			s.value.length > 1 ? (z(), B("select", {
				key: 0,
				class: "input",
				value: l.value,
				"aria-label": N(q)("media.image.which"),
				disabled: _.value,
				onChange: t[0] ||= (e) => u(e.target.value)
			}, [(z(!0), B(R, null, L(s.value, (e, t) => (z(), B("option", {
				key: `${e.structure}:${e.index}`,
				value: `${e.structure}:${e.index}`
			}, j(N(q)("media.image.nth", { n: t + 1 })) + j(N(sF)(o.value, e.structure)[e.index]?.caption ? ` · ${N(sF)(o.value, e.structure)[e.index].caption}` : ""), 9, qr))), 128))], 40, Kr)) : W("", !0),
			U($, {
				label: N(q)("media.image.prompt"),
				modified: m.value
			}, {
				default: P(() => [F(H("textarea", {
					"onUpdate:modelValue": t[1] ||= (e) => h.prompt = e,
					class: "input image-panel-prompt",
					rows: "6"
				}, null, 512), [[em, h.prompt]])]),
				_: 1
			}, 8, ["label", "modified"]),
			U($, { label: N(q)("media.image.refs") }, {
				default: P(() => [x.value ? (z(), B("div", Yr, [
					!S.value.length && !C.value.length ? (z(), B("p", Xr, j(N(q)("media.image.refs.empty")), 1)) : W("", !0),
					(z(!0), B(R, null, L(S.value, (e) => (z(), B("label", {
						key: e.id,
						class: "media-ref image-panel-ref",
						"data-ref": e.id
					}, [
						H("input", {
							type: "checkbox",
							checked: h.refs.includes(e.id),
							onChange: (t) => w(e.id, t.target.checked)
						}, null, 40, Qr),
						U(zr, {
							"blob-key": e.blob,
							class: "media-ref-thumb",
							alt: e.description
						}, null, 8, ["blob-key", "alt"]),
						H("span", $r, j(e.id), 1),
						H("span", Di, j(e.description), 1)
					], 8, Zr))), 128)),
					(z(!0), B(R, null, L(C.value, (e) => (z(), B("label", {
						key: e,
						class: "media-ref image-panel-ref",
						"data-ref": e
					}, [
						H("input", {
							type: "checkbox",
							checked: "",
							onChange: (t) => w(e, !1)
						}, null, 40, ki),
						H("span", Ai, j(e), 1),
						H("span", ji, j(N(q)("media.image.refs.unavailable")), 1)
					], 8, Oi))), 128))
				])) : (z(), B("p", Jr, j(N(q)("media.image.refs.unsupported")), 1))]),
				_: 1
			}, 8, ["label"]),
			H("div", Mi, [U($, { label: N(q)("media.image.ratio") }, {
				default: P(() => [F(H("select", {
					"onUpdate:modelValue": t[2] ||= (e) => h.ratio = e,
					class: "input"
				}, [(z(!0), B(R, null, L(T.value, (e) => (z(), B("option", {
					key: e,
					value: e
				}, j(e || N(q)("media.image.ratio.auto")), 9, Ni))), 128))], 512), [[rm, h.ratio]])]),
				_: 1
			}, 8, ["label"]), U($, {
				label: N(q)("media.image.caption"),
				class: "grow"
			}, {
				default: P(() => [F(H("input", {
					"onUpdate:modelValue": t[3] ||= (e) => h.caption = e,
					class: "input"
				}, null, 512), [[em, h.caption]])]),
				_: 1
			}, 8, ["label"])]),
			U($, { label: N(q)("media.image.versions") }, {
				default: P(() => [te.value.length ? (z(), B("div", Fi, [(z(!0), B(R, null, L(te.value, (e, t) => (z(), B("div", {
					key: e,
					class: A(["image-version", { on: e === E.value }])
				}, [H("button", {
					type: "button",
					class: "image-version-pick",
					"aria-label": N(q)("media.image.show", { n: t + 1 }),
					"aria-pressed": e === E.value,
					onClick: (t) => ne(e)
				}, [U(zr, {
					"blob-key": e,
					alt: N(q)("media.image.show", { n: t + 1 }),
					onMissing: (t) => ee.add(e)
				}, null, 8, [
					"blob-key",
					"alt",
					"onMissing"
				])], 8, Ii), H("div", Li, [U(Q, {
					icon: N(TJ),
					label: N(q)("media.image.view"),
					small: "",
					onClick: (e) => ie.value = t
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				]), U(Q, {
					icon: N(TX),
					label: N(q)("common.delete"),
					small: "",
					danger: "",
					align: "end",
					onClick: (t) => re(e)
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				])])], 2))), 128))])) : (z(), B("p", Pi, j(N(q)("media.image.versions.empty")), 1))]),
				_: 1
			}, 8, ["label"]),
			oe.value ? (z(), B("div", Ri, [
				U(N(bY), {
					class: "spin",
					"aria-hidden": "true"
				}),
				H("span", zi, j(N(q)("media.image.generating")), 1),
				U(Q, {
					icon: N(cZ),
					label: N(q)("common.cancel"),
					small: "",
					onClick: k
				}, null, 8, ["icon", "label"])
			])) : D.value ? (z(), B("p", Bi, j(D.value), 1)) : W("", !0),
			H("div", Vi, [
				H("button", {
					type: "button",
					class: "btn ghost sm-btn image-panel-restore",
					disabled: !v.value,
					onClick: y
				}, [U(N(fX)), vu(j(N(q)("media.image.restore")), 1)], 8, Hi),
				H("button", {
					type: "submit",
					class: "btn sm-btn image-panel-save",
					disabled: !_.value
				}, j(N(q)("common.save")), 9, Ui),
				H("button", {
					type: "button",
					class: "btn primary sm-btn image-panel-generate",
					disabled: oe.value || !h.prompt.trim(),
					onClick: O
				}, [U(N(aZ)), vu(j(N(q)("media.image.saveGenerate")), 1)], 8, Wi)
			]),
			ie.value !== null && te.value.length ? (z(), V(Wr, {
				key: 3,
				keys: te.value,
				start: Math.min(ie.value, te.value.length - 1),
				caption: f.value?.caption ?? f.value?.prompt,
				onClose: t[4] ||= (e) => ie.value = null
			}, null, 8, [
				"keys",
				"start",
				"caption"
			])) : W("", !0)
		], 32));
	}
}), Ki = { class: "image-figure" }, qi = ["aria-label"], Ji = {
	key: 1,
	class: "image-empty"
}, Yi = {
	key: 1,
	class: "xs faint"
}, Xi = { class: "image-prompt small muted" }, Zi = {
	key: 2,
	class: "image-busy",
	role: "status"
}, Qi = { class: "small" }, $i = {
	key: 3,
	class: "image-pager"
}, Da = { class: "xs" }, Oa = { class: "image-foot" }, ka = ["title"], Aa = {
	key: 1,
	class: "xs muted grow ellipsis"
}, ja = { class: "row tight image-tools" }, Ma = /* @__PURE__ */ I({
	__name: "ImageFigure",
	props: {
		mesid: {},
		genId: {},
		structure: {},
		index: {},
		prompt: {},
		record: {},
		editable: { type: Boolean }
	},
	setup(e) {
		let t = e, n = G(() => t.record?.keys ?? []), r = /* @__PURE__ */ yi(/* @__PURE__ */ new Set());
		bo(n, async (e) => {
			for (let t of e) !r.has(t) && !await bM(t).catch(() => !0) && r.add(t);
		}, { immediate: !0 });
		let i = G(() => n.value.filter((e) => !r.has(e))), a = G(() => {
			let e = n.value[t.record?.shown ?? -1], r = e ? i.value.indexOf(e) : -1;
			return r >= 0 ? r : i.value.length - 1;
		}), o = G(() => i.value[a.value]), s = G(() => !i.value.length && n.value.length > 0), c = G(() => t.record?.prompt ?? t.prompt.prompt), l = G(() => t.record?.caption ?? t.prompt.caption ?? ""), u = G(() => nF.get(rF(t.genId, t.structure, t.index))), d = G(() => u.value?.status === "running"), f = G(() => u.value?.status === "error" ? mI(u.value.error) : ""), p = G(() => (t.record?.ratio ?? t.prompt.ratio ?? "3:4").replace(":", " / ")), m = () => gF(t.mesid, t.structure, t.index), h = () => _F(t.genId, t.structure, t.index), g = (e) => {
			let r = i.value.length;
			r > 1 && bF(t.mesid, t.structure, t.index, n.value.indexOf(i.value[(a.value + e + r) % r]));
		}, _ = () => {
			o.value && xF(t.mesid, t.structure, t.index, o.value);
		};
		async function v() {
			let e = o.value, n = e ? await yM(e) : void 0;
			if (!n) return;
			let r = (n.type.split("/")[1] ?? "png").replace("jpeg", "jpg").replace("svg+xml", "svg");
			{
				let e = `image-${t.mesid}-${t.index + 1}-${a.value + 1}.${r}`, i = URL.createObjectURL(n), o = document.createElement("a");
				o.href = i, o.download = e, document.body.append(o), o.click(), o.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
			}
		}
		let y = () => function(e, t, n) {
			SQ({
				component: Gi,
				props: {
					mesid: e,
					structure: t,
					index: n
				},
				title: q("media.image.panel")
			});
		}(t.mesid, t.structure, t.index), b = /* @__PURE__ */ M(!1);
		return (t, n) => (z(), B("figure", Ki, [
			H("div", {
				class: A(["image-frame", { empty: !o.value }]),
				style: ft(o.value ? void 0 : { aspectRatio: p.value })
			}, [
				o.value ? (z(), B("button", {
					key: 0,
					type: "button",
					class: "image-open",
					"aria-label": N(q)("media.image.view"),
					onClick: n[1] ||= (e) => b.value = !0
				}, [U(zr, {
					"blob-key": o.value,
					alt: l.value || c.value,
					onMissing: n[0] ||= (e) => r.add(o.value)
				}, null, 8, ["blob-key", "alt"])], 8, qi)) : (z(), B("div", Ji, [
					!d.value && !f.value ? (z(), V(N(fY), {
						key: 0,
						class: "faint",
						"aria-hidden": "true"
					})) : W("", !0),
					s.value && !d.value ? (z(), B("span", Yi, j(N(q)("media.image.missing")), 1)) : W("", !0),
					H("p", Xi, j(c.value), 1)
				])),
				d.value ? (z(), B("div", Zi, [
					U(N(bY), {
						class: "spin",
						"aria-hidden": "true"
					}),
					H("span", Qi, j(N(q)("media.image.generating")), 1),
					U(Q, {
						icon: N(cZ),
						label: N(q)("common.cancel"),
						small: "",
						onClick: h
					}, null, 8, ["icon", "label"])
				])) : W("", !0),
				o.value && i.value.length > 1 && !d.value ? (z(), B("div", $i, [
					U(Q, {
						icon: N(nJ),
						label: N(q)("media.image.previous"),
						small: "",
						onClick: n[2] ||= (e) => g(-1)
					}, null, 8, ["icon", "label"]),
					H("span", Da, j(a.value + 1) + " / " + j(i.value.length), 1),
					U(Q, {
						icon: N(rJ),
						label: N(q)("media.image.next"),
						small: "",
						onClick: n[3] ||= (e) => g(1)
					}, null, 8, ["icon", "label"])
				])) : W("", !0)
			], 6),
			H("figcaption", Oa, [f.value ? (z(), B("span", {
				key: 0,
				class: "xs text-danger grow image-error",
				title: f.value
			}, j(f.value), 9, ka)) : (z(), B("span", Aa, j(l.value), 1)), H("div", ja, [
				!o.value && !d.value ? (z(), B("button", {
					key: 0,
					type: "button",
					class: "btn sm-btn",
					onClick: m
				}, [U(N(aZ)), vu(j(N(q)(f.value ? "media.image.retry" : "media.image.generate")), 1)])) : W("", !0),
				o.value && !d.value ? (z(), V(Q, {
					key: 1,
					icon: N(uX),
					label: N(q)("media.image.regenerate"),
					small: "",
					onClick: m
				}, null, 8, ["icon", "label"])) : W("", !0),
				e.editable ? (z(), V(Q, {
					key: 2,
					icon: N(aX),
					label: N(q)("media.image.openPanel"),
					small: "",
					onClick: y
				}, null, 8, ["icon", "label"])) : W("", !0),
				o.value ? (z(), V(Q, {
					key: 3,
					icon: N(SJ),
					label: N(q)("media.image.download"),
					small: "",
					onClick: v
				}, null, 8, ["icon", "label"])) : W("", !0),
				o.value && e.editable && !d.value ? (z(), V(Q, {
					key: 4,
					icon: N(TX),
					label: N(q)("common.delete"),
					small: "",
					danger: "",
					align: "end",
					onClick: _
				}, null, 8, ["icon", "label"])) : W("", !0)
			])]),
			b.value && o.value ? (z(), V(Wr, {
				key: 0,
				keys: i.value,
				start: a.value,
				caption: l.value || c.value,
				onClose: n[4] ||= (e) => b.value = !1
			}, null, 8, [
				"keys",
				"start",
				"caption"
			])) : W("", !0)
		]));
	}
}), Na = /* @__PURE__ */ I({
	__name: "ImageCard",
	props: {
		mesid: {},
		genId: {},
		structure: {},
		prompts: {},
		records: {},
		editable: { type: Boolean }
	},
	setup(e) {
		return (t, n) => (z(), B("div", { class: A(["image-card", { multi: e.prompts.length > 1 }]) }, [(z(!0), B(R, null, L(e.prompts, (t, n) => (z(), V(Ma, {
			key: n,
			mesid: e.mesid,
			"gen-id": e.genId,
			structure: e.structure,
			index: n,
			prompt: t,
			record: e.records[n],
			editable: e.editable
		}, null, 8, [
			"mesid",
			"gen-id",
			"structure",
			"index",
			"prompt",
			"record",
			"editable"
		]))), 128))], 2));
	}
}), Pa = /* @__PURE__ */ I({
	__name: "Cards",
	props: {
		mesid: {},
		position: { default: "bottom" }
	},
	setup(e) {
		let t = e, n = EW(() => t.mesid), r = G(() => {
			let e = n.value, r = e?.preset;
			if (!e || !r) return null;
			let i = e.sidecar, a = e.live && yA.current?.genId === e.genId ? yA.current.structures : void 0, o = i && !e.live ? i.structures : t.position === "top" ? a : void 0;
			if (!o) return null;
			let s = Object.values(r.structures);
			for (let e of ["memory", "recap"]) s.some((t) => t.kind === e) || s.push({
				id: `__${e}`,
				kind: e,
				tag: e,
				field: e,
				formatPrompt: {
					tag: "",
					field: ""
				}
			});
			let c = [], l = yV(r), u = !(!i || e.live), d = K(o);
			for (let { decl: n } of x$(s, t.position)) {
				let a = o[n.id];
				switch (n.kind) {
					case "reply":
					case "impersonate":
						typeof a == "string" && a && c.push({
							type: n.kind,
							id: n.id,
							text: a
						});
						break;
					case "options":
						Array.isArray(a) && a.length && c.push({
							type: "options",
							id: n.id,
							options: a
						});
						break;
					case "synopsis":
						a && typeof a == "object" && c.push({
							type: "synopsis",
							id: n.id,
							synopsis: a
						});
						break;
					case "status":
						a && typeof a == "object" && Object.values(a).some((e) => typeof e == "string" && e.trim()) && c.push({
							type: "status",
							id: n.id,
							status: a
						});
						break;
					case "memory": {
						let t = i && !e.live ? i.events.filter((e) => e.type === "memory.replace" || e.type === "memory.delete" || e.type === "global.ref") : [];
						t.length && c.push({
							type: "memory",
							id: n.id,
							events: t
						});
						break;
					}
					case "recap": {
						let t = i && !e.live ? i.events.find((e) => e.type === "recap.set") : void 0;
						t?.type === "recap.set" && c.push({
							type: "recap",
							id: n.id,
							text: t.text,
							coversUpTo: t.coversUpTo
						});
						break;
					}
					case "image": {
						let t = i && !e.live && r.image ? yg(a)?.images : void 0;
						t?.length && c.push({
							type: "image",
							id: n.id,
							prompts: t,
							records: i.images?.[n.id] ?? []
						});
						break;
					}
					case "custom": {
						if (n.display === "hidden" || a === void 0) break;
						let i = bb(r, "structures", n.id, "title", n.title || n.id), o = _1(n);
						if (!o) {
							c.push({
								type: "custom",
								id: n.id,
								title: i,
								value: a
							});
							break;
						}
						if (!l) break;
						let s = n.id, f = t.mesid;
						c.push({
							type: "component",
							id: s,
							component: o,
							context: {
								value: d[s],
								structure: {
									id: s,
									kind: n.kind,
									title: i
								},
								structures: d,
								message: {
									id: f,
									streaming: e.running,
									editable: u
								},
								preset: {
									id: r.id,
									name: xb(r),
									version: r.version
								},
								lang: vb(),
								setValue: async (e) => u ? d$(f, s, e) : !1,
								fillInput: (e, t) => gV(String(e ?? ""), !!t, f)
							}
						});
					}
				}
			}
			return {
				preset: r,
				genId: e.genId,
				editable: u,
				narrator: t2(r, a5(r), r.narrator),
				color: TW(r, r.narrator),
				items: c
			};
		}), i = G(() => t.position === "top" && n.value && !n.value.live ? sz(t.mesid) : []);
		return (t, n) => r.value?.items.length || i.value.length ? (z(), B("div", {
			key: 0,
			class: A(["cards", `cards-${e.position}`])
		}, [i.value.length ? (z(), V(Mr, {
			key: 0,
			mesid: e.mesid,
			segments: i.value
		}, null, 8, ["mesid", "segments"])) : W("", !0), (z(!0), B(R, null, L(r.value ? r.value.items : [], (t) => (z(), B(R, { key: t.id }, [t.type === "reply" ? (z(), V(w$, {
			key: 0,
			text: t.text,
			name: r.value.narrator,
			color: r.value.color
		}, null, 8, [
			"text",
			"name",
			"color"
		])) : t.type === "impersonate" ? (z(), V(ke, {
			key: 1,
			text: t.text,
			mesid: e.mesid
		}, null, 8, ["text", "mesid"])) : t.type === "options" ? (z(), V(Pe, {
			key: 2,
			options: t.options,
			mesid: e.mesid
		}, null, 8, ["options", "mesid"])) : t.type === "synopsis" ? (z(), V(It, {
			key: 3,
			synopsis: t.synopsis,
			editable: r.value.editable,
			onSave: (n) => N(d$)(e.mesid, t.id, n)
		}, null, 8, [
			"synopsis",
			"editable",
			"onSave"
		])) : t.type === "status" ? (z(), V(Yt, {
			key: 4,
			status: t.status,
			editable: r.value.editable,
			onSave: (n) => N(d$)(e.mesid, t.id, n)
		}, null, 8, [
			"status",
			"editable",
			"onSave"
		])) : t.type === "memory" ? (z(), V(Re, {
			key: 5,
			events: t.events,
			preset: r.value.preset
		}, null, 8, ["events", "preset"])) : t.type === "recap" ? (z(), V(Ke, {
			key: 6,
			text: t.text,
			"covers-up-to": t.coversUpTo
		}, null, 8, ["text", "covers-up-to"])) : t.type === "custom" ? (z(), V($t, {
			key: 7,
			title: t.title,
			value: t.value
		}, null, 8, ["title", "value"])) : t.type === "component" ? (z(), V(In, {
			key: 8,
			component: t.component,
			context: t.context
		}, null, 8, ["component", "context"])) : t.type === "image" ? (z(), V(Na, {
			key: 9,
			mesid: e.mesid,
			"gen-id": r.value.genId,
			structure: t.id,
			prompts: t.prompts,
			records: t.records,
			editable: r.value.editable
		}, null, 8, [
			"mesid",
			"gen-id",
			"structure",
			"prompts",
			"records",
			"editable"
		])) : W("", !0)], 64))), 128))], 2)) : W("", !0);
	}
}), Fa = {
	key: 0,
	class: "dock stages live"
}, Ia = { class: "stage-bar" }, La = { class: "ellipsis" }, Ra = {
	key: 0,
	class: "small muted"
}, za = /* @__PURE__ */ I({
	__name: "Dock",
	setup(e) {
		let t = G(() => yA.current && !yA.current.streaming && yA.current.status === "running" ? yA.current : null), n = G(() => {
			let e = t.value;
			if (!e) return [];
			let n = o8(e.presetId);
			return e.stages.map((t) => ({
				...t,
				label: wW(n, e.workflow, t.id, t.label),
				color: TW(n, t.actor)
			}));
		}), r = G(() => n.value.find((e) => e.status === "streaming") ?? [...n.value].reverse().find((e) => e.text));
		return (e, i) => t.value ? (z(), B("div", Fa, [H("div", Ia, [
			U(N(bY), { class: "spin faint" }),
			(z(!0), B(R, null, L(n.value, (e) => (z(), B("span", {
				key: e.id,
				class: A(["chip stage-chip", [e.status, { open: r.value?.id === e.id }]]),
				style: ft({ "--actor": e.color })
			}, [H("span", La, j(e.label), 1)], 6))), 128)),
			n.value.length ? W("", !0) : (z(), B("span", Ra, j(N(q)("stages.waiting")), 1))
		]), r.value ? (z(), V(l$, {
			key: 0,
			stage: r.value,
			follow: ""
		}, null, 8, ["stage"])) : W("", !0)])) : W("", !0);
	}
}), Ba = ["title"], Va = { class: "storyline-name" }, Ha = {
	key: 0,
	class: "storyline-if"
}, Ua = /* @__PURE__ */ I({
	__name: "StorylineBadge",
	props: { mesid: {} },
	setup(e) {
		let t = e, n = G(() => {
			if (bP.chatRev, !pK.value) return null;
			let e = hK()[t.mesid];
			if (!e) return null;
			let n = fT();
			return {
				key: e,
				name: b8(e, n) || q("storylines.unnamed"),
				if: v8(e, n),
				hidden: y8(e, n)
			};
		});
		return (e, t) => n.value ? (z(), B("button", {
			key: 0,
			type: "button",
			class: A(["storyline-badge", { "if-line": n.value.if }]),
			title: N(q)("storylines.openTab"),
			onClick: t[0] ||= (e) => N(eF)(n.value.key)
		}, [
			U(N(sY), {
				class: "lucide",
				"aria-hidden": "true"
			}),
			H("span", Va, j(n.value.name), 1),
			n.value.if ? (z(), B("span", Ha, j(N(q)("storylines.ifLine")), 1)) : W("", !0),
			n.value.hidden ? (z(), V(N(wJ), {
				key: 1,
				class: "lucide storyline-hidden",
				"aria-label": N(q)("storylines.hidden")
			}, null, 8, ["aria-label"])) : W("", !0)
		], 10, Ba)) : W("", !0);
	}
}), Wa = ["aria-label"], Ga = ["disabled"], Ka = /* @__PURE__ */ I({
	__name: "Switch",
	props: /*@__PURE__*/ fc({
		label: {},
		disabled: { type: Boolean },
		small: { type: Boolean }
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = _c(e, "modelValue");
		return (n, r) => (z(), B("label", {
			class: A(["switch", { sm: e.small }]),
			"aria-label": e.label
		}, [
			F(H("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				role: "switch",
				disabled: e.disabled
			}, null, 8, Ga), [[tm, t.value]]),
			r[1] ||= H("span", { class: "track" }, null, -1),
			r[2] ||= H("span", { class: "thumb" }, null, -1)
		], 10, Wa));
	}
}), qa = { value: "" }, Ja = ["value"], Ya = { class: "swatches" }, Xa = ["title"], Za = ["title"], Qa = { class: "swatches" }, $a = ["title"], Do = /* @__PURE__ */ I({
	__name: "Appearance",
	setup(e) {
		let t = J().ui, n = G({
			get: () => t.language ?? "",
			set: (e) => {
				t.language = e || void 0, _b(e), Y();
			}
		}), r = (e) => G({
			get: () => t[e] ?? "",
			set: (n) => {
				t[e] = n || void 0, Y();
			}
		}), i = r("primary"), a = r("accent"), o = G({
			get: () => t.collapseStages,
			set: (e) => {
				t.collapseStages = e, Y();
			}
		}), s = () => {
			t.primary = void 0, t.accent = void 0, Y();
		}, c = () => t.annotations ??= { show: !0 }, l = G({
			get: () => t.annotations?.show !== !1,
			set: (e) => {
				c().show = e, Y();
			}
		}), u = G({
			get: () => t.annotations?.color ?? "",
			set: (e) => {
				c().color = e || void 0, Y();
			}
		});
		return (e, t) => (z(), V(Ue, {
			title: N(q)("appearance.title"),
			icon: N(nX),
			collapsible: "",
			open: !1
		}, {
			default: P(() => [
				U($, {
					label: N(q)("appearance.language"),
					help: N(q)("appearance.language.hint"),
					inline: ""
				}, {
					default: P(() => [F(H("select", {
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						class: "input"
					}, [H("option", qa, j(N(q)("appearance.language.auto")), 1), (z(!0), B(R, null, L(N(hb), (e) => (z(), B("option", {
						key: e.value,
						value: e.value
					}, j(e.label), 9, Ja))), 128))], 512), [[rm, n.value]])]),
					_: 1
				}, 8, ["label", "help"]),
				U($, {
					label: N(q)("appearance.colors"),
					help: N(q)("appearance.colors.hint"),
					inline: ""
				}, {
					default: P(() => [H("div", Ya, [
						H("label", {
							class: "swatch",
							style: ft({ background: N(i) || "var(--ap-primary-500)" }),
							title: N(q)("appearance.primary")
						}, [F(H("input", {
							"onUpdate:modelValue": t[1] ||= (e) => /* @__PURE__ */ ra(i) ? i.value = e : null,
							type: "color"
						}, null, 512), [[
							em,
							N(i),
							void 0,
							{ lazy: !0 }
						]])], 12, Xa),
						H("label", {
							class: "swatch",
							style: ft({ background: N(a) || "var(--ap-accent-500)" }),
							title: N(q)("appearance.accent")
						}, [F(H("input", {
							"onUpdate:modelValue": t[2] ||= (e) => /* @__PURE__ */ ra(a) ? a.value = e : null,
							type: "color"
						}, null, 512), [[
							em,
							N(a),
							void 0,
							{ lazy: !0 }
						]])], 12, Za),
						U(Q, {
							icon: N(fX),
							label: N(q)("common.reset"),
							small: "",
							align: "end",
							disabled: !N(i) && !N(a),
							onClick: s
						}, null, 8, [
							"icon",
							"label",
							"disabled"
						])
					])]),
					_: 1
				}, 8, ["label", "help"]),
				U($, {
					label: N(q)("appearance.collapseStages"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						modelValue: o.value,
						"onUpdate:modelValue": t[3] ||= (e) => o.value = e
					}, null, 8, ["modelValue"])]),
					_: 1
				}, 8, ["label"]),
				U($, {
					label: N(q)("appearance.annotations"),
					help: N(q)("appearance.annotations.hint"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						modelValue: l.value,
						"onUpdate:modelValue": t[4] ||= (e) => l.value = e
					}, null, 8, ["modelValue"])]),
					_: 1
				}, 8, ["label", "help"]),
				l.value ? (z(), V($, {
					key: 0,
					label: N(q)("appearance.annotationColor"),
					inline: ""
				}, {
					default: P(() => [H("div", Qa, [H("label", {
						class: "swatch",
						style: ft({ background: u.value || "var(--ap-accent)" }),
						title: N(q)("appearance.annotationColor")
					}, [F(H("input", {
						"onUpdate:modelValue": t[5] ||= (e) => u.value = e,
						type: "color"
					}, null, 512), [[
						em,
						u.value,
						void 0,
						{ lazy: !0 }
					]])], 12, $a), U(Q, {
						icon: N(fX),
						label: N(q)("common.reset"),
						small: "",
						align: "end",
						disabled: !u.value,
						onClick: t[6] ||= (e) => u.value = ""
					}, null, 8, [
						"icon",
						"label",
						"disabled"
					])])]),
					_: 1
				}, 8, ["label"])) : W("", !0)
			]),
			_: 1
		}, 8, ["title", "icon"]));
	}
}), Oo = { class: "toolbar" }, ko = ["disabled"], Ao = ["disabled"], jo = { class: "preset-list" }, Mo = ["onClick", "onKeydown"], No = { class: "preset-mark" }, Po = { class: "grow col preset-info" }, Fo = { class: "row wrap preset-head" }, Io = { class: "preset-name" }, Lo = { class: "badge neutral" }, Ro = { class: "badge neutral icon-badge" }, zo = {
	key: 0,
	class: "xs muted"
}, Bo = {
	key: 1,
	class: "small muted preset-desc"
}, Vo = {
	key: 0,
	class: "empty"
}, Ho = /* @__PURE__ */ I({
	__name: "PresetsTab",
	setup(e) {
		let t = G(() => r8()), n = (e) => ov(e.preset).length > 0, r = /* @__PURE__ */ M(null), i = /* @__PURE__ */ M(!1), a = /* @__PURE__ */ M(""), o = /* @__PURE__ */ M(null);
		async function s(e, t, n) {
			r.value = e;
			try {
				await t(), n && w("success", n);
			} catch (e) {
				SV(e) || aH(e) ? w("info", e.message) : w("error", e instanceof Error ? e.message : String(e), q("app.name"));
			} finally {
				r.value = null;
			}
		}
		let c = (e) => s(`select:${e.preset.id}`, async () => {
			await t7(e.preset), SP();
		}), l = () => s("url", async () => {
			let e = await lH(a.value);
			return a.value = "", i.value = !1, e;
		}, q("presets.installed")), u = (e) => {
			let t = e.target.files?.[0];
			t && s("file", () => uH(t), q("presets.installed")), e.target.value = "";
		}, d = (e) => s(`update:${e.preset.id}`, () => fH(e.preset.id), q("presets.updated")), f = (e) => s(`export:${e.preset.id}`, () => cV(e.preset)), p = (e) => s(`remove:${e.preset.id}`, () => gH(e.preset.id)), m = () => s("ext", async () => w("info", await hj() === "current" ? q("update.none") : q("update.reloading")));
		return (e, s) => (z(), B(R, null, [
			H("div", Oo, [
				H("button", {
					type: "button",
					class: "btn",
					disabled: r.value === "file",
					onClick: s[0] ||= (e) => o.value?.click()
				}, [U(N(tZ)), vu(j(N(q)("presets.importFile")), 1)], 8, ko),
				H("button", {
					type: "button",
					class: A(["btn", { primary: i.value }]),
					onClick: s[1] ||= (e) => i.value = !i.value
				}, [U(N(vY)), vu(j(N(q)("presets.importUrl")), 1)], 2),
				s[4] ||= H("span", { class: "grow" }, null, -1),
				U(Q, {
					icon: r.value === "ext" ? N(bY) : N(uX),
					label: N(q)("presets.checkUpdates"),
					align: "end",
					disabled: r.value === "ext",
					onClick: m
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				H("input", {
					ref_key: "fileInput",
					ref: o,
					type: "file",
					accept: ".json,application/json",
					hidden: "",
					onChange: u
				}, null, 544)
			]),
			i.value ? (z(), B("form", {
				key: 0,
				class: "row",
				onSubmit: um(l, ["prevent"])
			}, [F(H("input", {
				"onUpdate:modelValue": s[2] ||= (e) => a.value = e,
				class: "input grow",
				type: "url",
				placeholder: "https://…/preset.apreset.json",
				required: ""
			}, null, 512), [[em, a.value]]), H("button", {
				type: "submit",
				class: "btn primary",
				disabled: r.value === "url"
			}, [r.value === "url" ? (z(), V(N(bY), {
				key: 0,
				class: "spin"
			})) : (z(), V(N(SJ), { key: 1 })), vu(j(N(q)("common.install")), 1)], 8, Ao)], 32)) : W("", !0),
			H("div", jo, [(z(!0), B(R, null, L(t.value, (e) => (z(), B("div", {
				key: e.preset.id,
				class: A(["preset-item", { on: N(CP)?.id === e.preset.id }]),
				role: "button",
				tabindex: "0",
				onClick: (t) => c(e),
				onKeydown: fm((t) => c(e), ["enter"])
			}, [
				H("span", No, [r.value === `select:${e.preset.id}` ? (z(), V(N(bY), {
					key: 0,
					class: "spin"
				})) : N(CP)?.id === e.preset.id ? (z(), V(N(eJ), { key: 1 })) : W("", !0)]),
				H("div", Po, [
					H("div", Fo, [
						H("span", Io, j(N(xb)(e.preset)), 1),
						H("span", Lo, "v" + j(e.preset.version), 1),
						e.source === "builtin" ? W("", !0) : (z(), B("span", {
							key: 0,
							class: A(["badge", { warn: e.source === "dev" }])
						}, j(N(q)(`presets.source.${e.source}`)), 3)),
						n(e) ? (z(), V(uZ, {
							key: 1,
							text: N(q)("presets.templates.help")
						}, {
							default: P(() => [H("span", Ro, [U(N(hJ)), vu(j(N(q)("presets.templates")), 1)])]),
							_: 1
						}, 8, ["text"])) : W("", !0)
					]),
					e.preset.author ? (z(), B("span", zo, j(e.preset.author), 1)) : W("", !0),
					N(Sb)(e.preset) ? (z(), B("span", Bo, j(N(Sb)(e.preset)), 1)) : W("", !0)
				]),
				H("div", {
					class: "row preset-actions",
					onClick: s[3] ||= um(() => {}, ["stop"])
				}, [
					U(Q, {
						icon: N(eY),
						label: N(q)("presets.export"),
						align: "end",
						small: "",
						onClick: (t) => f(e)
					}, null, 8, [
						"icon",
						"label",
						"onClick"
					]),
					N(dH)(e.preset.id) ? (z(), V(Q, {
						key: 0,
						icon: N(uX),
						label: N(q)("presets.update"),
						align: "end",
						small: "",
						onClick: (t) => d(e)
					}, null, 8, [
						"icon",
						"label",
						"onClick"
					])) : W("", !0),
					e.source === "installed" ? (z(), V(Q, {
						key: 1,
						icon: N(TX),
						label: N(q)("common.delete"),
						align: "end",
						small: "",
						danger: "",
						onClick: (t) => p(e)
					}, null, 8, [
						"icon",
						"label",
						"onClick"
					])) : W("", !0)
				])
			], 42, Mo))), 128)), t.value.length ? W("", !0) : (z(), B("div", Vo, j(N(q)("presets.none")), 1))]),
			U(Do)
		], 64));
	}
}), Uo;
function Wo() {
	let e = CP;
	return {
		preset: e,
		config: G(() => e.value ? a5(e.value) : null),
		update: function(t, n = {}) {
			let r = e.value;
			r && (o5(r, t), n.sampling && (clearTimeout(Uo), Uo = setTimeout(() => void n7(r), 400)));
		}
	};
}
// src/ui/panel/NoPreset.vue?vue&type=script&setup=true&lang.ts
var Go = { class: "empty" }, Ko = /* @__PURE__ */ I({
	__name: "NoPreset",
	setup(e) {
		return (e, t) => (z(), B("div", Go, [
			U(N(tX)),
			H("span", null, j(N(q)("panel.noPreset")), 1),
			H("button", {
				type: "button",
				class: "btn",
				onClick: t[0] ||= (e) => N(bP).tab = "presets"
			}, j(N(q)("panel.choosePreset")), 1)
		]));
	}
}), qo = [
	"aria-checked",
	"title",
	"onClick"
], Jo = { class: "ellipsis" }, Yo = /* @__PURE__ */ I({
	__name: "Segmented",
	props: /*@__PURE__*/ fc({ options: {} }, {
		modelValue: {},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = _c(e, "modelValue");
		return (n, r) => (z(), B("div", {
			class: A(["segmented", { dense: e.options.length > 4 }]),
			role: "radiogroup"
		}, [(z(!0), B(R, null, L(e.options, (e) => (z(), B("button", {
			key: String(e.value),
			type: "button",
			role: "radio",
			"aria-checked": t.value === e.value,
			class: A({ on: t.value === e.value }),
			title: e.hint,
			onClick: (n) => t.value = e.value
		}, [e.icon ? (z(), V(tc(e.icon), { key: 0 })) : W("", !0), H("span", Jo, j(e.label), 1)], 10, qo))), 128))], 2));
	}
}), Xo = {
	key: 0,
	class: "row tight"
}, Zo = ["aria-label"], Qo = {
	key: 1,
	class: "row tight"
}, $o = ["aria-label"], Ds = ["value"], Os = ["value"], ks = ["value"], As = {
	key: 1,
	class: "xs muted"
}, js = ["value", "placeholder"], Ms = { value: "" }, Ns = ["value"], Ps = ["value"], Fs = ["value"], Is = ["value"], Ls = ["value"], Rs = /* @__PURE__ */ I({
	__name: "ConnectionSection",
	setup(t) {
		let { preset: n, config: r, update: i } = Wo(), a = G(() => r.value ? m9(r.value) : []), s = /* @__PURE__ */ M(pv), c = G(() => a.value.find((e) => e.id === s.value) ?? a.value[0]);
		bo(a, (e) => {
			e.some((e) => e.id === s.value) || (s.value = pv);
		});
		let u = (e) => e.id === "default" ? q("config.binding.default") : e.name || e.id;
		function d(e) {
			let t = c.value?.id ?? "default";
			i((n) => {
				if (t === "default") return e(n.connection);
				let r = n.connection.bindings?.[t];
				r && e(r);
			});
		}
		function f(e) {
			return G({
				get: () => c.value[e],
				set: (t) => d((n) => {
					n[e] = t;
				})
			});
		}
		let p = () => o(e().chatCompletionSettings ?? {});
		function m(e, t, n) {
			let r = new Set(a.value.map((e) => e.id)), o = a.value.length;
			for (; r.has(`b${o}`);) o++;
			let c = `b${o}`;
			i((r) => {
				r.connection.bindings = {
					...r.connection.bindings,
					[c]: {
						name: t,
						target: n,
						...function(e) {
							let { id: t, name: n, target: r, ...i } = K(e);
							return i;
						}(e)
					}
				};
			}), s.value = c;
		}
		let h = () => m(a.value[0], q("config.binding.newName", { n: a.value.length }), {
			type: "model",
			model: p()
		}), g = () => {
			let e = c.value;
			e && m(e, q("media.connection.copyName", { name: u(e) }), K(e.target));
		};
		function _() {
			let e = n.value, t = c.value?.id;
			if (!e || !t || t === "default") return;
			let r = i5(e);
			i((e) => {
				let n = { ...e.connection.bindings };
				r.connection.bindings?.[t] ? n[t] = null : delete n[t], Object.keys(n).length || r.connection.bindings ? e.connection.bindings = n : delete e.connection.bindings, e.connection.binding === t && (r.connection.binding === void 0 ? delete e.connection.binding : e.connection.binding = pv);
				for (let [n, i] of Object.entries(e.multiModel?.actors ?? {})) i === t && (r.multiModel?.actors?.[n] === void 0 ? delete e.multiModel.actors[n] : e.multiModel.actors[n] = pv);
			}), s.value = pv;
		}
		let v = /* @__PURE__ */ M(!1), y = /* @__PURE__ */ M("");
		function b() {
			y.value = c.value?.name ?? "", v.value = !0;
		}
		function x() {
			let e = y.value.trim();
			e && d((t) => {
				t.name = e;
			}), v.value = !1;
		}
		let S = G({
			get: () => a.value.some((e) => e.id === r.value?.connection.binding) ? r.value.connection.binding : pv,
			set: (e) => i((t) => {
				t.connection.binding = e;
			})
		}), C = G(() => !!n.value?.multiModel && r.value?.multiModel?.enabled === !0), w = /* @__PURE__ */ M([]), T = () => {
			w.value = l().filter((e) => !e.mode || e.mode === "cc");
		};
		T();
		let ee = G(() => Em.map((e) => ({
			value: e,
			label: q(`config.binding.target.${e}`),
			hint: q(`config.binding.target.${e}.hint`)
		}))), te = G({
			get: () => c.value?.target.type ?? "current",
			set: (e) => {
				T();
				let t = e === "profile" ? {
					type: "profile",
					profile: w.value[0]?.id ?? ""
				} : e === "model" ? {
					type: "model",
					model: p()
				} : { type: "current" };
				d((e) => {
					e.target = t;
				});
			}
		}), E = G({
			get: () => c.value?.target.type === "profile" ? c.value.target.profile : "",
			set: (e) => d((t) => {
				t.target = {
					type: "profile",
					profile: e
				};
			})
		}), ne = G(() => !!E.value && !w.value.some((e) => e.id === E.value)), re = G(() => c.value?.target.type === "model" ? c.value.target.model : ""), ie = (e) => d((t) => {
			t.target = {
				type: "model",
				model: e.trim()
			};
		}), ae = G(() => bm.map((e) => ({
			value: e,
			label: q(`transport.${e}`),
			hint: q(`transport.${e}.hint`)
		}))), oe = f("transport"), D = G(() => c.value?.transport === "tool-single" || c.value?.transport === "tool-multi"), se = f("forceTool"), ce = f("parallelTools"), O = G({
			get: () => c.value ? hv(c.value) : "off",
			set: (e) => d((t) => {
				t.sendThoughtSignature = e !== "off" && e;
			})
		}), k = f("openAiSignatures"), le = f("streamToolArguments"), ue = f("maxSteps"), de = f("assumeToolSupport"), fe = G({
			get: () => c.value?.syntheticTurn ?? "",
			set: (e) => d((t) => {
				t.syntheticTurn = e || null;
			})
		}), pe = G({
			get: () => r.value?.connection.finalFallback ?? !0,
			set: (e) => i((t) => {
				t.connection.finalFallback = e;
			})
		}), me = (e) => Number(e.target.value);
		return (e, t) => N(n) && N(r) && c.value ? (z(), V(Ue, {
			key: 0,
			title: N(q)("config.connection"),
			icon: N(Tq)
		}, {
			default: P(() => [
				U($, {
					label: N(q)("config.binding"),
					help: N(q)("config.binding.hint")
				}, {
					default: P(() => [v.value ? (z(), B("div", Xo, [
						F(H("input", {
							"onUpdate:modelValue": t[0] ||= (e) => y.value = e,
							class: "input grow",
							"aria-label": N(q)("common.rename"),
							onKeydown: [fm(x, ["enter"]), t[1] ||= fm((e) => v.value = !1, ["esc"])]
						}, null, 40, Zo), [[em, y.value]]),
						U(Q, {
							icon: N(cZ),
							label: N(q)("common.cancel"),
							small: "",
							onClick: t[2] ||= (e) => v.value = !1
						}, null, 8, ["icon", "label"]),
						U(Q, {
							icon: N(eJ),
							label: N(q)("common.save"),
							small: "",
							active: "",
							onClick: x
						}, null, 8, ["icon", "label"])
					])) : (z(), B("div", Qo, [
						F(H("select", {
							"onUpdate:modelValue": t[3] ||= (e) => s.value = e,
							class: "input grow",
							"aria-label": N(q)("config.binding")
						}, [(z(!0), B(R, null, L(a.value, (e) => (z(), B("option", {
							key: e.id,
							value: e.id
						}, j(u(e)), 9, Ds))), 128))], 8, $o), [[rm, s.value]]),
						U(Q, {
							icon: N(sX),
							label: N(q)("config.binding.add"),
							small: "",
							onClick: h
						}, null, 8, ["icon", "label"]),
						U(Q, {
							icon: N(yJ),
							label: N(q)("common.copy"),
							small: "",
							onClick: g
						}, null, 8, ["icon", "label"]),
						c.value.id === "default" ? W("", !0) : (z(), B(R, { key: 0 }, [U(Q, {
							icon: N(aX),
							label: N(q)("common.rename"),
							small: "",
							onClick: b
						}, null, 8, ["icon", "label"]), U(Q, {
							icon: N(TX),
							label: N(q)("common.delete"),
							small: "",
							danger: "",
							align: "end",
							onClick: _
						}, null, 8, ["icon", "label"])], 64))
					]))]),
					_: 1
				}, 8, ["label", "help"]),
				U($, {
					label: N(q)("config.binding.target"),
					help: N(q)(`config.binding.target.${te.value}.hint`)
				}, {
					default: P(() => [U(Yo, {
						modelValue: te.value,
						"onUpdate:modelValue": t[4] ||= (e) => te.value = e,
						options: ee.value
					}, null, 8, ["modelValue", "options"])]),
					_: 1
				}, 8, ["label", "help"]),
				te.value === "profile" ? (z(), V($, {
					key: 0,
					label: N(q)("config.binding.profile"),
					help: N(q)("config.binding.profile.hint")
				}, {
					default: P(() => [w.value.length || ne.value ? F((z(), B("select", {
						key: 0,
						"onUpdate:modelValue": t[5] ||= (e) => E.value = e,
						class: "input",
						onFocus: T
					}, [ne.value ? (z(), B("option", {
						key: 0,
						value: E.value
					}, j(N(q)("config.binding.profile.missing")), 9, Os)) : W("", !0), (z(!0), B(R, null, L(w.value, (e) => (z(), B("option", {
						key: e.id,
						value: e.id
					}, j(e.name || e.id), 9, ks))), 128))], 544)), [[rm, E.value]]) : (z(), B("span", As, j(N(q)("config.binding.profile.none")), 1))]),
					_: 1
				}, 8, ["label", "help"])) : W("", !0),
				te.value === "model" ? (z(), V($, {
					key: 1,
					label: N(q)("config.binding.model"),
					help: N(q)("config.binding.model.hint")
				}, {
					default: P(() => [H("input", {
						class: "input",
						value: re.value,
						placeholder: p(),
						onChange: t[6] ||= (e) => ie(e.target.value)
					}, null, 40, js)]),
					_: 1
				}, 8, ["label", "help"])) : W("", !0),
				U($, {
					label: N(q)("config.transport"),
					help: N(q)(`transport.${N(oe)}.hint`)
				}, {
					default: P(() => [U(Yo, {
						modelValue: N(oe),
						"onUpdate:modelValue": t[7] ||= (e) => /* @__PURE__ */ ra(oe) ? oe.value = e : null,
						options: ae.value
					}, null, 8, ["modelValue", "options"])]),
					_: 1
				}, 8, ["label", "help"]),
				D.value ? (z(), B(R, { key: 2 }, [
					U($, {
						label: N(q)("config.forceTool"),
						help: N(q)("config.forceTool.hint"),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							modelValue: N(se),
							"onUpdate:modelValue": t[8] ||= (e) => /* @__PURE__ */ ra(se) ? se.value = e : null
						}, null, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("config.parallelTools"),
						help: N(q)("config.parallelTools.hint"),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							modelValue: N(ce),
							"onUpdate:modelValue": t[9] ||= (e) => /* @__PURE__ */ ra(ce) ? ce.value = e : null
						}, null, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("config.syntheticTurn"),
						help: N(q)("config.syntheticTurn.hint"),
						inline: ""
					}, {
						default: P(() => [F(H("select", {
							"onUpdate:modelValue": t[10] ||= (e) => fe.value = e,
							class: "input"
						}, [H("option", Ms, j(N(q)("common.none")), 1), (z(!0), B(R, null, L(N(n).syntheticTurns, (e) => (z(), B("option", {
							key: e.id,
							value: e.id
						}, j(e.label), 9, Ns))), 128))], 512), [[rm, fe.value]])]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("config.thoughtSignature"),
						help: N(q)("config.thoughtSignature.hint"),
						inline: ""
					}, {
						default: P(() => [F(H("select", {
							"onUpdate:modelValue": t[11] ||= (e) => O.value = e,
							class: "input"
						}, [(z(!0), B(R, null, L(N(Sm), (e) => (z(), B("option", {
							key: e,
							value: e
						}, j(N(q)(`config.thoughtSignature.${e}`)), 9, Ps))), 128))], 512), [[rm, O.value]])]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("config.openAiSignatures"),
						help: N(q)("config.openAiSignatures.hint"),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							modelValue: N(k),
							"onUpdate:modelValue": t[12] ||= (e) => /* @__PURE__ */ ra(k) ? k.value = e : null
						}, null, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("config.streamToolArguments"),
						help: N(q)("config.streamToolArguments.hint"),
						inline: ""
					}, {
						default: P(() => [F(H("select", {
							"onUpdate:modelValue": t[13] ||= (e) => /* @__PURE__ */ ra(le) ? le.value = e : null,
							class: "input"
						}, [(z(!0), B(R, null, L(N(xm), (e) => (z(), B("option", {
							key: e,
							value: e
						}, j(N(q)(`config.streamToolArguments.${e}`)), 9, Fs))), 128))], 512), [[rm, N(le)]])]),
						_: 1
					}, 8, ["label", "help"]),
					c.value.transport === "tool-multi" ? (z(), V($, {
						key: 0,
						label: N(q)("config.maxSteps"),
						inline: ""
					}, {
						default: P(() => [H("input", {
							class: "input",
							type: "number",
							min: "1",
							max: "20",
							value: N(ue),
							onChange: t[14] ||= (e) => ue.value = me(e)
						}, null, 40, Is)]),
						_: 1
					}, 8, ["label"])) : W("", !0),
					U($, {
						label: N(q)("config.assumeToolSupport"),
						help: N(q)("config.assumeToolSupport.hint"),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							modelValue: N(de),
							"onUpdate:modelValue": t[15] ||= (e) => /* @__PURE__ */ ra(de) ? de.value = e : null
						}, null, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label", "help"])
				], 64)) : W("", !0),
				a.value.length > 1 ? (z(), V($, {
					key: 3,
					label: N(q)("config.binding.active"),
					help: N(q)(C.value ? "config.binding.active.multiModel" : "config.binding.active.hint"),
					inline: ""
				}, {
					default: P(() => [F(H("select", {
						"onUpdate:modelValue": t[16] ||= (e) => S.value = e,
						class: "input"
					}, [(z(!0), B(R, null, L(a.value, (e) => (z(), B("option", {
						key: e.id,
						value: e.id
					}, j(u(e)), 9, Ls))), 128))], 512), [[rm, S.value]])]),
					_: 1
				}, 8, ["label", "help"])) : W("", !0),
				U($, {
					label: N(q)("config.finalFallback"),
					help: N(q)("config.finalFallback.hint"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						modelValue: pe.value,
						"onUpdate:modelValue": t[17] ||= (e) => pe.value = e
					}, null, 8, ["modelValue"])]),
					_: 1
				}, 8, ["label", "help"])
			]),
			_: 1
		}, 8, ["title", "icon"])) : W("", !0);
	}
}), zs = ["value", "onChange"], Bs = ["value"], Vs = {
	key: 0,
	class: "xs muted"
}, Hs = /* @__PURE__ */ I({
	__name: "MultiModelSection",
	setup(e) {
		let { preset: t, config: n, update: r } = Wo(), i = G(() => n.value ? m9(n.value) : []), a = G(() => Object.entries(t.value?.actors ?? {}).filter(([e]) => e !== t.value?.user)), o = G({
			get: () => n.value?.multiModel?.enabled === !0,
			set: (e) => r((t) => {
				t.multiModel = {
					...mv,
					...t.multiModel,
					actors: { ...t.multiModel?.actors },
					enabled: e
				};
			})
		}), s = (e) => {
			let t = n.value?.multiModel?.actors?.[e];
			return t && i.value.some((e) => e.id === t) ? t : pv;
		}, c = (e, t) => r((n) => {
			n.multiModel = {
				...mv,
				...n.multiModel,
				actors: {
					...n.multiModel?.actors,
					[e]: t
				}
			};
		});
		return (e, r) => N(t)?.multiModel && N(n) ? (z(), V(Ue, {
			key: 0,
			title: N(q)("multiModel.title"),
			icon: N(gY),
			help: N(q)("multiModel.hint")
		}, {
			actions: P(() => [U(Ka, {
				modelValue: o.value,
				"onUpdate:modelValue": r[0] ||= (e) => o.value = e,
				label: N(q)("multiModel.title")
			}, null, 8, ["modelValue", "label"])]),
			default: P(() => [o.value ? (z(), B(R, { key: 0 }, [(z(!0), B(R, null, L(a.value, ([e, t]) => (z(), V($, {
				key: e,
				label: N(n).identity.names[e] || t.name || e,
				help: N(q)("multiModel.actor.hint"),
				inline: ""
			}, {
				default: P(() => [H("select", {
					class: "input",
					value: s(e),
					onChange: (t) => c(e, t.target.value)
				}, [(z(!0), B(R, null, L(i.value, (e) => (z(), B("option", {
					key: e.id,
					value: e.id
				}, j(e.id === "default" ? N(q)("config.binding.default") : e.name || e.id), 9, Bs))), 128))], 40, zs)]),
				_: 2
			}, 1032, ["label", "help"]))), 128)), i.value.length < 2 ? (z(), B("p", Vs, j(N(q)("multiModel.noBindings")), 1)) : W("", !0)], 64)) : W("", !0)]),
			_: 1
		}, 8, [
			"title",
			"icon",
			"help"
		])) : W("", !0);
	}
}), Us = { class: "col" }, Ws = { class: "row" }, Gs = ["aria-label"], Ks = ["label"], qs = ["value"], Js = ["label"], Ys = ["value"], Xs = ["placeholder"], Zs = {
	key: 1,
	class: "xs muted row tight"
}, Qs = [
	"value",
	"placeholder",
	"onChange"
], $s = [
	"value",
	"placeholder",
	"onChange"
], Dc = ["value"], Oc = ["value"], kc = ["value"], Ac = ["value"], jc = ["value"], Mc = {
	key: 0,
	class: "xs muted"
}, Nc = { class: "custom-ui-list small" }, Pc = { class: "grow ellipsis" }, Fc = { class: "xs faint" }, Ic = { class: "slider" }, Lc = [
	"min",
	"max",
	"step",
	"value",
	"onInput"
], Rc = [
	"min",
	"max",
	"step",
	"value",
	"onChange"
], zc = { class: "field-grid" }, Bc = ["value", "onChange"], Vc = ["value"], Hc = ["value"], Uc = /* @__PURE__ */ I({
	__name: "ConfigTab",
	setup(e) {
		let { preset: t, config: n, update: r } = Wo(), i = G(() => t.value ? r5(t.value) : null), a = G({
			get: () => i.value ? `${i.value.active.ref.kind}:${i.value.active.ref.id}` : "",
			set: (e) => {
				let n = t.value;
				if (!n) return;
				let [r, ...i] = e.split(":");
				(function(e, t) {
					let n = r5(e);
					n.active = {
						ref: t,
						diff: {}
					}, Y();
				})(n, {
					kind: r,
					id: i.join(":")
				}), n7(n);
			}
		}), o = G(() => {
			let e = t.value;
			return e ? v1(e).map((t) => ({
				id: t.id,
				title: bb(e, "structures", t.id, "title", e.structures[t.id]?.title || t.id),
				mode: t.mode,
				position: e.structures[t.id]?.ui?.position ?? "bottom"
			})) : [];
		}), s = G({
			get: () => t.value ? yV(t.value) : !1,
			set: (e) => {
				let n = t.value;
				if (!n) return;
				let r = i8(n.id)?.source;
				!e || r === "builtin" || r === "dev" ? bV(n, e) : nH(n);
			}
		}), c = G(() => {
			let e = i.value?.customUi;
			return !!(t.value && e?.enabled && e.hash !== b1(t.value));
		}), l = G(() => t.value ? s5(t.value) : !1), u = G(() => i.value?.active.ref.kind === "saved" ? i.value.active.ref.id : null), d = /* @__PURE__ */ M(null), f = /* @__PURE__ */ M("");
		function p(e) {
			d.value = e, f.value = e === "rename" ? i.value?.saved.find((e) => e.id === u.value)?.name ?? "" : "";
		}
		function m() {
			let e = t.value, n = f.value.trim();
			e && n && (d.value === "new" ? function(e, t) {
				let n = r5(e), r = a5(e), i = {
					id: `u${Date.now().toString(36)}`,
					name: t,
					diff: yv(r, e.configurationDefaults) ?? {}
				};
				return n.saved.push(i), n.active = {
					ref: {
						kind: "saved",
						id: i.id
					},
					diff: {}
				}, Y(), i;
			}(e, n) : u.value && function(e, t, n) {
				let r = r5(e).saved.find((e) => e.id === t);
				r && (r.name = n, Y());
			}(e, u.value, n), d.value = null);
		}
		let h = () => {
			t.value && (function(e) {
				r5(e).active.diff = {}, Y();
			}(t.value), n7(t.value));
		}, g = () => {
			t.value && u.value && (l5(t.value, u.value), n7(t.value));
		}, _ = () => {
			t.value && u.value && c5(t.value, u.value);
		}, v = G(() => (t.value?.workflows ?? []).filter((e) => e.kind === "story")), y = G(() => v.value.map((e) => ({
			value: e.id,
			label: bb(t.value, "workflows", e.id, "name", e.name),
			hint: bb(t.value, "workflows", e.id, "description", e.description ?? "")
		}))), b = G({
			get: () => n.value?.connection.workflow ?? "",
			set: (e) => r((t) => {
				t.connection.workflow = e;
			})
		}), x = G(() => y.value.find((e) => e.value === b.value)?.hint), S = G(() => Object.entries(t.value?.actors ?? {})), C = (e, t, n) => r((r) => {
			r.identity[e][t] = n;
		}), w = G({
			get: () => n.value?.tokenSaving.enabled ?? !1,
			set: (e) => r((t) => {
				t.tokenSaving.enabled = e;
			})
		}), T = (e, t) => r((n) => {
			n.tokenSaving[e] = Math.max(0, Number(t) || 0);
		}), ee = G(() => Tm.map((e) => ({
			value: e,
			label: q(`writing.userInput.${e}`),
			hint: q(`writing.userInput.${e}.hint`)
		}))), te = G({
			get: () => n.value?.tokenSaving.userInput ?? "truncate",
			set: (e) => r((t) => {
				t.tokenSaving.userInput = e;
			})
		}), E = G({
			get: () => n.value?.meta?.enabled !== !1,
			set: (e) => r((t) => {
				t.meta.enabled = e;
			})
		}), ne = G({
			get: () => n.value?.storylines?.enabled !== !1,
			set: (e) => r((t) => {
				t.storylines = {
					...ly,
					...t.storylines,
					enabled: e
				};
			})
		}), re = G(() => cy.map((e) => ({
			value: e,
			label: q(`storylines.freeze.${e}`),
			hint: q(`storylines.freeze.${e}.hint`)
		}))), ie = G({
			get: () => uy(n.value?.storylines),
			set: (e) => r((t) => {
				t.storylines = {
					...ly,
					...t.storylines,
					freezeVariables: e
				};
			})
		}), ae = (e) => r((t) => {
			t.meta.recentCount = Math.max(0, Number(e) || 0);
		}), oe = G({
			get: () => n.value?.cache?.enabled ?? !1,
			set: (e) => r((t) => {
				t.cache.enabled = e;
			})
		}), D = (e, t) => r((n) => {
			n.cache[e] = Math.max(0, Math.round(Number(t) || 0));
		}), se = [
			{
				key: "temperature",
				min: 0,
				max: 2,
				step: .01
			},
			{
				key: "top_p",
				min: 0,
				max: 1,
				step: .01
			},
			{
				key: "top_k",
				min: 0,
				max: 500,
				step: 1
			},
			{
				key: "min_p",
				min: 0,
				max: 1,
				step: .001
			},
			{
				key: "top_a",
				min: 0,
				max: 1,
				step: .001
			},
			{
				key: "frequency_penalty",
				min: -2,
				max: 2,
				step: .01
			},
			{
				key: "presence_penalty",
				min: -2,
				max: 2,
				step: .01
			},
			{
				key: "repetition_penalty",
				min: 1,
				max: 2,
				step: .01
			}
		], ce = [
			"openai_max_context",
			"openai_max_tokens",
			"seed"
		], O = ["stream_openai", "show_thoughts"], k = [
			"auto",
			"min",
			"low",
			"medium",
			"high",
			"max"
		], le = G(() => n.value?.sampling ?? {}), ue = (e) => e in le.value, de = (e, t) => r((n) => {
			n.sampling[e] = t;
		}, { sampling: !0 }), fe = (e) => Number(e.target.value);
		return (e, r) => !N(t) || !N(n) || !i.value ? (z(), V(Ko, { key: 0 })) : (z(), B(R, { key: 1 }, [
			H("div", Us, [
				H("div", Ws, [
					F(H("select", {
						"onUpdate:modelValue": r[0] ||= (e) => a.value = e,
						class: "input grow",
						"aria-label": N(q)("config.configuration")
					}, [H("optgroup", { label: N(q)("config.recommended") }, [(z(!0), B(R, null, L(N(t).configurations, (e) => (z(), B("option", {
						key: e.id,
						value: `recommended:${e.id}`
					}, j(N(bb)(N(t), "configurations", e.id, "name", e.name)), 9, qs))), 128))], 8, Ks), i.value.saved.length ? (z(), B("optgroup", {
						key: 0,
						label: N(q)("config.saved")
					}, [(z(!0), B(R, null, L(i.value.saved, (e) => (z(), B("option", {
						key: e.id,
						value: `saved:${e.id}`
					}, j(e.name), 9, Ys))), 128))], 8, Js)) : W("", !0)], 8, Gs), [[rm, a.value]]),
					u.value && l.value ? (z(), V(Q, {
						key: 0,
						icon: N(pX),
						label: N(q)("config.overwrite"),
						align: "end",
						onClick: _
					}, null, 8, ["icon", "label"])) : W("", !0),
					U(Q, {
						icon: N(sX),
						label: N(q)("config.saveAs"),
						align: "end",
						onClick: r[1] ||= (e) => p("new")
					}, null, 8, ["icon", "label"]),
					u.value ? (z(), V(Q, {
						key: 1,
						icon: N(aX),
						label: N(q)("common.rename"),
						align: "end",
						onClick: r[2] ||= (e) => p("rename")
					}, null, 8, ["icon", "label"])) : W("", !0),
					u.value ? (z(), V(Q, {
						key: 2,
						icon: N(TX),
						label: N(q)("common.delete"),
						align: "end",
						danger: "",
						onClick: g
					}, null, 8, ["icon", "label"])) : W("", !0),
					U(Q, {
						icon: N(fX),
						label: N(q)("config.reset"),
						align: "end",
						disabled: !l.value,
						onClick: h
					}, null, 8, [
						"icon",
						"label",
						"disabled"
					])
				]),
				d.value ? (z(), B("form", {
					key: 0,
					class: "row",
					onSubmit: um(m, ["prevent"])
				}, [
					F(H("input", {
						"onUpdate:modelValue": r[3] ||= (e) => f.value = e,
						class: "input grow",
						placeholder: N(q)("config.name"),
						autofocus: ""
					}, null, 8, Xs), [[em, f.value]]),
					U(Q, {
						icon: N(cZ),
						label: N(q)("common.cancel"),
						align: "end",
						onClick: r[4] ||= (e) => d.value = null
					}, null, 8, ["icon", "label"]),
					U(Q, {
						icon: N(eJ),
						label: N(q)("common.save"),
						align: "end",
						active: "",
						onClick: m
					}, null, 8, ["icon", "label"])
				], 32)) : W("", !0),
				l.value ? (z(), B("span", Zs, [r[19] ||= H("span", { class: "dot modified" }, null, -1), vu(j(N(q)("config.modified")), 1)])) : W("", !0)
			]),
			U(Rs),
			U(Hs),
			y.value.length > 1 ? (z(), V(Ue, {
				key: 0,
				title: N(q)("config.workflow"),
				icon: N(sZ),
				help: x.value
			}, {
				default: P(() => [U(Yo, {
					modelValue: b.value,
					"onUpdate:modelValue": r[5] ||= (e) => b.value = e,
					options: y.value
				}, null, 8, ["modelValue", "options"])]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			])) : W("", !0),
			U(Ue, {
				title: N(q)("writing.actors"),
				icon: N(CJ),
				collapsible: "",
				open: !1
			}, {
				default: P(() => [(z(!0), B(R, null, L(S.value, ([e, t]) => (z(), B("div", {
					key: e,
					class: "field-grid"
				}, [U($, { label: N(q)("writing.actorName", { actor: e }) }, {
					default: P(() => [H("input", {
						class: "input",
						value: N(n).identity.names[e] ?? "",
						placeholder: t.name,
						onChange: (t) => C("names", e, t.target.value)
					}, null, 40, Qs)]),
					_: 2
				}, 1032, ["label"]), U($, { label: N(q)("writing.actorPrefix") }, {
					default: P(() => [H("input", {
						class: "input",
						value: N(n).identity.prefixes[e] ?? "",
						placeholder: t.prefix,
						onChange: (t) => C("prefixes", e, t.target.value)
					}, null, 40, $s)]),
					_: 2
				}, 1032, ["label"])]))), 128))]),
				_: 1
			}, 8, ["title", "icon"]),
			U(Ue, {
				title: N(q)("writing.meta"),
				icon: N(wY),
				help: N(q)("writing.meta.hint")
			}, {
				actions: P(() => [U(Ka, {
					modelValue: E.value,
					"onUpdate:modelValue": r[6] ||= (e) => E.value = e,
					label: N(q)("writing.meta")
				}, null, 8, ["modelValue", "label"])]),
				default: P(() => [E.value ? (z(), V($, {
					key: 0,
					label: N(q)("writing.recentCount"),
					help: N(q)("writing.recentCount.hint"),
					inline: ""
				}, {
					default: P(() => [H("input", {
						class: "input",
						type: "number",
						min: "0",
						max: "20",
						value: N(n).meta.recentCount,
						onChange: r[7] ||= (e) => ae(e.target.value)
					}, null, 40, Dc)]),
					_: 1
				}, 8, ["label", "help"])) : W("", !0)]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			N(t).storylines ? (z(), V(Ue, {
				key: 1,
				title: N(q)("storylines.enabled"),
				icon: N(sY),
				help: N(q)("storylines.config.hint")
			}, {
				actions: P(() => [U(Ka, {
					modelValue: ne.value,
					"onUpdate:modelValue": r[8] ||= (e) => ne.value = e,
					label: N(q)("storylines.enabled")
				}, null, 8, ["modelValue", "label"])]),
				default: P(() => [ne.value ? (z(), V($, {
					key: 0,
					label: N(q)("storylines.freezeVariables"),
					help: N(q)("storylines.freezeVariables.hint")
				}, {
					default: P(() => [U(Yo, {
						modelValue: ie.value,
						"onUpdate:modelValue": r[9] ||= (e) => ie.value = e,
						options: re.value
					}, null, 8, ["modelValue", "options"])]),
					_: 1
				}, 8, ["label", "help"])) : W("", !0)]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			])) : W("", !0),
			U(Ue, {
				title: N(q)("writing.tokenSaving"),
				icon: N(_J),
				help: N(q)("writing.tokenSaving.hint")
			}, {
				actions: P(() => [U(Ka, {
					modelValue: w.value,
					"onUpdate:modelValue": r[10] ||= (e) => w.value = e,
					label: N(q)("writing.tokenSaving")
				}, null, 8, ["modelValue", "label"])]),
				default: P(() => [w.value ? (z(), B(R, { key: 0 }, [
					U($, {
						label: N(q)("writing.keepFullTurns"),
						help: N(q)("writing.keepFullTurns.hint"),
						inline: ""
					}, {
						default: P(() => [H("input", {
							class: "input",
							type: "number",
							min: "0",
							value: N(n).tokenSaving.keepFullTurns,
							onChange: r[11] ||= (e) => T("keepFullTurns", e.target.value)
						}, null, 40, Oc)]),
						_: 1
					}, 8, ["label", "help"]),
					U($, {
						label: N(q)("writing.userInput"),
						help: N(q)("writing.userInput.hint")
					}, {
						default: P(() => [U(Yo, {
							modelValue: te.value,
							"onUpdate:modelValue": r[12] ||= (e) => te.value = e,
							options: ee.value
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}, 8, ["label", "help"]),
					te.value === "truncate" ? (z(), V($, {
						key: 0,
						label: N(q)("writing.truncateUserAfter"),
						help: N(q)("writing.truncateUserAfter.hint"),
						inline: ""
					}, {
						default: P(() => [H("input", {
							class: "input",
							type: "number",
							min: "0",
							value: N(n).tokenSaving.truncateUserAfter,
							onChange: r[13] ||= (e) => T("truncateUserAfter", e.target.value)
						}, null, 40, kc)]),
						_: 1
					}, 8, ["label", "help"])) : W("", !0)
				], 64)) : W("", !0)]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			U(Ue, {
				title: N(q)("writing.cache"),
				icon: N(xJ),
				help: N(q)("writing.cache.hint")
			}, {
				actions: P(() => [U(Ka, {
					modelValue: oe.value,
					"onUpdate:modelValue": r[14] ||= (e) => oe.value = e,
					label: N(q)("writing.cache")
				}, null, 8, ["modelValue", "label"])]),
				default: P(() => [oe.value ? (z(), B(R, { key: 0 }, [U($, {
					label: N(q)("writing.cacheTtl"),
					help: N(q)("writing.cacheTtl.hint"),
					inline: ""
				}, {
					default: P(() => [H("input", {
						class: "input",
						type: "number",
						min: "0",
						value: N(n).cache.ttlMinutes,
						onChange: r[15] ||= (e) => D("ttlMinutes", e.target.value)
					}, null, 40, Ac)]),
					_: 1
				}, 8, ["label", "help"]), U($, {
					label: N(q)("writing.cacheMaxDeferred"),
					help: N(q)("writing.cacheMaxDeferred.hint"),
					inline: ""
				}, {
					default: P(() => [H("input", {
						class: "input",
						type: "number",
						min: "0",
						value: N(n).cache.maxDeferredTurns,
						onChange: r[16] ||= (e) => D("maxDeferredTurns", e.target.value)
					}, null, 40, jc)]),
					_: 1
				}, 8, ["label", "help"])], 64)) : W("", !0)]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			o.value.length ? (z(), V(Ue, {
				key: 2,
				title: N(q)("config.customUi"),
				icon: N(cX),
				help: N(q)("config.customUi.hint")
			}, {
				actions: P(() => [U(Ka, {
					modelValue: s.value,
					"onUpdate:modelValue": r[17] ||= (e) => s.value = e,
					label: N(q)("config.customUi.enable")
				}, null, 8, ["modelValue", "label"])]),
				default: P(() => [c.value && !s.value ? (z(), B("p", Mc, j(N(q)("config.customUi.changed")), 1)) : W("", !0), H("ul", Nc, [(z(!0), B(R, null, L(o.value, (e) => (z(), B("li", {
					key: e.id,
					class: "row tight"
				}, [H("span", Pc, j(e.title), 1), H("span", Fc, j(N(q)(`config.customUi.${e.mode}`)) + " · " + j(N(q)(`config.customUi.${e.position}`)), 1)]))), 128))])]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			])) : W("", !0),
			U(Ue, {
				title: N(q)("config.sampling"),
				icon: N(oY),
				collapsible: "",
				open: !1
			}, {
				default: P(() => [
					(z(), B(R, null, L(se, (e) => (z(), B(R, { key: e.key }, [ue(e.key) ? (z(), V($, {
						key: 0,
						label: N(q)(`sampling.${e.key}`)
					}, {
						default: P(() => [H("div", Ic, [H("input", {
							type: "range",
							min: e.min,
							max: e.max,
							step: e.step,
							value: le.value[e.key],
							onInput: (t) => de(e.key, fe(t))
						}, null, 40, Lc), H("input", {
							class: "input",
							type: "number",
							min: e.min,
							max: e.max,
							step: e.step,
							value: le.value[e.key],
							onChange: (t) => de(e.key, fe(t))
						}, null, 40, Rc)])]),
						_: 2
					}, 1032, ["label"])) : W("", !0)], 64))), 64)),
					H("div", zc, [(z(), B(R, null, L(ce, (e) => (z(), B(R, { key: e }, [ue(e) ? (z(), V($, {
						key: 0,
						label: N(q)(`sampling.${e}`)
					}, {
						default: P(() => [H("input", {
							class: "input",
							type: "number",
							value: le.value[e],
							onChange: (t) => de(e, fe(t))
						}, null, 40, Bc)]),
						_: 2
					}, 1032, ["label"])) : W("", !0)], 64))), 64)), ue("reasoning_effort") ? (z(), V($, {
						key: 0,
						label: N(q)("sampling.reasoning_effort")
					}, {
						default: P(() => [H("select", {
							class: "input",
							value: le.value.reasoning_effort,
							onChange: r[18] ||= (e) => de("reasoning_effort", e.target.value)
						}, [(z(), B(R, null, L(k, (e) => H("option", {
							key: e,
							value: e
						}, j(N(q)(`effort.${e}`)), 9, Hc)), 64))], 40, Vc)]),
						_: 1
					}, 8, ["label"])) : W("", !0)]),
					(z(), B(R, null, L(O, (e) => (z(), B(R, { key: e }, [ue(e) ? (z(), V($, {
						key: 0,
						label: N(q)(`sampling.${e}`),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							"model-value": !!le.value[e],
							"onUpdate:modelValue": (t) => de(e, t)
						}, null, 8, ["model-value", "onUpdate:modelValue"])]),
						_: 2
					}, 1032, ["label"])) : W("", !0)], 64))), 64))
				]),
				_: 1
			}, 8, ["title", "icon"])
		], 64));
	}
}), Wc = ["aria-label"], Gc = { class: "um-picker-head" }, Kc = { class: "small muted" }, qc = { class: "um-choice-text" }, Jc = { class: "xs muted" }, Yc = ["data-template", "onClick"], Xc = { class: "um-choice-text" }, Zc = {
	key: 0,
	class: "xs muted um-choice-desc"
}, Qc = /* @__PURE__ */ I({
	__name: "UserModulePicker",
	props: { templates: {} },
	emits: [
		"blank",
		"template",
		"cancel"
	],
	setup(e, { emit: t }) {
		let n = t, r = /* @__PURE__ */ M(null);
		return Cs(() => void eo(() => r.value?.querySelector(".um-choice")?.focus())), (t, i) => (z(), B("div", {
			ref_key: "el",
			ref: r,
			class: "um-picker",
			role: "group",
			"aria-label": N(q)("um.startFrom"),
			onKeydown: i[2] ||= fm(um((e) => n("cancel"), ["stop"]), ["esc"])
		}, [
			H("div", Gc, [H("span", Kc, j(N(q)("um.startFrom")), 1), U(Q, {
				icon: N(cZ),
				label: N(q)("common.cancel"),
				small: "",
				align: "end",
				onClick: i[0] ||= (e) => n("cancel")
			}, null, 8, ["icon", "label"])]),
			H("button", {
				type: "button",
				class: "um-choice",
				onClick: i[1] ||= (e) => n("blank")
			}, [U(N(nY)), H("span", qc, [H("span", null, j(N(q)("um.blank")), 1), H("span", Jc, j(N(q)("um.blank.desc")), 1)])]),
			(z(!0), B(R, null, L(e.templates, (e) => (z(), B("button", {
				key: e.tpl.id,
				type: "button",
				class: "um-choice",
				"data-template": e.tpl.id,
				onClick: (t) => n("template", e.tpl)
			}, [U(N(_Y)), H("span", Xc, [H("span", null, j(e.body.name), 1), e.body.description ? (z(), B("span", Zc, j(e.body.description), 1)) : W("", !0)])], 8, Yc))), 128))
		], 40, Wc));
	}
}), $c = [
	"normal",
	"regenerate",
	"swipe",
	"continue",
	"quiet",
	"impersonate"
];
function Dl(e) {
	let t = (e, t) => e.map((e) => ({
		value: e,
		label: t(String(e))
	}));
	return {
		transport: {
			kind: "enum",
			label: q("config.transport"),
			options: t([...bm], (e) => q(`transport.${e}`))
		},
		style: {
			kind: "enum",
			label: q("um.var.style"),
			options: t(["dialogue", "imperative"], (e) => q(`um.style.${e}`))
		},
		workflow: {
			kind: "enum",
			label: q("config.workflow"),
			options: e.workflows.map((t) => ({
				value: t.id,
				label: bb(e, "workflows", t.id, "name", t.name)
			}))
		},
		"gen.origin": {
			kind: "enum",
			label: q("um.var.origin"),
			options: t(["story", "task"], (e) => q(`um.origin.${e}`))
		},
		"gen.type": {
			kind: "enum",
			label: q("um.var.genType"),
			options: t($c, (e) => q(`um.genType.${e}`))
		},
		"meta.present": {
			kind: "bool",
			label: q("um.var.metaPresent")
		},
		"meta.pure": {
			kind: "bool",
			label: q("um.var.metaPure")
		},
		"features.tokenSaving": {
			kind: "bool",
			label: q("writing.tokenSaving")
		},
		"chat.group": {
			kind: "bool",
			label: q("um.var.group")
		},
		"memory.hasChat": {
			kind: "bool",
			label: q("um.var.hasChat")
		},
		"memory.hasGlobal": {
			kind: "bool",
			label: q("um.var.hasGlobal")
		},
		"recap.present": {
			kind: "bool",
			label: q("um.var.recap")
		},
		...e.inputShaping ? { "input.shaped": {
			kind: "bool",
			label: q("um.var.inputShaped")
		} } : {},
		...e.image ? { "image.on": {
			kind: "bool",
			label: q("um.var.imageOn")
		} } : {},
		...e.speech ? { "speech.on": {
			kind: "bool",
			label: q("um.var.speechOn")
		} } : {}
	};
}
var Ol = (e) => e.modules.filter((e) => e.toggle === "user");
function kl(e) {
	let t = Dl(e), n = (e) => e.filter((e) => t[e]).map((e) => ({
		id: e,
		label: t[e].label
	})), r = [];
	return Ol(e).length && r.push({
		id: "module",
		label: q("um.var.module")
	}), e.params.length && r.push({
		id: "param",
		label: q("um.var.param")
	}), [
		{
			label: q("um.group.chat"),
			subjects: [{
				id: "keyword",
				label: q("um.keyword")
			}, ...n([
				"chat.group",
				"memory.hasChat",
				"memory.hasGlobal",
				"recap.present"
			])]
		},
		{
			label: q("um.group.generation"),
			subjects: n([
				"gen.type",
				"gen.origin",
				"meta.present",
				"meta.pure",
				"input.shaped",
				"image.on",
				"speech.on"
			])
		},
		{
			label: q("um.group.preset"),
			subjects: [...r, ...n([
				"transport",
				"style",
				"workflow",
				"features.tokenSaving"
			])]
		},
		{
			label: q("um.group.advanced"),
			subjects: [...e.regex.length ? [{
				id: "flag",
				label: q("um.var.flag")
			}] : [], {
				id: "expr",
				label: q("um.expr")
			}]
		}
	].filter((e) => e.subjects.length);
}
function Al(e) {
	if (e.kind !== "var") return e.kind;
	let t = e.path.split(".")[0];
	return t === "modules" ? "module" : t === "params" ? "param" : t === "flags" ? "flag" : e.path;
}
function jl(e, t) {
	return t === "module" ? Ol(e).map((t) => ({
		value: t.id,
		label: bb(e, "modules", t.id, "name", t.name)
	})) : t === "param" ? e.params.map((t) => ({
		value: t.id,
		label: bb(e, "params", t.id, "label", t.label)
	})) : t === "flag" ? e.regex.map((e) => ({
		value: e.id,
		label: e.id
	})) : [];
}
function Ml(e, t) {
	let [n, r = ""] = t.split(".", 2);
	if (n === "modules") return {
		kind: "bool",
		label: jl(e, "module").find((e) => e.value === r)?.label ?? r
	};
	if (n === "flags") return {
		kind: "bool",
		label: r
	};
	if (n === "params") {
		let t = e.params.find((e) => e.id === r), n = t ? bb(e, "params", t.id, "label", t.label) : r;
		if (!t) return {
			kind: "text",
			label: n
		};
		if (t.type === "number") return {
			kind: "number",
			label: n
		};
		if (t.type === "list") return {
			kind: "list",
			label: n
		};
		let i = (t.options ?? []).map((n) => ({
			value: n.value,
			label: Nl(e, t.id, n.value, n.label)
		}));
		return t.type === "select" ? {
			kind: "enum",
			label: n,
			options: i
		} : {
			kind: "text",
			label: n,
			suggestions: i.map((e) => String(e.value))
		};
	}
	return Dl(e)[t] ?? {
		kind: "text",
		label: t
	};
}
var Nl = (e, t, n, r) => yb(e)?.params?.[t]?.options?.[String(n)] ?? r ?? String(n), Pl = {
	bool: ["on", "off"],
	list: ["on", "off"],
	enum: ["in", "notIn"],
	number: [
		"==",
		"!=",
		">",
		">=",
		"<",
		"<="
	],
	text: ["==", "!="]
};
function Fl(e, t) {
	if (t === "keyword") return {
		kind: "keyword",
		target: "input",
		words: [],
		op: "any"
	};
	if (t === "expr") return {
		kind: "expr",
		source: ""
	};
	if (t === "module" || t === "param" || t === "flag") {
		let n = String(jl(e, t)[0]?.value ?? "");
		return Il(e, {
			kind: "var",
			path: "",
			op: "on"
		}, `${{
			module: "modules",
			param: "params",
			flag: "flags"
		}[t]}.${n}`);
	}
	return Il(e, {
		kind: "var",
		path: "",
		op: "on"
	}, t);
}
function Il(e, t, n) {
	let r = Ml(e, n);
	return t.path && Ml(e, t.path).kind === r.kind && Pl[r.kind].includes(t.op) && r.kind !== "enum" ? {
		...t,
		path: n
	} : r.kind === "bool" || r.kind === "list" ? {
		kind: "var",
		path: n,
		op: "on"
	} : r.kind === "enum" ? {
		kind: "var",
		path: n,
		op: "in",
		value: []
	} : r.kind === "number" ? {
		kind: "var",
		path: n,
		op: ">=",
		value: 0
	} : {
		kind: "var",
		path: n,
		op: "==",
		value: ""
	};
}
function Ll(e, t, n = "") {
	return e === "bool" ? q(n.startsWith("modules.") ? `um.op.module.${t}` : `um.op.${t}`) : e === "list" ? q(`um.op.list.${t}`) : e === "enum" ? q(`um.op.${t}`) : t === "==" ? "=" : t === "!=" ? "≠" : t === ">=" ? "≥" : t === "<=" ? "≤" : t;
}
var Rl = (e, t) => {
	let n = (t) => e.options?.find((e) => String(e.value) === String(t))?.label ?? String(t);
	return Array.isArray(t) ? t.map(n).join(q("um.or")) : t === void 0 ? "" : n(t);
};
function zl(e, t) {
	if (t.kind === "expr") return t.source;
	if (t.kind === "keyword") return `${t.target === "input" ? q("um.kw.input") : q("um.kw.recentN", { n: t.depth ?? 3 })} ${q(`um.kw.${t.op}`)} ${t.words.join(q("um.or"))}`;
	let n = Ml(e, t.path);
	return n.kind === "bool" || n.kind === "list" ? q("um.boolDesc", {
		label: n.label,
		value: Ll(n.kind, t.op, t.path)
	}) : `${n.label} ${Ll(n.kind, t.op)} ${Rl(n, t.value)}`;
}
function Bl(e, t) {
	let n = t.rules.filter(b4);
	return n.length ? n.map((t) => zl(e, t)).join(t.match === "any" ? `
${q("um.match.anyJoin")} ` : `
${q("um.match.allJoin")} `) : q("um.always");
}
// src/ui/panel/user-modules/UserModuleRow.vue?vue&type=script&setup=true&lang.ts
var Vl = ["data-id"], Hl = ["aria-label"], Ul = { class: "um-row-name ellipsis" }, Wl = { class: "um-row-meta xs muted ellipsis" }, Gl = [
	"aria-checked",
	"aria-label",
	"title"
], Kl = /* @__PURE__ */ I({
	__name: "UserModuleRow",
	props: {
		preset: {},
		module: {},
		single: { type: Boolean },
		grip: { type: Boolean },
		dragging: { type: Boolean }
	},
	emits: [
		"open",
		"toggle",
		"grab"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = (e) => {
			let t = n.preset.insertionPoints.find((t) => t.id === e);
			return t ? bb(n.preset, "insertionPoints", e, "label", t.label) : e;
		}, a = (e) => {
			let t = n.preset.vars.find((t) => t.id === e);
			return t ? bb(n.preset, "vars", e, "label", t.label ?? e) : e;
		}, o = (e) => [...new Set(e.entries.filter(f4).map((e) => e.point))].map(i).concat(e.vars.filter(f4).map((e) => a(e.var))).join(" · "), s = (e) => a3(n.preset, e), c = (e) => e.trigger.rules.some(b4);
		return (t, n) => (z(), B("div", {
			class: A(["um-row", {
				off: !e.module.enabled,
				dragging: e.dragging
			}]),
			"data-id": e.module.id
		}, [
			e.grip ? (z(), B("span", {
				key: 0,
				class: "um-grip",
				"aria-label": N(q)("um.reorder"),
				onPointerdown: n[0] ||= (e) => r("grab", e)
			}, [U(N(uY))], 40, Hl)) : W("", !0),
			H("button", {
				type: "button",
				class: "um-open",
				onClick: n[1] ||= (e) => r("open")
			}, [H("span", Ul, j(e.module.name || N(q)("um.untitled")), 1), H("span", Wl, j(o(e.module) || N(q)("um.noEntries")), 1)]),
			s(e.module).length ? (z(), V(uZ, {
				key: 1,
				text: N(q)("um.lostHint", { points: s(e.module).join(", ") }),
				align: "end"
			}, {
				default: P(() => [U(N(EX), {
					class: "text-warning um-flag",
					tabindex: "0"
				})]),
				_: 1
			}, 8, ["text"])) : W("", !0),
			c(e.module) ? (z(), V(uZ, {
				key: 2,
				text: N(Bl)(e.preset, e.module.trigger),
				align: "end"
			}, {
				default: P(() => [U(N(lZ), {
					class: "um-flag um-zap",
					tabindex: "0"
				})]),
				_: 1
			}, 8, ["text"])) : W("", !0),
			e.single ? (z(), B("button", {
				key: 3,
				type: "button",
				role: "radio",
				class: A(["um-radio", { on: e.module.enabled }]),
				"aria-checked": e.module.enabled,
				"aria-label": e.module.name,
				title: N(q)(e.module.enabled ? "um.grp.radioOff" : "um.grp.radioOn"),
				onClick: n[2] ||= (t) => r("toggle", !e.module.enabled)
			}, [...n[4] ||= [H("span", { class: "radio" }, null, -1)]], 10, Gl)) : (z(), V(Ka, {
				key: 4,
				"model-value": e.module.enabled,
				label: e.module.name,
				"onUpdate:modelValue": n[3] ||= (e) => r("toggle", e)
			}, null, 8, ["model-value", "label"]))
		], 10, Vl));
	}
}), ql = {
	key: 0,
	class: "um-list",
	"data-zone": ""
}, Jl = {
	key: 0,
	class: "um-drop xs muted"
}, Yl = [
	"data-group",
	"data-zone",
	"data-collapsed"
], Xl = { class: "um-group-head" }, Zl = ["aria-label", "onPointerdown"], Ql = [
	"value",
	"placeholder",
	"aria-label",
	"onInput"
], $l = ["title"], Du = ["aria-label"], Ou = { class: "small grow" }, ku = ["onClick"], Au = ["onClick"], ju = ["role", "aria-label"], Mu = {
	key: 0,
	class: "um-drop xs muted"
}, Nu = {
	key: 3,
	class: "faint small"
}, Pu = /* @__PURE__ */ I({
	__name: "UserModulesSection",
	props: { preset: {} },
	emits: ["open"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = G(() => rS(n.preset)), a = G(() => iS(n.preset).map((e) => ({
			g: e,
			members: n3(i.value, e.id)
		}))), o = G(() => n3(i.value, null)), s = G(() => n.preset.insertionPoints.length > 0 || n.preset.vars.length > 0), c = G(() => !i.value.length && !a.value.length), l = G(() => i.value.length > 1 || a.value.length > 0), u = (e, t) => hS(n.preset, e, t), d = G(() => {
			var e;
			return (e = n.preset, Array.isArray(e.userModuleTemplates) ? e.userModuleTemplates : []).map((e) => ({
				tpl: e,
				body: Cb(n.preset, e, "userModuleTemplates")
			}));
		}), f = /* @__PURE__ */ M(void 0), p = (e) => e ?? void 0;
		function m(e) {
			f.value = void 0, r("open", function(e, t, n) {
				let r = {
					id: uS(rS(e).map((e) => e.id)),
					name: t,
					enabled: !0,
					entries: [],
					vars: [],
					trigger: v4()
				};
				return e.insertionPoints.length && r.entries.push(dS(e, r)), fS(e, r, n);
			}(n.preset, q("um.newName", { n: i.value.length + 1 }), p(e)).id);
		}
		function h(e, t) {
			f.value = void 0, r("open", pS(n.preset, Cb(n.preset, t, "userModuleTemplates"), p(e) ?? t.group).id);
		}
		function g(e) {
			if (e && vS(n.preset, e, !1), !d.value.length) return m(e);
			f.value = f.value === e ? void 0 : e;
		}
		let _ = /* @__PURE__ */ M(null), v = (e) => _.value?.querySelector(`.um-group[data-group="${CSS.escape(e)}"] .um-group-name`);
		async function y() {
			let e = _S(n.preset, q("um.grp.newName", { n: a.value.length + 1 }));
			await eo(), v(e.id)?.select();
		}
		let b = (e, t) => function(e, t, n) {
			let r = sS(e, t);
			r && (r.name = n, Y());
		}(n.preset, e.id, t.target.value), x = (e) => function(e, t, n) {
			let r = sS(e, t);
			r && r.mode !== n && (r.mode = n, aS(e, rS(e), iS(e)));
		}(n.preset, e.id, e.mode === "single" ? "multi" : "single"), S = (e) => {
			e.collapsed || (ee.value === e.id && (ee.value = null), f.value === e.id && (f.value = void 0)), vS(n.preset, e.id, !e.collapsed);
		}, C = (e, t) => function(e, t, n) {
			let r = sS(e, t);
			r && (m4(r, n), Y());
		}(n.preset, e.id, t), T = (e) => EB(`${n.preset.id}.${tV(e.name)}.ap-modules.json`, function(e, t) {
			let n = sS(e, t);
			return n ? {
				...C3(K(n3(rS(e), t)), e),
				groups: [K(n)]
			} : C3([], e);
		}(n.preset, e.id)), ee = /* @__PURE__ */ M(null);
		function te(e, t) {
			ee.value = null, bS(n.preset, e.id, { withModules: t });
		}
		let E = /* @__PURE__ */ M(null);
		async function ne(e) {
			let t = e.target, r = t.files?.[0];
			if (t.value = "", r) try {
				let e = JSON.parse(await r.text());
				await tH(w3(e).modules);
				let { added: t, groups: i, missing: a } = SS(n.preset, e), o = i.length ? q("um.importedGroups", {
					n: t.length,
					groups: i.length
				}) : q("um.imported", { n: t.length });
				w(a ? "warning" : "success", a ? `${o} ${q("um.importedMissing", { missing: a })}` : o);
			} catch (e) {
				SV(e) ? w("info", e.message) : w("error", q("um.importFailed", { error: e instanceof Error ? e.message : String(e) }));
			}
		}
		let re = () => EB(`${n.preset.id}.ap-modules.json`, xS(n.preset)), ie = /* @__PURE__ */ M(null);
		function ae(e, t, n) {
			e.button === 0 && (e.preventDefault(), ie.value = {
				kind: t,
				id: n
			}, window.addEventListener("pointermove", se), window.addEventListener("pointerup", ce), window.addEventListener("pointercancel", ce));
		}
		function oe(e) {
			let t, n = 1e400;
			for (let r of _.value?.querySelectorAll("[data-zone]") ?? []) {
				let i = r.getBoundingClientRect(), a = e < i.top ? i.top - e : e > i.bottom ? e - i.bottom : 0;
				a < n && (t = r, n = a);
			}
			return t;
		}
		let D = (e, t) => e.filter((e) => {
			let n = e.getBoundingClientRect();
			return n.top + n.height / 2 < t;
		}).length;
		function se(e) {
			let t = ie.value;
			if (!t) return;
			if (t.kind === "group") {
				let r = [..._.value?.querySelectorAll(".um-group") ?? []].filter((e) => e.dataset.group !== t.id);
				yS(n.preset, t.id, D(r, e.clientY));
				return;
			}
			let r = oe(e.clientY);
			if (!r) return;
			let i = r.dataset.zone || null, a = [...r.querySelectorAll(".um-row")].filter((e) => e.dataset.id !== t.id);
			gS(n.preset, t.id, i, r.dataset.collapsed === void 0 ? D(a, e.clientY) : 1e400);
		}
		function ce() {
			ie.value = null, window.removeEventListener("pointermove", se), window.removeEventListener("pointerup", ce), window.removeEventListener("pointercancel", ce);
		}
		Ts(ce);
		let O = (e) => ie.value?.kind === "module" && ie.value.id === e;
		return (t, i) => (z(), V(Ue, {
			title: N(q)("um.title"),
			help: N(q)("um.help")
		}, {
			actions: P(() => [
				s.value ? (z(), V(Q, {
					key: 0,
					icon: N(tZ),
					label: N(q)("um.import"),
					small: "",
					align: "end",
					onClick: i[0] ||= (e) => E.value?.click()
				}, null, 8, ["icon", "label"])) : W("", !0),
				c.value ? W("", !0) : (z(), V(Q, {
					key: 1,
					icon: N(SJ),
					label: N(q)("um.exportAll"),
					small: "",
					align: "end",
					onClick: re
				}, null, 8, ["icon", "label"])),
				s.value ? (z(), V(Q, {
					key: 2,
					icon: N(iY),
					label: N(q)("um.grp.new"),
					small: "",
					align: "end",
					onClick: y
				}, null, 8, ["icon", "label"])) : W("", !0),
				s.value && !c.value ? (z(), V(Q, {
					key: 3,
					icon: N(sX),
					label: N(q)("um.new"),
					active: f.value === null,
					small: "",
					align: "end",
					onClick: i[1] ||= (e) => g(null)
				}, null, 8, [
					"icon",
					"label",
					"active"
				])) : W("", !0)
			]),
			default: P(() => [
				f.value === null ? (z(), V(Qc, {
					key: 0,
					templates: d.value,
					onBlank: i[2] ||= (e) => m(null),
					onTemplate: i[3] ||= (e) => h(null, e),
					onCancel: i[4] ||= (e) => f.value = void 0
				}, null, 8, ["templates"])) : W("", !0),
				c.value ? s.value && f.value === void 0 ? (z(), B("button", {
					key: 2,
					type: "button",
					class: "um-new",
					onClick: i[8] ||= (e) => g(null)
				}, [U(N(sX)), vu(j(N(q)("um.new")), 1)])) : s.value ? W("", !0) : (z(), B("div", Nu, j(N(q)("um.noPoints")), 1)) : (z(), B("div", {
					key: 1,
					ref_key: "root",
					ref: _,
					class: A(["um-groups", { "um-dragging": ie.value }])
				}, [o.value.length || a.value.length && ie.value?.kind === "module" ? (z(), B("div", ql, [(z(!0), B(R, null, L(o.value, (t) => (z(), V(Kl, {
					key: t.id,
					preset: e.preset,
					module: t,
					grip: l.value,
					dragging: O(t.id),
					onOpen: (e) => r("open", t.id),
					onToggle: (e) => u(t.id, e),
					onGrab: (e) => ae(e, "module", t.id)
				}, null, 8, [
					"preset",
					"module",
					"grip",
					"dragging",
					"onOpen",
					"onToggle",
					"onGrab"
				]))), 128)), o.value.length ? W("", !0) : (z(), B("div", Jl, j(N(q)("um.grp.dropOut")), 1))])) : W("", !0), (z(!0), B(R, null, L(a.value, ({ g: t, members: o }) => (z(), B("section", {
					key: t.id,
					class: A(["um-group", {
						collapsed: t.collapsed,
						off: !N(f4)(t),
						dragging: ie.value?.kind === "group" && ie.value.id === t.id
					}]),
					"data-group": t.id,
					"data-zone": t.id,
					"data-collapsed": t.collapsed ? "" : void 0
				}, [
					H("header", Xl, [
						a.value.length > 1 ? (z(), B("span", {
							key: 0,
							class: "um-grip",
							"aria-label": N(q)("um.grp.reorder"),
							onPointerdown: (e) => ae(e, "group", t.id)
						}, [U(N(uY))], 40, Zl)) : W("", !0),
						U(Q, {
							icon: N(rJ),
							label: N(q)(t.collapsed ? "um.grp.expand" : "um.grp.collapse"),
							class: A(["um-chevron", { open: !t.collapsed }]),
							small: "",
							align: "start",
							onClick: (e) => S(t)
						}, null, 8, [
							"icon",
							"label",
							"class",
							"onClick"
						]),
						H("input", {
							class: "input bare um-group-name grow",
							value: t.name,
							placeholder: N(q)("um.grp.untitled"),
							"aria-label": N(q)("um.grp.name"),
							onInput: (e) => b(t, e)
						}, null, 40, Ql),
						H("span", {
							class: "um-group-count xs muted",
							title: N(q)("um.grp.count", { n: o.length })
						}, j(o.length), 9, $l),
						t.collapsed ? W("", !0) : (z(), B(R, { key: 1 }, [
							U(Q, {
								icon: N(aJ),
								label: N(q)(t.mode === "single" ? "um.grp.single" : "um.grp.multi"),
								pressed: t.mode === "single",
								small: "",
								align: "end",
								class: "um-group-mode",
								onClick: (e) => x(t)
							}, null, 8, [
								"icon",
								"label",
								"pressed",
								"onClick"
							]),
							s.value ? (z(), V(Q, {
								key: 0,
								icon: N(sX),
								label: N(q)("um.grp.addModule"),
								active: f.value === t.id,
								small: "",
								align: "end",
								class: "um-group-add",
								onClick: (e) => g(t.id)
							}, null, 8, [
								"icon",
								"label",
								"active",
								"onClick"
							])) : W("", !0),
							U(Q, {
								icon: N(SJ),
								label: N(q)("um.grp.export"),
								small: "",
								align: "end",
								class: "um-group-export",
								onClick: (e) => T(t)
							}, null, 8, [
								"icon",
								"label",
								"onClick"
							]),
							U(Q, {
								icon: N(TX),
								label: N(q)("um.grp.delete"),
								active: ee.value === t.id,
								danger: "",
								small: "",
								align: "end",
								class: "um-group-delete",
								onClick: (e) => function(e, t) {
									t ? ee.value = ee.value === e.id ? null : e.id : bS(n.preset, e.id, { withModules: !1 });
								}(t, o.length)
							}, null, 8, [
								"icon",
								"label",
								"active",
								"onClick"
							])
						], 64)),
						U(Ka, {
							"model-value": N(f4)(t),
							label: N(q)("um.grp.switch", { name: t.name || N(q)("um.grp.untitled") }),
							class: "um-group-switch",
							"onUpdate:modelValue": (e) => C(t, e)
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])
					]),
					ee.value === t.id ? (z(), B("div", {
						key: 0,
						class: "um-group-confirm",
						role: "group",
						"aria-label": N(q)("um.grp.delete"),
						onKeydown: i[6] ||= fm(um((e) => ee.value = null, ["stop"]), ["esc"])
					}, [
						H("span", Ou, j(N(q)("um.grp.deleteAsk", { n: o.length })), 1),
						H("button", {
							type: "button",
							class: "btn ghost um-keep",
							onClick: (e) => te(t, !1)
						}, j(N(q)("um.grp.keepModules")), 9, ku),
						H("button", {
							type: "button",
							class: "btn ghost danger um-delete-all",
							onClick: (e) => te(t, !0)
						}, j(N(q)("um.grp.deleteModules")), 9, Au),
						H("button", {
							type: "button",
							class: "btn ghost",
							onClick: i[5] ||= (e) => ee.value = null
						}, j(N(q)("common.cancel")), 1)
					], 40, Du)) : W("", !0),
					f.value === t.id ? (z(), V(Qc, {
						key: 1,
						templates: d.value,
						onBlank: (e) => m(t.id),
						onTemplate: (e) => h(t.id, e),
						onCancel: i[7] ||= (e) => f.value = void 0
					}, null, 8, [
						"templates",
						"onBlank",
						"onTemplate"
					])) : W("", !0),
					t.collapsed ? W("", !0) : (z(), B("div", {
						key: 2,
						class: "um-list",
						role: t.mode === "single" ? "radiogroup" : void 0,
						"aria-label": t.name
					}, [(z(!0), B(R, null, L(o, (n) => (z(), V(Kl, {
						key: n.id,
						preset: e.preset,
						module: n,
						single: t.mode === "single",
						grip: l.value,
						dragging: O(n.id),
						onOpen: (e) => r("open", n.id),
						onToggle: (e) => u(n.id, e),
						onGrab: (e) => ae(e, "module", n.id)
					}, null, 8, [
						"preset",
						"module",
						"single",
						"grip",
						"dragging",
						"onOpen",
						"onToggle",
						"onGrab"
					]))), 128)), o.length ? W("", !0) : (z(), B("div", Mu, j(N(q)("um.grp.empty")), 1))], 8, ju))
				], 10, Yl))), 128))], 2)),
				H("input", {
					ref_key: "fileInput",
					ref: E,
					type: "file",
					accept: ".json,application/json",
					hidden: "",
					onChange: ne
				}, null, 544)
			]),
			_: 1
		}, 8, ["title", "help"]));
	}
}), Fu = ["title"], Iu = ["aria-label", "onClick"], Lu = ["placeholder"], Ru = /* @__PURE__ */ I({
	__name: "ChipsInput",
	props: /*@__PURE__*/ fc({
		placeholder: {},
		literal: { type: Boolean },
		mono: { type: Boolean },
		removeLabel: {}
	}, {
		modelValue: { default: () => [] },
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = _c(e, "modelValue"), n = e, r = /* @__PURE__ */ M(""), i = /* @__PURE__ */ M(null);
		function a(e = r.value) {
			let i = (n.literal ? [e] : e.split(/[,，、\n]/)).map((e) => e.trim()).filter(Boolean);
			r.value = "";
			let a = [...t.value];
			for (let e of i) a.includes(e) || a.push(e);
			a.length !== t.value.length && (t.value = a);
		}
		function o(e) {
			e.isComposing || (e.key === "Enter" || !n.literal && (e.key === "," || e.key === "，") ? (e.preventDefault(), a()) : e.key === "Backspace" && !r.value && t.value.length && (t.value = t.value.slice(0, -1)));
		}
		function s(e) {
			let t = e.clipboardData?.getData("text") ?? "";
			if (!(n.literal ? !t.includes("\n") : !/[,，、\n]/.test(t))) {
				if (e.preventDefault(), n.literal) for (let e of t.split("\n")) a(e);
				else a(r.value + t);
			}
		}
		let c = (e) => {
			t.value = t.value.filter((t, n) => n !== e);
		};
		return (n, l) => (z(), B("div", {
			class: "chips-input input",
			onClick: l[2] ||= (e) => i.value?.focus()
		}, [(z(!0), B(R, null, L(t.value, (t, n) => (z(), B("span", {
			key: t,
			class: A(["chip", { mono: e.mono }])
		}, [H("span", {
			class: "ellipsis",
			title: t
		}, j(t), 9, Fu), H("button", {
			type: "button",
			class: "chip-x",
			"aria-label": e.removeLabel,
			onClick: um((e) => c(n), ["stop"])
		}, [U(N(cZ))], 8, Iu)], 2))), 128)), F(H("input", {
			ref_key: "input",
			ref: i,
			"onUpdate:modelValue": l[0] ||= (e) => r.value = e,
			class: A(["chips-draft", { mono: e.mono }]),
			placeholder: t.value.length ? "" : e.placeholder,
			onKeydown: o,
			onBlur: l[1] ||= (e) => a(),
			onPaste: s
		}, null, 42, Lu), [[em, r.value]])]));
	}
}), zu = { class: "rule" }, Bu = { class: "rule-head" }, Vu = ["value", "aria-label"], Hu = ["label"], Uu = ["value"], Wu = ["value"], Gu = ["value"], Ku = ["value"], qu = ["value"], Ju = {
	key: 1,
	class: "grow"
}, Yu = {
	key: 0,
	class: "rule-body"
}, Xu = { class: "row wrap" }, Zu = {
	key: 0,
	class: "unit small muted"
}, Qu = ["value"], $u = ["value"], Dd = { value: "any" }, Od = { value: "none" }, kd = { class: "row kw-words" }, Ad = {
	key: 1,
	class: "rule-body"
}, jd = ["value"], Md = {
	key: 2,
	class: "rule-body"
}, Nd = ["value"], Pd = ["value"], Fd = { class: "row wrap option-chips" }, Id = ["aria-pressed", "onClick"], Ld = {
	key: 2,
	class: "row"
}, Rd = ["value"], zd = ["value"], Bd = ["value"], Vd = ["list", "value"], Hd = ["value"], Ud = {
	key: 3,
	class: "rule-error xs"
}, Wd = /* @__PURE__ */ I({
	__name: "RuleRow",
	props: /*@__PURE__*/ fc({ preset: {} }, {
		modelValue: { required: !0 },
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ fc(["remove"], ["update:modelValue"]),
	setup(e) {
		let t = e, n = _c(e, "modelValue"), r = G(() => kl(t.preset)), i = G(() => Al(n.value)), a = G(() => jl(t.preset, i.value)), o = G(() => n.value.kind === "var" ? n.value.path.split(".").slice(1).join(".") : ""), s = G(() => n.value.kind === "var" ? Ml(t.preset, n.value.path) : null), c = G(() => E4(n.value)), l = `ap-um-${Math.random().toString(36).slice(2, 8)}`, u = (e) => {
			n.value = {
				...n.value,
				...e
			};
		}, d = (e) => {
			n.value = {
				...n.value,
				...e
			};
		}, f = G(() => {
			let e = n.value.value;
			return (Array.isArray(e) ? e : []).map(String);
		}), p = G(() => s.value?.kind === "list" ? "list" : "bool"), m = G(() => Pl[p.value].map((e) => ({
			value: e,
			label: Ll(p.value, e, n.value.path)
		}))), h = G(() => (s.value ? Pl[s.value.kind] : []).map((e) => ({
			value: e,
			label: Ll(s.value.kind, e)
		}))), g = G({
			get: () => n.value.target,
			set: (e) => d(e === "recent" ? {
				target: e,
				depth: n.value.depth ?? 3
			} : {
				target: e,
				depth: void 0
			})
		}), _ = G(() => [{
			value: "input",
			label: q("um.kw.input")
		}, {
			value: "recent",
			label: q("um.kw.recent")
		}]);
		return (e, p) => (z(), B("div", zu, [
			H("div", Bu, [
				H("select", {
					class: "input bare rule-subject",
					value: i.value,
					"aria-label": N(q)("um.subject"),
					onChange: p[0] ||= (e) => function(e) {
						e !== i.value && (n.value = Fl(t.preset, e));
					}(e.target.value)
				}, [(z(!0), B(R, null, L(r.value, (e) => (z(), B("optgroup", {
					key: e.label,
					label: e.label
				}, [(z(!0), B(R, null, L(e.subjects, (e) => (z(), B("option", {
					key: e.id,
					value: e.id
				}, j(e.label), 9, Uu))), 128))], 8, Hu))), 128)), n.value.kind === "var" && !r.value.some((e) => e.subjects.some((e) => e.id === i.value)) ? (z(), B("option", {
					key: 0,
					value: i.value
				}, j(n.value.path), 9, Wu)) : W("", !0)], 40, Vu),
				a.value.length ? (z(), B("select", {
					key: 0,
					class: "input bare rule-target grow",
					value: o.value,
					onChange: p[1] ||= (e) => function(e) {
						let r = n.value, i = r.path.split(".")[0];
						n.value = Il(t.preset, r, `${i}.${e}`);
					}(e.target.value)
				}, [(z(!0), B(R, null, L(a.value, (e) => (z(), B("option", {
					key: String(e.value),
					value: e.value
				}, j(e.label), 9, Ku))), 128)), a.value.some((e) => String(e.value) === o.value) ? W("", !0) : (z(), B("option", {
					key: 0,
					value: o.value,
					disabled: ""
				}, j(o.value), 9, qu))], 40, Gu)) : (z(), B("span", Ju)),
				U(Q, {
					icon: N(cZ),
					label: N(q)("um.removeRule"),
					small: "",
					align: "end",
					onClick: p[2] ||= (t) => e.$emit("remove")
				}, null, 8, ["icon", "label"])
			]),
			n.value.kind === "keyword" ? (z(), B("div", Yu, [H("div", Xu, [
				U(Yo, {
					modelValue: g.value,
					"onUpdate:modelValue": p[3] ||= (e) => g.value = e,
					class: "rule-scope",
					options: _.value
				}, null, 8, ["modelValue", "options"]),
				n.value.target === "recent" ? (z(), B("label", Zu, [H("input", {
					class: "input depth",
					type: "number",
					min: "1",
					max: "50",
					value: n.value.depth ?? N(3),
					onChange: p[4] ||= (e) => d({ depth: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })
				}, null, 40, Qu), vu(" " + j(N(q)("um.kw.messages")), 1)])) : W("", !0),
				H("select", {
					class: "input bare rule-op",
					value: n.value.op,
					onChange: p[5] ||= (e) => d({ op: e.target.value })
				}, [H("option", Dd, j(N(q)("um.kw.any")), 1), H("option", Od, j(N(q)("um.kw.none")), 1)], 40, $u)
			]), H("div", kd, [U(Ru, {
				class: "grow",
				"model-value": n.value.words,
				literal: n.value.regex,
				mono: n.value.regex,
				"remove-label": N(q)("common.delete"),
				placeholder: n.value.regex ? N(q)("um.kw.regexPlaceholder") : N(q)("um.kw.placeholder"),
				"onUpdate:modelValue": p[6] ||= (e) => d({ words: e })
			}, null, 8, [
				"model-value",
				"literal",
				"mono",
				"remove-label",
				"placeholder"
			]), U(Q, {
				icon: N(dX),
				label: N(q)("um.kw.regex"),
				active: n.value.regex,
				align: "end",
				onClick: p[7] ||= (e) => d({ regex: !n.value.regex || void 0 })
			}, null, 8, [
				"icon",
				"label",
				"active"
			])])])) : n.value.kind === "expr" ? (z(), B("div", Ad, [H("input", {
				class: "input mono",
				value: n.value.source,
				spellcheck: "false",
				placeholder: "params.language == \"English\"",
				onInput: p[8] ||= (e) => n.value = {
					kind: "expr",
					source: e.target.value
				}
			}, null, 40, jd)])) : s.value ? (z(), B("div", Md, [s.value.kind === "bool" || s.value.kind === "list" ? (z(), V(Yo, {
				key: 0,
				"model-value": n.value.op,
				options: m.value,
				"onUpdate:modelValue": p[9] ||= (e) => u({ op: e })
			}, null, 8, ["model-value", "options"])) : s.value.kind === "enum" ? (z(), B(R, { key: 1 }, [H("select", {
				class: "input bare rule-op",
				value: n.value.op,
				onChange: p[10] ||= (e) => u({ op: e.target.value })
			}, [(z(!0), B(R, null, L(h.value, (e) => (z(), B("option", {
				key: e.value,
				value: e.value
			}, j(e.label), 9, Pd))), 128))], 40, Nd), H("div", Fd, [(z(!0), B(R, null, L(s.value.options, (e) => (z(), B("button", {
				key: String(e.value),
				type: "button",
				class: A(["chip", { on: f.value.includes(String(e.value)) }]),
				"aria-pressed": f.value.includes(String(e.value)),
				onClick: (t) => function(e) {
					let t = n.value.value, r = Array.isArray(t) ? [...t] : [], i = r.findIndex((t) => String(t) === String(e));
					i >= 0 ? r.splice(i, 1) : r.push(e), u({ value: r });
				}(e.value)
			}, j(e.label), 11, Id))), 128))])], 64)) : (z(), B("div", Ld, [H("select", {
				class: "input rule-cmp",
				value: n.value.op,
				onChange: p[11] ||= (e) => u({ op: e.target.value })
			}, [(z(!0), B(R, null, L(h.value, (e) => (z(), B("option", {
				key: e.value,
				value: e.value
			}, j(e.label), 9, zd))), 128))], 40, Rd), s.value.kind === "number" ? (z(), B("input", {
				key: 0,
				class: "input grow",
				type: "number",
				value: n.value.value,
				onChange: p[12] ||= (e) => u({ value: Number(e.target.value) })
			}, null, 40, Bd)) : (z(), B(R, { key: 1 }, [H("input", {
				class: "input grow",
				list: s.value.suggestions?.length ? l : void 0,
				value: n.value.value,
				onInput: p[13] ||= (e) => u({ value: e.target.value })
			}, null, 40, Vd), s.value.suggestions?.length ? (z(), B("datalist", {
				key: 0,
				id: l
			}, [(z(!0), B(R, null, L(s.value.suggestions, (e) => (z(), B("option", {
				key: e,
				value: e
			}, null, 8, Hd))), 128))])) : W("", !0)], 64))]))])) : W("", !0),
			c.value ? (z(), B("div", Ud, j(c.value), 1)) : W("", !0)
		]));
	}
}), Gd = { class: "trigger" }, Kd = {
	key: 1,
	class: "always faint small"
}, qd = {
	key: 0,
	class: "rule-join xs faint"
}, Jd = { class: "btn ghost add picker" }, Yd = ["aria-label"], Xd = ["label"], Zd = ["value"], Qd = /* @__PURE__ */ I({
	__name: "TriggerEditor",
	props: /*@__PURE__*/ fc({ preset: {} }, {
		modelValue: { required: !0 },
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = e, n = _c(e, "modelValue"), r = G(() => kl(t.preset)), i = /* @__PURE__ */ M(null), a = G(() => [{
			value: "all",
			label: q("um.match.all")
		}, {
			value: "any",
			label: q("um.match.any")
		}]), o = (e, t) => {
			n.value.rules.splice(e, 1, t);
		}, s = (e) => {
			n.value.rules.splice(e, 1);
		};
		return (c, l) => (z(), B("div", Gd, [
			n.value.rules.length > 1 ? (z(), V(Yo, {
				key: 0,
				modelValue: n.value.match,
				"onUpdate:modelValue": l[0] ||= (e) => n.value.match = e,
				options: a.value
			}, null, 8, ["modelValue", "options"])) : W("", !0),
			n.value.rules.length ? W("", !0) : (z(), B("div", Kd, j(N(q)("um.always")), 1)),
			(z(!0), B(R, null, L(n.value.rules, (t, r) => (z(), B(R, { key: r }, [r > 0 ? (z(), B("div", qd, j(n.value.match === "any" ? N(q)("um.match.anyJoin") : N(q)("um.match.allJoin")), 1)) : W("", !0), U(Wd, {
				"model-value": t,
				preset: e.preset,
				"onUpdate:modelValue": (e) => o(r, e),
				onRemove: (e) => s(r)
			}, null, 8, [
				"model-value",
				"preset",
				"onUpdate:modelValue",
				"onRemove"
			])], 64))), 128)),
			H("label", Jd, [
				U(N(sX)),
				vu(j(N(q)("um.addRule")) + " ", 1),
				H("select", {
					ref_key: "picker",
					ref: i,
					"aria-label": N(q)("um.addRule"),
					onChange: l[1] ||= (e) => function(e) {
						e && (n.value.rules.push(Fl(t.preset, e)), i.value && (i.value.value = ""));
					}(e.target.value)
				}, [l[2] ||= H("option", {
					value: "",
					disabled: "",
					selected: "",
					hidden: ""
				}, null, -1), (z(!0), B(R, null, L(r.value, (e) => (z(), B("optgroup", {
					key: e.label,
					label: e.label
				}, [(z(!0), B(R, null, L(e.subjects, (e) => (z(), B("option", {
					key: e.id,
					value: e.id
				}, j(e.label), 9, Zd))), 128))], 8, Xd))), 128))], 40, Yd)
			])
		]));
	}
}), $d = { class: "um-entry-head" }, Df = { class: "um-var-label grow ellipsis" }, Of = {
	key: 0,
	class: "um-warn xs"
}, kf = ["placeholder"], Af = [
	"value",
	"placeholder",
	"onInput"
], jf = { class: "um-var-pair-head" }, Mf = [
	"onUpdate:modelValue",
	"list",
	"placeholder",
	"onChange"
], Nf = [
	"value",
	"placeholder",
	"onInput"
], Pf = ["id"], Ff = ["value"], If = /* @__PURE__ */ I({
	__name: "VarUpdateEditor",
	props: {
		preset: {},
		update: {}
	},
	emits: ["remove"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = G(() => i3(n.preset, n.update.var)), a = G(() => i.value?.type !== n.update.type), o = G(() => i.value ? bb(n.preset, "vars", i.value.id, "label", i.value.label ?? i.value.id) : n.update.var), s = G(() => i.value && bb(n.preset, "vars", i.value.id, "description", i.value.description ?? "") || void 0), c = G(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of n.preset.modules) for (let r of t.vars ?? []) if (r.var === n.update.var && r.type === "dict") for (let t of r.items) t.value !== null && !e.has(t.key) && e.set(t.key, t.value);
			return e;
		}), l = G(() => `ap-bv-${n.update.var}`);
		function u(e, t, r) {
			n.update.type === "list" && (n.update.items[e] = function(e, t) {
				return t ? e : {
					text: e,
					enabled: !1
				};
			}(t, r));
		}
		function d() {
			let e = n.update;
			e.type === "list" ? e.items.push("") : e.type === "dict" && e.items.push({
				key: "",
				value: ""
			});
		}
		return (t, n) => (z(), B("div", { class: A(["um-entry", {
			lost: a.value,
			off: !N(f4)(e.update)
		}]) }, [
			H("div", $d, [
				U(Ka, {
					"model-value": N(f4)(e.update),
					label: N(q)("panel.enabled"),
					"onUpdate:modelValue": n[0] ||= (t) => N(m4)(e.update, t)
				}, null, 8, ["model-value", "label"]),
				H("span", Df, j(o.value), 1),
				U(Be, {
					text: s.value,
					align: "end"
				}, null, 8, ["text"]),
				U(Q, {
					icon: N(cZ),
					label: N(q)("um.removeEntry"),
					small: "",
					align: "end",
					onClick: n[1] ||= (e) => r("remove")
				}, null, 8, ["icon", "label"])
			]),
			a.value ? (z(), B("div", Of, [U(N(EX)), vu(j(N(q)("um.bv.lost")), 1)])) : W("", !0),
			e.update.type === "string" ? F((z(), B("textarea", {
				key: 1,
				"onUpdate:modelValue": n[2] ||= (t) => e.update.text = t,
				class: "input um-text",
				rows: "3",
				spellcheck: "false",
				placeholder: N(q)("um.bv.append")
			}, null, 8, kf)), [[em, e.update.text]]) : e.update.type === "list" ? (z(!0), B(R, { key: 2 }, L(e.update.items, (t, n) => (z(), B("div", {
				key: n,
				class: A(["um-var-row", { off: !N(f4)(t) }])
			}, [
				U(Ka, {
					"model-value": N(f4)(t),
					label: N(q)("panel.enabled"),
					small: "",
					"onUpdate:modelValue": (e) => u(n, N(p4)(t), e)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				]),
				H("textarea", {
					value: N(p4)(t),
					class: "input um-var-value",
					rows: "1",
					spellcheck: "false",
					placeholder: N(q)("um.bv.item"),
					onInput: (e) => u(n, e.target.value, N(f4)(t))
				}, null, 40, Af),
				U(Q, {
					icon: N(cZ),
					label: N(q)("um.removeEntry"),
					small: "",
					align: "end",
					onClick: (t) => e.update.items.splice(n, 1)
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				])
			], 2))), 128)) : (z(), B(R, { key: 3 }, [(z(!0), B(R, null, L(e.update.items, (t, n) => (z(), B("div", {
				key: n,
				class: A(["um-var-pair", { off: !N(f4)(t) }])
			}, [H("div", jf, [
				U(Ka, {
					"model-value": N(f4)(t),
					label: N(q)("panel.enabled"),
					small: "",
					"onUpdate:modelValue": (e) => N(m4)(t, e)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				]),
				F(H("input", {
					"onUpdate:modelValue": (e) => t.key = e,
					class: "input bare um-var-key",
					list: l.value,
					spellcheck: "false",
					placeholder: N(q)("um.bv.key"),
					onChange: (e) => function(e) {
						e.key = e.key.trim();
						let t = c.value.get(e.key);
						t !== void 0 && !e.value && (e.value = t);
					}(t)
				}, null, 40, Mf), [[em, t.key]]),
				U(Q, {
					icon: N(cZ),
					label: N(q)("um.removeEntry"),
					small: "",
					align: "end",
					onClick: (t) => e.update.items.splice(n, 1)
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				])
			]), H("textarea", {
				value: t.value ?? "",
				class: "input um-var-value",
				rows: "1",
				spellcheck: "false",
				placeholder: c.value.has(t.key.trim()) ? N(q)("um.bv.removes") : N(q)("um.bv.value"),
				onInput: (e) => t.value = e.target.value
			}, null, 40, Nf)], 2))), 128)), H("datalist", { id: l.value }, [(z(!0), B(R, null, L(c.value, ([e]) => (z(), B("option", {
				key: e,
				value: e
			}, null, 8, Ff))), 128))], 8, Pf)], 64)),
			e.update.type === "string" ? W("", !0) : (z(), B("button", {
				key: 4,
				type: "button",
				class: "btn ghost add um-var-add",
				onClick: d
			}, [U(N(sX)), vu(j(e.update.type === "dict" ? N(q)("um.bv.addKey") : N(q)("um.bv.addItem")), 1)]))
		], 2));
	}
}), Lf = { class: "um-editor" }, Rf = { class: "um-head" }, zf = ["placeholder", "aria-label"], Bf = { class: "um-entry-head" }, Vf = ["onUpdate:modelValue", "aria-label"], Hf = ["value"], Uf = ["value"], Wf = [
	"value",
	"aria-label",
	"onChange"
], Gf = ["value"], Kf = {
	key: 0,
	class: "um-warn xs"
}, qf = ["onUpdate:modelValue", "placeholder"], Jf = {
	key: 1,
	class: "rule-error xs pre"
}, Yf = {
	key: 0,
	class: "btn ghost add picker"
}, Xf = ["aria-label"], Zf = ["value"], Qf = { class: "um-foot" }, $f = ["title"], Dp = ["title"], Op = ["title"], kp = { class: "ellipsis" }, Ap = ["value", "aria-label"], jp = { value: "" }, Mp = ["value"], Np = ["title"], Pp = /* @__PURE__ */ I({
	__name: "UserModuleEditor",
	props: {
		preset: {},
		module: {}
	},
	emits: ["close", "open"],
	setup(e, { emit: t }) {
		let n = e, r = t;
		bo(() => n.module, Y, { deep: !0 });
		let i = /* @__PURE__ */ M(null);
		Cs(() => {
			n.module.entries.some((e) => e.text) || eo(() => i.value?.select());
		});
		let a = G(() => n.preset.insertionPoints.map((e) => ({
			id: e.id,
			label: bb(n.preset, "insertionPoints", e.id, "label", e.label),
			description: bb(n.preset, "insertionPoints", e.id, "description", e.description ?? "") || void 0
		}))), o = (e) => a.value.find((t) => t.id === e.point), s = (e) => !r3(n.preset, e.point), c = [
			"",
			"system",
			"user",
			"assistant"
		], l = (e) => rv(e.text).errors, u = (e) => l(e).map((e) => e.line ? q("um.lineError", {
			line: e.line,
			message: e.message
		}) : e.message).join("\n");
		function d() {
			let e = new Set(n.module.entries.map((e) => e.point)), t = dS(n.preset, n.module);
			t.point = n.preset.insertionPoints.find((t) => !e.has(t.id))?.id ?? t.point, n.module.entries.push(t);
		}
		let f = (e) => n.module.entries.splice(e, 1), p = G(() => n.preset.vars.map((e) => ({
			id: e.id,
			label: bb(n.preset, "vars", e.id, "label", e.label ?? e.id)
		}))), m = G(() => p.value.filter((e) => !n.module.vars.some((t) => t.var === e.id))), h = /* @__PURE__ */ M(null);
		function g(e) {
			let t = n.preset.vars.find((t) => t.id === e);
			if (h.value && (h.value.value = ""), !t) return;
			let r = t.type === "string" ? {
				var: e,
				type: "string",
				text: ""
			} : t.type === "list" ? {
				var: e,
				type: "list",
				items: [""]
			} : {
				var: e,
				type: "dict",
				items: [{
					key: "",
					value: ""
				}]
			};
			n.module.vars.push(r);
		}
		let _ = /* @__PURE__ */ M(!1);
		function v() {
			_.value ? (function(e, t) {
				aS(e, rS(e).filter((e) => e.id !== t), iS(e));
			}(n.preset, n.module.id), r("close")) : (_.value = !0, setTimeout(() => _.value = !1, 3e3));
		}
		function y() {
			let e = mS(n.preset, n.module.id, (e) => q("um.copyName", { name: e }));
			e && r("open", e.id);
		}
		let b = G(() => iS(n.preset)), x = (e) => gS(n.preset, n.module.id, e || null, 1e400), S = () => EB(`${n.preset.id}.${tV(n.module.name)}.ap-modules.json`, xS(n.preset, [n.module.id]));
		return (t, n) => (z(), B("div", Lf, [
			H("header", Rf, [
				U(Q, {
					icon: N(yq),
					label: N(q)("um.back"),
					align: "start",
					onClick: n[0] ||= (e) => r("close")
				}, null, 8, ["icon", "label"]),
				F(H("input", {
					ref_key: "nameInput",
					ref: i,
					"onUpdate:modelValue": n[1] ||= (t) => e.module.name = t,
					class: "input bare um-name grow",
					placeholder: N(q)("um.untitled"),
					"aria-label": N(q)("um.name")
				}, null, 8, zf), [[em, e.module.name]]),
				U(Ka, {
					"model-value": e.module.enabled,
					label: N(q)("panel.enabled"),
					"onUpdate:modelValue": n[2] ||= (t) => N(hS)(e.preset, e.module.id, t)
				}, null, 8, ["model-value", "label"])
			]),
			U(Ue, {
				title: N(q)("um.content"),
				help: N(q)("um.content.help")
			}, {
				default: P(() => [(z(!0), B(R, null, L(e.module.entries, (t, n) => (z(), B("div", {
					key: t.id,
					class: A(["um-entry", {
						lost: s(t),
						off: !N(f4)(t)
					}])
				}, [
					H("div", Bf, [
						U(Ka, {
							"model-value": N(f4)(t),
							label: N(q)("panel.enabled"),
							"onUpdate:modelValue": (e) => N(m4)(t, e)
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						]),
						F(H("select", {
							"onUpdate:modelValue": (e) => t.point = e,
							class: "input bare grow",
							"aria-label": N(q)("um.point")
						}, [(z(!0), B(R, null, L(a.value, (e) => (z(), B("option", {
							key: e.id,
							value: e.id
						}, j(e.label), 9, Hf))), 128)), s(t) ? (z(), B("option", {
							key: 0,
							value: t.point,
							disabled: ""
						}, j(N(q)("um.pointMissing", { id: t.point })), 9, Uf)) : W("", !0)], 8, Vf), [[rm, t.point]]),
						U(Be, {
							text: o(t)?.description,
							align: "end"
						}, null, 8, ["text"]),
						H("select", {
							class: "input bare um-role",
							value: t.role ?? "",
							"aria-label": N(q)("um.role"),
							onChange: (e) => function(e, t) {
								t ? e.role = t : delete e.role;
							}(t, e.target.value)
						}, [(z(), B(R, null, L(c, (e) => H("option", {
							key: e,
							value: e
						}, j(N(q)(`um.role.${e || "merge"}`)), 9, Gf)), 64))], 40, Wf),
						e.module.entries.length > 1 || e.module.vars.length ? (z(), V(Q, {
							key: 0,
							icon: N(cZ),
							label: N(q)("um.removeEntry"),
							small: "",
							align: "end",
							onClick: (e) => f(n)
						}, null, 8, [
							"icon",
							"label",
							"onClick"
						])) : W("", !0)
					]),
					s(t) ? (z(), B("div", Kf, [U(N(EX)), vu(j(N(q)("um.pointLost")), 1)])) : W("", !0),
					F(H("textarea", {
						"onUpdate:modelValue": (e) => t.text = e,
						class: "input um-text",
						rows: "4",
						spellcheck: "false",
						placeholder: N(q)("um.text.placeholder")
					}, null, 8, qf), [[em, t.text]]),
					l(t).length ? (z(), B("div", Jf, j(u(t)), 1)) : W("", !0)
				], 2))), 128)), a.value.length ? (z(), B("button", {
					key: 0,
					type: "button",
					class: "btn ghost add",
					onClick: d
				}, [U(N(sX)), vu(j(N(q)("um.addEntry")), 1)])) : W("", !0)]),
				_: 1
			}, 8, ["title", "help"]),
			p.value.length || e.module.vars.length ? (z(), V(Ue, {
				key: 0,
				title: N(q)("um.bv"),
				help: N(q)("um.bv.help")
			}, {
				default: P(() => [(z(!0), B(R, null, L(e.module.vars, (t, n) => (z(), V(If, {
					key: t.var,
					preset: e.preset,
					update: t,
					onRemove: (t) => e.module.vars.splice(n, 1)
				}, null, 8, [
					"preset",
					"update",
					"onRemove"
				]))), 128)), m.value.length ? (z(), B("label", Yf, [
					U(N(sX)),
					vu(j(N(q)("um.bv.add")) + " ", 1),
					H("select", {
						ref_key: "varPicker",
						ref: h,
						"aria-label": N(q)("um.bv.add"),
						onChange: n[3] ||= (e) => g(e.target.value)
					}, [n[6] ||= H("option", {
						value: "",
						disabled: "",
						selected: "",
						hidden: ""
					}, null, -1), (z(!0), B(R, null, L(m.value, (e) => (z(), B("option", {
						key: e.id,
						value: e.id
					}, j(e.label), 9, Zf))), 128))], 40, Xf)
				])) : W("", !0)]),
				_: 1
			}, 8, ["title", "help"])) : W("", !0),
			U(Ue, {
				title: N(q)("um.trigger"),
				help: N(q)("um.trigger.help")
			}, {
				default: P(() => [U(Qd, {
					modelValue: e.module.trigger,
					"onUpdate:modelValue": n[4] ||= (t) => e.module.trigger = t,
					preset: e.preset
				}, null, 8, ["modelValue", "preset"])]),
				_: 1
			}, 8, ["title", "help"]),
			H("footer", Qf, [
				H("button", {
					type: "button",
					class: "btn ghost",
					title: N(q)("um.export"),
					onClick: S
				}, [U(N(SJ)), H("span", null, j(N(q)("um.export")), 1)], 8, $f),
				H("button", {
					type: "button",
					class: "btn ghost",
					title: N(q)("um.duplicate"),
					onClick: y
				}, [U(N(vJ)), H("span", null, j(N(q)("um.duplicate")), 1)], 8, Dp),
				b.value.length ? (z(), B("label", {
					key: 0,
					class: "btn ghost picker um-move",
					title: N(q)("um.grp.moveTo")
				}, [
					U(N(aY)),
					H("span", kp, j(b.value.find((t) => t.id === e.module.group)?.name || N(q)("um.grp.none")), 1),
					H("select", {
						value: e.module.group ?? "",
						"aria-label": N(q)("um.grp.moveTo"),
						onChange: n[5] ||= (e) => x(e.target.value)
					}, [H("option", jp, j(N(q)("um.grp.none")), 1), (z(!0), B(R, null, L(b.value, (e) => (z(), B("option", {
						key: e.id,
						value: e.id
					}, j(e.name || N(q)("um.grp.untitled")), 9, Mp))), 128))], 40, Ap)
				], 8, Op)) : W("", !0),
				n[7] ||= H("span", { class: "grow" }, null, -1),
				H("button", {
					type: "button",
					class: A(["btn ghost danger", { armed: _.value }]),
					title: N(q)("common.delete"),
					onClick: v
				}, [U(N(TX)), H("span", null, j(_.value ? N(q)("um.confirmDelete") : N(q)("common.delete")), 1)], 10, Np)
			])
		]));
	}
}), Fp = {
	key: 0,
	class: "module-row"
}, Ip = { class: "grow" }, Lp = { class: "ellipsis" }, Rp = ["aria-label"], zp = ["aria-checked", "onClick"], Bp = { class: "grow" }, Vp = { class: "grow" }, Hp = { class: "ellipsis" }, Up = {
	key: 0,
	class: "empty"
}, Wp = /* @__PURE__ */ I({
	__name: "ModulesTab",
	setup(e) {
		let { preset: t, config: n, update: r } = Wo(), i = G(() => t.value && n.value ? Ey(t.value, n.value) : {}), a = G(() => {
			let e = t.value;
			if (!e) return [];
			let n = e.modules.filter((e) => e.toggle === "user");
			return [...new Set(n.map((e) => e.group ?? ""))].filter((t) => (e.groups[t]?.tab ?? "modules") === "modules").map((t) => {
				let r = e.groups[t], i = n.filter((e) => (e.group ?? "") === t), a = [...new Set(i.filter((e) => e.exclusive).map((e) => e.exclusive))], o = i.filter((e) => !e.exclusive), s = a.length === 1 && !o.length, c = a.map((n) => {
					let r = wy(e, n), a = n === t && (!r || s);
					return {
						key: n,
						label: a ? void 0 : bb(e, "groups", n, "label", e.groups[n]?.label ?? n),
						help: a || n === t ? void 0 : bb(e, "groups", n, "description", e.groups[n]?.description ?? "") || void 0,
						optional: r,
						modules: i.filter((e) => e.exclusive === n)
					};
				});
				return {
					id: t,
					order: r?.order ?? 999,
					label: t ? bb(e, "groups", t, "label", r?.label ?? t) : q("modules.other"),
					help: t && bb(e, "groups", t, "description", r?.description ?? "") || void 0,
					header: c.find((e) => !e.label && e.optional),
					sets: c,
					toggles: o
				};
			}).sort((e, t) => e.order - t.order);
		}), o = (e) => bb(t.value, "modules", e.id, "name", e.name), s = (e) => bb(t.value, "modules", e.id, "description", e.description ?? "") || void 0, c = (e) => e.modules.find((e) => i.value[e.id])?.id ?? null;
		function l(e, t) {
			r((n) => {
				for (let r of e.modules) n.modules[r.id] = r.id === t;
			});
		}
		function u(e, t) {
			r((n) => {
				n.modules[e.id] = t;
			});
		}
		let d = /* @__PURE__ */ new Map(), f = (e) => `${t.value?.id}:${e.key}`;
		function p(e, t) {
			d.set(f(e), t), l(e, t);
		}
		function m(e, t) {
			let n = c(e);
			if (!t) {
				n && d.set(f(e), n), l(e, null);
				return;
			}
			let r = d.get(f(e)), i = e.modules.find((e) => e.id === r) ?? e.modules.find((e) => e.default) ?? e.modules[0];
			i && l(e, i.id);
		}
		let h = /* @__PURE__ */ M(null), g = /* @__PURE__ */ M(null), _ = G(() => t.value && h.value ? rS(t.value).find((e) => e.id === h.value) : void 0), v = 0, y = () => g.value?.closest(".panel-body");
		function b(e) {
			h.value || (v = y()?.scrollTop ?? 0), h.value = e, eo(() => y()?.scrollTo({ top: 0 }));
		}
		function x() {
			h.value = null, eo(() => y()?.scrollTo({ top: v }));
		}
		return bo(() => t.value?.id, () => {
			h.value = null;
		}), (e, r) => !N(t) || !N(n) ? (z(), V(Ko, { key: 0 })) : _.value ? (z(), B("div", {
			key: 1,
			ref_key: "root",
			ref: g,
			class: "col tab-col"
		}, [(z(), V(Pp, {
			key: _.value.id,
			preset: N(t),
			module: _.value,
			onClose: x,
			onOpen: b
		}, null, 8, ["preset", "module"]))], 512)) : (z(), B("div", {
			key: 2,
			ref_key: "root",
			ref: g,
			class: "col tab-col"
		}, [
			U(Pu, {
				preset: N(t),
				onOpen: b
			}, null, 8, ["preset"]),
			(z(!0), B(R, null, L(a.value, (e) => (z(), V(Ue, {
				key: e.id,
				title: e.label,
				help: e.help
			}, ic({
				default: P(() => [(z(!0), B(R, null, L(e.sets, (t) => (z(), B(R, { key: t.key }, [t.label ? (z(), B("div", Fp, [H("span", Ip, [H("span", Lp, j(t.label), 1), U(Be, {
					text: t.help,
					align: "start"
				}, null, 8, ["text"])]), t.optional ? (z(), V(Ka, {
					key: 0,
					"model-value": c(t) !== null,
					label: t.label,
					"onUpdate:modelValue": (e) => m(t, e)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				])) : W("", !0)])) : W("", !0), !t.optional || c(t) ? (z(), B("div", {
					key: 1,
					class: A(["choice-list", { nested: t.label }]),
					role: "radiogroup",
					"aria-label": t.label ?? e.label
				}, [(z(!0), B(R, null, L(t.modules, (e) => (z(), B("button", {
					key: e.id,
					type: "button",
					role: "radio",
					class: A(["choice", { on: c(t) === e.id }]),
					"aria-checked": c(t) === e.id,
					onClick: (n) => p(t, e.id)
				}, [
					r[0] ||= H("span", { class: "radio" }, null, -1),
					H("span", Bp, j(o(e)), 1),
					U(Be, {
						text: s(e),
						align: "end"
					}, null, 8, ["text"])
				], 10, zp))), 128))], 10, Rp)) : W("", !0)], 64))), 128)), (z(!0), B(R, null, L(e.toggles, (e) => (z(), B("div", {
					key: e.id,
					class: "module-row"
				}, [H("span", Vp, [H("span", Hp, j(o(e)), 1), U(Be, {
					text: s(e),
					align: "start"
				}, null, 8, ["text"])]), U(Ka, {
					"model-value": i.value[e.id],
					label: o(e),
					"onUpdate:modelValue": (t) => u(e, t)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				])]))), 128))]),
				_: 2
			}, [e.header ? {
				name: "actions",
				fn: P(() => [U(Ka, {
					"model-value": c(e.header) !== null,
					label: e.label,
					"onUpdate:modelValue": (t) => m(e.header, t)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				])]),
				key: "0"
			} : void 0]), 1032, ["title", "help"]))), 128)),
			a.value.length ? W("", !0) : (z(), B("div", Up, j(N(q)("modules.none")), 1))
		], 512));
	}
}), Gp = ["value", "onChange"], Kp = ["value"], qp = {
	key: 2,
	class: "unit"
}, Jp = [
	"min",
	"max",
	"value",
	"placeholder",
	"onChange"
], Yp = {
	key: 0,
	class: "small muted"
}, Xp = [
	"list",
	"value",
	"placeholder",
	"onChange"
], Zp = ["id"], Qp = ["value"], $p = /* @__PURE__ */ I({
	__name: "WritingTab",
	setup(e) {
		let { preset: t, config: n, update: r } = Wo(), i = G(() => {
			let e = t.value;
			return e ? [...new Set(e.params.map((e) => e.group ?? ""))].map((t) => ({
				id: t,
				order: e.groups[t]?.order ?? 999,
				label: t ? bb(e, "groups", t, "label", e.groups[t]?.label ?? t) : q("writing.params"),
				help: t && bb(e, "groups", t, "description", e.groups[t]?.description ?? "") || void 0,
				params: e.params.filter((e) => (e.group ?? "") === t)
			})).sort((e, t) => e.order - t.order) : [];
		}), a = (e) => bb(t.value, "params", e.id, "label", e.label), o = (e) => bb(t.value, "params", e.id, "description", e.description ?? "") || void 0, s = (e, n, r) => yb(t.value)?.params?.[e.id]?.options?.[String(n)] ?? r ?? String(n), c = (e) => Ev(e, n.value?.params[e.id]), l = (e, t) => r((n) => {
			n.params[e.id] = e.type === "number" ? Number(t) || 0 : t;
		}), u = (e) => c(e), d = (e, t) => r((n) => {
			n.params[e.id] = [...t];
		}), f = (e) => `ap-param-${e.id}`;
		return (e, r) => !N(t) || !N(n) ? (z(), V(Ko, { key: 0 })) : (z(!0), B(R, { key: 1 }, L(i.value, (e) => (z(), V(Ue, {
			key: e.id,
			title: e.label,
			help: e.help,
			icon: N(vX)
		}, {
			default: P(() => [(z(!0), B(R, null, L(e.params, (e) => (z(), V($, {
				key: e.id,
				label: a(e),
				help: o(e)
			}, {
				default: P(() => [e.type === "select" ? (z(), B("select", {
					key: 0,
					class: "input",
					value: c(e),
					onChange: (t) => l(e, t.target.value)
				}, [(z(!0), B(R, null, L(e.options, (t) => (z(), B("option", {
					key: String(t.value),
					value: t.value
				}, j(s(e, t.value, t.label)), 9, Kp))), 128))], 40, Gp)) : e.type === "list" ? (z(), V(Ru, {
					key: 1,
					literal: "",
					"model-value": u(e),
					"remove-label": N(q)("common.delete"),
					placeholder: N(q)("writing.listPlaceholder"),
					"onUpdate:modelValue": (t) => d(e, t)
				}, null, 8, [
					"model-value",
					"remove-label",
					"placeholder",
					"onUpdate:modelValue"
				])) : e.type === "number" ? (z(), B("div", qp, [H("input", {
					class: "input",
					type: "number",
					min: e.min,
					max: e.max,
					value: c(e),
					placeholder: e.unset,
					onChange: (t) => l(e, t.target.value)
				}, null, 40, Jp), e.unit ? (z(), B("span", Yp, j(e.unit), 1)) : W("", !0)])) : (z(), B(R, { key: 3 }, [H("input", {
					class: "input",
					list: e.options?.length ? f(e) : void 0,
					value: c(e),
					placeholder: e.unset,
					onChange: (t) => l(e, t.target.value)
				}, null, 40, Xp), e.options?.length ? (z(), B("datalist", {
					key: 0,
					id: f(e)
				}, [(z(!0), B(R, null, L(e.options, (t) => (z(), B("option", {
					key: String(t.value),
					value: t.value
				}, j(s(e, t.value, t.label)), 9, Qp))), 128))], 8, Zp)) : W("", !0)], 64))]),
				_: 2
			}, 1032, ["label", "help"]))), 128))]),
			_: 2
		}, 1032, [
			"title",
			"help",
			"icon"
		]))), 128));
	}
}), Dm = { class: "kv" }, Om = {
	key: 0,
	class: "kv-row"
}, km = { class: "kv-key ellipsis" }, Am = { class: "kv-value pre small" }, jm = {
	key: 0,
	class: "kv-actions"
}, Mm = {
	key: 1,
	class: "kv-edit col"
}, Nm = ["placeholder"], Pm = ["placeholder"], Fm = { class: "row end" }, Im = {
	key: 0,
	class: "kv-edit col"
}, Lm = ["placeholder"], Rm = ["placeholder"], zm = { class: "row end" }, Bm = {
	key: 1,
	class: "faint small kv-empty"
}, Vm = /* @__PURE__ */ I({
	__name: "KvEditor",
	props: {
		entries: {},
		readonly: { type: Boolean },
		keyPlaceholder: {},
		valuePlaceholder: {}
	},
	emits: ["set", "remove"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M(null), a = /* @__PURE__ */ M(""), o = /* @__PURE__ */ M("");
		function s(e) {
			i.value = e ?? "", a.value = e ?? "", o.value = e ? n.entries[e] ?? "" : "";
		}
		function c() {
			let e = a.value.trim();
			e && (i.value && i.value !== e && r("remove", i.value), r("set", e, o.value), i.value = null);
		}
		return (t, n) => (z(), B("div", Dm, [
			(z(!0), B(R, null, L(e.entries, (t, l) => (z(), B(R, { key: l }, [i.value === l ? (z(), B("div", Mm, [
				F(H("input", {
					"onUpdate:modelValue": n[0] ||= (e) => a.value = e,
					class: "input",
					placeholder: e.keyPlaceholder ?? N(q)("memory.key")
				}, null, 8, Nm), [[em, a.value]]),
				F(H("textarea", {
					"onUpdate:modelValue": n[1] ||= (e) => o.value = e,
					class: "input",
					rows: "3",
					placeholder: e.valuePlaceholder ?? N(q)("memory.content")
				}, null, 8, Pm), [[em, o.value]]),
				H("div", Fm, [U(Q, {
					icon: N(cZ),
					label: N(q)("common.cancel"),
					onClick: n[2] ||= (e) => i.value = null
				}, null, 8, ["icon", "label"]), U(Q, {
					icon: N(eJ),
					label: N(q)("common.save"),
					active: "",
					onClick: c
				}, null, 8, ["icon", "label"])])
			])) : (z(), B("div", Om, [
				H("div", km, j(l), 1),
				H("div", Am, j(t), 1),
				e.readonly ? W("", !0) : (z(), B("div", jm, [U(Q, {
					icon: N(aX),
					label: N(q)("common.edit"),
					small: "",
					align: "end",
					onClick: (e) => s(String(l))
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				]), U(Q, {
					icon: N(TX),
					label: N(q)("common.delete"),
					small: "",
					danger: "",
					align: "end",
					onClick: (e) => r("remove", String(l))
				}, null, 8, [
					"icon",
					"label",
					"onClick"
				])]))
			]))], 64))), 128)),
			i.value === "" ? (z(), B("div", Im, [
				F(H("input", {
					"onUpdate:modelValue": n[3] ||= (e) => a.value = e,
					class: "input",
					placeholder: e.keyPlaceholder ?? N(q)("memory.key")
				}, null, 8, Lm), [[em, a.value]]),
				F(H("textarea", {
					"onUpdate:modelValue": n[4] ||= (e) => o.value = e,
					class: "input",
					rows: "3",
					placeholder: e.valuePlaceholder ?? N(q)("memory.content")
				}, null, 8, Rm), [[em, o.value]]),
				H("div", zm, [U(Q, {
					icon: N(cZ),
					label: N(q)("common.cancel"),
					onClick: n[5] ||= (e) => i.value = null
				}, null, 8, ["icon", "label"]), U(Q, {
					icon: N(eJ),
					label: N(q)("common.save"),
					active: "",
					onClick: c
				}, null, 8, ["icon", "label"])])
			])) : W("", !0),
			!Object.keys(e.entries).length && i.value === null ? (z(), B("div", Bm, j(N(q)("memory.empty")), 1)) : W("", !0),
			!e.readonly && i.value === null ? (z(), B("button", {
				key: 2,
				type: "button",
				class: "btn ghost add",
				onClick: n[6] ||= (e) => s(null)
			}, [U(N(sX)), vu(j(N(q)("common.add")), 1)])) : W("", !0)
		]));
	}
}), Hm = {
	key: 1,
	class: "faint small"
}, Um = {
	key: 0,
	class: "badge neutral"
}, Wm = ["placeholder"], Gm = {
	key: 1,
	class: "faint small"
}, Km = /* @__PURE__ */ I({
	__name: "MemoryTab",
	setup(t) {
		let { preset: n } = Wo(), r = G(() => n.value ? r5(n.value) : null), i = G(() => (bP.chatRev, !(!e().chatMetadata || e().characterId === void 0 && !e().groupId))), a = () => pK.value ? gT() : void 0, o = G(() => (bP.chatRev, i.value ? vx(1e400, a()) : {})), s = G(() => r.value ? xx(r.value) : {}), c = G(() => (bP.chatRev, i.value ? yx(1e400, a()) : null));
		async function l(e, t) {
			await bx({
				type: "memory.replace",
				key: e,
				content: t,
				source: "user"
			}), xP();
		}
		async function u(e) {
			await bx({
				type: "memory.delete",
				key: e,
				source: "user"
			}), xP();
		}
		let d = (e, t) => r.value && Sx(r.value, "replace", e, t, "user"), f = (e) => r.value && Sx(r.value, "delete", e, void 0, "user"), p = /* @__PURE__ */ M("");
		bo(c, (e) => {
			p.value = e?.text ?? "";
		}, { immediate: !0 });
		let m = G(() => p.value !== (c.value?.text ?? ""));
		async function h() {
			await bx({
				type: "recap.set",
				text: p.value,
				coversUpTo: c.value?.coversUpTo ?? e().chat.length - 1,
				source: "user"
			}), xP();
		}
		return (e, t) => !N(n) || !r.value ? (z(), V(Ko, { key: 0 })) : (z(), B(R, { key: 1 }, [
			U(Ue, {
				title: N(q)("memory.chat"),
				icon: N(SY),
				help: N(q)("memory.chat.hint")
			}, {
				default: P(() => [i.value ? (z(), V(Vm, {
					key: 0,
					entries: o.value,
					onSet: l,
					onRemove: u
				}, null, 8, ["entries"])) : (z(), B("div", Hm, j(N(q)("memory.noChat")), 1))]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			U(Ue, {
				title: N(q)("memory.global"),
				icon: N(lY),
				help: N(q)("memory.global.hint")
			}, {
				actions: P(() => [U(Q, {
					icon: N(eZ),
					label: N(q)("common.undo"),
					small: "",
					align: "end",
					disabled: !N(Cx)(r.value),
					onClick: t[0] ||= (e) => N(Tx)(r.value)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), U(Q, {
					icon: N(lX),
					label: N(q)("common.redo"),
					small: "",
					align: "end",
					disabled: !N(wx)(r.value),
					onClick: t[1] ||= (e) => N(Ex)(r.value)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])]),
				default: P(() => [U(Vm, {
					entries: s.value,
					onSet: d,
					onRemove: f
				}, null, 8, ["entries"])]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			U(Ue, {
				title: N(q)("memory.recap"),
				icon: N(mX),
				help: N(q)("memory.recap.hint")
			}, {
				actions: P(() => [c.value ? (z(), B("span", Um, "#0–" + j(c.value.coversUpTo), 1)) : W("", !0), i.value ? (z(), V(Q, {
					key: 1,
					icon: N(eJ),
					label: N(q)("common.save"),
					small: "",
					align: "end",
					disabled: !m.value,
					active: "",
					onClick: h
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])) : W("", !0)]),
				default: P(() => [i.value ? F((z(), B("textarea", {
					key: 0,
					"onUpdate:modelValue": t[2] ||= (e) => p.value = e,
					class: "input",
					rows: "6",
					placeholder: N(q)("memory.recap.empty")
				}, null, 8, Wm)), [[em, p.value]]) : (z(), B("div", Gm, j(N(q)("memory.noChat")), 1))]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			])
		], 64));
	}
}), qm = /img:[A-Za-z0-9-]+/g, Jm = 6e5;
async function Ym(t, n) {
	let r = await T(t, {
		method: "POST",
		headers: e().getRequestHeaders(),
		body: JSON.stringify(n)
	});
	if (!r.ok) throw Error(`${t}: HTTP ${r.status}`);
	return r.text();
}
var Xm = (e, t) => {
	for (let n of e.matchAll(qm)) t.add(n[0]);
};
function Zm(e, t) {
	let n = JSON.parse(e);
	if (!Array.isArray(n)) throw Error(`${t}: unreadable chat`);
	return e;
}
async function Qm(t) {
	let n = /* @__PURE__ */ new Set();
	Xm(JSON.stringify(e().chat ?? []), n);
	let r = [], i = JSON.parse(await Ym("/api/characters/all", {}));
	for (let e of i) {
		if (!e.avatar) continue;
		let t = JSON.parse(await Ym("/api/characters/chats", {
			avatar_url: e.avatar,
			simple: !0
		}));
		if (Array.isArray(t)) for (let i of t) {
			let t = String(i.file_name ?? "").replace(/\.jsonl$/, "");
			t && r.push(async () => Xm(Zm(await Ym("/api/chats/get", {
				ch_name: e.name,
				file_name: t,
				avatar_url: e.avatar
			}), t), n));
		}
	}
	let a = JSON.parse(await Ym("/api/groups/all", {}));
	for (let e of a) for (let t of e.chats ?? []) r.push(async () => Xm(Zm(await Ym("/api/chats/group/get", { id: t }), t), n));
	let o = 0;
	t?.({
		done: o,
		total: r.length
	});
	for (let e of r) await e(), t?.({
		done: ++o,
		total: r.length
	});
	return n;
}
async function $m(e) {
	let t = await Qm(e), n = (await SM("img:")).length, r = await CM("img:", t, Jm);
	return {
		removed: r,
		kept: n - r
	};
}
// src/ui/panel/tabs/DebugTab.vue?vue&type=script&setup=true&lang.ts
var Dh = { class: "row tight xs muted" }, Oh = { class: "row" }, kh = {
	key: 0,
	class: "xs text-danger"
}, Ah = { class: "row wrap xs muted" }, jh = { class: "badge neutral" }, Mh = {
	key: 0,
	class: "badge neutral"
}, Nh = { class: "badge neutral" }, Ph = {
	key: 1,
	class: "badge warn"
}, Fh = ["title"], Ih = ["title"], Lh = {
	key: 0,
	class: "row wrap xs muted"
}, Rh = { class: "grow" }, zh = { key: 0 }, Bh = ["onClick"], Vh = { class: "grow mono" }, Hh = { class: "xs muted" }, Uh = { class: "row xs muted" }, Wh = { class: "badge neutral" }, Gh = { class: "pre mono scroll" }, Kh = {
	key: 0,
	class: "xs faint region-msg"
}, qh = { key: 1 }, Jh = ["onClick"], Yh = { class: "grow mono" }, Xh = { class: "xs muted" }, Zh = {
	key: 0,
	class: "region-msg"
}, Qh = { class: "pre mono scroll" }, $h = {
	key: 0,
	class: "xs faint"
}, Dg = {
	key: 2,
	class: "xs text-warning"
}, Og = {
	key: 1,
	class: "faint small"
}, kg = ["onClick"], Ag = { class: "mono grow ellipsis" }, jg = {
	key: 0,
	class: "badge warn"
}, Mg = { class: "xs muted" }, Ng = { class: "xs muted" }, Pg = { class: "row xs muted" }, Fg = { class: "grow" }, Ig = { class: "mono scroll" }, Lg = { class: "row xs muted" }, Rg = { class: "grow" }, zg = { class: "mono scroll" }, Bg = {
	key: 0,
	class: "faint small"
}, Vg = { class: "row xs" }, Hg = { class: "badge neutral" }, Ug = { class: "muted" }, Wg = { class: "mono scroll" }, Gg = {
	key: 0,
	class: "faint small"
}, Kg = { class: "row" }, qg = ["disabled"], Jg = {
	key: 0,
	class: "xs muted"
}, Yg = {
	key: 1,
	class: "xs muted"
}, Xg = {
	key: 2,
	class: "xs text-danger"
}, Zg = { class: "row xs" }, Qg = { class: "badge neutral" }, $g = {
	key: 0,
	class: "badge neutral"
}, D_ = { class: "grow muted" }, O_ = { class: "small" }, k_ = {
	key: 0,
	class: "faint small"
}, A_ = { class: "xs faint mono build" }, j_ = /* @__PURE__ */ I({
	__name: "DebugTab",
	setup(t) {
		let n = G(() => wS.log.find((e) => e.kind === "assembly")?.data), r = G(() => wS.log.find((e) => e.kind === "assembly" && e.data.cache)?.data?.cache ?? void 0), i = /* @__PURE__ */ yi(/* @__PURE__ */ new Set()), a = (e) => i.has(e) ? i.delete(e) : i.add(e), o = /* @__PURE__ */ yi({});
		bo(n, async (t) => {
			if (t) for (let n of t.regions) {
				let r = n.messages.map((e) => e.content).join("\n"), i = `${t.genId}:${n.id}`;
				if (o[i] === void 0 && r) try {
					o[i] = await e().getTokenCountAsync(r);
				} catch {}
			}
		}, { immediate: !0 });
		let s = /* @__PURE__ */ M(null), c = (e) => typeof e == "string" ? function(e) {
			try {
				return JSON.stringify(JSON.parse(e), null, 2);
			} catch {
				return e;
			}
		}(e) : JSON.stringify(e, null, 2), l = (e) => new Date(e).toLocaleTimeString(), u = (e) => navigator.clipboard?.writeText(c(e)), d = (e) => {
			let t = e;
			if (!t) return "";
			let n = t.prompt_tokens ?? t.input_tokens ?? t.promptTokenCount, r = t.completion_tokens ?? t.output_tokens ?? t.candidatesTokenCount;
			if (n === void 0 && r === void 0) return "";
			let i = e.prompt_tokens_details?.cached_tokens ?? t.prompt_cache_hit_tokens ?? t.cache_read_input_tokens ?? t.cachedContentTokenCount;
			return `${n ?? "?"} → ${r ?? "?"}` + (i ? ` · ${q("debug.cached", { n: i })}` : "");
		}, f = (e) => [
			q("debug.cache.stats", {
				sticky: e.sticky,
				fresh: e.fresh
			}),
			e.postponed ? q("debug.cache.postponed", {
				n: e.postponed,
				d: e.deferred,
				max: e.maxDeferredTurns || "∞"
			}) : "",
			e.unmatched ? q("debug.cache.unmatched", { n: e.unmatched }) : ""
		].filter(Boolean).join(" · "), p = G({
			get: () => J().dev.enabled,
			set: (e) => {
				J().dev.enabled = e, Y();
			}
		}), m = G({
			get: () => J().dev.url,
			set: (e) => {
				J().dev.url = e.trim(), Y();
			}
		}), h = G(() => wS.log.filter((e) => e.kind !== "assembly")), g = G(() => {
			bP.chatRev;
			let t = [], n = e().chat ?? [];
			for (let e = 0; e < n.length; e++) {
				for (let n of tI(e)) n.orphan && t.push({
					mesId: e,
					quote: n.quote,
					comment: n.comment
				});
				for (let n of sI(e)) n.orphan && t.push({
					mesId: e,
					quote: n.quote,
					comment: n.character,
					speech: !0
				});
			}
			return t;
		}), _ = G(() => !!(CP.value?.image || sM().image.connections.length)), v = /* @__PURE__ */ M({ running: !1 });
		async function y() {
			if (!v.value.running && await S(`<p>${x(q("debug.images.confirm"))}</p>`, q("common.delete"), q("common.cancel"))) {
				v.value = { running: !0 };
				try {
					let e = await $m((e) => {
						v.value = {
							running: !0,
							progress: e
						};
					});
					v.value = {
						running: !1,
						result: q("debug.images.done", {
							removed: e.removed,
							kept: e.kept
						})
					};
				} catch (e) {
					v.value = {
						running: !1,
						error: q("debug.images.failed", { error: e instanceof Error ? e.message : String(e) })
					};
				}
			}
		}
		return (e, t) => (z(), B(R, null, [
			U(Ue, {
				title: N(q)("debug.dev"),
				icon: N(hX),
				help: N(q)("debug.dev.hint")
			}, {
				actions: P(() => [H("span", Dh, [H("span", { class: A(["dot status-dot", N(lV).status]) }, null, 2), vu(j(N(q)(`debug.dev.${N(lV).status}`)), 1)])]),
				default: P(() => [U($, { label: N(q)("debug.dev.url") }, {
					default: P(() => [H("div", Oh, [F(H("input", {
						"onUpdate:modelValue": t[0] ||= (e) => m.value = e,
						class: "input grow",
						type: "url",
						placeholder: "http://localhost:4747"
					}, null, 512), [[
						em,
						m.value,
						void 0,
						{ lazy: !0 }
					]]), U(Ka, {
						modelValue: p.value,
						"onUpdate:modelValue": t[1] ||= (e) => p.value = e,
						label: N(q)("debug.dev")
					}, null, 8, ["modelValue", "label"])])]),
					_: 1
				}, 8, ["label"]), N(lV).error ? (z(), B("span", kh, j(N(lV).error), 1)) : W("", !0)]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			U(Ue, {
				title: N(q)("debug.assembly"),
				icon: N(rY),
				collapsible: ""
			}, {
				default: P(() => [n.value ? (z(), B(R, { key: 0 }, [
					H("div", Ah, [
						H("span", jh, j(N(q)(`transport.${n.value.transport}`)), 1),
						n.value.workflow ? (z(), B("span", Mh, j(n.value.workflow), 1)) : W("", !0),
						H("span", Nh, j(n.value.origin), 1),
						n.value.dryRun ? (z(), B("span", Ph, "dry run")) : W("", !0),
						n.value.input ? (z(), B("span", {
							key: 2,
							class: "badge neutral",
							title: n.value.input.shaped ? `${n.value.input.chars} ch` : void 0
						}, j(N(q)(n.value.input.shaped ? `debug.input.${n.value.input.mode}` : "debug.input.none")), 9, Fh)) : W("", !0),
						n.value.storyline ? (z(), B("span", {
							key: 3,
							class: "badge neutral",
							title: n.value.storyline.groups.join(" → ") + (n.value.storyline.hidden ? ` · −${n.value.storyline.hidden}` : "")
						}, j(n.value.storyline.main ? N(q)("storylines.main") : n.value.storyline.name) + j(n.value.storyline.if ? " · if" : "") + j(n.value.storyline.new ? " · new" : "") + j(n.value.storyline.frozen ? " · frozen" : ""), 9, Ih)) : W("", !0),
						t[3] ||= H("span", { class: "grow" }, null, -1),
						vu(j(l(n.value.at)), 1)
					]),
					r.value ? (z(), B("div", Lh, [
						H("span", { class: A(["badge", r.value.reason ? "warn" : "neutral"]) }, j(r.value.reason ? N(q)(`debug.cache.flush.${r.value.reason}`) : N(q)("debug.cache.kept")), 3),
						H("span", Rh, j(f(r.value)), 1),
						r.value === n.value.cache ? W("", !0) : (z(), B("span", zh, j(l(r.value.at)), 1))
					])) : W("", !0),
					H("div", null, [(z(!0), B(R, null, L(n.value.regions, (e) => (z(), B("div", {
						key: e.id,
						class: "region"
					}, [H("div", {
						class: "region-head",
						onClick: (t) => a(e.id)
					}, [
						U(N(rJ), { class: A(["faint caret", { open: i.has(e.id) }]) }, null, 8, ["class"]),
						H("span", Vh, j(e.id), 1),
						H("span", Hh, j(e.messages.length) + " · " + j(o[`${n.value.genId}:${e.id}`] ?? e.messages.reduce((e, t) => e + t.chars, 0)) + j(o[`${n.value.genId}:${e.id}`] === void 0 ? " ch" : " tok"), 1)
					], 8, Bh), i.has(e.id) ? (z(), B(R, { key: 0 }, [(z(!0), B(R, null, L(e.messages, (e, t) => (z(), B("div", {
						key: t,
						class: "region-msg"
					}, [H("div", Uh, [H("span", Wh, j(e.role), 1), vu(j(e.chars) + " ch", 1)]), H("div", Gh, j(e.content), 1)]))), 128)), e.messages.length ? W("", !0) : (z(), B("div", Kh, j(N(q)("debug.emptyRegion")), 1))], 64)) : W("", !0)]))), 128))]),
					n.value.vars?.length ? (z(), B("div", qh, [(z(!0), B(R, null, L(n.value.vars, (e) => (z(), B("div", {
						key: e.id,
						class: "region"
					}, [H("div", {
						class: "region-head",
						onClick: (t) => a(`var:${e.id}`)
					}, [
						U(N(rJ), { class: A(["faint caret", { open: i.has(`var:${e.id}`) }]) }, null, 8, ["class"]),
						H("span", Yh, j(e.id), 1),
						H("span", Xh, j(e.text.length) + " ch", 1)
					], 8, Jh), i.has(`var:${e.id}`) ? (z(), B("div", Zh, [H("div", Qh, j(e.text), 1), e.text ? W("", !0) : (z(), B("div", $h, j(N(q)("debug.emptyRegion")), 1))])) : W("", !0)]))), 128))])) : W("", !0),
					n.value.warnings.length ? (z(), B("div", Dg, j(n.value.warnings.join(" · ")), 1)) : W("", !0)
				], 64)) : (z(), B("div", Og, j(N(q)("debug.noAssembly")), 1))]),
				_: 1
			}, 8, ["title", "icon"]),
			U(Ue, {
				title: N(q)("debug.requests"),
				icon: N(gJ),
				collapsible: ""
			}, {
				default: P(() => [(z(!0), B(R, null, L(N(wS).requests, (e, t) => (z(), B("div", {
					key: `${e.genId}:${e.step}:${e.at}`,
					class: "req"
				}, [H("div", {
					class: "row small clickable",
					onClick: (e) => s.value = s.value === t ? null : t
				}, [
					H("span", Ag, j(e.genId) + " · #" + j(e.step), 1),
					e.error ? (z(), B("span", jg, j(N(q)("debug.error")), 1)) : W("", !0),
					H("span", Mg, j(d(e.usage)), 1),
					H("span", Ng, j(e.durationMs === void 0 ? "…" : `${(e.durationMs / 1e3).toFixed(1)}s`), 1)
				], 8, kg), s.value === t ? (z(), B(R, { key: 0 }, [
					H("div", Pg, [H("span", Fg, j(N(q)("debug.request")), 1), U(Q, {
						icon: N(yJ),
						label: N(q)("common.copy"),
						small: "",
						align: "end",
						onClick: (t) => u(e.request)
					}, null, 8, [
						"icon",
						"label",
						"onClick"
					])]),
					H("pre", Ig, j(c(e.request)), 1),
					H("div", Lg, [H("span", Rg, j(N(q)("debug.response")), 1), U(Q, {
						icon: N(yJ),
						label: N(q)("common.copy"),
						small: "",
						align: "end",
						onClick: (t) => u(e.response ?? e.error ?? "")
					}, null, 8, [
						"icon",
						"label",
						"onClick"
					])]),
					H("pre", zg, j(e.error ?? c(e.response ?? "")), 1)
				], 64)) : W("", !0)]))), 128)), N(wS).requests.length ? W("", !0) : (z(), B("div", Bg, j(N(q)("debug.noRequests")), 1))]),
				_: 1
			}, 8, ["title", "icon"]),
			U(Ue, {
				title: N(q)("debug.log"),
				icon: N(mX),
				collapsible: "",
				open: !1
			}, {
				actions: P(() => [U(Q, {
					icon: N(TX),
					label: N(q)("common.clear"),
					small: "",
					align: "end",
					onClick: t[2] ||= (e) => N(wS).log.splice(0)
				}, null, 8, ["icon", "label"])]),
				default: P(() => [(z(!0), B(R, null, L(h.value, (e, n) => (z(), B("div", {
					key: n,
					class: "req"
				}, [H("div", Vg, [
					H("span", Hg, j(e.kind), 1),
					t[4] ||= H("span", { class: "grow" }, null, -1),
					H("span", Ug, j(l(e.at)), 1)
				]), H("pre", Wg, j(c(e.data)), 1)]))), 128)), h.value.length ? W("", !0) : (z(), B("div", Gg, j(N(q)("debug.noLog")), 1))]),
				_: 1
			}, 8, ["title", "icon"]),
			_.value ? (z(), V(Ue, {
				key: 0,
				title: N(q)("debug.images"),
				icon: N(dY),
				help: N(q)("debug.images.hint"),
				collapsible: "",
				open: !1
			}, {
				default: P(() => [H("div", Kg, [H("button", {
					type: "button",
					class: "btn",
					disabled: v.value.running,
					onClick: y
				}, [U(N(TX)), vu(j(N(q)("debug.images.clean")), 1)], 8, qg), v.value.running ? (z(), B("span", Jg, j(v.value.progress ? N(q)("debug.images.scanning", {
					done: v.value.progress.done,
					total: v.value.progress.total
				}) : "…"), 1)) : v.value.result ? (z(), B("span", Yg, j(v.value.result), 1)) : v.value.error ? (z(), B("span", Xg, j(v.value.error), 1)) : W("", !0)])]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			])) : W("", !0),
			U(Ue, {
				title: N(q)("debug.annotations"),
				icon: N(CY),
				help: N(q)("debug.annotations.hint"),
				collapsible: "",
				open: !1
			}, {
				default: P(() => [(z(!0), B(R, null, L(g.value, (e, t) => (z(), B("div", {
					key: t,
					class: "req"
				}, [H("div", Zg, [
					H("span", Qg, "#" + j(e.mesId), 1),
					e.speech ? (z(), B("span", $g, j(N(q)("debug.orphanSpeech")), 1)) : W("", !0),
					H("span", D_, "“" + j(e.quote) + "”", 1)
				]), H("div", O_, j(e.comment), 1)]))), 128)), g.value.length ? W("", !0) : (z(), B("div", k_, j(N(q)("debug.noOrphans")), 1))]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"help"
			]),
			H("div", A_, "Advanced Preset " + j(N("1.13.0")) + " · " + j(N("030c58dcaf842167")), 1)
		], 64));
	}
}), M_ = {
	key: 1,
	class: "empty"
}, N_ = { class: "row storylines-head" }, P_ = { class: "xs muted grow" }, F_ = ["aria-expanded", "onClick"], I_ = { class: "card-title grow ellipsis" }, L_ = ["title", "aria-label"], R_ = {
	key: 1,
	class: "badge warn"
}, z_ = { class: "xs faint" }, B_ = {
	key: 0,
	class: "card-body col"
}, V_ = ["aria-label"], H_ = {
	key: 1,
	class: "faint small"
}, U_ = {
	key: 2,
	class: "storyline-floors"
}, W_ = ["title", "onClick"], G_ = { class: "badge neutral mono" }, K_ = { class: "xs muted" }, q_ = { class: "grow ellipsis" }, J_ = /* @__PURE__ */ I({
	__name: "StorylinesTab",
	setup(t) {
		let { preset: n } = Wo(), r = G(() => (bP.chatRev, !(!e().chatMetadata || e().characterId === void 0 && !e().groupId))), i = G(() => Object.values(n.value?.structures ?? {}).find((e) => e.kind === "synopsis")?.id), a = G(() => r.value && n.value?.storylines ? yK(i.value) : []), o = /* @__PURE__ */ M(/* @__PURE__ */ new Set()), s = (e) => {
			let t = new Set(o.value);
			t.has(e) ? t.delete(e) : t.add(e), o.value = t;
		};
		bo(() => bP.storylineFocus, (e) => {
			e !== null && (o.value = /* @__PURE__ */ new Set([...o.value, e]), bP.storylineFocus = null);
		}, { immediate: !0 });
		let c = (e) => e.main ? e.name ? q("storylines.mainNamed", { name: e.name }) : q("storylines.main") : e.name || q("storylines.unnamed"), l = () => {
			xP(), cq();
		};
		async function u(e) {
			await vT(e.key, !e.if), l();
		}
		async function d(e) {
			await xT(e.key, !e.hidden), l();
		}
		async function f(e) {
			await Sj(e.key) && l();
		}
		async function p(e) {
			let t = await C(`<h3>${x(e.main && !e.name ? q("storylines.nameMain") : q("storylines.renameTitle", { name: c(e) }))}</h3>${e.main ? `<p>${x(q("storylines.nameMain.hint"))}</p>` : ""}`, e.name, q("common.save"), q("common.cancel"));
			if (t === null) return;
			let n = t.trim();
			if (!my(n)) return w("warning", q("storylines.invalidName"), q("app.name"));
			let r = await bT(e.key, n);
			if (r === "taken") return w("warning", q("storylines.nameTaken", { name: n }), q("app.name"));
			if (r === "invalid") return w("warning", q("storylines.invalidName"), q("app.name"));
			r !== "unchanged" && (!e.main && o.value.has(e.key) && (o.value = new Set([...o.value].map((t) => t === e.key ? n : t))), l());
		}
		return (e, t) => N(n) ? r.value ? (z(), B(R, { key: 2 }, [H("div", N_, [H("span", P_, j(N(q)("storylines.count", { n: a.value.length })), 1), U(Be, {
			text: N(q)("storylines.help"),
			align: "end"
		}, null, 8, ["text"])]), (z(!0), B(R, null, L(a.value, (e) => (z(), B("section", {
			key: e.key,
			class: A(["card storyline-card", {
				current: e.current,
				hidden: e.hidden
			}])
		}, [H("header", {
			class: "card-head clickable",
			"aria-expanded": o.value.has(e.key),
			onClick: (t) => s(e.key)
		}, [
			(z(), V(tc(e.main ? N(bJ) : e.if ? N(xX) : N(sY)), {
				class: "section-icon",
				"aria-hidden": "true"
			})),
			H("span", I_, j(c(e)), 1),
			e.current ? (z(), B("span", {
				key: 0,
				class: "storyline-dot",
				title: N(q)("storylines.current"),
				"aria-label": N(q)("storylines.current")
			}, null, 8, L_)) : W("", !0),
			e.if ? (z(), B("span", R_, "if")) : W("", !0),
			e.hidden ? (z(), V(N(wJ), {
				key: 2,
				class: "storyline-flag",
				"aria-label": N(q)("storylines.hidden")
			}, null, 8, ["aria-label"])) : W("", !0),
			H("span", z_, j(N(q)("storylines.floors", { n: e.floors.length })), 1),
			U(N(tJ), {
				class: A(["chevron", { flipped: o.value.has(e.key) }]),
				"aria-hidden": "true"
			}, null, 8, ["class"])
		], 8, F_), o.value.has(e.key) ? (z(), B("div", B_, [e.pending ? W("", !0) : (z(), B("div", {
			key: 0,
			class: A(["storyline-toolbar", { solo: e.main }]),
			role: "toolbar",
			"aria-label": c(e)
		}, [
			e.main ? W("", !0) : (z(), B(R, { key: 0 }, [
				U(Q, {
					icon: N(xX),
					label: N(q)("storylines.ifLine.toggle"),
					pressed: e.if,
					small: "",
					onClick: (t) => u(e)
				}, null, 8, [
					"icon",
					"label",
					"pressed",
					"onClick"
				]),
				U(Q, {
					icon: e.hidden ? N(wJ) : N(TJ),
					label: N(q)("storylines.visible.toggle"),
					pressed: !e.hidden,
					small: "",
					onClick: (t) => d(e)
				}, null, 8, [
					"icon",
					"label",
					"pressed",
					"onClick"
				]),
				t[0] ||= H("span", {
					class: "storyline-toolbar-sep",
					"aria-hidden": "true"
				}, null, -1)
			], 64)),
			U(Q, {
				icon: N(iX),
				label: e.main && !e.name ? N(q)("storylines.nameMain") : N(q)("common.rename"),
				small: "",
				onClick: (t) => p(e)
			}, null, 8, [
				"icon",
				"label",
				"onClick"
			]),
			e.main ? W("", !0) : (z(), V(Q, {
				key: 1,
				icon: N(bJ),
				label: N(q)("storylines.makeMain"),
				small: "",
				onClick: (t) => f(e)
			}, null, 8, [
				"icon",
				"label",
				"onClick"
			]))
		], 10, V_)), e.floors.length ? (z(), B("ul", U_, [(z(!0), B(R, null, L(e.floors, (e) => (z(), B("li", {
			key: e.index,
			class: "row tight small clickable",
			title: N(q)("storylines.jump"),
			onClick: (t) => N(bK)(e.index)
		}, [
			H("span", G_, "#" + j(e.index), 1),
			H("span", K_, j(e.user ? N(q)("storylines.user") : N(q)("storylines.narrator")), 1),
			H("span", q_, j(e.title || "…"), 1)
		], 8, W_))), 128))])) : (z(), B("div", H_, j(N(q)("storylines.empty")), 1))])) : W("", !0)], 2))), 128))], 64)) : (z(), B("div", M_, [U(N(sY), { "aria-hidden": "true" }), H("span", null, j(N(q)("memory.noChat")), 1)])) : (z(), V(Ko, { key: 0 }));
	}
}), Y_ = {
	key: 0,
	class: "row tight"
}, X_ = ["aria-label"], Z_ = {
	key: 1,
	class: "row tight"
}, Q_ = ["value", "aria-label"], $_ = ["label"], D1 = ["value"], O1 = {
	key: 1,
	class: "grow faint small"
}, k1 = /* @__PURE__ */ I({
	__name: "ConnectionBar",
	props: {
		connections: {},
		active: {},
		apiLabel: { type: Function }
	},
	emits: [
		"select",
		"add",
		"copy",
		"remove",
		"rename"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = G(() => {
			let e = [];
			for (let t of n.connections) {
				let n = e.find((e) => e.api === t.api);
				n ? n.items.push(t) : e.push({
					api: t.api,
					items: [t]
				});
			}
			return e;
		}), a = /* @__PURE__ */ M(!1), o = /* @__PURE__ */ M("");
		function s() {
			n.active && (o.value = n.active.name, a.value = !0);
		}
		function c() {
			let e = o.value.trim();
			e && n.active && r("rename", n.active, e), a.value = !1;
		}
		return (t, n) => a.value ? (z(), B("div", Y_, [
			F(H("input", {
				"onUpdate:modelValue": n[0] ||= (e) => o.value = e,
				class: "input grow",
				"aria-label": N(q)("common.rename"),
				onKeydown: [fm(c, ["enter"]), n[1] ||= fm((e) => a.value = !1, ["esc"])]
			}, null, 40, X_), [[em, o.value]]),
			U(Q, {
				icon: N(cZ),
				label: N(q)("common.cancel"),
				onClick: n[2] ||= (e) => a.value = !1
			}, null, 8, ["icon", "label"]),
			U(Q, {
				icon: N(eJ),
				label: N(q)("common.save"),
				active: "",
				onClick: c
			}, null, 8, ["icon", "label"])
		])) : (z(), B("div", Z_, [
			e.connections.length ? (z(), B("select", {
				key: 0,
				class: "input grow",
				value: e.active?.id,
				"aria-label": N(q)("media.connection"),
				onChange: n[3] ||= (e) => r("select", e.target.value)
			}, [(z(!0), B(R, null, L(i.value, (t) => (z(), B("optgroup", {
				key: t.api,
				label: e.apiLabel(t.api)
			}, [(z(!0), B(R, null, L(t.items, (e) => (z(), B("option", {
				key: e.id,
				value: e.id
			}, j(e.name), 9, D1))), 128))], 8, $_))), 128))], 40, Q_)) : (z(), B("span", O1, j(N(q)("media.noConnection")), 1)),
			U(Q, {
				icon: N(sX),
				label: N(q)("media.addConnection"),
				small: "",
				onClick: n[4] ||= (e) => r("add")
			}, null, 8, ["icon", "label"]),
			e.active ? (z(), B(R, { key: 2 }, [
				U(Q, {
					icon: N(yJ),
					label: N(q)("common.copy"),
					small: "",
					onClick: n[5] ||= (t) => r("copy", e.active)
				}, null, 8, ["icon", "label"]),
				U(Q, {
					icon: N(aX),
					label: N(q)("common.rename"),
					small: "",
					onClick: s
				}, null, 8, ["icon", "label"]),
				U(Q, {
					icon: N(TX),
					label: N(q)("common.delete"),
					small: "",
					danger: "",
					align: "end",
					onClick: n[6] ||= (t) => r("remove", e.active)
				}, null, 8, ["icon", "label"])
			], 64)) : W("", !0)
		]));
	}
}), A1 = /* @__PURE__ */ I({
	__name: "ScopeToggle",
	props: {
		modelValue: {},
		options: {}
	},
	emits: ["update:modelValue"],
	setup(e) {
		let t = e, n = G(() => Math.max(0, t.options.findIndex((e) => e.value === t.modelValue))), r = G(() => t.options[(n.value + 1) % t.options.length]), i = G(() => q("media.scope.toggle", {
			current: t.options[n.value]?.label ?? "",
			next: r.value?.label ?? ""
		}));
		return (t, n) => (z(), V(Q, {
			class: "scope-toggle",
			icon: e.modelValue ? N(rZ) : N(lY),
			active: !!e.modelValue,
			label: i.value,
			small: "",
			align: "end",
			onClick: n[0] ||= (e) => r.value && t.$emit("update:modelValue", r.value.value)
		}, null, 8, [
			"icon",
			"active",
			"label"
		]));
	}
}), j1 = { class: "media-advanced" }, M1 = ["aria-expanded"], N1 = {
	key: 0,
	class: "col"
}, P1 = ["placeholder"], F1 = {
	key: 0,
	class: "xs text-danger"
}, I1 = /* @__PURE__ */ I({
	__name: "AdvancedRequest",
	props: {
		connection: {},
		bodyPlaceholder: {}
	},
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ M(!1), a = /* @__PURE__ */ M(n.connection.body);
		bo(() => n.connection.id, () => {
			a.value = n.connection.body;
		});
		let o = G(() => function(e) {
			try {
				return gN({ body: e }), "";
			} catch (e) {
				return e instanceof Error ? e.message : String(e);
			}
		}(a.value));
		function s(e, t) {
			n.connection.headers = {
				...n.connection.headers,
				[e]: t
			}, r("changed");
		}
		function c(e) {
			let t = { ...n.connection.headers };
			delete t[e], n.connection.headers = t, r("changed");
		}
		function l() {
			o.value || (n.connection.body = a.value, r("changed"));
		}
		return (t, n) => (z(), B("div", j1, [H("button", {
			type: "button",
			class: "btn ghost sm-btn media-advanced-toggle",
			"aria-expanded": i.value,
			onClick: n[0] ||= (e) => i.value = !i.value
		}, [H("span", null, j(N(q)("media.advanced")), 1), U(N(tJ), { class: A(["chevron", { flipped: i.value }]) }, null, 8, ["class"])], 8, M1), i.value ? (z(), B("div", N1, [
			ac(t.$slots, "default"),
			U($, {
				label: N(q)("media.headers"),
				help: N(q)("media.headers.hint")
			}, {
				default: P(() => [U(Vm, {
					entries: e.connection.headers,
					"key-placeholder": N(q)("media.headers.name"),
					"value-placeholder": N(q)("media.headers.value"),
					onSet: s,
					onRemove: c
				}, null, 8, [
					"entries",
					"key-placeholder",
					"value-placeholder"
				])]),
				_: 1
			}, 8, ["label", "help"]),
			U($, {
				label: N(q)("media.body"),
				help: N(q)("media.body.hint")
			}, {
				default: P(() => [F(H("textarea", {
					"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
					class: "input mono",
					rows: "4",
					spellcheck: "false",
					placeholder: e.bodyPlaceholder ?? "{ }",
					onChange: l
				}, null, 40, P1), [[em, a.value]]), o.value ? (z(), B("span", F1, j(o.value), 1)) : W("", !0)]),
				_: 1
			}, 8, ["label", "help"])
		])) : W("", !0)]));
	}
}), L1 = ["value"], R1 = ["value"], z1 = ["value", "placeholder"], B1 = ["value"], V1 = [
	"list",
	"value",
	"placeholder"
], H1 = ["id"], U1 = ["value"], W1 = ["value", "placeholder"], G1 = ["value", "placeholder"], K1 = { class: "col media-refs" }, q1 = {
	key: 0,
	class: "media-ref-group-title ellipsis"
}, J1 = { class: "badge neutral mono" }, Y1 = [
	"value",
	"placeholder",
	"onChange"
], X1 = ["onClick"], Z1 = ["value"], Q1 = /* @__PURE__ */ I({
	__name: "ImageSettings",
	setup(e) {
		let t = G(() => sM().image), n = G(() => dM(t.value)), r = {
			openai: [
				"gpt-image-2.6-flare",
				"gpt-image-2.6-sunburst",
				"gpt-image-2.5-flare",
				"gpt-image-2.5-sunburst",
				"gpt-image-1"
			],
			gemini: [
				"gemini-nano-banana-2.1",
				"gemini-3.1-flash-image",
				"gemini-3-pro-image",
				"gemini-2.5-flash-image"
			],
			novelai: [
				"nai-diffusion-4-5-full",
				"nai-diffusion-4-5-curated",
				"nai-diffusion-4-full"
			],
			openrouter: [
				"google/gemini-nano-banana-2.1",
				"google/gemini-3.1-flash-image",
				"google/gemini-3-pro-image",
				"openai/gpt-image-2.6-flare",
				"openai/gpt-image-2",
				"bytedance-seed/seedream-5-0-pro",
				"black-forest-labs/flux-3-image",
				"qwen/qwen-image-3-pro",
				"x-ai/grok-imagine-image-2.0"
			]
		}, i = (e) => q(`media.api.${e}`), a = lg.map((e) => ({
			value: e,
			label: q(`media.image.promptType.${e}`),
			hint: q(`media.image.promptType.${e}.hint`)
		})), o = (e, n) => {
			t.value[e] = n, cM();
		};
		function s(e, t) {
			let r = n.value;
			r && (r[e] = t, cM());
		}
		function c() {
			let e = function(e, t) {
				let n = iM[e];
				return {
					id: lM(),
					name: t,
					api: e,
					baseUrl: n.baseUrl,
					apiKey: "",
					model: n.model,
					headers: {},
					body: "",
					promptType: n.promptType,
					style: "",
					negative: "",
					nsfwBlock: n.nsfwBlock,
					refs: []
				};
			}("openai", q("media.connection.default", { n: t.value.connections.length + 1 }));
			t.value.connections.push(e), t.value.active = e.id, cM();
		}
		function l(e) {
			let n = fM(e, q("media.connection.copyName", { name: e.name }));
			t.value.connections.push(n), t.value.active = n.id, cM();
		}
		function u(e) {
			t.value.connections = t.value.connections.filter((t) => t.id !== e.id), t.value.active === e.id && (t.value.active = t.value.connections[0]?.id ?? null), cM(), vP();
		}
		let d = (e) => {
			t.value.active = e, cM();
		}, f = (e, t) => {
			e.name = t, cM();
		}, p = (e) => {
			n.value && (uM(n.value, e), cM());
		}, m = G(() => (bP.chatRev, hP())), h = G(() => [{
			key: void 0,
			label: q("media.image.refs.global")
		}, ...m.value.map((e) => ({
			key: e.key,
			label: e.name
		}))]), g = G(() => h.value.map((e) => ({
			value: e.key ?? "",
			label: e.label
		}))), _ = G(() => h.value.map((e) => ({
			...e,
			refs: (n.value?.refs ?? []).filter((t) => t.card === e.key)
		}))), v = /* @__PURE__ */ M(null), y;
		function b(e) {
			y = e, v.value?.click();
		}
		async function x(e) {
			let t = n.value, r = y, i = [...e.target.files ?? []];
			if (e.target.value = "", t) {
				for (let e of i) {
					if (!e.type.startsWith("image/")) continue;
					let n = await vM(e, { prefix: "ref:" });
					t.refs.push({
						id: _P(t.refs),
						description: e.name.replace(/\.[^.]+$/, ""),
						blob: n,
						...r ? { card: r } : {}
					});
				}
				cM();
			}
		}
		function S(e, t) {
			t ? e.card = t : delete e.card, cM();
		}
		function C(e) {
			let r = n.value;
			r && (r.refs = r.refs.filter((t) => t !== e), cM(), t.value.connections.some((t) => t.refs.some((t) => t.blob === e.blob)) || xM(e.blob));
		}
		return (e, m) => (z(), V(Ue, {
			title: N(q)("media.image"),
			icon: N(mY)
		}, {
			actions: P(() => [U(Ka, {
				"model-value": t.value.enabled,
				label: N(q)("media.image"),
				"onUpdate:modelValue": m[0] ||= (e) => o("enabled", e)
			}, null, 8, ["model-value", "label"])]),
			default: P(() => [t.value.enabled ? (z(), B(R, { key: 0 }, [
				U($, {
					label: N(q)("media.auto"),
					help: N(q)("media.image.auto.hint"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						"model-value": t.value.auto,
						"onUpdate:modelValue": m[1] ||= (e) => o("auto", e)
					}, null, 8, ["model-value"])]),
					_: 1
				}, 8, ["label", "help"]),
				U(k1, {
					connections: t.value.connections,
					active: n.value,
					"api-label": i,
					onSelect: d,
					onAdd: c,
					onCopy: l,
					onRemove: u,
					onRename: f
				}, null, 8, ["connections", "active"]),
				n.value ? (z(), B("div", {
					key: n.value.id,
					class: "col media-conn"
				}, [
					U($, { label: N(q)("media.image.api") }, {
						default: P(() => [H("select", {
							class: "input",
							value: n.value.api,
							onChange: m[2] ||= (e) => p(e.target.value)
						}, [(z(!0), B(R, null, L(N(cg), (e) => (z(), B("option", {
							key: e,
							value: e
						}, j(i(e)), 9, R1))), 128))], 40, L1)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.baseUrl") }, {
						default: P(() => [H("input", {
							class: "input",
							value: n.value.baseUrl,
							placeholder: N(iM)[n.value.api].baseUrl,
							spellcheck: "false",
							onChange: m[3] ||= (e) => s("baseUrl", e.target.value.trim())
						}, null, 40, z1)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.apiKey") }, {
						default: P(() => [H("input", {
							class: "input",
							type: "password",
							autocomplete: "off",
							value: n.value.apiKey,
							onChange: m[4] ||= (e) => s("apiKey", e.target.value.trim())
						}, null, 40, B1)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.model") }, {
						default: P(() => [H("input", {
							class: "input",
							list: `ap-image-models-${n.value.api}`,
							value: n.value.model,
							placeholder: N(iM)[n.value.api].model,
							spellcheck: "false",
							onChange: m[5] ||= (e) => s("model", e.target.value.trim())
						}, null, 40, V1), H("datalist", { id: `ap-image-models-${n.value.api}` }, [(z(!0), B(R, null, L(r[n.value.api], (e) => (z(), B("option", {
							key: e,
							value: e
						}, null, 8, U1))), 128))], 8, H1)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.image.promptType") }, {
						default: P(() => [U(Yo, {
							"model-value": n.value.promptType,
							options: N(a),
							"onUpdate:modelValue": m[6] ||= (e) => s("promptType", e)
						}, null, 8, ["model-value", "options"])]),
						_: 1
					}, 8, ["label"]),
					U($, {
						label: N(q)("media.image.style"),
						help: N(q)("media.image.style.hint")
					}, {
						default: P(() => [H("textarea", {
							class: "input",
							rows: "2",
							value: n.value.style,
							placeholder: N(q)(n.value.promptType === "tags" ? "media.image.style.tags" : "media.image.style.nl"),
							onChange: m[7] ||= (e) => s("style", e.target.value)
						}, null, 40, W1)]),
						_: 1
					}, 8, ["label", "help"]),
					n.value.api === "novelai" ? (z(), V($, {
						key: 0,
						label: N(q)("media.image.negative")
					}, {
						default: P(() => [H("textarea", {
							class: "input",
							rows: "2",
							value: n.value.negative ?? "",
							placeholder: N(q)("media.image.negative.placeholder"),
							onChange: m[8] ||= (e) => s("negative", e.target.value)
						}, null, 40, G1)]),
						_: 1
					}, 8, ["label"])) : W("", !0),
					U($, {
						label: N(q)("media.image.nsfwBlock"),
						help: N(q)("media.image.nsfwBlock.hint"),
						inline: ""
					}, {
						default: P(() => [U(Ka, {
							"model-value": n.value.nsfwBlock,
							"onUpdate:modelValue": m[9] ||= (e) => s("nsfwBlock", e)
						}, null, 8, ["model-value"])]),
						_: 1
					}, 8, ["label", "help"]),
					N(aM)(n.value.api) ? (z(), V($, {
						key: 1,
						label: N(q)("media.image.refs"),
						help: N(q)("media.image.refs.hint")
					}, {
						default: P(() => [H("div", K1, [(z(!0), B(R, null, L(_.value, (e) => (z(), B("div", {
							key: e.key ?? "",
							class: "col media-ref-group"
						}, [
							_.value.length > 1 ? (z(), B("div", q1, j(e.label), 1)) : W("", !0),
							(z(!0), B(R, null, L(e.refs, (e) => (z(), B("div", {
								key: e.blob,
								class: "media-ref"
							}, [
								U(zr, {
									"blob-key": e.blob,
									class: "media-ref-thumb",
									alt: e.description
								}, null, 8, ["blob-key", "alt"]),
								H("span", J1, j(e.id), 1),
								H("input", {
									class: "input grow",
									value: e.description,
									placeholder: N(q)("media.image.refs.description"),
									onChange: (t) => {
										e.description = t.target.value, N(cM)();
									}
								}, null, 40, Y1),
								h.value.length > 1 ? (z(), V(A1, {
									key: 0,
									"model-value": e.card ?? "",
									options: g.value,
									"onUpdate:modelValue": (t) => S(e, t)
								}, null, 8, [
									"model-value",
									"options",
									"onUpdate:modelValue"
								])) : W("", !0),
								U(Q, {
									icon: N(TX),
									label: N(q)("common.delete"),
									small: "",
									danger: "",
									align: "end",
									onClick: (t) => C(e)
								}, null, 8, [
									"icon",
									"label",
									"onClick"
								])
							]))), 128)),
							H("button", {
								type: "button",
								class: "btn ghost add",
								onClick: (t) => b(e.key)
							}, [U(N(pY)), vu(j(N(q)("media.image.refs.add")), 1)], 8, X1)
						]))), 128)), H("input", {
							ref_key: "fileInput",
							ref: v,
							type: "file",
							accept: "image/*",
							multiple: "",
							hidden: "",
							onChange: x
						}, null, 544)])]),
						_: 1
					}, 8, ["label", "help"])) : W("", !0),
					U(I1, {
						connection: n.value,
						onChanged: m[11] ||= (e) => N(cM)()
					}, {
						default: P(() => [n.value.api === "gemini" ? (z(), V($, {
							key: 0,
							label: N(q)("media.image.geminiEndpoint")
						}, {
							default: P(() => [H("select", {
								class: "input",
								value: n.value.endpoint ?? "interactions",
								onChange: m[10] ||= (e) => s("endpoint", e.target.value)
							}, [...m[12] ||= [H("option", { value: "interactions" }, "Interactions", -1), H("option", { value: "generateContent" }, "generateContent", -1)]], 40, Z1)]),
							_: 1
						}, 8, ["label"])) : W("", !0)]),
						_: 1
					}, 8, ["connection"])
				])) : W("", !0)
			], 64)) : W("", !0)]),
			_: 1
		}, 8, ["title", "icon"]));
	}
});
function $1(e, t) {
	if (e.api === t) return;
	let n = gR(e.api)?.defaults, r = gR(t)?.defaults;
	e.baseUrl && e.baseUrl !== n?.baseUrl || (e.baseUrl = r?.baseUrl ?? ""), e.model && e.model !== n?.model || (e.model = r?.model ?? ""), e.api = t, e.narrator = null, e.bindings = e.bindings.map((e) => ({
		character: e.character,
		voice: null,
		...e.card ? { card: e.card } : {}
	}));
}
// src/ui/panel/media/SpeechSettings.vue?vue&type=script&setup=true&lang.ts
var D0 = ["value"], O0 = ["value"], k0 = ["value", "placeholder"], A0 = ["value"], j0 = [
	"list",
	"value",
	"placeholder"
], M0 = ["id"], N0 = ["value"], P0 = { class: "col" }, F0 = {
	key: 0,
	class: "media-ref-group-title ellipsis"
}, I0 = [
	"value",
	"placeholder",
	"onChange"
], L0 = ["onClick"], R0 = /* @__PURE__ */ I({
	__name: "SpeechSettings",
	setup(e) {
		let t = G(() => sM().speech), n = G(() => dM(t.value)), r = G(() => n.value ? _R(n.value) : void 0), i = (e) => q(`media.api.${e}`), a = (e, n) => {
			t.value[e] = n, cM();
		};
		function o(e, t) {
			let r = n.value;
			r && (r[e] = t, cM());
		}
		function s() {
			let e = function(e, t) {
				let n = gR(e)?.defaults;
				return {
					id: lM(),
					name: t,
					api: e,
					baseUrl: n?.baseUrl ?? "",
					apiKey: "",
					model: n?.model ?? "",
					headers: {},
					body: "",
					narrator: null,
					bindings: []
				};
			}("fish", q("media.connection.default", { n: t.value.connections.length + 1 }));
			t.value.connections.push(e), t.value.active = e.id, cM();
		}
		function c(e) {
			let n = fM(e, q("media.connection.copyName", { name: e.name }));
			t.value.connections.push(n), t.value.active = n.id, cM();
		}
		function l(e) {
			t.value.connections = t.value.connections.filter((t) => t.id !== e.id), t.value.active === e.id && (t.value.active = t.value.connections[0]?.id ?? null), cM(), uB();
		}
		let u = (e) => {
			t.value.active = e, cM();
		}, d = (e, t) => {
			e.name = t, cM();
		}, f = (e) => {
			n.value && ($1(n.value, e), cM(), uB());
		}, p = G(() => (bP.chatRev, hP())), m = G(() => {
			let e = n.value;
			return e ? [{
				card: "",
				name: q("media.speech.global")
			}, ...p.value.map((e) => ({
				card: e.key,
				name: e.name
			}))].map((t) => ({
				...t,
				bindings: e.bindings.filter((e) => (e.card ?? "") === t.card)
			})) : [];
		}), h = G(() => m.value.map((e) => ({
			value: e.card,
			label: e.name
		})));
		function g(e) {
			n.value?.bindings.push({
				character: "",
				voice: null,
				...e ? { card: e } : {}
			}), cM();
		}
		function _(e, t) {
			Object.assign(e, t), cM();
		}
		function v(e, t) {
			t ? e.card = t : delete e.card, cM();
		}
		function y(e) {
			let t = n.value;
			t && (t.bindings = t.bindings.filter((t) => t !== e), cM(), uB());
		}
		return (e, p) => (z(), V(Ue, {
			title: N(q)("media.speech"),
			icon: N(bq)
		}, {
			actions: P(() => [U(Ka, {
				"model-value": t.value.enabled,
				label: N(q)("media.speech"),
				"onUpdate:modelValue": p[0] ||= (e) => a("enabled", e)
			}, null, 8, ["model-value", "label"])]),
			default: P(() => [t.value.enabled ? (z(), B(R, { key: 0 }, [
				U($, {
					label: N(q)("media.auto"),
					help: N(q)("media.speech.auto.hint"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						"model-value": t.value.auto,
						"onUpdate:modelValue": p[1] ||= (e) => a("auto", e)
					}, null, 8, ["model-value"])]),
					_: 1
				}, 8, ["label", "help"]),
				U($, {
					label: N(q)("media.speech.narrator"),
					help: N(q)("media.speech.narrator.hint"),
					inline: ""
				}, {
					default: P(() => [U(Ka, {
						"model-value": t.value.narrator,
						"onUpdate:modelValue": p[2] ||= (e) => a("narrator", e)
					}, null, 8, ["model-value"])]),
					_: 1
				}, 8, ["label", "help"]),
				U(k1, {
					connections: t.value.connections,
					active: n.value,
					"api-label": i,
					onSelect: u,
					onAdd: s,
					onCopy: c,
					onRemove: l,
					onRename: d
				}, null, 8, ["connections", "active"]),
				n.value ? (z(), B("div", {
					key: n.value.id,
					class: "col media-conn"
				}, [
					U($, { label: N(q)("media.speech.api") }, {
						default: P(() => [H("select", {
							class: "input",
							value: n.value.api,
							onChange: p[3] ||= (e) => f(e.target.value)
						}, [(z(!0), B(R, null, L(N(dg), (e) => (z(), B("option", {
							key: e,
							value: e
						}, j(i(e)), 9, O0))), 128))], 40, D0)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.baseUrl") }, {
						default: P(() => [H("input", {
							class: "input",
							value: n.value.baseUrl,
							placeholder: r.value?.defaults.baseUrl,
							spellcheck: "false",
							onChange: p[4] ||= (e) => o("baseUrl", e.target.value.trim())
						}, null, 40, k0)]),
						_: 1
					}, 8, ["label"]),
					U($, { label: N(q)("media.apiKey") }, {
						default: P(() => [H("input", {
							class: "input",
							type: "password",
							autocomplete: "off",
							value: n.value.apiKey,
							onChange: p[5] ||= (e) => o("apiKey", e.target.value.trim())
						}, null, 40, A0)]),
						_: 1
					}, 8, ["label"]),
					U($, {
						label: N(q)("media.model"),
						help: n.value.api === "openrouter" ? N(q)("media.speech.openrouterModel") : void 0
					}, {
						default: P(() => [H("input", {
							class: "input",
							list: `ap-speech-models-${n.value.api}`,
							value: n.value.model,
							placeholder: r.value?.defaults.model,
							spellcheck: "false",
							onChange: p[6] ||= (e) => o("model", e.target.value.trim())
						}, null, 40, j0), H("datalist", { id: `ap-speech-models-${n.value.api}` }, [(z(!0), B(R, null, L(r.value?.models ?? [], (e) => (z(), B("option", {
							key: e,
							value: e
						}, null, 8, N0))), 128))], 8, M0)]),
						_: 1
					}, 8, ["label", "help"]),
					t.value.narrator ? (z(), V($, {
						key: 0,
						label: N(q)("media.speech.narratorVoice")
					}, {
						default: P(() => [U(tQ, {
							connection: n.value,
							"model-value": n.value.narrator,
							label: N(q)("media.speech.narratorVoice"),
							placeholder: N(q)("media.speech.providerDefault"),
							"onUpdate:modelValue": p[7] ||= (e) => o("narrator", e)
						}, null, 8, [
							"connection",
							"model-value",
							"label",
							"placeholder"
						])]),
						_: 1
					}, 8, ["label"])) : W("", !0),
					U($, {
						label: N(q)("media.speech.bindings"),
						help: N(q)("media.speech.bindings.hint")
					}, {
						default: P(() => [H("div", P0, [(z(!0), B(R, null, L(m.value, (e) => (z(), B("div", {
							key: e.card,
							class: "col tight"
						}, [
							m.value.length > 1 ? (z(), B("div", F0, j(e.name), 1)) : W("", !0),
							(z(!0), B(R, null, L(e.bindings, (t, r) => (z(), B("div", {
								key: r,
								class: "speech-binding"
							}, [H("input", {
								class: "input",
								value: t.character,
								placeholder: N(q)("media.speech.character"),
								onChange: (e) => _(t, { character: e.target.value.trim() })
							}, null, 40, I0), U(tQ, {
								class: "grow",
								connection: n.value,
								"model-value": t.voice,
								label: t.character || N(q)("media.speech.character"),
								"onUpdate:modelValue": (e) => _(t, { voice: e })
							}, {
								default: P(() => [m.value.length > 1 ? (z(), V(A1, {
									key: 0,
									"model-value": e.card,
									options: h.value,
									"onUpdate:modelValue": (e) => v(t, e)
								}, null, 8, [
									"model-value",
									"options",
									"onUpdate:modelValue"
								])) : W("", !0), U(Q, {
									icon: N(TX),
									label: N(q)("common.delete"),
									small: "",
									danger: "",
									align: "end",
									onClick: (e) => y(t)
								}, null, 8, [
									"icon",
									"label",
									"onClick"
								])]),
								_: 2
							}, 1032, [
								"connection",
								"model-value",
								"label",
								"onUpdate:modelValue"
							])]))), 128)),
							H("button", {
								type: "button",
								class: "btn ghost add",
								onClick: (t) => g(e.card)
							}, [U(N(sX)), vu(j(N(q)("media.speech.addBinding")), 1)], 8, L0)
						]))), 128))])]),
						_: 1
					}, 8, ["label", "help"]),
					U(I1, {
						connection: n.value,
						onChanged: p[8] ||= (e) => N(cM)()
					}, null, 8, ["connection"])
				])) : W("", !0)
			], 64)) : W("", !0)]),
			_: 1
		}, 8, ["title", "icon"]));
	}
}), z0 = ["value"], B0 = /* @__PURE__ */ I({
	__name: "MediaTab",
	setup(e) {
		let { preset: n } = Wo(), r = G(() => sM().cors), i = [
			"auto",
			"on",
			"off"
		].map((e) => ({
			value: e,
			label: q(`media.cors.${e}`),
			hint: q(`media.cors.${e}.hint`)
		})), a = G(() => [{
			value: "host",
			label: t() ? "TauriTavern" : "SillyTavern",
			hint: q(t() ? "media.proxy.host.tt" : "media.proxy.host.st")
		}, {
			value: "custom",
			label: q("media.proxy.custom"),
			hint: q("media.proxy.custom.hint")
		}]);
		function o(e, t) {
			r.value[e] = t, cM();
		}
		return (e, t) => N(n) ? (z(), B(R, { key: 1 }, [
			U(Ue, {
				title: N(q)("media.cors"),
				icon: N(EY),
				collapsible: "",
				open: r.value.mode !== "auto" || r.value.proxy !== "host"
			}, {
				default: P(() => [U(Yo, {
					"model-value": r.value.mode,
					options: N(i),
					"onUpdate:modelValue": t[0] ||= (e) => o("mode", e)
				}, null, 8, ["model-value", "options"]), r.value.mode === "off" ? W("", !0) : (z(), B(R, { key: 0 }, [U($, { label: N(q)("media.proxy") }, {
					default: P(() => [U(Yo, {
						"model-value": r.value.proxy,
						options: a.value,
						"onUpdate:modelValue": t[1] ||= (e) => o("proxy", e)
					}, null, 8, ["model-value", "options"])]),
					_: 1
				}, 8, ["label"]), r.value.proxy === "custom" ? (z(), V($, {
					key: 0,
					label: N(q)("media.proxy.url")
				}, {
					default: P(() => [H("input", {
						class: "input mono",
						value: r.value.customUrl,
						placeholder: "https://proxy.example/?url={url}",
						spellcheck: "false",
						onChange: t[2] ||= (e) => o("customUrl", e.target.value.trim())
					}, null, 40, z0)]),
					_: 1
				}, 8, ["label"])) : W("", !0)], 64))]),
				_: 1
			}, 8, [
				"title",
				"icon",
				"open"
			]),
			N(dI)(N(n)) ? (z(), V(Q1, { key: 0 })) : W("", !0),
			N(fI)(N(n)) ? (z(), V(R0, { key: 1 })) : W("", !0)
		], 64)) : (z(), V(Ko, { key: 0 }));
	}
}), V0 = ["aria-label"], H0 = { class: "panel-head" }, U0 = { class: "panel-logo" }, W0 = { class: "grow" }, G0 = { class: "panel-title ellipsis" }, K0 = { class: "panel-sub ellipsis" }, q0 = [
	"title",
	"aria-selected",
	"onClick"
], J0 = { class: "panel-body scroll" }, Y0 = /* @__PURE__ */ I({
	__name: "Panel",
	setup(e) {
		let t = [
			{
				id: "presets",
				icon: tX,
				view: Ho
			},
			{
				id: "config",
				icon: _X,
				view: Uc
			},
			{
				id: "modules",
				icon: Sq,
				view: Wp
			},
			{
				id: "writing",
				icon: iX,
				view: $p
			},
			{
				id: "memory",
				icon: Cq,
				view: Km
			},
			{
				id: "storylines",
				icon: sY,
				view: J_
			},
			{
				id: "media",
				icon: cJ,
				view: B0
			},
			{
				id: "debug",
				icon: wq,
				view: j_
			}
		], n = G(() => t.filter((e) => (e.id !== "storylines" || pK.value) && (e.id !== "media" || pI(CP.value)))), r = G(() => n.value.find((e) => e.id === bP.tab) ?? n.value[0]), i = G({
			get: () => J().enabled,
			set: (e) => {
				J().enabled = e, Y();
			}
		}), a = G(() => {
			let e = CP.value;
			return e ? `v${e.version} · ${wP.value.config}` : q("panel.noPreset");
		}), o = (e) => {
			e.key === "Escape" && bP.panelOpen && (bP.panelOpen = !1);
		};
		return Cs(() => document.addEventListener("keydown", o)), Ts(() => {
			document.removeEventListener("keydown", o), t$(!1);
		}), bo(() => bP.panelOpen, (e) => {
			e && t$(!0);
		}, { immediate: !0 }), (e, t) => (z(), V(af, {
			name: "panel",
			onAfterLeave: t[2] ||= (e) => N(t$)(!1)
		}, {
			default: P(() => [N(bP).panelOpen ? (z(), B("aside", {
				key: 0,
				class: "panel",
				role: "dialog",
				"aria-label": N(q)("app.name")
			}, [
				H("header", H0, [
					H("div", U0, [U(N(gY))]),
					H("div", W0, [H("div", G0, j(N(CP) ? N(xb)(N(CP)) : N(q)("app.name")), 1), H("div", K0, j(a.value), 1)]),
					U(Ka, {
						modelValue: i.value,
						"onUpdate:modelValue": t[0] ||= (e) => i.value = e,
						label: N(q)("panel.enabled")
					}, null, 8, ["modelValue", "label"]),
					U(Q, {
						icon: N(cZ),
						label: N(q)("common.close"),
						align: "end",
						below: "",
						onClick: t[1] ||= (e) => N(bP).panelOpen = !1
					}, null, 8, ["icon", "label"])
				]),
				H("nav", {
					class: A(["tabs", { many: n.value.length > 6 }]),
					role: "tablist"
				}, [(z(!0), B(R, null, L(n.value, (e) => (z(), B("button", {
					key: e.id,
					type: "button",
					role: "tab",
					class: A(["tab", { on: e.id === N(bP).tab }]),
					title: N(q)(`tab.${e.id}`),
					"aria-selected": e.id === N(bP).tab,
					onClick: (t) => N(bP).tab = e.id
				}, [(z(), V(tc(e.icon))), H("span", null, j(N(q)(`tab.${e.id}`)), 1)], 10, q0))), 128))], 2),
				H("main", J0, [(z(), V(_s, null, [(z(), V(tc(r.value.view), { key: r.value.id }))], 1024))])
			], 8, V0)) : W("", !0)]),
			_: 1
		}));
	}
}), X0 = { class: "inline-drawer" }, Z0 = { class: "inline-drawer-toggle inline-drawer-header" }, Q0 = { class: "inline-drawer-content" }, $0 = { class: "flex-container alignItemsCenter spaceBetween" }, Dv = {
	class: "checkbox_label flex1",
	for: "ap_settings_enabled"
}, Ov = { key: 0 }, kv = { class: "text_muted" }, Av = {
	key: 1,
	class: "text_muted"
}, jv = /* @__PURE__ */ I({
	__name: "SettingsDrawer",
	setup(e) {
		let t = G({
			get: () => J().enabled,
			set: (e) => {
				J().enabled = e, Y();
			}
		});
		return (e, n) => (z(), B("div", X0, [H("div", Z0, [H("b", null, j(N(q)("app.name")), 1), n[3] ||= H("div", { class: "inline-drawer-icon fa-solid fa-circle-chevron-down down" }, null, -1)]), H("div", Q0, [
			H("div", $0, [H("label", Dv, [F(H("input", {
				id: "ap_settings_enabled",
				"onUpdate:modelValue": n[0] ||= (e) => t.value = e,
				type: "checkbox"
			}, null, 512), [[tm, t.value]]), H("span", null, j(N(q)("settings.enable")), 1)]), H("div", {
				class: "menu_button menu_button_icon",
				role: "button",
				tabindex: "0",
				onClick: n[1] ||= (e) => N(tF)(),
				onKeydown: n[2] ||= fm((e) => N(tF)(), ["enter"])
			}, [n[4] ||= H("i", { class: "fa-solid fa-layer-group" }, null, -1), H("span", null, j(N(q)("panel.open")), 1)], 32)]),
			n[5] ||= H("hr", null, null, -1),
			H("h4", null, j(N(q)("settings.preset")), 1),
			N(CP) ? (z(), B("div", Ov, [vu(j(N(xb)(N(CP))) + " ", 1), H("span", kv, "v" + j(N(CP).version) + " · " + j(N(wP).config), 1)])) : (z(), B("i", Av, j(N(q)("settings.inactive")), 1))
		])]));
	}
}), Mv = {
	key: 0,
	class: "preset-banner"
}, Nv = { class: "preset-banner-text" }, Pv = /* @__PURE__ */ I({
	__name: "PresetBanner",
	setup(e) {
		return (e, t) => N(CP) ? (z(), B("div", Mv, [
			U(N(gY), { class: "preset-banner-icon" }),
			H("span", Nv, j(N(q)("banner.usesAp")), 1),
			H("button", {
				type: "button",
				class: "btn primary",
				onClick: t[0] ||= (e) => N(tF)()
			}, j(N(q)("panel.open")), 1)
		])) : W("", !0);
	}
});
// src/ui/index.ts
function Fv() {
	let e = document.getElementById("extensions_settings2") ?? document.getElementById("extensions_settings");
	if (!e || e.querySelector("#advanced_preset_settings")) return;
	let t = document.createElement("div");
	t.id = "advanced_preset_settings", e.append(t), hm(jv).mount(t);
}
function Iv() {
	yU("ap-stages", y$, ["mesid"]), yU("ap-cards", Pa, ["mesid"]), yU("ap-top-cards", Pa, ["mesid", "position"]), yU("ap-dock", za), yU("ap-storyline", Ua, ["mesid"]), yU("ap-panel", Y0), yU("ap-preset-banner", Pv), _U(), SP();
	let { eventSource: t, eventTypes: n } = e();
	for (let e of [
		n.OAI_PRESET_CHANGED_AFTER,
		n.SETTINGS_UPDATED,
		n.APP_READY,
		n.SETTINGS_LOADED_AFTER
	]) e && t.on(e, SP);
	r$(), Fv(), lq(), fK(), yU("ap-voice-ask", lQ), fz(dQ), yU("ap-media-dialog", _Q);
}
// src/index.ts
var Lv = {
	version: "1.13.0",
	buildId: "030c58dcaf842167",
	nextGeneration: (e) => o7(e),
	listPresets: () => r8().map(({ preset: e, source: t }) => ({
		id: e.id,
		name: e.name,
		version: e.version,
		source: t
	})),
	activePresetId: () => x5(),
	update: hj,
	togglePanel: (e) => {
		bP.panelOpen = e ?? !bP.panelOpen;
	},
	annotations: iI,
	speech: uI
};
globalThis.advancedPresetInterceptor = async function(t, n, r, i) {
	if (_7.setPending(null), !J().enabled) return;
	let a = x5(), o = a ? o8(a) : void 0;
	if (!o) return;
	let s = a5(o), c = i || "normal";
	c === "swipe" && ux(e().chat.length - 1);
	let l = t.length - 1, u = c !== "continue" && t[l]?.is_user ? l : -1, d = e().chat, f = t.map((e) => d.findIndex((t) => t.send_date === e.send_date && t.is_user === e.is_user && t.name === e.name)), p, m = [];
	if (dT(o, s)) {
		let n = fT(), r = u >= 0 ? f[u] ?? -1 : -1, i = u >= 0 && r < 0, a = w8(i ? t : d, i ? u : r, n);
		a.rewrite !== void 0 && u >= 0 && (t[u] = {
			...t[u],
			mes: a.rewrite
		}, i || function(t, n) {
			let r = e().chat[t];
			r?.is_user && r.mes !== n && (r.mes = n, e().updateMessageBlock(t, r));
		}(r, a.rewrite), a.noRecent && w("info", q("storylines.noRecent"), q("app.name")));
		let o = ix(t, i ? t.map((e, t) => t) : f, a, u, uy(s.storylines));
		t.splice(0, t.length, ...o.items);
		let c = f;
		f = i ? o.realIndex.map((e) => c[e] ?? -1) : o.realIndex, i && (o.turn.input = -1), m = o.groups, u = o.currentInput, l = t.length - 1, p = o.turn;
	}
	let h = u >= 0 ? t[u].mes : "", g = t.slice(-6).map((e) => e.mes), _ = CS(t, u), { meta: v, flags: y, origin: b } = u7(o, s, h, c, !0, g), x = lE(o, s, b), S = uE({
		preset: o,
		config: s,
		origin: b,
		stType: c,
		meta: v,
		flags: y,
		storylines: p
	}, x), C = S.transport, { vars: T } = fE({
		preset: o,
		config: s,
		transport: C,
		origin: b,
		stType: c,
		meta: v,
		flags: y,
		storylines: p,
		multiModel: x
	}, d7(o, s, b)), ee = {
		trigger: l7(o, s),
		wrap: o.meta.wrap,
		tokenSaving: s.tokenSaving,
		...a9(o),
		echoes: o9(o, s, T, d7(o, s, "story")),
		recap: yx(1e400, dE(p)),
		realIndex: (e) => f[e] ?? -1,
		currentInput: u,
		annotations: r9(o, s),
		speech: i9(o, s, T),
		continuing: c === "continue" && t[l] && !t[l].is_user ? l : void 0,
		...p ? { background: (e) => ax(p, m[e]) } : {}
	}, te = (e, t) => p?.grouped && m[e] !== void 0 ? tx(m[e]) + t : t, E, ne, re = -1, ie = [], ae;
	if (s.cache?.enabled) {
		let e = yC(vC(), p?.current), n = sC(t, ee, bC(e)?.modes, (e) => nC(t[e], f[e] ?? e));
		if (ne = n.out.map(({ item: e, entry: t, index: n }) => ({
			...e,
			mes: te(n, t === void 0 ? e.mes : e.mes + aC(t))
		})), (re = u >= 0 ? n.out.findIndex((e) => e.index === u) : -1) >= 0) {
			let e = n.out[re], t = e.entry === void 0 ? void 0 : n.entries[e.entry];
			ie = t ? [
				t.given,
				t.sticky,
				t.fresh
			].filter((e) => typeof e == "string") : [e.item.mes];
		}
		E = {
			chat: e,
			entries: n.entries,
			omitted: n.omitted
		};
	} else {
		let e = t9(t, ee);
		ne = e.map(({ item: e, index: t }) => p?.grouped ? {
			...e,
			mes: te(t, e.mes)
		} : e), (re = u >= 0 ? e.findIndex((e) => e.index === u) : -1) >= 0 && (ie = [e[re].item.mes]);
	}
	o.inputShaping && re >= 0 && ie.some((e) => e.trim()) && (ne[re] = {
		...ne[re],
		mes: EC(ne[re].mes)
	}, ae = { texts: ie }), t.splice(0, t.length, ...ne);
	let oe = {
		id: p7(),
		preset: o,
		config: s,
		origin: b,
		stType: c,
		interceptorRan: !0,
		dryRun: !1,
		meta: v,
		flags: y,
		transport: C,
		stages: [],
		structures: [],
		inputIndex: u >= 0 ? f[u] ?? d.length - 1 : -1,
		continueFrom: c === "continue" ? t[l]?.mes : void 0,
		keywords: _,
		sticky: E,
		input: ae,
		storylines: p,
		createdAt: Date.now(),
		warnings: [],
		...x ? { multiModel: x } : {},
		...S.target.type === "current" ? {} : { firstTarget: S.target }
	};
	pD({
		line: p?.current,
		frozen: !!p?.vars.frozen,
		from: oe.inputIndex >= 0 ? oe.inputIndex : d.length - 1
	}), _7.setPending(oe);
}, window.AdvancedPreset = Lv;
async function Rv() {
	for (let { preset: e } of r8()) try {
		await E5(e);
	} catch (t) {
		console.error("[AP] carrier sync failed", e.id, t);
	}
}
var zv = async function() {
	await uj();
}, Bv = function() {
	let t = cK();
	!uK && t && lK() && (t.protocolVersion === 1 ? (uK = !0, t.registerParticipant({
		id: "advanced-preset/annotations",
		protocolVersion: 1,
		didCommitContent({ mesid: t, content: n }) {
			let r = Number(t);
			if (e().chat[r]?.is_user) return;
			let i = new iK(n, r);
			return () => i.dispose();
		}
	})) : console.warn("[AP] unsupported ChatSurface protocol", t.protocolVersion));
};
(async function() {
	let { eventSource: t, eventTypes: n } = e();
	J(), xj(), window.addEventListener("click", vV, !0), xH(), rI(), lI(), yB(), ET({ image: aF }), await i(), await t8();
	let r = hH();
	for (let { preset: e } of r8()) {
		let t = u5(e);
		t.length && ES("migrate", {
			id: e.id,
			notes: t
		});
	}
	((e, n) => t.makeFirst ? t.makeFirst(e, n) : t.on(e, n))(n.CHAT_COMPLETION_PROMPT_READY, (e) => EE(e)), t.on(n.CHAT_COMPLETION_SETTINGS_READY, (e) => function(e) {
		let t = _7.takeArmed();
		t && (e[yj] = t.id);
	}(e)), rM(), gD(), t.on(n.MESSAGE_RECEIVED, (e, t) => TF(Number(e), t)), t.on(n.GENERATION_STOPPED, () => {
		_7.setPending(null), _7.takeArmed();
	}), t.on(n.GENERATION_ENDED, () => _7.sweep());
	let a = function(e, t) {
		let n;
		return (...r) => {
			clearTimeout(n), n = setTimeout(() => e(...r), t);
		};
	}(() => {
		let e = x5(), t = e ? o8(e) : void 0;
		t && i7(t);
	}, 300);
	t.on(n.SETTINGS_UPDATED, a), t.on(n.OAI_PRESET_CHANGED_AFTER, a), t.on(n.OAI_PRESET_CHANGED_AFTER, eU);
	let o = async () => {
		await Promise.race([function() {
			let e = Promise.resolve();
			return bo(() => [J().dev.enabled, J().dev.url], () => {
				lV.hash = "", e = pV();
			}, { immediate: !0 }), e;
		}(), new Promise((e) => setTimeout(e, 3e3))]), await Rv();
		for (let e of r) w("info", q("presets.backToBuiltin", { version: e.version }), xb(e));
		(async () => {
			await mH();
			for (let { preset: e } of r8()) await oV(e);
			await EH(), await pH();
		})(), nM({ reload: !0 }), aU(), uj();
	};
	t.on(n.APP_READY, () => void o()), Iv(), ES("init", {
		version: "1.13.0",
		build: "030c58dcaf842167",
		enabled: J().enabled
	});
})().catch((e) => console.error("[AP] init failed", e));
export { zv as advancedPresetOnUpdate, Bv as advancedPresetRegisterChatSurface };
