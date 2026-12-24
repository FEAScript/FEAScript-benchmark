/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

/*
 * FEAScript Flashback. The functions that FEAScript uses and Internet Explorer 6 (2001) and Firefox 2 (2006)
 * do not have. Written in ECMAScript 3. Only what the lite build needs, not complete polyfills.
 */
var globalThis = this;

(function (global) {
  function define(target, name, value) {
    if (!target[name]) target[name] = value;
  }

  // Always replaced: some browsers have a part of these, and mixing the two does not work
  function replace(name, value) {
    global[name] = value;
  }

  // Lists: "@@iterator" is the key Babel's helpers look for when there is no Symbol
  function toList(source) {
    var list = [], i, step, iterator;
    if (source === null || source === undefined) return list;
    if (typeof source["@@iterator"] === "function" && !(source instanceof Array)) {
      iterator = source["@@iterator"]();
      while (!(step = iterator.next()).done) list.push(step.value);
      return list;
    }
    for (i = 0; i < source.length; i++) list.push(typeof source === "string" ? source.charAt(i) : source[i]);
    return list;
  }

  define(Array, "isArray", function (value) {
    // The typed arrays below are real arrays, but Array.isArray must say no to them
    return Object.prototype.toString.call(value) === "[object Array]" && !value.typedArray;
  });
  define(Array, "from", function (source, map) {
    var list = toList(source), i;
    if (map) for (i = 0; i < list.length; i++) list[i] = map(list[i], i);
    return list;
  });

  // Methods of arrays. for...in is not used on arrays by the converted code
  var A = Array.prototype;
  define(A, "forEach", function (visit, self) {
    for (var i = 0; i < this.length; i++) if (i in this) visit.call(self, this[i], i, this);
  });
  define(A, "map", function (map, self) {
    var list = new Array(this.length), i;
    for (i = 0; i < this.length; i++) if (i in this) list[i] = map.call(self, this[i], i, this);
    return list;
  });
  define(A, "filter", function (test, self) {
    var list = [], i, value;
    for (i = 0; i < this.length; i++) {
      value = this[i];
      if (i in this && test.call(self, value, i, this)) list.push(value);
    }
    return list;
  });
  define(A, "every", function (test, self) {
    for (var i = 0; i < this.length; i++) if (i in this && !test.call(self, this[i], i, this)) return false;
    return true;
  });
  define(A, "some", function (test, self) {
    for (var i = 0; i < this.length; i++) if (i in this && test.call(self, this[i], i, this)) return true;
    return false;
  });
  define(A, "indexOf", function (value) {
    for (var i = 0; i < this.length; i++) if (this[i] === value) return i;
    return -1;
  });
  define(A, "fill", function (value, start, end) {
    var last = end === undefined ? this.length : end < 0 ? this.length + end : Math.min(end, this.length);
    var i = start === undefined ? 0 : start < 0 ? this.length + start : start;
    for (; i < last; i++) this[i] = value;
    return this;
  });
  define(A, "find", function (test) {
    for (var i = 0; i < this.length; i++) if (test(this[i], i, this)) return this[i];
    return undefined;
  });
  define(A, "findIndex", function (test) {
    for (var i = 0; i < this.length; i++) if (test(this[i], i, this)) return i;
    return -1;
  });
  define(A, "includes", function (value) {
    for (var i = 0; i < this.length; i++)
      if (this[i] === value || (value !== value && this[i] !== this[i])) return true;
    return false;
  });
  define(A, "reduce", function (combine, initial) {
    var i = 0, total = initial;
    if (arguments.length < 2) total = this[i++];
    for (; i < this.length; i++) total = combine(total, this[i], i, this);
    return total;
  });
  define(A, "flat", function () {
    var list = [], i, j;
    for (i = 0; i < this.length; i++) {
      if (this[i] instanceof Array) for (j = 0; j < this[i].length; j++) list.push(this[i][j]);
      else list.push(this[i]);
    }
    return list;
  });
  define(A, "flatMap", function (map) {
    var list = [], i;
    for (i = 0; i < this.length; i++) list.push(map(this[i], i, this));
    return list.flat();
  });
  define(A, "keys", function () {
    var list = [], i;
    for (i = 0; i < this.length; i++) list.push(i);
    return list;
  });
  define(A, "values", function () {
    return this.slice();
  });
  define(A, "entries", function () {
    var list = [], i;
    for (i = 0; i < this.length; i++) list.push([i, this[i]]);
    return list;
  });

  // Typed arrays: plain arrays filled with zeros, which convert the values they are built from. Writing a fraction
  // to an element of an integer array later is not converted, and FEAScript does not do it.
  // Internet Explorer cannot change the prototype of an array, so each array gets its methods, and the build turns
  // "x instanceof Float64Array" into isTypedArray(x, "Float64Array")
  global.isTypedArray = function (value, name) {
    return !!value && value.typedArray === name;
  };
  function typedArray(name, convert) {
    var methods = {
      set: function (values, offset) {
        for (var i = 0, o = offset || 0; i < values.length; i++) this[o + i] = convert(values[i]);
      },
      slice: function (start, end) {
        return new Typed(A.slice.call(this, start === undefined ? 0 : start, end === undefined ? this.length : end));
      },
      map: function (map) {
        var list = new Typed(this.length), i;
        for (i = 0; i < this.length; i++) list[i] = convert(map(this[i], i, this));
        return list;
      },
      filter: function (test) {
        return new Typed(A.filter.call(this, test));
      },
      // Typed arrays sort by value, and plain arrays as text
      sort: function (compare) {
        return A.sort.call(this, compare || function (a, b) { return a - b; });
      },
      // A copy, not a view. The one place that writes through a view sorts it, so sort writes back
      subarray: function (start, end) {
        var parent = this, first = start || 0, part = this.slice(first, end);
        part.sort = function (compare) {
          methods.sort.call(part, compare);
          for (var i = 0; i < part.length; i++) parent[first + i] = part[i];
          return part;
        };
        return part;
      }
    };
    function Typed(source) {
      var list = [], i, items;
      if (typeof source === "number") for (i = 0; i < source; i++) list[i] = 0;
      else if (source) {
        items = source instanceof Array ? source : toList(source);
        for (i = 0; i < items.length; i++) list[i] = convert(items[i]);
      }
      list.typedArray = name;
      for (i in methods) list[i] = methods[i];
      return list;
    }
    Typed.from = function (source, map) {
      return new Typed(Array.from(source, map));
    };
    Typed.of = function () {
      return new Typed(A.slice.call(arguments));
    };
    return Typed;
  }
  replace("Float64Array", typedArray("Float64Array", function (v) { return +v; }));
  replace("Int32Array", typedArray("Int32Array", function (v) { return v | 0; }));
  replace("Uint32Array", typedArray("Uint32Array", function (v) { return v >>> 0; }));
  replace("Uint16Array", typedArray("Uint16Array", function (v) { return v & 65535; }));
  replace("Uint8Array", typedArray("Uint8Array", function (v) { return v & 255; }));

  // Only to recognise the typed arrays above
  replace("ArrayBuffer", { isView: function (value) { return !!value && !!value.typedArray; } });

  define(Object, "keys", function (object) {
    var list = [], key;
    for (key in object) if (Object.prototype.hasOwnProperty.call(object, key)) list.push(key);
    return list;
  });
  define(Object, "values", function (object) {
    return Object.keys(object).map(function (key) { return object[key]; });
  });
  define(Object, "entries", function (object) {
    return Object.keys(object).map(function (key) { return [key, object[key]]; });
  });
  define(Object, "fromEntries", function (entries) {
    var object = {}, list = toList(entries), i;
    for (i = 0; i < list.length; i++) object[list[i][0]] = list[i][1];
    return object;
  });
  define(Object, "assign", function (target) {
    for (var i = 1; i < arguments.length; i++)
      for (var key in arguments[i])
        if (Object.prototype.hasOwnProperty.call(arguments[i], key)) target[key] = arguments[i][key];
    return target;
  });
  define(Object, "create", function (prototype) {
    function Empty() {}
    Empty.prototype = prototype;
    return new Empty();
  });
  define(Object, "getPrototypeOf", function (object) { return object.__proto__; });
  define(Object, "setPrototypeOf", function (object, prototype) {
    object.__proto__ = prototype;
    return object;
  });
  // Properties cannot be hidden or read-only here
  define(Object, "defineProperty", function (object, name, descriptor) {
    if (descriptor.get) object.__defineGetter__(name, descriptor.get);
    if (descriptor.set) object.__defineSetter__(name, descriptor.set);
    if ("value" in descriptor) object[name] = descriptor.value;
    return object;
  });
  define(Object, "getOwnPropertyDescriptor", function (object, name) {
    if (!Object.prototype.hasOwnProperty.call(object, name)) return undefined;
    return { value: object[name], writable: true, enumerable: true, configurable: true };
  });
  define(Object, "freeze", function (object) { return object; });

  define(Number, "isFinite", function (v) { return typeof v === "number" && isFinite(v); });
  define(Number, "isNaN", function (v) { return typeof v === "number" && isNaN(v); });
  define(Number, "isInteger", function (v) { return Number.isFinite(v) && Math.floor(v) === v; });
  define(Math, "sign", function (v) { return v > 0 ? 1 : v < 0 ? -1 : +v; });
  define(Math, "hypot", function () {
    var max = 0, sum = 0, lost = 0, i, n, term, next;
    for (i = 0; i < arguments.length; i++) max = Math.max(max, Math.abs(arguments[i]));
    if (max === 0 || !isFinite(max)) return max;
    for (i = 0; i < arguments.length; i++) {
      n = arguments[i] / max;
      term = n * n - lost;
      next = sum + term;
      lost = next - sum - term;
      sum = next;
    }
    return Math.sqrt(sum) * max;
  });

  define(String.prototype, "trim", function () { return this.replace(/^\s+|\s+$/g, ""); });
  define(String.prototype, "includes", function (part) { return this.indexOf(part) !== -1; });
  define(String.prototype, "startsWith", function (part) { return this.substr(0, part.length) === part; });
  define(String.prototype, "endsWith", function (part) {
    return this.length >= part.length && this.slice(this.length - part.length) === part;
  });
  define(Function.prototype, "bind", function (self) {
    var method = this, first = A.slice.call(arguments, 1);
    return function () { return method.apply(self, first.concat(A.slice.call(arguments))); };
  });

  // Map and Set in insertion order. Text and numbers are found through an object, other keys one by one
  function Table(entries, pairs) {
    var list = toList(entries), i;
    this.clear();
    for (i = 0; i < list.length; i++) {
      if (pairs) this.set(list[i][0], list[i][1]);
      else this.add(list[i]);
    }
  }
  function slotName(key) {
    var type = typeof key;
    return type === "string" || type === "number" || type === "boolean" ? type + ":" + key : null;
  }
  function find(table, key) {
    var name = slotName(key), i, slot;
    if (name !== null) {
      slot = table._slots[name];
      return slot === undefined ? -1 : slot;
    }
    for (i = 0; i < table._keys.length; i++) if (table._live[i] && table._keys[i] === key) return i;
    return -1;
  }
  function put(table, key, value) {
    var slot = find(table, key), name;
    if (slot < 0) {
      slot = table._keys.length;
      name = slotName(key);
      if (name !== null) table._slots[name] = slot;
      table._keys[slot] = key;
      table._live[slot] = true;
      table.size++;
    }
    table._values[slot] = value;
    return table;
  }
  function list(table, pick) {
    var result = [], i;
    for (i = 0; i < table._keys.length; i++)
      if (table._live[i]) result.push(pick(table._keys[i], table._values[i]));
    // Lists of keys and values are also iterators, for code that calls next()
    i = 0;
    result.next = function () {
      return i < result.length ? { value: result[i++], done: false } : { value: undefined, done: true };
    };
    return result;
  }
  function tableType(pairs) {
    function Type(entries) { Table.call(this, entries, pairs); }
    var T = Type.prototype;
    T.clear = function () {
      this._slots = {}; this._keys = []; this._values = []; this._live = []; this.size = 0;
    };
    T.has = function (key) { return find(this, key) >= 0; };
    T.get = function (key) {
      var slot = find(this, key);
      return slot < 0 ? undefined : this._values[slot];
    };
    T["delete"] = function (key) {
      var slot = find(this, key), name = slotName(key);
      if (slot < 0) return false;
      if (name !== null) delete this._slots[name];
      this._live[slot] = false;
      this._keys[slot] = this._values[slot] = undefined;
      this.size--;
      return true;
    };
    if (pairs) T.set = function (key, value) { return put(this, key, value); };
    else T.add = function (key) { return put(this, key, key); };
    T.keys = function () { return list(this, function (k) { return k; }); };
    T.values = function () { return list(this, function (k, v) { return v; }); };
    T.entries = function () { return list(this, function (k, v) { return [k, v]; }); };
    T.forEach = function (visit) {
      var entries = this.entries(), i;
      for (i = 0; i < entries.length; i++) visit(entries[i][1], entries[i][0], this);
    };
    T["@@iterator"] = function () { return pairs ? this.entries() : this.values(); };
    return Type;
  }
  replace("Map", tableType(true));
  replace("Set", tableType(false));
  replace("WeakMap", global.Map);

  // Only to print values in error messages
  define(global, "JSON", {
    stringify: function text(value) {
      if (value === undefined || typeof value === "function") return undefined;
      if (value === null || (typeof value === "number" && !isFinite(value))) return "null";
      if (typeof value === "string") return '"' + value.replace(/(["\\])/g, "\\$1").replace(/\n/g, "\\n") + '"';
      if (typeof value !== "object") return String(value);
      if (value instanceof Array) return "[" + value.map(function (v) { return text(v) || "null"; }).join(",") + "]";
      return "{" + Object.keys(value).map(function (k) { return '"' + k + '":' + text(value[k]); }).join(",") + "}";
    }
  });

  // Later versions of Internet Explorer have these two objects, but not all of their methods
  if (!global.performance || !global.performance.now)
    global.performance = { now: function () { return new Date().getTime(); } };

  // Keeps the messages and the timings, which the page reads
  if (!global.console || !global.console.time) {
    var starts = {};
    global.console = {
      lines: [],
      timers: {},
      log: function (message) { this.lines.push(String(message)); },
      time: function (label) { starts[label] = new Date().getTime(); },
      timeEnd: function (label) { this.timers[label] = new Date().getTime() - starts[label]; }
    };
    global.console.info = global.console.warn = global.console.error = global.console.log;
  }
})(this);

/* FEAScript 0.4.3, lite build, converted by Babel */
var _excluded = ["type"];
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _toArray(r) { return _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableRest(); }
function _callSpread(a, e, l) { return a.apply(e, l); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _wrapNativeSuper(t) { var r = "function" == typeof Map ? new Map() : void 0; return _wrapNativeSuper = function _wrapNativeSuper(t) { if (null === t || !_isNativeFunction(t)) return t; if ("function" != typeof t) throw new TypeError("Super expression must either be null or a function"); if (void 0 !== r) { if (r.has(t)) return r.get(t); r.set(t, Wrapper); } function Wrapper() { return _construct(t, arguments, _getPrototypeOf(this).constructor); } return Wrapper.prototype = Object.create(t.prototype, { constructor: { value: Wrapper, enumerable: !1, writable: !0, configurable: !0 } }), _setPrototypeOf(Wrapper, t); }, _wrapNativeSuper(t); }
function _construct(t, e, r) { if (_isNativeReflectConstruct()) return Reflect.construct.apply(null, arguments); var o = [null]; o.push.apply(o, e); var p = new (t.bind.apply(t, o))(); return r && _setPrototypeOf(p, r.prototype), p; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _isNativeFunction(t) { try { return -1 !== Function.toString.call(t).indexOf("[native code]"); } catch (n) { return "function" == typeof t; } }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _createForOfIteratorHelper(r, t) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!e) { if (Array.isArray(r) || (e = _unsupportedIterableToArray(r)) || t && r && "number" == typeof r.length) { e && (r = e); var _n100 = 0, F = function F() {}; return { s: F, n: function n() { return _n100 >= r.length ? { done: !0 } : { done: !1, value: r[_n100++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, i = !1; return { s: function s() { e = e.call(r); }, n: function n() { var r = e.next(); return a = r.done, r; }, e: function e(r) { i = !0, o = r; }, f: function f() { try { if (!a) { var r = e["return"]; if (null != r && (r = r.call(e), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (i) throw o; } } }; }
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t["return"]) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _toConsumableArray(r) { var a = _iterableToArray(r); return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _classCallCheck(a, o) { if (!{}.isPrototypeOf.call(o.prototype, a)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
/*! FEAScript 0.4.3 lite (frontal and Jacobi solvers, no dependencies) | feascript.com | MIT License (c) 2023-2026 FEAScript. Includes @stdlib code under the Apache-2.0 License. */
!function (e, t) {
  "object" == (typeof exports === "undefined" ? "undefined" : _typeof(exports)) && "undefined" != typeof module ? t(exports) : "function" == typeof define && define.amd ? define(["exports"], t) : t((e = "undefined" != typeof globalThis ? globalThis : e || self).FEAScript = {});
}(this, function (e) {
  "use strict";

  function t(e) {
    return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e["default"] : e;
  }
  /**
  	* @license Apache-2.0
  	*
  	* Copyright (c) 2021 The Stdlib Authors.
  	*
  	* Licensed under the Apache License, Version 2.0 (the "License");
  	* you may not use this file except in compliance with the License.
  	* You may obtain a copy of the License at
  	*
  	*    www.apache.org/licenses/LICENSE-2.0
  	*
  	* Unless required by applicable law or agreed to in writing, software
  	* distributed under the License is distributed on an "AS IS" BASIS,
  	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  	* See the License for the specific language governing permissions and
  	* limitations under the License.
  	*/
  var n, o, i, s, r, a, l, c, u, h, d, f, m, p, g, b, y, v, w, E, D, A, $, C, M, F, N, I, x, S, P, O, V, T, _, R, U, k, j, B, X, L, q, G, z, Y, J, K, W, H, Q, Z, ee, te, ne, oe, ie, se, re, ae, le, ce, ue, he;
  function de() {
    if (a) return r;
    a = 1;
    var e = Object.defineProperty;
    return r = e;
  }
  /**
  	* @license Apache-2.0
  	*
  	* Copyright (c) 2022 The Stdlib Authors.
  	*
  	* Licensed under the Apache License, Version 2.0 (the "License");
  	* you may not use this file except in compliance with the License.
  	* You may obtain a copy of the License at
  	*
  	*    www.apache.org/licenses/LICENSE-2.0
  	*
  	* Unless required by applicable law or agreed to in writing, software
  	* distributed under the License is distributed on an "AS IS" BASIS,
  	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  	* See the License for the specific language governing permissions and
  	* limitations under the License.
  	*/
  function fe() {
    return c ? l : (c = 1, l = function (e) {
      return "number" == typeof e;
    });
  }
  function me() {
    if (h) return u;
    function e(e) {
      var t,
        n = "";
      for (t = 0; t < e; t++) n += "0";
      return n;
    }
    return h = 1, u = function (t, n, o) {
      var i = !1,
        s = n - t.length;
      return s < 0 || (function (e) {
        return "-" === e[0];
      }(t) && (i = !0, t = t.substr(1)), t = o ? t + e(s) : e(s) + t, i && (t = "-" + t)), t;
    };
  }
  function pe() {
    if (S) return x;
    S = 1;
    var e = function () {
        if (A) return D;
        A = 1;
        var e = function () {
          if (E) return w;
          E = 1;
          var e = function () {
              if (f) return d;
              f = 1;
              var e = fe(),
                t = me(),
                n = String.prototype.toLowerCase,
                o = String.prototype.toUpperCase;
              return d = function (i) {
                var s, r, a;
                switch (i.specifier) {
                  case "b":
                    s = 2;
                    break;
                  case "o":
                    s = 8;
                    break;
                  case "x":
                  case "X":
                    s = 16;
                    break;
                  default:
                    s = 10;
                }
                if (r = i.arg, a = parseInt(r, 10), !isFinite(a)) {
                  if (!e(r)) throw new Error("invalid integer. Value: " + r);
                  a = 0;
                }
                return a < 0 && ("u" === i.specifier || 10 !== s) && (a = 4294967295 + a + 1), a < 0 ? (r = (-a).toString(s), i.precision && (r = t(r, i.precision, i.padRight)), r = "-" + r) : (r = a.toString(s), a || i.precision ? i.precision && (r = t(r, i.precision, i.padRight)) : r = "", i.sign && (r = i.sign + r)), 16 === s && (i.alternate && (r = "0x" + r), r = i.specifier === o.call(i.specifier) ? o.call(r) : n.call(r)), 8 === s && i.alternate && "0" !== r.charAt(0) && (r = "0" + r), r;
              };
            }(),
            t = p ? m : (p = 1, m = function (e) {
              return "string" == typeof e;
            }),
            n = fe(),
            o = function () {
              if (b) return g;
              b = 1;
              var e = Math.abs,
                t = String.prototype.toLowerCase,
                n = String.prototype.toUpperCase,
                o = String.prototype.replace,
                i = /e\+(\d)$/,
                s = /e-(\d)$/,
                r = /^(\d+)$/,
                a = /^(\d+)e/,
                l = /\.0$/,
                c = /\.0*e/,
                u = /(\..*[^0])0*e/;
              return g = function (h, d) {
                var f, m;
                switch (d.specifier) {
                  case "e":
                  case "E":
                    m = h.toExponential(d.precision);
                    break;
                  case "f":
                  case "F":
                    m = h.toFixed(d.precision);
                    break;
                  case "g":
                  case "G":
                    e(h) < 1e-4 ? ((f = d.precision) > 0 && (f -= 1), m = h.toExponential(f)) : m = h.toPrecision(d.precision), d.alternate || (m = o.call(m, u, "$1e"), m = o.call(m, c, "e"), m = o.call(m, l, ""));
                    break;
                  default:
                    throw new Error("invalid double notation. Value: " + d.specifier);
                }
                return m = o.call(m, i, "e+0$1"), m = o.call(m, s, "e-0$1"), d.alternate && (m = o.call(m, r, "$1."), m = o.call(m, a, "$1.e")), h >= 0 && d.sign && (m = d.sign + m), d.specifier === n.call(d.specifier) ? n.call(m) : t.call(m);
              };
            }(),
            i = function () {
              if (v) return y;
              function e(e) {
                var t,
                  n = "";
                for (t = 0; t < e; t++) n += " ";
                return n;
              }
              return v = 1, y = function (t, n, o) {
                var i = n - t.length;
                return i < 0 ? t : t = o ? t + e(i) : e(i) + t;
              };
            }(),
            s = me(),
            r = String.fromCharCode,
            a = Array.isArray;
          function l(e) {
            return e != e;
          }
          function c(e) {
            var t = {};
            return t.specifier = e.specifier, t.precision = void 0 === e.precision ? 1 : e.precision, t.width = e.width, t.flags = e.flags || "", t.mapping = e.mapping, t;
          }
          return w = function ownName0(u) {
            var h, d, f, m, p, g, b, y, v, ownName0;
            if (!a(u)) throw new TypeError("invalid argument. First argument must be an array. Value: `" + u + "`.");
            for (g = "", b = 1, v = 0; v < u.length; v++) if (f = u[v], t(f)) g += f;else {
              if (h = void 0 !== f.precision, !(f = c(f)).specifier) throw new TypeError("invalid argument. Token is missing `specifier` property. Index: `" + v + "`. Value: `" + f + "`.");
              for (f.mapping && (b = f.mapping), d = f.flags, ownName0 = 0; ownName0 < d.length; ownName0++) switch (m = d.charAt(ownName0)) {
                case " ":
                  f.sign = " ";
                  break;
                case "+":
                  f.sign = "+";
                  break;
                case "-":
                  f.padRight = !0, f.padZeros = !1;
                  break;
                case "0":
                  f.padZeros = d.indexOf("-") < 0;
                  break;
                case "#":
                  f.alternate = !0;
                  break;
                default:
                  throw new Error("invalid flag: " + m);
              }
              if ("*" === f.width) {
                if (f.width = parseInt(arguments[b], 10), b += 1, l(f.width)) throw new TypeError("the argument for * width at position " + b + " is not a number. Value: `" + f.width + "`.");
                f.width < 0 && (f.padRight = !0, f.width = -f.width);
              }
              if (h && "*" === f.precision) {
                if (f.precision = parseInt(arguments[b], 10), b += 1, l(f.precision)) throw new TypeError("the argument for * precision at position " + b + " is not a number. Value: `" + f.precision + "`.");
                f.precision < 0 && (f.precision = 1, h = !1);
              }
              switch (f.arg = arguments[b], f.specifier) {
                case "b":
                case "o":
                case "x":
                case "X":
                case "d":
                case "i":
                case "u":
                  h && (f.padZeros = !1), f.arg = e(f);
                  break;
                case "s":
                  f.maxWidth = h ? f.precision : -1, f.arg = String(f.arg);
                  break;
                case "c":
                  if (!l(f.arg)) {
                    if ((p = parseInt(f.arg, 10)) < 0 || p > 127) throw new Error("invalid character code. Value: " + f.arg);
                    f.arg = l(p) ? String(f.arg) : r(p);
                  }
                  break;
                case "e":
                case "E":
                case "f":
                case "F":
                case "g":
                case "G":
                  if (h || (f.precision = 6), y = parseFloat(f.arg), !isFinite(y)) {
                    if (!n(f.arg)) throw new Error("invalid floating-point number. Value: " + g);
                    y = f.arg, f.padZeros = !1;
                  }
                  f.arg = o(y, f);
                  break;
                default:
                  throw new Error("invalid specifier: " + f.specifier);
              }
              f.maxWidth >= 0 && f.arg.length > f.maxWidth && (f.arg = f.arg.substring(0, f.maxWidth)), f.padZeros ? f.arg = s(f.arg, f.width || f.precision, f.padRight) : f.width && (f.arg = i(f.arg, f.width, f.padRight)), g += f.arg || "", b += 1;
            }
            return g;
          }, w;
        }();
        return D = e;
      }(),
      t = function () {
        if (F) return M;
        F = 1;
        var e = function () {
          if (C) return $;
          C = 1;
          var e = /%(?:([1-9]\d*)\$)?([0 +\-#]*)(\*|\d+)?(?:(\.)(\*|\d+)?)?[hlL]?([%A-Za-z])/g;
          function t(e) {
            var t = {
              mapping: e[1] ? parseInt(e[1], 10) : void 0,
              flags: e[2],
              width: e[3],
              precision: e[5],
              specifier: e[6]
            };
            return "." === e[4] && void 0 === e[5] && (t.precision = "1"), t;
          }
          return $ = function (n) {
            var o, i, s, r;
            for (i = [], r = 0, s = e.exec(n); s;) (o = n.slice(r, e.lastIndex - s[0].length)).length && i.push(o), "%" === s[6] ? i.push("%") : i.push(t(s)), r = e.lastIndex, s = e.exec(n);
            return (o = n.slice(r)).length && i.push(o), i;
          };
        }();
        return M = e;
      }(),
      n = I ? N : (I = 1, N = function (e) {
        return "string" == typeof e;
      });
    return x = function ownName1(i) {
      var s, r;
      if (!n(i)) throw new TypeError(ownName1("invalid argument. First argument must be a string. Value: `%s`.", i));
      for (s = [t(i)], r = 1; r < arguments.length; r++) s.push(arguments[r]);
      return e.apply(null, s);
    }, x;
  }
  function ge() {
    if (T) return V;
    T = 1;
    var e = function () {
        if (O) return P;
        O = 1;
        var e = pe();
        return P = e;
      }
      /**
      	* @license Apache-2.0
      	*
      	* Copyright (c) 2018 The Stdlib Authors.
      	*
      	* Licensed under the Apache License, Version 2.0 (the "License");
      	* you may not use this file except in compliance with the License.
      	* You may obtain a copy of the License at
      	*
      	*    www.apache.org/licenses/LICENSE-2.0
      	*
      	* Unless required by applicable law or agreed to in writing, software
      	* distributed under the License is distributed on an "AS IS" BASIS,
      	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
      	* See the License for the specific language governing permissions and
      	* limitations under the License.
      	*/(),
      t = Object.prototype,
      n = t.toString,
      o = t.__defineGetter__,
      i = t.__defineSetter__,
      s = t.__lookupGetter__,
      r = t.__lookupSetter__;
    return V = function (a, l, c) {
      var u, h, d, f;
      if ("object" != _typeof(a) || null === a || "[object Array]" === n.call(a)) throw new TypeError(e("invalid argument. First argument must be an object. Value: `%s`.", a));
      if ("object" != _typeof(c) || null === c || "[object Array]" === n.call(c)) throw new TypeError(e("invalid argument. Property descriptor must be an object. Value: `%s`.", c));
      if ((h = "value" in c) && (s.call(a, l) || r.call(a, l) ? (u = a.__proto__, a.__proto__ = t, delete a[l], a[l] = c.value, a.__proto__ = u) : a[l] = c.value), d = "get" in c, f = "set" in c, h && (d || f)) throw new Error("invalid argument. Cannot specify one or more accessors and a value or writable attribute in the property descriptor.");
      return d && o && o.call(a, l, c.get), f && i && i.call(a, l, c.set), a;
    };
  }
  function be() {
    if (k) return U;
    k = 1;
    var e = function () {
      if (R) return _;
      R = 1;
      var e,
        t = function () {
          if (s) return i;
          s = 1;
          var e = function () {
            if (o) return n;
            o = 1;
            var e = "function" == typeof Object.defineProperty ? Object.defineProperty : null;
            return n = e;
          }();
          return i = function () {
            try {
              return e({}, "x", {}), !0;
            } catch (e) {
              return !1;
            }
          };
        }(),
        r = de(),
        a = ge();
      return e = t() ? r : a, _ = e;
    }();
    return U = function (t, n, o) {
      e(t, n, {
        configurable: !1,
        enumerable: !1,
        writable: !1,
        value: o
      });
    };
  }
  function ye() {
    if (B) return j;
    B = 1;
    var e = be();
    return j = e;
  }
  /**
  	* @license Apache-2.0
  	*
  	* Copyright (c) 2024 The Stdlib Authors.
  	*
  	* Licensed under the Apache License, Version 2.0 (the "License");
  	* you may not use this file except in compliance with the License.
  	* You may obtain a copy of the License at
  	*
  	*    www.apache.org/licenses/LICENSE-2.0
  	*
  	* Unless required by applicable law or agreed to in writing, software
  	* distributed under the License is distributed on an "AS IS" BASIS,
  	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  	* See the License for the specific language governing permissions and
  	* limitations under the License.
  	*/
  function ve() {
    if (G) return q;
    G = 1;
    var e = L ? X : (L = 1, X = function (e, t) {
      return t > 0 ? 0 : (1 - e) * t;
    });
    return q = e;
  }
  function we() {
    if (ae) return re;
    ae = 1;
    var e = Y ? z : (Y = 1, z = 17976931348623157e292),
      t = function () {
        if (H) return W;
        H = 1;
        var e = K ? J : (K = 1, J = function (e) {
          return Math.abs(e);
        });
        return W = e;
      }(),
      n = function () {
        if (te) return ee;
        te = 1;
        var e = Z ? Q : (Z = 1, Q = function (e) {
          return e * e;
        });
        return ee = e;
      }(),
      o = function () {
        if (se) return ie;
        se = 1;
        var e = function () {
          if (oe) return ne;
          oe = 1;
          var e = Math.sqrt;
          return ne = e;
        }();
        return ie = e;
      }
      /**
      	* @license Apache-2.0
      	*
      	* Copyright (c) 2023 The Stdlib Authors.
      	*
      	* Licensed under the Apache License, Version 2.0 (the "License");
      	* you may not use this file except in compliance with the License.
      	* You may obtain a copy of the License at
      	*
      	*    www.apache.org/licenses/LICENSE-2.0
      	*
      	* Unless required by applicable law or agreed to in writing, software
      	* distributed under the License is distributed on an "AS IS" BASIS,
      	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
      	* See the License for the specific language governing permissions and
      	* limitations under the License.
      	*/(),
      i = 44989137945431964e145,
      s = 11113793747425387e-178;
    return re = function (r, a, l, c) {
      var u, h, d, f, m, p, g, b, y, v, w;
      if (r <= 0) return 0;
      for (v = c, u = !0, h = 0, d = 0, f = 0, m = 0, b = 1, w = 0; w < r; w++) (y = t(a[v])) > 1997919072202235e131 ? (d += n(y * s), u = !1) : y < 14916681462400413e-170 ? u && (m += n(y * i)) : f += y * y, v += l;
      return d > 0 ? ((f > 0 || f > e || f != f) && (d += f * s * s), b = 1 / s, h = d) : m > 0 ? f > 0 || f > e || f != f ? (f = o(f), (m = o(m) / i) > f ? (g = f, p = m) : (g = m, p = f), b = 1, h = p * p * (1 + n(g / p))) : (b = 1 / i, h = m) : (b = 1, h = f), o(h) * b;
    };
  }
  /**
  	* @license Apache-2.0
  	*
  	* Copyright (c) 2020 The Stdlib Authors.
  	*
  	* Licensed under the Apache License, Version 2.0 (the "License");
  	* you may not use this file except in compliance with the License.
  	* You may obtain a copy of the License at
  	*
  	*    www.apache.org/licenses/LICENSE-2.0
  	*
  	* Unless required by applicable law or agreed to in writing, software
  	* distributed under the License is distributed on an "AS IS" BASIS,
  	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  	* See the License for the specific language governing permissions and
  	* limitations under the License.
  	*/
  var Ee,
    De,
    Ae,
    $e,
    Ce,
    Me,
    Fe,
    Ne,
    Ie,
    xe,
    Se,
    Pe,
    Oe = function () {
      if (he) return ue;
      he = 1;
      var e = ye(),
        t = function () {
          if (ce) return le;
          ce = 1;
          var e = ve(),
            t = we();
          return le = function (n, o, i) {
            var s = e(n, i);
            return t(n, o, i, s);
          };
        }();
      return e(t, "ndarray", we()), ue = t;
    }(),
    Ve = t(Oe);
  function Te() {
    return De ? Ee : (De = 1, Ee = function (e, t, n, o, i, s, r) {
      var a, l, c, u, h;
      if (a = 0, e <= 0) return a;
      if (l = o, c = r, 1 === n && 1 === s) {
        if ((u = e % 5) > 0) for (h = 0; h < u; h++) a += t[l] * i[c], l += 1, c += 1;
        if (e < 5) return a;
        for (h = u; h < e; h += 5) a += t[l] * i[c] + t[l + 1] * i[c + 1] + t[l + 2] * i[c + 2] + t[l + 3] * i[c + 3] + t[l + 4] * i[c + 4], l += 5, c += 5;
        return a;
      }
      for (h = 0; h < e; h++) a += t[l] * i[c], l += n, c += s;
      return a;
    });
  }
  /**
  	* @license Apache-2.0
  	*
  	* Copyright (c) 2019 The Stdlib Authors.
  	*
  	* Licensed under the Apache License, Version 2.0 (the "License");
  	* you may not use this file except in compliance with the License.
  	* You may obtain a copy of the License at
  	*
  	*    www.apache.org/licenses/LICENSE-2.0
  	*
  	* Unless required by applicable law or agreed to in writing, software
  	* distributed under the License is distributed on an "AS IS" BASIS,
  	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  	* See the License for the specific language governing permissions and
  	* limitations under the License.
  	*/
  function _e() {
    return Ne ? Fe : (Ne = 1, Fe = function (e, t, n, o, i, s, r) {
      var a, l, c, u;
      if (e <= 0) return i;
      if (a = o, l = r, 1 === n && 1 === s) {
        if ((c = e % 8) > 0) for (u = 0; u < c; u++) i[l] = t[a], a += n, l += s;
        if (e < 8) return i;
        for (u = c; u < e; u += 8) i[l] = t[a], i[l + 1] = t[a + 1], i[l + 2] = t[a + 2], i[l + 3] = t[a + 3], i[l + 4] = t[a + 4], i[l + 5] = t[a + 5], i[l + 6] = t[a + 6], i[l + 7] = t[a + 7], a += 8, l += 8;
        return i;
      }
      for (u = 0; u < e; u++) i[l] = t[a], a += n, l += s;
      return i;
    });
  }
  !function () {
    if (Me) return Ce;
    Me = 1;
    var e = ye(),
      t = function () {
        if ($e) return Ae;
        $e = 1;
        var e = ve(),
          t = Te();
        return Ae = function (n, o, i, s, r) {
          var a, l;
          return n <= 0 ? 0 : (a = e(n, i), l = e(n, r), t(n, o, i, a, s, r, l));
        };
      }();
    e(t, "ndarray", Te()), Ce = t;
  }();
  var Re,
    Ue,
    ke,
    je,
    Be,
    Xe,
    Le = function () {
      if (Pe) return Se;
      Pe = 1;
      var e = ye(),
        t = function () {
          if (xe) return Ie;
          xe = 1;
          var e = ve(),
            t = _e();
          return Ie = function (n, o, i, s, r) {
            var a, l;
            return n <= 0 ? s : (a = e(n, i), l = e(n, r), t(n, o, i, a, s, r, l));
          };
        }();
      return e(t, "ndarray", _e()), Se = t;
    }(),
    qe = t(Le);
  function Ge() {
    return Ue ? Re : (Ue = 1, Re = function (e, t, n, o, i, s, r, a) {
      var l, c, u, h;
      if (e <= 0 || 0 === t) return s;
      if (l = i, c = a, 1 === o && 1 === r) {
        if ((u = e % 4) > 0) for (h = 0; h < u; h++) s[c] += t * n[l], l += o, c += r;
        if (e < 4) return s;
        for (h = u; h < e; h += 4) s[c] += t * n[l], s[c + 1] += t * n[l + 1], s[c + 2] += t * n[l + 2], s[c + 3] += t * n[l + 3], l += 4, c += 4;
        return s;
      }
      for (h = 0; h < e; h++) s[c] += t * n[l], l += o, c += r;
      return s;
    });
  }
  var ze = function () {
      if (Xe) return Be;
      Xe = 1;
      var e = ye(),
        t = function () {
          if (je) return ke;
          je = 1;
          var e = ve(),
            t = Ge();
          return ke = function (n, o, i, s, r, a) {
            var l, c;
            return n <= 0 || 0 === o ? r : (l = e(n, s), c = e(n, a), t(n, o, i, s, l, r, a, c));
          };
        }();
      return e(t, "ndarray", Ge()), Be = t;
    }(),
    Ye = t(ze);
  function Je(e) {
    var t = isTypedArray(e, "Float64Array") ? e : new Float64Array(e);
    return Ve(t.length, t, 1);
  }
  function Ke(e, t, n) {
    var o = isTypedArray(t, "Float64Array") ? t : new Float64Array(t);
    Ye(o.length, e, o, 1, n, 1);
  }
  var We = /*#__PURE__*/function () {
    function We(e) {
      var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
      _classCallCheck(this, We);
      this.size = e, this.rowPointers = t ? t.rowPointers : new Int32Array(e + 1), this.columnIndices = t ? t.columnIndices : new Int32Array(0), this.values = new Float64Array(this.columnIndices.length), this.overflowRows = new Map();
    }
    return _createClass(We, [{
      key: "findEntry",
      value: function (e, t) {
        var n = this.rowPointers[e],
          o = this.rowPointers[e + 1] - 1;
        for (; n <= o;) {
          var _e2 = n + o >> 1,
            _i = this.columnIndices[_e2];
          if (_i === t) return _e2;
          _i < t ? n = _e2 + 1 : o = _e2 - 1;
        }
        return -1;
      }
    }, {
      key: "overflowRow",
      value: function (e) {
        var t = this.overflowRows.get(e);
        return t || (t = new Map(), this.overflowRows.set(e, t)), t;
      }
    }, {
      key: "addValue",
      value: function (e, t, n) {
        var o = this.findEntry(e, t);
        if (o >= 0) this.values[o] += n;else {
          var _o2$get;
          var _o2 = this.overflowRow(e);
          _o2.set(t, ((_o2$get = _o2.get(t)) !== null && _o2$get !== void 0 ? _o2$get : 0) + n);
        }
      }
    }, {
      key: "addLocalMatrix",
      value: function (e, t) {
        var n = e.length;
        for (var _o3 = 0; _o3 < n; _o3++) {
          var _i2 = e[_o3],
            _s = _o3 * n;
          for (var _o4 = 0; _o4 < n; _o4++) {
            var _n2 = t[_s + _o4];
            0 !== _n2 && this.addValue(_i2, e[_o4], _n2);
          }
        }
      }
    }, {
      key: "setValue",
      value: function (e, t, n) {
        var o = this.findEntry(e, t);
        o >= 0 ? this.values[o] = n : this.overflowRow(e).set(t, n);
      }
    }, {
      key: "getValue",
      value: function (e, t) {
        var _this$overflowRows$ge, _this$overflowRows$ge2;
        var n = this.findEntry(e, t);
        return n >= 0 ? this.values[n] : (_this$overflowRows$ge = (_this$overflowRows$ge2 = this.overflowRows.get(e)) === null || _this$overflowRows$ge2 === void 0 ? void 0 : _this$overflowRows$ge2.get(t)) !== null && _this$overflowRows$ge !== void 0 ? _this$overflowRows$ge : 0;
      }
    }, {
      key: "clearRow",
      value: function (e) {
        this.values.fill(0, this.rowPointers[e], this.rowPointers[e + 1]), this.overflowRows["delete"](e);
      }
    }, {
      key: "imposeDirichletValues",
      value: function (e, t) {
        var _this = this;
        var n = new Uint8Array(this.size),
          o = new Float64Array(this.size);
        e.forEach(function (e, t) {
          n[t] = 1, o[t] = e;
        });
        var _loop = function (_e3) {
          if (n[_e3]) return 1; // continue
          for (var _i3 = _this.rowPointers[_e3]; _i3 < _this.rowPointers[_e3 + 1]; _i3++) {
            var _s2 = _this.columnIndices[_i3];
            n[_s2] && (t[_e3] -= _this.values[_i3] * o[_s2], _this.values[_i3] = 0);
          }
          var i = _this.overflowRows.get(_e3);
          i === null || i === void 0 || i.forEach(function (s, r) {
            n[r] && (t[_e3] -= s * o[r], i["delete"](r));
          });
        };
        for (var _e3 = 0; _e3 < this.size; _e3++) {
          if (_loop(_e3)) continue;
        }
        e.forEach(function (e, n) {
          t[n] = e, _this.clearRow(n), _this.setValue(n, n, 1);
        });
      }
    }, {
      key: "forEachInRow",
      value: function (e, t) {
        var n = this.rowPointers[e],
          o = this.rowPointers[e + 1],
          i = this.overflowRows.get(e);
        if (!i) {
          for (var _e4 = n; _e4 < o; _e4++) 0 !== this.values[_e4] && t(this.columnIndices[_e4], this.values[_e4]);
          return;
        }
        var s = _toConsumableArray(i).sort(function (_ref, _ref2) {
          var _ref3 = _slicedToArray(_ref, 1),
            e = _ref3[0];
          var _ref4 = _slicedToArray(_ref2, 1),
            t = _ref4[0];
          return e - t;
        });
        var r = n;
        var _iterator = _createForOfIteratorHelper(s),
          _step;
        try {
          for (_iterator.s(); !(_step = _iterator.n()).done;) {
            var _step$value = _slicedToArray(_step.value, 2),
              _e5 = _step$value[0],
              _n3 = _step$value[1];
            for (; r < o && this.columnIndices[r] < _e5; r++) 0 !== this.values[r] && t(this.columnIndices[r], this.values[r]);
            0 !== _n3 && t(_e5, _n3);
          }
        } catch (err) {
          _iterator.e(err);
        } finally {
          _iterator.f();
        }
        for (; r < o; r++) 0 !== this.values[r] && t(this.columnIndices[r], this.values[r]);
      }
    }, {
      key: "rowNonZeros",
      value: function (e) {
        var t = 0;
        return this.forEachInRow(e, function () {
          return t++;
        }), t;
      }
    }, {
      key: "toCSR",
      value: function () {
        var e = new Int32Array(this.size + 1);
        for (var _t2 = 0; _t2 < this.size; _t2++) e[_t2 + 1] = e[_t2] + this.rowNonZeros(_t2);
        var t = new Int32Array(e[this.size]),
          n = new Float64Array(e[this.size]);
        var o = 0;
        for (var _e6 = 0; _e6 < this.size; _e6++) this.forEachInRow(_e6, function (e, i) {
          t[o] = e, n[o] = i, o++;
        });
        return {
          rowPointers: e,
          columnIndices: t,
          values: n
        };
      }
    }, {
      key: "toCSC",
      value: function () {
        var _this2 = this;
        var e = new Array(this.size + 1).fill(0);
        for (var _t3 = 0; _t3 < this.size; _t3++) this.forEachInRow(_t3, function (t) {
          return e[t + 1]++;
        });
        for (var _t4 = 0; _t4 < this.size; _t4++) e[_t4 + 1] += e[_t4];
        var t = e[this.size],
          n = new Array(t),
          o = new Array(t),
          i = e.slice(0, this.size);
        var _loop2 = function (_e7) {
          _this2.forEachInRow(_e7, function (t, s) {
            var r = i[t]++;
            n[r] = s, o[r] = _e7;
          });
        };
        for (var _e7 = 0; _e7 < this.size; _e7++) {
          _loop2(_e7);
        }
        return {
          values: n,
          index: o,
          ptr: e,
          size: [this.size, this.size]
        };
      }
    }, {
      key: "toDense",
      value: function () {
        var _this3 = this;
        var e = Array.from({
          length: this.size
        }, function () {
          return new Array(_this3.size).fill(0);
        });
        var _loop3 = function (_t5) {
          _this3.forEachInRow(_t5, function (n, o) {
            return e[_t5][n] = o;
          });
        };
        for (var _t5 = 0; _t5 < this.size; _t5++) {
          _loop3(_t5);
        }
        return e;
      }
    }], [{
      key: "fromElementDofs",
      value: function (e, t, n) {
        var o = new Int32Array(t + 1),
          i = new Array(t);
        for (var _e8 = 0; _e8 < t; _e8++) i[_e8] = Int32Array.from(n(_e8)), o[_e8 + 1] = o[_e8] + i[_e8].length;
        var s = new Int32Array(e + 1);
        for (var _i5 = 0, _i4 = i; _i5 < _i4.length; _i5++) {
          var _e9 = _i4[_i5];
          var _iterator2 = _createForOfIteratorHelper(_e9),
            _step2;
          try {
            for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
              var _t6 = _step2.value;
              s[_t6 + 1]++;
            }
          } catch (err) {
            _iterator2.e(err);
          } finally {
            _iterator2.f();
          }
        }
        for (var _t7 = 0; _t7 < e; _t7++) s[_t7 + 1] += s[_t7];
        var r = new Int32Array(s[e]),
          a = s.slice(0, e);
        i.forEach(function (e, t) {
          var _iterator3 = _createForOfIteratorHelper(e),
            _step3;
          try {
            for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
              var _n4 = _step3.value;
              r[a[_n4]++] = t;
            }
          } catch (err) {
            _iterator3.e(err);
          } finally {
            _iterator3.f();
          }
        });
        var l = new Int32Array(e).fill(-1),
          c = new Int32Array(e + 1),
          u = function (e, t) {
            for (var _n5 = s[e]; _n5 < s[e + 1]; _n5++) {
              var _iterator4 = _createForOfIteratorHelper(i[r[_n5]]),
                _step4;
              try {
                for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
                  var _o5 = _step4.value;
                  l[_o5] !== e && (l[_o5] = e, t(_o5));
                }
              } catch (err) {
                _iterator4.e(err);
              } finally {
                _iterator4.f();
              }
            }
          };
        var _loop4 = function () {
          var e = 0;
          u(_t8, function () {
            return e++;
          }), c[_t8 + 1] = c[_t8] + e;
        };
        for (var _t8 = 0; _t8 < e; _t8++) {
          _loop4();
        }
        l.fill(-1);
        var h = new Int32Array(c[e]);
        var _loop5 = function () {
          var e = c[_t9];
          u(_t9, function (t) {
            return h[e++] = t;
          }), h.subarray(c[_t9], c[_t9 + 1]).sort();
        };
        for (var _t9 = 0; _t9 < e; _t9++) {
          _loop5();
        }
        return new We(e, {
          rowPointers: c,
          columnIndices: h
        });
      }
    }, {
      key: "fromDense",
      value: function (e) {
        var t = new We(e.length);
        return e.forEach(function (e, n) {
          e.forEach(function (e, o) {
            0 !== e && t.setValue(n, o, e);
          });
        }), t;
      }
    }]);
  }();
  var He = /*#__PURE__*/function (_Error) {
    function He(e, t) {
      var _this4;
      var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : [t];
      _classCallCheck(this, He);
      _this4 = _callSuper(this, He, [t]), _this4.name = "FEAScriptError", _this4.code = e, _this4.details = n;
      return _this4;
    }
    _inherits(He, _Error);
    return _createClass(He, null, [{
      key: "throwIfAny",
      value: function (e, t) {
        if (0 === t.length) return;
        var n = 1 === t.length ? t[0] : "".concat(t.length, " problems found:\n").concat(t.map(function (e) {
          return "  - ".concat(e);
        }).join("\n"));
        throw new He(e, n, t);
      }
    }]);
  }(/*#__PURE__*/_wrapNativeSuper(Error));
  var Qe = "basic";
  function Ze(e) {
    "debug" === Qe && console.log("%c[DEBUG] " + e, "color: #2196F3; font-weight: bold;");
  }
  function et(e) {
    "basic" !== Qe && "debug" !== Qe || console.log("%c[INFO] " + e, "color: #4CAF50; font-weight: bold;");
  }
  function tt(e) {
    console.log("%c[WARN] " + e, "color: #FF9800; font-weight: bold;");
  }
  /**
  	 * @license
  	 * Copyright 2019 Google LLC
  	 * SPDX-License-Identifier: Apache-2.0
  	 */
  var nt = new WeakMap();
  function ot(e, t) {
    var _e$toArray, _e$toArray2;
    var n = "Check that the coefficient functions return finite numbers over the whole domain, and that no mesh element is degenerate (zero area or length).",
      o = Array.prototype.findIndex.call(t, function (e) {
        return !Number.isFinite(e);
      });
    if (-1 !== o) throw new He("NON_FINITE_VALUES", "The assembled right-hand side contains NaN or infinite values (first at entry ".concat(o, " of ").concat(t.length, "). ").concat(n));
    var i;
    if (i = e instanceof We ? e.values.every(Number.isFinite) && _toConsumableArray(e.overflowRows.values()).every(function (e) {
      return _toConsumableArray(e.values()).every(Number.isFinite);
    }) : ((_e$toArray = e === null || e === void 0 || (_e$toArray2 = e.toArray) === null || _e$toArray2 === void 0 ? void 0 : _e$toArray2.call(e)) !== null && _e$toArray !== void 0 ? _e$toArray : e).every(function (e) {
      return Array.prototype.every.call(e, Number.isFinite);
    }), !i) throw new He("NON_FINITE_VALUES", "The assembled system matrix contains NaN or infinite values. ".concat(n));
  }
  function it(e, t, n) {
    var o = t.length;
    var i = 0,
      s = 0;
    var _loop6 = function () {
      var a = 0;
      if (e instanceof We) e.forEachInRow(_r, function (e, t) {
        a += t * n[e];
      });else {
        var _t0 = e[_r];
        for (var _e0 = 0; _e0 < o; _e0++) a += _t0[_e0] * n[_e0];
      }
      i += Math.pow(t[_r] - a, 2), s += Math.pow(t[_r], 2);
    };
    for (var _r = 0; _r < o; _r++) {
      _loop6();
    }
    return Math.sqrt(i) / (Math.sqrt(s) || 1);
  }
  function st(e, t, n) {
    var o = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    var _o$maxIterations = o.maxIterations,
      i = _o$maxIterations === void 0 ? 1e4 : _o$maxIterations,
      _o$tolerance = o.tolerance,
      s = _o$tolerance === void 0 ? 1e-8 : _o$tolerance,
      r = o.ordering,
      a = o.pivotThreshold;
    var l = new Float64Array(0),
      c = !0,
      u = null;
    if (ot(t, n), et("Solving system using ".concat(e, "...")), console.time("systemSolving"), "lusolve" === e) l = function () {
      throw new He("UNSUPPORTED_SOLVER", 'The lite build of FEAScript has no "lusolve" solver. Use "frontal" or "jacobi", or the full build for "lusolve".');
    }().solutionVector;else {
      if ("jacobi" !== e) throw console.timeEnd("systemSolving"), new He("UNSUPPORTED_SOLVER", "Unknown solver method: ".concat(e));
      {
        var _e1 = function (e, t, n) {
          var o = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
          var i = o.maxIterations,
            s = o.tolerance,
            r = e instanceof We ? e : We.fromDense(e),
            _r$toCSR = r.toCSR(),
            a = _r$toCSR.rowPointers,
            l = _r$toCSR.columnIndices,
            c = _r$toCSR.values,
            u = r.size,
            h = new Float64Array(u);
          for (var _e10 = 0; _e10 < u; _e10++) for (var _t1 = a[_e10]; _t1 < a[_e10 + 1]; _t1++) l[_t1] === _e10 && (h[_e10] = c[_t1]);
          var d = new Float64Array(t);
          var f = new Float64Array(n),
            m = new Float64Array(u);
          var p = new Float64Array(u),
            g = Je(d) || 1;
          for (var _e11 = 0; _e11 < i; _e11++) {
            for (var _e12 = 0; _e12 < u; _e12++) {
              var _t10 = 0;
              for (var _n6 = a[_e12]; _n6 < a[_e12 + 1]; _n6++) {
                var _o6 = l[_n6];
                _o6 !== _e12 && (_t10 += c[_n6] * f[_o6]);
              }
              m[_e12] = (d[_e12] - _t10) / h[_e12];
            }
            for (var _e13 = 0; _e13 < u; _e13++) p[_e13] = h[_e13] * (m[_e13] - f[_e13]);
            var _t11 = Je(p) / g;
            if (y = f, qe((b = m).length, b, 1, y, 1), _t11 < s) return {
              solutionVector: f,
              iterations: _e11 + 1,
              converged: !0
            };
          }
          var b, y;
          return {
            solutionVector: f,
            iterations: i,
            converged: !1
          };
        }(t, n, new Array(n.length).fill(0), {
          maxIterations: i,
          tolerance: s
        });
        l = _e1.solutionVector, c = _e1.converged, u = _e1.iterations, c && Ze("Jacobi method converged in ".concat(u, " iterations"));
      }
    }
    if (console.timeEnd("systemSolving"), !c) throw new He("NOT_CONVERGED", "Jacobi method did not converge after ".concat(u, " iterations"));
    return et("System solved successfully"), {
      solutionVector: l,
      converged: c,
      iterations: u,
      residual: it(t, n, l)
    };
  }
  "FinalizationRegistry" in globalThis && new FinalizationRegistry(function (e) {
    var t = (nt.get(e) || 0) - 1;
    nt.set(e, t), 0 === t && function (e) {
      (function (e, t, n) {
        return new Promise(function (o) {
          var i = new Array(4).fill(0).map(function () {
            return Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16);
          }).join("-");
          t.set(i, o), e.start && e.start(), e.postMessage(Object.assign({
            id: i
          }, n), void 0);
        });
      })(e, new Map(), {
        type: "RELEASE"
      }).then(function () {
        var t;
        (function (e) {
          return "MessagePort" === e.constructor.name;
        })(t = e) && t.close();
      });
    }(e);
  });
  var rt = {
      linear: {
        0: [0, 2],
        1: [0, 1],
        2: [1, 2]
      },
      quadratic: {
        0: [0, 3, 5],
        1: [0, 1, 2],
        2: [2, 4, 5]
      }
    },
    at = {
      linear: {
        0: [0],
        1: [1]
      },
      quadratic: {
        0: [0],
        1: [2]
      }
    },
    lt = {
      linear: {
        0: [0, 2],
        1: [0, 1],
        2: [1, 3],
        3: [2, 3]
      },
      quadratic: {
        0: [0, 3, 6],
        1: [0, 1, 2],
        2: [2, 5, 8],
        3: [6, 7, 8]
      }
    };
  function ct(e, t) {
    var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : "quad";
    return "1D" === e ? at[t] : "triangle" === n ? rt[t] : lt[t];
  }
  var ut = /*#__PURE__*/function () {
    function ut(_ref5) {
      var e = _ref5.meshDimension,
        _ref5$elementOrder = _ref5.elementOrder,
        t = _ref5$elementOrder === void 0 ? "linear" : _ref5$elementOrder,
        _ref5$elementShape = _ref5.elementShape,
        n = _ref5$elementShape === void 0 ? "quad" : _ref5$elementShape;
      _classCallCheck(this, ut);
      this.meshDimension = e, this.elementOrder = t, this.elementShape = n;
    }
    return _createClass(ut, [{
      key: "getBasisFunctions",
      value: function (e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
        var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : null;
        var o = [],
          i = [],
          s = [],
          r = [];
        if ("1D" === this.meshDimension) {
          if ("linear" === this.elementOrder) o[0] = 1 - e, o[1] = e, i[0] = -1, i[1] = 1;else if ("quadratic" === this.elementOrder) o[0] = 1 - 3 * e + 2 * Math.pow(e, 2), o[1] = 4 * e - 4 * Math.pow(e, 2), o[2] = 2 * Math.pow(e, 2) - e, i[0] = 4 * e - 3, i[1] = 4 - 8 * e, i[2] = 4 * e - 1;else if ("hermiteCubic" === this.elementOrder) {
            if (null === n) throw new He("INTERNAL_ERROR", "elementLength is required to evaluate 'hermiteCubic' basis functions");
            var _a = n;
            o[0] = 2 * Math.pow(e, 3) - 3 * Math.pow(e, 2) + 1, o[1] = _a * (Math.pow(e, 3) - 2 * Math.pow(e, 2) + e), o[2] = -2 * Math.pow(e, 3) + 3 * Math.pow(e, 2), o[3] = _a * (Math.pow(e, 3) - Math.pow(e, 2)), i[0] = 6 * Math.pow(e, 2) - 6 * e, i[1] = _a * (3 * Math.pow(e, 2) - 4 * e + 1), i[2] = -6 * Math.pow(e, 2) + 6 * e, i[3] = _a * (3 * Math.pow(e, 2) - 2 * e), r[0] = 12 * e - 6, r[1] = _a * (6 * e - 4), r[2] = -12 * e + 6, r[3] = _a * (6 * e - 2);
          }
        } else if ("2D" === this.meshDimension) {
          if (null === t) throw new He("INTERNAL_ERROR", "Eta coordinate is required for 2D elements");
          if ("triangle" === this.elementShape) {
            var _l = 1 - e - t;
            "linear" === this.elementOrder ? (o[0] = _l, o[1] = t, o[2] = e, i[0] = -1, i[1] = 0, i[2] = 1, s[0] = -1, s[1] = 1, s[2] = 0) : "quadratic" === this.elementOrder && (o[0] = _l * (2 * _l - 1), o[1] = 4 * _l * t, o[2] = t * (2 * t - 1), o[3] = 4 * _l * e, o[4] = 4 * e * t, o[5] = e * (2 * e - 1), i[0] = 1 - 4 * _l, i[1] = -4 * t, i[2] = 0, i[3] = 4 * (_l - e), i[4] = 4 * t, i[5] = 4 * e - 1, s[0] = 1 - 4 * _l, s[1] = 4 * (_l - t), s[2] = 4 * t - 1, s[3] = -4 * e, s[4] = 4 * e, s[5] = 0);
          } else if ("linear" === this.elementOrder) {
            var _c = function (e) {
              return 1 - e;
            };
            o[0] = _c(e) * _c(t), o[1] = _c(e) * t, o[2] = e * _c(t), o[3] = e * t, i[0] = -1 * _c(t), i[1] = -1 * t, i[2] = 1 * _c(t), i[3] = 1 * t, s[0] = -1 * _c(e), s[1] = 1 * _c(e), s[2] = -1 * e, s[3] = 1 * e;
          } else if ("quadratic" === this.elementOrder) {
            var _u = function (e) {
              return 2 * Math.pow(e, 2) - 3 * e + 1;
            };
            var _h = function (e) {
              return -4 * Math.pow(e, 2) + 4 * e;
            };
            var _d = function (e) {
              return 2 * Math.pow(e, 2) - e;
            };
            var _f = function (e) {
              return 4 * e - 3;
            };
            var _m = function (e) {
              return -8 * e + 4;
            };
            var _p = function (e) {
              return 4 * e - 1;
            };
            o[0] = _u(e) * _u(t), o[1] = _u(e) * _h(t), o[2] = _u(e) * _d(t), o[3] = _h(e) * _u(t), o[4] = _h(e) * _h(t), o[5] = _h(e) * _d(t), o[6] = _d(e) * _u(t), o[7] = _d(e) * _h(t), o[8] = _d(e) * _d(t), i[0] = _f(e) * _u(t), i[1] = _f(e) * _h(t), i[2] = _f(e) * _d(t), i[3] = _m(e) * _u(t), i[4] = _m(e) * _h(t), i[5] = _m(e) * _d(t), i[6] = _p(e) * _u(t), i[7] = _p(e) * _h(t), i[8] = _p(e) * _d(t), s[0] = _u(e) * _f(t), s[1] = _u(e) * _m(t), s[2] = _u(e) * _p(t), s[3] = _h(e) * _f(t), s[4] = _h(e) * _m(t), s[5] = _h(e) * _p(t), s[6] = _d(e) * _f(t), s[7] = _d(e) * _m(t), s[8] = _d(e) * _p(t);
          }
        }
        return {
          basisFunction: o,
          basisFunctionDerivKsi: i,
          basisFunctionDerivEta: s,
          basisFunctionDerivKsi2: r
        };
      }
    }]);
  }();
  var ht = /*#__PURE__*/function () {
    function ht(_ref6) {
      var e = _ref6.meshDimension,
        _ref6$elementOrder = _ref6.elementOrder,
        t = _ref6$elementOrder === void 0 ? "linear" : _ref6$elementOrder,
        _ref6$elementShape = _ref6.elementShape,
        n = _ref6$elementShape === void 0 ? "quad" : _ref6$elementShape;
      _classCallCheck(this, ht);
      this.meshDimension = e, this.elementOrder = t, this.elementShape = n;
    }
    return _createClass(ht, [{
      key: "getGaussPointsAndWeights",
      value: function () {
        var e = [],
          t = [];
        if ("triangle" === this.elementShape) {
          if ("linear" === this.elementOrder) e = [[1 / 6, 1 / 6], [2 / 3, 1 / 6], [1 / 6, 2 / 3]], t = [1 / 6, 1 / 6, 1 / 6];else if ("quadratic" === this.elementOrder) {
            var _n7 = .4459484909159649,
              _o7 = .0915762135097707,
              _i6 = .11169079483900575,
              _s3 = .05497587182766095;
            e = [[_n7, _n7], [1 - 2 * _n7, _n7], [_n7, 1 - 2 * _n7], [_o7, _o7], [1 - 2 * _o7, _o7], [_o7, 1 - 2 * _o7]], t = [_i6, _i6, _i6, _s3, _s3, _s3];
          }
        } else "linear" === this.elementOrder ? (e[0] = (1 - 1 / Math.sqrt(3)) / 2, e[1] = (1 + 1 / Math.sqrt(3)) / 2, t[0] = .5, t[1] = .5) : "quadratic" === this.elementOrder ? (e[0] = (1 - Math.sqrt(.6)) / 2, e[1] = .5, e[2] = (1 + Math.sqrt(.6)) / 2, t[0] = 5 / 18, t[1] = 8 / 18, t[2] = 5 / 18) : "hermiteCubic" === this.elementOrder && (e[0] = .03376524289842399, e[1] = .16939530676686776, e[2] = .38069040695840156, e[3] = .6193095930415985, e[4] = .8306046932331322, e[5] = .966234757101576, t[0] = .08566224618958516, t[1] = .1803807865240693, t[2] = .23395696728634552, t[3] = .23395696728634552, t[4] = .1803807865240693, t[5] = .08566224618958516);
        return {
          gaussPoints: e,
          gaussWeights: t
        };
      }
    }]);
  }();
  function dt(e, t) {
    var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : "quad";
    var o = [];
    if ("triangle" === n) for (var _n8 = 0; _n8 < e.length; _n8++) {
      var _e$_n = _slicedToArray(e[_n8], 2),
        _i7 = _e$_n[0],
        _s4 = _e$_n[1];
      o.push([_i7, _s4, t[_n8]]);
    } else for (var _n9 = 0; _n9 < e.length; _n9++) for (var _i8 = 0; _i8 < e.length; _i8++) o.push([e[_n9], e[_i8], t[_n9] * t[_i8]]);
    return o;
  }
  function ft(e) {
    var t = e.basisFunction,
      n = e.basisFunctionDerivKsi,
      o = e.nodesXCoordinates,
      i = e.localToGlobalMap,
      s = e.nodesPerElement,
      _e$basisFunctionDeriv = e.basisFunctionDerivX,
      r = _e$basisFunctionDeriv === void 0 ? [] : _e$basisFunctionDeriv;
    var a = 0,
      l = 0;
    for (var _e14 = 0; _e14 < s; _e14++) a += o[i[_e14]] * t[_e14], l += o[i[_e14]] * n[_e14];
    var c = l;
    for (var _e15 = 0; _e15 < s; _e15++) r[_e15] = n[_e15] / c;
    return {
      xCoordinates: a,
      detJacobian: c,
      basisFunctionDerivX: r
    };
  }
  function mt(e) {
    var t = e.basisFunction,
      n = e.basisFunctionDerivKsi,
      o = e.basisFunctionDerivEta,
      i = e.nodesXCoordinates,
      s = e.nodesYCoordinates,
      r = e.localToGlobalMap,
      a = e.nodesPerElement,
      _e$basisFunctionDeriv2 = e.basisFunctionDerivX,
      l = _e$basisFunctionDeriv2 === void 0 ? [] : _e$basisFunctionDeriv2,
      _e$basisFunctionDeriv3 = e.basisFunctionDerivY,
      c = _e$basisFunctionDeriv3 === void 0 ? [] : _e$basisFunctionDeriv3;
    var u = 0,
      h = 0,
      d = 0,
      f = 0,
      m = 0,
      p = 0;
    for (var _e16 = 0; _e16 < a; _e16++) u += i[r[_e16]] * t[_e16], h += s[r[_e16]] * t[_e16], d += i[r[_e16]] * n[_e16], f += i[r[_e16]] * o[_e16], m += s[r[_e16]] * n[_e16], p += s[r[_e16]] * o[_e16];
    var g = d * p - f * m;
    for (var _e17 = 0; _e17 < a; _e17++) l[_e17] = (p * n[_e17] - m * o[_e17]) / g, c[_e17] = (d * o[_e17] - f * n[_e17]) / g;
    return {
      xCoordinates: u,
      yCoordinates: h,
      detJacobian: g,
      basisFunctionDerivX: l,
      basisFunctionDerivY: c
    };
  }
  function pt(e) {
    var _ref7 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
      _ref7$withMatrix = _ref7.withMatrix,
      t = _ref7$withMatrix === void 0 ? !0 : _ref7$withMatrix;
    var n = e.totalNodes,
      o = e.totalElements,
      i = e.nop,
      s = e.meshDimension,
      r = e.elementOrder,
      a = e.elementShape;
    var l = new Array(n).fill(0),
      c = t ? We.fromElementDofs(n, o, function (e) {
        return i[e].map(function (e) {
          return e - 1;
        });
      }) : null;
    var u = new ut({
      meshDimension: s,
      elementOrder: r,
      elementShape: a
    });
    var h = new ht({
        meshDimension: s,
        elementOrder: r,
        elementShape: a
      }).getGaussPointsAndWeights(),
      d = h.gaussPoints,
      f = h.gaussWeights;
    var m = "2D" === s ? dt(d, f, a) : [],
      p = "1D" === s ? d.map(function (e) {
        return u.getBasisFunctions(e);
      }) : m.map(function (_ref8) {
        var _ref9 = _slicedToArray(_ref8, 2),
          e = _ref9[0],
          t = _ref9[1];
        return u.getBasisFunctions(e, t);
      }),
      g = i[0].length;
    return {
      residualVector: l,
      jacobianMatrix: c,
      localToGlobalMap: [],
      basisFunctions: u,
      gaussPoints: d,
      gaussWeights: f,
      integrationPoints2D: m,
      referenceBasisFunctions: p,
      nodesPerElement: g
    };
  }
  var gt = {},
    bt = {},
    yt = {
      currentElementIndex: 0
    },
    vt = {};
  var wt;
  function Et(e, t, n, o) {
    var i = pt(t, {
        withMatrix: !1
      }),
      s = t.nodesXCoordinates.length,
      r = t.totalElements,
      a = i.nodesPerElement,
      _ref0 = function (e, t, n) {
        var o = e.nop,
          i = e.nodesXCoordinates,
          s = e.nodesYCoordinates,
          r = [Int32Array.from({
            length: t
          }, function (e, t) {
            return t;
          })],
          a = new Float64Array(t),
          l = new Float64Array(t);
        for (var _e18 = 0; _e18 < t; _e18++) {
          var _t12 = o[_e18];
          var _iterator5 = _createForOfIteratorHelper(_t12),
            _step5;
          try {
            for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
              var _s5;
              var _n0 = _step5.value;
              a[_e18] += i[_n0 - 1], l[_e18] += (_s5 = s === null || s === void 0 ? void 0 : s[_n0 - 1]) !== null && _s5 !== void 0 ? _s5 : 0;
            }
          } catch (err) {
            _iterator5.e(err);
          } finally {
            _iterator5.f();
          }
          a[_e18] /= _t12.length, l[_e18] /= _t12.length;
        }
        if ("2D" === e.meshDimension) {
          r.push(r[0].slice().sort(function (e, t) {
            return a[e] - a[t] || l[e] - l[t];
          }), r[0].slice().sort(function (e, t) {
            return l[e] - l[t] || a[e] - a[t];
          }));
          var _e19 = new Int32Array(n + 1);
          var _iterator6 = _createForOfIteratorHelper(o),
            _step6;
          try {
            for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
              var _t16 = _step6.value;
              var _iterator9 = _createForOfIteratorHelper(_t16),
                _step9;
              try {
                for (_iterator9.s(); !(_step9 = _iterator9.n()).done;) {
                  var _n11 = _step9.value;
                  _e19[_n11]++;
                }
              } catch (err) {
                _iterator9.e(err);
              } finally {
                _iterator9.f();
              }
            }
          } catch (err) {
            _iterator6.e(err);
          } finally {
            _iterator6.f();
          }
          for (var _t13 = 0; _t13 < n; _t13++) _e19[_t13 + 1] += _e19[_t13];
          var _i9 = new Int32Array(_e19[n]),
            _s6 = _e19.slice(0, n);
          o.forEach(function (e, t) {
            var _iterator7 = _createForOfIteratorHelper(e),
              _step7;
            try {
              for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
                var _n1 = _step7.value;
                _i9[_s6[_n1 - 1]++] = t;
              }
            } catch (err) {
              _iterator7.e(err);
            } finally {
              _iterator7.f();
            }
          });
          var _c2 = function (n) {
            var s = new Int32Array(t),
              r = new Uint8Array(t);
            var a = 0;
            for (var _l2 = n, _c3 = 0; a < t; _l2 = _c3) {
              for (; r[_l2];) _l2 = ++_c3;
              r[_l2] = 1, s[a++] = _l2;
              for (var _t14 = a - 1; _t14 < a; _t14++) {
                var _iterator8 = _createForOfIteratorHelper(o[s[_t14]]),
                  _step8;
                try {
                  for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
                    var _n10 = _step8.value;
                    for (var _t15 = _e19[_n10 - 1]; _t15 < _e19[_n10]; _t15++) {
                      var _e20 = _i9[_t15];
                      r[_e20] || (r[_e20] = 1, s[a++] = _e20);
                    }
                  }
                } catch (err) {
                  _iterator8.e(err);
                } finally {
                  _iterator8.f();
                }
              }
            }
            return s;
          };
          var _u2 = 0;
          for (var _e21 = 0; _e21 < 2; _e21++) _u2 = _c2(_u2)[t - 1];
          r.push(_c2(_u2));
        }
        var c = null;
        for (var _i0 = 0, _r2 = r; _i0 < _r2.length; _i0++) {
          var _e22 = _r2[_i0];
          var _t17 = Dt(o, _e22, n);
          (!c || _t17 < c.maxFrontWidth) && (c = {
            elementOrder: _e22,
            maxFrontWidth: _t17
          });
        }
        return c;
      }(t, r, s),
      l = _ref0.elementOrder,
      c = _ref0.maxFrontWidth;
    !function (e, t, n, o) {
      gt.nodalNumbering = Array(t).fill().map(function () {
        return Array(e).fill(0);
      }), gt.nodeConstraintCode = Array(n).fill(0), gt.boundaryValues = Array(n).fill(0), gt.globalResidualVector = Array(n).fill(0), gt.solutionVector = Array(n).fill(0), bt.writeFlag = 0, bt.totalNodes = n, bt.transformationFlag = 0, bt.nodesPerElement = Array(t).fill(0), bt.maxFrontWidth = o, bt.globalSolutionVector = new Float64Array(n), bt.frontDataIndex = 0, yt.localJacobianMatrix = Array(e).fill().map(function () {
        return Array(e).fill(0);
      }), yt.currentElementIndex = 0, vt.frontValues = new Float64Array(n * (2 * o + 4) + 4), vt.columnHeaders = new Float64Array(o), vt.pivotRow = new Float64Array(o);
    }(a, r, s, c), bt.elementOrder = l, Ze("Frontal solver: maximum front width ".concat(c, " of ").concat(s, " nodes")), et("Solving system using frontal..."), console.time("systemSolving"), wt = new ut({
      meshDimension: t.meshDimension,
      elementOrder: t.elementOrder,
      elementShape: t.elementShape
    });
    for (var _e23 = 0; _e23 < t.totalElements; _e23++) {
      var _n12 = l[_e23];
      for (var _o8 = 0; _o8 < i.nodesPerElement; _o8++) gt.nodalNumbering[_e23][_o8] = t.nop[_n12][_o8];
    }
    for (var _e24 = 0; _e24 < t.nodesXCoordinates.length; _e24++) gt.nodeConstraintCode[_e24] = 0, gt.boundaryValues[_e24] = 0;
    n.imposeDirichletBoundaryConditionsFront(gt.nodeConstraintCode, gt.boundaryValues, o);
    for (var _e25 = 0; _e25 < t.nodesXCoordinates.length; _e25++) gt.globalResidualVector[_e25] = 0;
    bt.totalNodes = t.nodesXCoordinates.length, bt.writeFlag = 0, bt.transformationFlag = 1;
    for (var _e26 = 0; _e26 < t.totalElements; _e26++) bt.nodesPerElement[_e26] = i.nodesPerElement;
    !function (e, t, n, o) {
      var i = e.totalElements,
        s = e.nodesXCoordinates.length,
        r = bt.maxFrontWidth;
      var a,
        l = Array(t.nodesPerElement).fill(0),
        c = Array(t.nodesPerElement).fill(0),
        u = new Float64Array(r),
        h = new Int32Array(r),
        d = new Int32Array(r),
        f = new Int32Array(r),
        m = Array.from({
          length: r
        }, function () {
          return new Float64Array(r);
        }),
        p = new Uint8Array(s),
        g = 1;
      bt.writeFlag++;
      if (yt.currentElementIndex = 0, 0 !== bt.transformationFlag) for (var _e27 = 0; _e27 < i; _e27++) {
        var _t18 = i - _e27 - 1;
        for (var _e28 = 0; _e28 < bt.nodesPerElement[_t18]; _e28++) {
          var _n13 = gt.nodalNumbering[_t18][_e28];
          0 === p[_n13 - 1] && (p[_n13 - 1] = 1, gt.nodalNumbering[_t18][_e28] = -gt.nodalNumbering[_t18][_e28]);
        }
      }
      bt.transformationFlag = 0;
      var b = 0,
        y = 0;
      for (;;) {
        var _s7 = !1;
        for (var _e29 = 0; _e29 < b; _e29++) if (vt.columnHeaders[_e29] < 0) {
          _s7 = !0;
          break;
        }
        var _p2 = !1,
          _v = 0,
          _w = 0;
        if (!_s7 && yt.currentElementIndex < i && (yt.currentElementIndex++, _p2 = At(e, t, n, o)), _p2) {
          var _e30 = yt.currentElementIndex;
          _v = bt.nodesPerElement[_e30 - 1], _w = bt.nodesPerElement[_e30 - 1];
          for (var _t19 = 0; _t19 < _w; _t19++) {
            var _n14 = void 0,
              _o9 = void 0,
              _i1 = gt.nodalNumbering[_e30 - 1][_t19];
            if (0 === b) b++, l[_t19] = b, vt.columnHeaders[b - 1] = _i1;else {
              for (_n14 = 0; _n14 < b && Math.abs(_i1) !== Math.abs(vt.columnHeaders[_n14]); _n14++);
              _n14 === b ? (b++, l[_t19] = b, vt.columnHeaders[b - 1] = _i1) : (l[_t19] = _n14 + 1, vt.columnHeaders[_n14] = _i1);
            }
            if (0 === y) y++, c[_t19] = y, u[y - 1] = _i1;else {
              for (_o9 = 0; _o9 < y && Math.abs(_i1) !== Math.abs(u[_o9]); _o9++);
              _o9 === y ? (y++, c[_t19] = y, u[y - 1] = _i1) : (c[_t19] = _o9 + 1, u[_o9] = _i1);
            }
          }
          if (y > r || b > r) throw new He("INTERNAL_ERROR", "Frontal solver: front width ".concat(r, " is not large enough (needs ").concat(Math.max(y, b), ")"));
          for (var _e31 = 0; _e31 < _w; _e31++) {
            var _t20 = l[_e31];
            for (var _n15 = 0; _n15 < _v; _n15++) m[c[_n15] - 1][_t20 - 1] += yt.localJacobianMatrix[_n15][_e31];
          }
        }
        var _E = 0;
        for (var _e32 = 0; _e32 < b; _e32++) vt.columnHeaders[_e32] < 0 && (d[_E] = _e32 + 1, _E++);
        var _D = 0,
          _A = 0;
        for (var _e33 = 0; _e33 < y; _e33++) {
          var _t21 = u[_e33];
          if (_t21 < 0) {
            h[_A] = _e33 + 1, _A++;
            var _n16 = Math.abs(_t21);
            1 === gt.nodeConstraintCode[_n16 - 1] && (f[_D] = _e33 + 1, _D++, gt.nodeConstraintCode[_n16 - 1] = 2, gt.globalResidualVector[_n16 - 1] = gt.boundaryValues[_n16 - 1]);
          }
        }
        if (_D > 0) for (var _e34 = 0; _e34 < _D; _e34++) {
          var _t22 = f[_e34] - 1,
            _n17 = Math.abs(u[_t22]);
          for (var _e35 = 0; _e35 < b; _e35++) m[_t22][_e35] = 0, Math.abs(vt.columnHeaders[_e35]) === _n17 && (m[_t22][_e35] = 1);
        }
        if (_E > 1 || yt.currentElementIndex < i) {
          if (0 === _E) {
            if (yt.currentElementIndex < i) continue;
            throw new He("INTERNAL_ERROR", "Frontal solver: no more rows fully summed");
          }
          var _e36 = h[0],
            _t23 = d[0],
            _n18 = m[_e36 - 1][_t23 - 1];
          if (Math.abs(_n18) < 1e-4) {
            _n18 = 0;
            for (var _o0 = 0; _o0 < _E; _o0++) {
              var _i10 = d[_o0];
              for (var _o1 = 0; _o1 < _A; _o1++) {
                var _s8 = h[_o1],
                  _r3 = m[_s8 - 1][_i10 - 1];
                Math.abs(_r3) > Math.abs(_n18) && (_n18 = _r3, _t23 = _i10, _e36 = _s8);
              }
            }
          }
          var _o10 = Math.abs(u[_e36 - 1]);
          if (a = Math.abs(vt.columnHeaders[_t23 - 1]), Math.abs(_n18) < 1e-10) throw new He("SINGULAR_MATRIX", "Matrix singular or ill-conditioned, currentElementIndex=".concat(yt.currentElementIndex, ", pivotGlobalRowIndex=").concat(_o10, ", pivotColumnGlobalIndex=").concat(a, ", pivotValue=").concat(_n18));
          for (var _t24 = 0; _t24 < b; _t24++) vt.pivotRow[_t24] = m[_e36 - 1][_t24] / _n18;
          var _s9 = gt.globalResidualVector[_o10 - 1] / _n18;
          if (gt.globalResidualVector[_o10 - 1] = _s9, _e36 > 1) for (var _n19 = 0; _n19 < _e36 - 1; _n19++) {
            var _e37 = Math.abs(u[_n19]),
              _o11 = m[_n19][_t23 - 1];
            if (_t23 > 1 && 0 !== _o11) for (var _e38 = 0; _e38 < _t23 - 1; _e38++) m[_n19][_e38] -= _o11 * vt.pivotRow[_e38];
            if (_t23 < b) for (var _e39 = _t23; _e39 < b; _e39++) m[_n19][_e39 - 1] = m[_n19][_e39] - _o11 * vt.pivotRow[_e39];
            gt.globalResidualVector[_e37 - 1] -= _o11 * _s9;
          }
          if (_e36 < y) for (var _n20 = _e36; _n20 < y; _n20++) {
            var _e40 = Math.abs(u[_n20]),
              _o12 = m[_n20][_t23 - 1];
            if (_t23 > 1) for (var _e41 = 0; _e41 < _t23 - 1; _e41++) m[_n20 - 1][_e41] = m[_n20][_e41] - _o12 * vt.pivotRow[_e41];
            if (_t23 < b) for (var _e42 = _t23; _e42 < b; _e42++) m[_n20 - 1][_e42 - 1] = m[_n20][_e42] - _o12 * vt.pivotRow[_e42];
            gt.globalResidualVector[_e40 - 1] -= _o12 * _s9;
          }
          for (var _e43 = 0; _e43 < b; _e43++) vt.frontValues[g - 1 + _e43] = vt.pivotRow[_e43];
          g += b;
          for (var _e44 = 0; _e44 < b; _e44++) vt.frontValues[g - 1 + _e44] = vt.columnHeaders[_e44];
          g += b, vt.frontValues[g - 1] = _o10, vt.frontValues[g] = b, vt.frontValues[g + 1] = _t23, vt.frontValues[g + 2] = _n18, g += 4;
          for (var _e45 = 0; _e45 < y; _e45++) m[_e45][b - 1] = 0;
          for (var _e46 = 0; _e46 < b; _e46++) m[y - 1][_e46] = 0;
          if (b--, _t23 < b + 1) for (var _e47 = _t23 - 1; _e47 < b; _e47++) vt.columnHeaders[_e47] = vt.columnHeaders[_e47 + 1];
          if (y--, _e36 < y + 1) for (var _t25 = _e36 - 1; _t25 < y; _t25++) u[_t25] = u[_t25 + 1];
          if (y > 1 || yt.currentElementIndex < i) continue;
          if (a = Math.abs(vt.columnHeaders[0]), _e36 = 1, _n18 = m[0][0], _o10 = Math.abs(u[0]), _t23 = 1, vt.pivotRow[0] = 1, Math.abs(_n18) < 1e-10) throw new He("SINGULAR_MATRIX", "Matrix singular or ill-conditioned, currentElementIndex=".concat(yt.currentElementIndex, ", pivotGlobalRowIndex=").concat(_o10, ", pivotColumnGlobalIndex=").concat(a, ", pivotValue=").concat(_n18));
          gt.globalResidualVector[_o10 - 1] = gt.globalResidualVector[_o10 - 1] / _n18, vt.frontValues[g - 1] = vt.pivotRow[0], g++, vt.frontValues[g - 1] = vt.columnHeaders[0], g++, vt.frontValues[g - 1] = _o10, vt.frontValues[g] = b, vt.frontValues[g + 1] = _t23, vt.frontValues[g + 2] = _n18, g += 4, bt.frontDataIndex = g, 1 === bt.writeFlag && Ze("total ecs transfer in matrix reduction=".concat(g)), $t(g);
          break;
        }
      }
    }(t, i, n, e);
    for (var _e48 = 0; _e48 < t.nodesXCoordinates.length; _e48++) gt.solutionVector[_e48] = bt.globalSolutionVector[_e48];
    var u = t.nodesXCoordinates,
      h = t.nodesYCoordinates;
    for (var _e49 = 0; _e49 < t.nodesXCoordinates.length; _e49++) "1D" === t.meshDimension ? Ze("".concat(u[_e49].toExponential(5), "  ").concat(gt.solutionVector[_e49].toExponential(5))) : Ze("".concat(u[_e49].toExponential(5), "  ").concat(h[_e49].toExponential(5), "  ").concat(gt.solutionVector[_e49].toExponential(5)));
    console.timeEnd("systemSolving"), et("System solved successfully");
    var d = t.nodesXCoordinates,
      f = t.nodesYCoordinates;
    return {
      solutionVector: Float64Array.from(gt.solutionVector.slice(0, s)),
      nodesCoordinates: {
        nodesXCoordinates: d,
        nodesYCoordinates: f
      }
    };
  }
  function Dt(e, t, n) {
    var o = new Int32Array(n).fill(-1);
    for (var _n21 = 0; _n21 < t.length; _n21++) {
      var _iterator0 = _createForOfIteratorHelper(e[t[_n21]]),
        _step0;
      try {
        for (_iterator0.s(); !(_step0 = _iterator0.n()).done;) {
          var _i11 = _step0.value;
          o[_i11 - 1] = _n21;
        }
      } catch (err) {
        _iterator0.e(err);
      } finally {
        _iterator0.f();
      }
    }
    var i = new Uint8Array(n);
    var s = 0,
      r = 0;
    for (var _n22 = 0; _n22 < t.length; _n22++) {
      var _a2 = e[t[_n22]];
      var _iterator1 = _createForOfIteratorHelper(_a2),
        _step1;
      try {
        for (_iterator1.s(); !(_step1 = _iterator1.n()).done;) {
          var _e50 = _step1.value;
          i[_e50 - 1] || (i[_e50 - 1] = 1, s++);
        }
      } catch (err) {
        _iterator1.e(err);
      } finally {
        _iterator1.f();
      }
      r = Math.max(r, s);
      var _iterator10 = _createForOfIteratorHelper(_a2),
        _step10;
      try {
        for (_iterator10.s(); !(_step10 = _iterator10.n()).done;) {
          var _e51 = _step10.value;
          o[_e51 - 1] === _n22 && s--;
        }
      } catch (err) {
        _iterator10.e(err);
      } finally {
        _iterator10.f();
      }
    }
    return r;
  }
  function At(e, t, n, o) {
    var _n$imposeRobinBoundar;
    var i = yt.currentElementIndex - 1,
      s = bt.elementOrder[i];
    if (i < 0 || i >= e.totalElements) throw new He("INTERNAL_ERROR", "Frontal solver: out-of-range element position=".concat(i, " (totalElements=").concat(e.totalElements, ")"));
    var _o13 = o({
        elementIndex: s,
        nop: e.nop,
        meshData: e,
        basisFunctions: wt,
        FEAData: t
      }),
      r = _o13.localJacobianMatrix,
      a = _o13.localResidualVector,
      l = _o13.ngl,
      c = (_n$imposeRobinBoundar = n.imposeRobinBoundaryConditionsFront) === null || _n$imposeRobinBoundar === void 0 ? void 0 : _n$imposeRobinBoundar.call(n, s, e.nodesXCoordinates, e.nodesYCoordinates, t.gaussPoints, t.gaussWeights, wt);
    for (var _e52 = 0; _e52 < t.nodesPerElement; _e52++) for (var _n23 = 0; _n23 < t.nodesPerElement; _n23++) yt.localJacobianMatrix[_e52][_n23] = r[_e52][_n23] + (c ? c.localJacobianMatrix[_e52][_n23] : 0);
    for (var _e53 = 0; _e53 < t.nodesPerElement; _e53++) {
      var _t26 = l[_e53] - 1;
      gt.globalResidualVector[_t26] += a[_e53] + (c ? c.localResidualVector[_e53] : 0);
    }
    return !0;
  }
  function $t(e) {
    for (var _e54 = 0; _e54 < bt.totalNodes; _e54++) bt.globalSolutionVector[_e54] = gt.boundaryValues[_e54];
    for (var _t27 = 1; _t27 <= bt.totalNodes; _t27++) {
      e -= 4;
      var _n24 = vt.frontValues[e - 1],
        _o14 = vt.frontValues[e],
        _i12 = vt.frontValues[e + 1];
      if (1 === _t27) e--, vt.columnHeaders[0] = vt.frontValues[e - 1], e--, vt.pivotRow[0] = vt.frontValues[e - 1];else {
        e -= _o14;
        for (var _t28 = 0; _t28 < _o14; _t28++) vt.columnHeaders[_t28] = vt.frontValues[e - 1 + _t28];
        e -= _o14;
        for (var _t29 = 0; _t29 < _o14; _t29++) vt.pivotRow[_t29] = vt.frontValues[e - 1 + _t29];
      }
      var _s0 = Math.abs(vt.columnHeaders[_i12 - 1]);
      if (gt.nodeConstraintCode[_s0 - 1] > 0) continue;
      var _r4 = 0;
      vt.pivotRow[_i12 - 1] = 0;
      for (var _e55 = 0; _e55 < _o14; _e55++) _r4 -= vt.pivotRow[_e55] * bt.globalSolutionVector[Math.abs(vt.columnHeaders[_e55]) - 1];
      bt.globalSolutionVector[_s0 - 1] = _r4 + gt.globalResidualVector[_n24 - 1], gt.nodeConstraintCode[_s0 - 1] = 1;
    }
    1 === bt.writeFlag && Ze("value of frontDataCounter after backsubstitution=".concat(e));
  }
  function Ct(e) {
    var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    var n = 0,
      o = !1,
      i = 0,
      s = [],
      r = [],
      a = null;
    var _t$maxIterations = t.maxIterations,
      l = _t$maxIterations === void 0 ? 100 : _t$maxIterations,
      _t$tolerance = t.tolerance,
      c = _t$tolerance === void 0 ? 1e-4 : _t$tolerance,
      u = t.meshData.nodesXCoordinates.length;
    var h = new Float64Array(u),
      d = new Float64Array(u);
    for (t.initialSolution && t.initialSolution.length === u && (h = new Float64Array(t.initialSolution)); i < l && !o;) {
      if (Ke(1, d, h), "frontal" === t.solverMethod) d = Et(function (e) {
        return t.assembleFront(_objectSpread(_objectSpread({}, e), {}, {
          solutionVector: h
        }));
      }, t.meshData, t.boundaryConditionsHandler, h).solutionVector;else {
        var _e56 = e(t.meshData, t.boundaryConditions, h, t.eikonalActivationFlag);
        s = _e56.jacobianMatrix;
        r = _e56.residualVector;
        var _n25 = st(t.solverMethod, s, r, t.linearSolverOptions);
        d = _n25.solutionVector, null !== _n25.iterations && (a = (a !== null && a !== void 0 ? a : 0) + _n25.iterations);
      }
      if (n = Je(d), et("Newton-Raphson iteration ".concat(i + 1, ": Error norm = ").concat(n.toExponential(4))), n <= c) o = !0;else if (n > 100) {
        tt("Newton-Raphson iterations diverge (error norm ".concat(n.toExponential(4), "); stopping."));
        break;
      }
      i++;
    }
    return {
      solutionVector: h,
      converged: o,
      iterations: i,
      increment: n,
      linearIterations: a,
      jacobianMatrix: s,
      residualVector: r
    };
  }
  function Mt(e) {
    var _e$elementOrder, _e$physicalPropMap;
    if (!e.nodalNumbering) throw new He("INVALID_INPUT", "No valid nodal numbering found in the parsed mesh.");
    if (e.meshObject) return e.meshObject;
    var t = e.nodalNumbering.quadElements || [],
      n = e.nodalNumbering.triangleElements || [];
    Ze("Initial parsed mesh nodal numbering from Gmsh format: " + JSON.stringify(e.nodalNumbering));
    var o = t.length > 0,
      i = n.length > 0;
    if (o && i) throw new He("UNSUPPORTED_MESH", "Mixed quadrilateral and triangular meshes are not supported yet.");
    if (!o && !i) throw new He("UNSUPPORTED_MESH", "The mesh has no 2D elements. In Gmsh, keep a Physical Surface for the domain, or set Mesh.SaveAll = 1.");
    var s;
    var r = [];
    o ? (s = "quad", t.forEach(function (e) {
      if (4 === e.length) r.push([e[0], e[3], e[1], e[2]]);else {
        if (9 !== e.length) throw new He("UNSUPPORTED_MESH", "Quadrilateral elements with ".concat(e.length, " nodes are not supported; use 4-node or 9-node ones."));
        r.push([e[0], e[7], e[3], e[4], e[8], e[6], e[1], e[5], e[2]]);
      }
    })) : (s = "triangle", n.forEach(function (e) {
      if (3 === e.length) r.push([e[0], e[2], e[1]]);else {
        if (6 !== e.length) throw new He("UNSUPPORTED_MESH", "Triangular elements with ".concat(e.length, " nodes are not supported; use 3-node or 6-node ones."));
        r.push([e[0], e[5], e[2], e[3], e[4], e[1]]);
      }
    })), Ze("Nodal numbering after mapping from Gmsh to FEAScript format: " + JSON.stringify(r));
    var a = (_e$elementOrder = e.elementOrder) !== null && _e$elementOrder !== void 0 ? _e$elementOrder : r[0].length > 4 ? "quadratic" : "linear",
      l = ct("2D", a, s),
      c = new Map(),
      u = function (e, t) {
        return e < t ? "".concat(e, "-").concat(t) : "".concat(t, "-").concat(e);
      };
    r.forEach(function (e, t) {
      Object.entries(l).forEach(function (_ref1) {
        var _ref10 = _slicedToArray(_ref1, 2),
          n = _ref10[0],
          o = _ref10[1];
        c.set(u(e[o[0]], e[o[o.length - 1]]), [t, Number(n)]);
      });
    });
    var h = {},
      d = {},
      f = {};
    ((_e$physicalPropMap = e.physicalPropMap) !== null && _e$physicalPropMap !== void 0 ? _e$physicalPropMap : []).filter(function (e) {
      return 1 === e.dimension;
    }).forEach(function (t) {
      var _e$boundaryNodePairs$, _e$boundaryNodePairs;
      var n = String(t.tag - 1);
      var o = t.name || n;
      void 0 !== h[o] && (o = "".concat(o, " (").concat(t.tag, ")")), h[o] = [], n !== o && (d[n] = o), ((_e$boundaryNodePairs$ = (_e$boundaryNodePairs = e.boundaryNodePairs) === null || _e$boundaryNodePairs === void 0 ? void 0 : _e$boundaryNodePairs[t.tag]) !== null && _e$boundaryNodePairs$ !== void 0 ? _e$boundaryNodePairs$ : []).forEach(function (_ref11) {
        var _o15, _f$_o;
        var _ref12 = _slicedToArray(_ref11, 2),
          e = _ref12[0],
          n = _ref12[1];
        var i = c.get(u(e, n));
        i ? h[o].push(i) : ((_f$_o = f[_o15 = o]) !== null && _f$_o !== void 0 ? _f$_o : f[_o15] = {
          name: t.name,
          tag: t.tag,
          missingPairs: 0
        }, f[o].missingPairs++, tt("Could not find element containing boundary nodes ".concat(e, " and ").concat(n, " of boundary \"").concat(o, "\". Boundary may be incomplete.")));
      });
    }), Ze("Boundary elements by name: ".concat(JSON.stringify(h)));
    var m = {
      meshDimension: "2D",
      elementOrder: a,
      elementShape: s,
      nodesXCoordinates: e.nodesXCoordinates,
      nodesYCoordinates: e.nodesYCoordinates,
      nodalNumbering: r,
      boundaryElements: h,
      aliases: d,
      incompleteBoundaries: f,
      totalNodesX: e.nodesXCoordinates.length,
      totalNodesY: 1
    };
    return Object.defineProperty(e, "meshObject", {
      value: m,
      enumerable: !1,
      writable: !0
    }), m;
  }
  var Ft = 11102230246251565e-32,
    Nt = 134217729,
    It = (3 + 8 * Ft) * Ft;
  function xt(e, t, n, o, i) {
    var s,
      r,
      a,
      l,
      c = t[0],
      u = o[0],
      h = 0,
      d = 0;
    u > c == u > -c ? (s = c, c = t[++h]) : (s = u, u = o[++d]);
    var f = 0;
    if (h < e && d < n) for (u > c == u > -c ? (r = c + s, a = s - (r - c), c = t[++h]) : (r = u + s, a = s - (r - u), u = o[++d]), s = r, 0 !== a && (i[f++] = a); h < e && d < n;) u > c == u > -c ? (r = s + c, l = r - s, a = s - (r - l) + (c - l), c = t[++h]) : (r = s + u, l = r - s, a = s - (r - l) + (u - l), u = o[++d]), s = r, 0 !== a && (i[f++] = a);
    for (; h < e;) r = s + c, l = r - s, a = s - (r - l) + (c - l), c = t[++h], s = r, 0 !== a && (i[f++] = a);
    for (; d < n;) r = s + u, l = r - s, a = s - (r - l) + (u - l), u = o[++d], s = r, 0 !== a && (i[f++] = a);
    return 0 === s && 0 !== f || (i[f++] = s), f;
  }
  function St(e, t, n, o, i, s, r, a) {
    return xt(xt(e, t, n, o, r), r, i, s, a);
  }
  function Pt(e, t, n, o) {
    var i, s, r, a, l, c, u, h, d, f, m;
    u = Nt * n, f = u - (u - n), m = n - f;
    var p = t[0];
    i = p * n, u = Nt * p, h = u - (u - p), d = p - h, r = d * m - (i - h * f - d * f - h * m);
    var g = 0;
    0 !== r && (o[g++] = r);
    for (var _b = 1; _b < e; _b++) p = t[_b], a = p * n, u = Nt * p, h = u - (u - p), d = p - h, l = d * m - (a - h * f - d * f - h * m), s = i + l, c = s - i, r = i - (s - c) + (l - c), 0 !== r && (o[g++] = r), i = a + s, r = s - (i - a), 0 !== r && (o[g++] = r);
    return 0 === i && 0 !== g || (o[g++] = i), g;
  }
  function Ot(e, t) {
    var n = t[0];
    for (var _o16 = 1; _o16 < e; _o16++) n += t[_o16];
    return n;
  }
  function Vt(e) {
    return new Float64Array(e);
  }
  var Tt = Vt(4),
    _t = Vt(8),
    Rt = Vt(12),
    Ut = Vt(16),
    kt = Vt(4);
  function jt(e, t, n, o, i, s) {
    var r = (t - s) * (n - i),
      a = (e - i) * (o - s),
      l = r - a,
      c = Math.abs(r + a);
    return Math.abs(l) >= 33306690738754716e-32 * c ? l : -function (e, t, n, o, i, s, r) {
      var a, l, c, u, h, d, f, m, p, g, b, y, v, w, E, D, A, $;
      var C = e - i,
        M = n - i,
        F = t - s,
        N = o - s;
      w = C * N, d = Nt * C, f = d - (d - C), m = C - f, d = Nt * N, p = d - (d - N), g = N - p, E = m * g - (w - f * p - m * p - f * g), D = F * M, d = Nt * F, f = d - (d - F), m = F - f, d = Nt * M, p = d - (d - M), g = M - p, A = m * g - (D - f * p - m * p - f * g), b = E - A, h = E - b, Tt[0] = E - (b + h) + (h - A), y = w + b, h = y - w, v = w - (y - h) + (b - h), b = v - D, h = v - b, Tt[1] = v - (b + h) + (h - D), $ = y + b, h = $ - y, Tt[2] = y - ($ - h) + (b - h), Tt[3] = $;
      var I = Ot(4, Tt),
        x = 22204460492503146e-32 * r;
      if (I >= x || -I >= x) return I;
      if (h = e - C, a = e - (C + h) + (h - i), h = n - M, c = n - (M + h) + (h - i), h = t - F, l = t - (F + h) + (h - s), h = o - N, u = o - (N + h) + (h - s), 0 === a && 0 === l && 0 === c && 0 === u) return I;
      if (x = 11093356479670487e-47 * r + It * Math.abs(I), I += C * u + N * a - (F * c + M * l), I >= x || -I >= x) return I;
      w = a * N, d = Nt * a, f = d - (d - a), m = a - f, d = Nt * N, p = d - (d - N), g = N - p, E = m * g - (w - f * p - m * p - f * g), D = l * M, d = Nt * l, f = d - (d - l), m = l - f, d = Nt * M, p = d - (d - M), g = M - p, A = m * g - (D - f * p - m * p - f * g), b = E - A, h = E - b, kt[0] = E - (b + h) + (h - A), y = w + b, h = y - w, v = w - (y - h) + (b - h), b = v - D, h = v - b, kt[1] = v - (b + h) + (h - D), $ = y + b, h = $ - y, kt[2] = y - ($ - h) + (b - h), kt[3] = $;
      var S = xt(4, Tt, 4, kt, _t);
      w = C * u, d = Nt * C, f = d - (d - C), m = C - f, d = Nt * u, p = d - (d - u), g = u - p, E = m * g - (w - f * p - m * p - f * g), D = F * c, d = Nt * F, f = d - (d - F), m = F - f, d = Nt * c, p = d - (d - c), g = c - p, A = m * g - (D - f * p - m * p - f * g), b = E - A, h = E - b, kt[0] = E - (b + h) + (h - A), y = w + b, h = y - w, v = w - (y - h) + (b - h), b = v - D, h = v - b, kt[1] = v - (b + h) + (h - D), $ = y + b, h = $ - y, kt[2] = y - ($ - h) + (b - h), kt[3] = $;
      var P = xt(S, _t, 4, kt, Rt);
      w = a * u, d = Nt * a, f = d - (d - a), m = a - f, d = Nt * u, p = d - (d - u), g = u - p, E = m * g - (w - f * p - m * p - f * g), D = l * c, d = Nt * l, f = d - (d - l), m = l - f, d = Nt * c, p = d - (d - c), g = c - p, A = m * g - (D - f * p - m * p - f * g), b = E - A, h = E - b, kt[0] = E - (b + h) + (h - A), y = w + b, h = y - w, v = w - (y - h) + (b - h), b = v - D, h = v - b, kt[1] = v - (b + h) + (h - D), $ = y + b, h = $ - y, kt[2] = y - ($ - h) + (b - h), kt[3] = $;
      var O = xt(P, Rt, 4, kt, Ut);
      return Ut[O - 1];
    }(e, t, n, o, i, s, c);
  }
  var Bt = Vt(4),
    Xt = Vt(4),
    Lt = Vt(4),
    qt = Vt(4),
    Gt = Vt(4),
    zt = Vt(4),
    Yt = Vt(4),
    Jt = Vt(4),
    Kt = Vt(8),
    Wt = Vt(8),
    Ht = Vt(8),
    Qt = Vt(8),
    Zt = Vt(8),
    en = Vt(8),
    tn = Vt(8),
    nn = Vt(8),
    on = Vt(8),
    sn = Vt(4),
    rn = Vt(4),
    an = Vt(4),
    ln = Vt(8),
    cn = Vt(16),
    un = Vt(16),
    hn = Vt(16),
    dn = Vt(32),
    fn = Vt(32),
    mn = Vt(48),
    pn = Vt(64);
  var gn = Vt(1152),
    bn = Vt(1152);
  function yn(e, t, n) {
    e = xt(e, gn, t, n, bn);
    var o = gn;
    return gn = bn, bn = o, e;
  }
  function vn(e, t, n, o, i, s, r, a) {
    var l = e - r,
      c = n - r,
      u = i - r,
      h = t - a,
      d = o - a,
      f = s - a,
      m = c * f,
      p = u * d,
      g = l * l + h * h,
      b = u * h,
      y = l * f,
      v = c * c + d * d,
      w = l * d,
      E = c * h,
      D = u * u + f * f,
      A = g * (m - p) + v * (b - y) + D * (w - E),
      $ = (Math.abs(m) + Math.abs(p)) * g + (Math.abs(b) + Math.abs(y)) * v + (Math.abs(w) + Math.abs(E)) * D,
      C = 11102230246251577e-31 * $;
    return A > C || -A > C ? A : function (e, t, n, o, i, s, r, a, l) {
      var c, u, h, d, f, m, p, g, b, y, v, w, E, D, A, $, C, M, F, N, I, x, S, P, O, V, T, _, R, U, k, j, B, X, L;
      var q = e - r,
        G = n - r,
        z = i - r,
        Y = t - a,
        J = o - a,
        K = s - a;
      k = G * K, S = Nt * G, P = S - (S - G), O = G - P, S = Nt * K, V = S - (S - K), T = K - V, j = O * T - (k - P * V - O * V - P * T), B = z * J, S = Nt * z, P = S - (S - z), O = z - P, S = Nt * J, V = S - (S - J), T = J - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, Bt[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, Bt[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, Bt[2] = R - (L - x) + (_ - x), Bt[3] = L, k = z * Y, S = Nt * z, P = S - (S - z), O = z - P, S = Nt * Y, V = S - (S - Y), T = Y - V, j = O * T - (k - P * V - O * V - P * T), B = q * K, S = Nt * q, P = S - (S - q), O = q - P, S = Nt * K, V = S - (S - K), T = K - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, Xt[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, Xt[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, Xt[2] = R - (L - x) + (_ - x), Xt[3] = L, k = q * J, S = Nt * q, P = S - (S - q), O = q - P, S = Nt * J, V = S - (S - J), T = J - V, j = O * T - (k - P * V - O * V - P * T), B = G * Y, S = Nt * G, P = S - (S - G), O = G - P, S = Nt * Y, V = S - (S - Y), T = Y - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, Lt[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, Lt[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, Lt[2] = R - (L - x) + (_ - x), Lt[3] = L, c = xt(xt(xt(Pt(Pt(4, Bt, q, ln), ln, q, cn), cn, Pt(Pt(4, Bt, Y, ln), ln, Y, un), un, dn), dn, xt(Pt(Pt(4, Xt, G, ln), ln, G, cn), cn, Pt(Pt(4, Xt, J, ln), ln, J, un), un, fn), fn, pn), pn, xt(Pt(Pt(4, Lt, z, ln), ln, z, cn), cn, Pt(Pt(4, Lt, K, ln), ln, K, un), un, dn), dn, gn);
      var W = Ot(c, gn),
        H = 4440892098500632e-31 * l;
      if (W >= H || -W >= H) return W;
      if (x = e - q, u = e - (q + x) + (x - r), x = t - Y, f = t - (Y + x) + (x - a), x = n - G, h = n - (G + x) + (x - r), x = o - J, m = o - (J + x) + (x - a), x = i - z, d = i - (z + x) + (x - r), x = s - K, p = s - (K + x) + (x - a), 0 === u && 0 === h && 0 === d && 0 === f && 0 === m && 0 === p) return W;
      if (H = 5423418723394464e-46 * l + It * Math.abs(W), W += (q * q + Y * Y) * (G * p + K * h - (J * d + z * m)) + 2 * (q * u + Y * f) * (G * K - J * z) + ((G * G + J * J) * (z * f + Y * d - (K * u + q * p)) + 2 * (G * h + J * m) * (z * Y - K * q)) + ((z * z + K * K) * (q * m + J * u - (Y * h + G * f)) + 2 * (z * d + K * p) * (q * J - Y * G)), W >= H || -W >= H) return W;
      if (0 === h && 0 === m && 0 === d && 0 === p || (k = q * q, S = Nt * q, P = S - (S - q), O = q - P, j = O * O - (k - P * P - (P + P) * O), B = Y * Y, S = Nt * Y, P = S - (S - Y), O = Y - P, X = O * O - (B - P * P - (P + P) * O), _ = j + X, x = _ - j, qt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, qt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, qt[2] = R - (L - x) + (_ - x), qt[3] = L), 0 === d && 0 === p && 0 === u && 0 === f || (k = G * G, S = Nt * G, P = S - (S - G), O = G - P, j = O * O - (k - P * P - (P + P) * O), B = J * J, S = Nt * J, P = S - (S - J), O = J - P, X = O * O - (B - P * P - (P + P) * O), _ = j + X, x = _ - j, Gt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Gt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Gt[2] = R - (L - x) + (_ - x), Gt[3] = L), 0 === u && 0 === f && 0 === h && 0 === m || (k = z * z, S = Nt * z, P = S - (S - z), O = z - P, j = O * O - (k - P * P - (P + P) * O), B = K * K, S = Nt * K, P = S - (S - K), O = K - P, X = O * O - (B - P * P - (P + P) * O), _ = j + X, x = _ - j, zt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, zt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, zt[2] = R - (L - x) + (_ - x), zt[3] = L), 0 !== u && (g = Pt(4, Bt, u, Kt), c = yn(c, St(Pt(g, Kt, 2 * q, cn), cn, Pt(Pt(4, zt, u, ln), ln, J, un), un, Pt(Pt(4, Gt, u, ln), ln, -K, hn), hn, dn, mn), mn)), 0 !== f && (b = Pt(4, Bt, f, Wt), c = yn(c, St(Pt(b, Wt, 2 * Y, cn), cn, Pt(Pt(4, Gt, f, ln), ln, z, un), un, Pt(Pt(4, zt, f, ln), ln, -G, hn), hn, dn, mn), mn)), 0 !== h && (y = Pt(4, Xt, h, Ht), c = yn(c, St(Pt(y, Ht, 2 * G, cn), cn, Pt(Pt(4, qt, h, ln), ln, K, un), un, Pt(Pt(4, zt, h, ln), ln, -Y, hn), hn, dn, mn), mn)), 0 !== m && (v = Pt(4, Xt, m, Qt), c = yn(c, St(Pt(v, Qt, 2 * J, cn), cn, Pt(Pt(4, zt, m, ln), ln, q, un), un, Pt(Pt(4, qt, m, ln), ln, -z, hn), hn, dn, mn), mn)), 0 !== d && (w = Pt(4, Lt, d, Zt), c = yn(c, St(Pt(w, Zt, 2 * z, cn), cn, Pt(Pt(4, Gt, d, ln), ln, Y, un), un, Pt(Pt(4, qt, d, ln), ln, -J, hn), hn, dn, mn), mn)), 0 !== p && (E = Pt(4, Lt, p, en), c = yn(c, St(Pt(E, en, 2 * K, cn), cn, Pt(Pt(4, qt, p, ln), ln, G, un), un, Pt(Pt(4, Gt, p, ln), ln, -q, hn), hn, dn, mn), mn)), 0 !== u || 0 !== f) {
        if (0 !== h || 0 !== m || 0 !== d || 0 !== p ? (k = h * K, S = Nt * h, P = S - (S - h), O = h - P, S = Nt * K, V = S - (S - K), T = K - V, j = O * T - (k - P * V - O * V - P * T), B = G * p, S = Nt * G, P = S - (S - G), O = G - P, S = Nt * p, V = S - (S - p), T = p - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Yt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Yt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Yt[2] = R - (L - x) + (_ - x), Yt[3] = L, k = d * -J, S = Nt * d, P = S - (S - d), O = d - P, S = Nt * -J, V = S - (S - -J), T = -J - V, j = O * T - (k - P * V - O * V - P * T), B = z * -m, S = Nt * z, P = S - (S - z), O = z - P, S = Nt * -m, V = S - (S - -m), T = -m - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Jt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Jt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Jt[2] = R - (L - x) + (_ - x), Jt[3] = L, A = xt(4, Yt, 4, Jt, nn), k = h * p, S = Nt * h, P = S - (S - h), O = h - P, S = Nt * p, V = S - (S - p), T = p - V, j = O * T - (k - P * V - O * V - P * T), B = d * m, S = Nt * d, P = S - (S - d), O = d - P, S = Nt * m, V = S - (S - m), T = m - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, rn[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, rn[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, rn[2] = R - (L - x) + (_ - x), rn[3] = L, M = 4) : (nn[0] = 0, A = 1, rn[0] = 0, M = 1), 0 !== u) {
          var _e57 = Pt(A, nn, u, hn);
          c = yn(c, xt(Pt(g, Kt, u, cn), cn, Pt(_e57, hn, 2 * q, dn), dn, mn), mn);
          var _t30 = Pt(M, rn, u, ln);
          c = yn(c, St(Pt(_t30, ln, 2 * q, cn), cn, Pt(_t30, ln, u, un), un, Pt(_e57, hn, u, dn), dn, fn, pn), pn), 0 !== m && (c = yn(c, Pt(Pt(4, zt, u, ln), ln, m, cn), cn)), 0 !== p && (c = yn(c, Pt(Pt(4, Gt, -u, ln), ln, p, cn), cn));
        }
        if (0 !== f) {
          var _e58 = Pt(A, nn, f, hn);
          c = yn(c, xt(Pt(b, Wt, f, cn), cn, Pt(_e58, hn, 2 * Y, dn), dn, mn), mn);
          var _t31 = Pt(M, rn, f, ln);
          c = yn(c, St(Pt(_t31, ln, 2 * Y, cn), cn, Pt(_t31, ln, f, un), un, Pt(_e58, hn, f, dn), dn, fn, pn), pn);
        }
      }
      if (0 !== h || 0 !== m) {
        if (0 !== d || 0 !== p || 0 !== u || 0 !== f ? (k = d * Y, S = Nt * d, P = S - (S - d), O = d - P, S = Nt * Y, V = S - (S - Y), T = Y - V, j = O * T - (k - P * V - O * V - P * T), B = z * f, S = Nt * z, P = S - (S - z), O = z - P, S = Nt * f, V = S - (S - f), T = f - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Yt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Yt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Yt[2] = R - (L - x) + (_ - x), Yt[3] = L, N = -K, I = -p, k = u * N, S = Nt * u, P = S - (S - u), O = u - P, S = Nt * N, V = S - (S - N), T = N - V, j = O * T - (k - P * V - O * V - P * T), B = q * I, S = Nt * q, P = S - (S - q), O = q - P, S = Nt * I, V = S - (S - I), T = I - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Jt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Jt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Jt[2] = R - (L - x) + (_ - x), Jt[3] = L, $ = xt(4, Yt, 4, Jt, on), k = d * f, S = Nt * d, P = S - (S - d), O = d - P, S = Nt * f, V = S - (S - f), T = f - V, j = O * T - (k - P * V - O * V - P * T), B = u * p, S = Nt * u, P = S - (S - u), O = u - P, S = Nt * p, V = S - (S - p), T = p - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, an[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, an[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, an[2] = R - (L - x) + (_ - x), an[3] = L, F = 4) : (on[0] = 0, $ = 1, an[0] = 0, F = 1), 0 !== h) {
          var _e59 = Pt($, on, h, hn);
          c = yn(c, xt(Pt(y, Ht, h, cn), cn, Pt(_e59, hn, 2 * G, dn), dn, mn), mn);
          var _t32 = Pt(F, an, h, ln);
          c = yn(c, St(Pt(_t32, ln, 2 * G, cn), cn, Pt(_t32, ln, h, un), un, Pt(_e59, hn, h, dn), dn, fn, pn), pn), 0 !== p && (c = yn(c, Pt(Pt(4, qt, h, ln), ln, p, cn), cn)), 0 !== f && (c = yn(c, Pt(Pt(4, zt, -h, ln), ln, f, cn), cn));
        }
        if (0 !== m) {
          var _e60 = Pt($, on, m, hn);
          c = yn(c, xt(Pt(v, Qt, m, cn), cn, Pt(_e60, hn, 2 * J, dn), dn, mn), mn);
          var _t33 = Pt(F, an, m, ln);
          c = yn(c, St(Pt(_t33, ln, 2 * J, cn), cn, Pt(_t33, ln, m, un), un, Pt(_e60, hn, m, dn), dn, fn, pn), pn);
        }
      }
      if (0 !== d || 0 !== p) {
        if (0 !== u || 0 !== f || 0 !== h || 0 !== m ? (k = u * J, S = Nt * u, P = S - (S - u), O = u - P, S = Nt * J, V = S - (S - J), T = J - V, j = O * T - (k - P * V - O * V - P * T), B = q * m, S = Nt * q, P = S - (S - q), O = q - P, S = Nt * m, V = S - (S - m), T = m - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Yt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Yt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Yt[2] = R - (L - x) + (_ - x), Yt[3] = L, N = -Y, I = -f, k = h * N, S = Nt * h, P = S - (S - h), O = h - P, S = Nt * N, V = S - (S - N), T = N - V, j = O * T - (k - P * V - O * V - P * T), B = G * I, S = Nt * G, P = S - (S - G), O = G - P, S = Nt * I, V = S - (S - I), T = I - V, X = O * T - (B - P * V - O * V - P * T), _ = j + X, x = _ - j, Jt[0] = j - (_ - x) + (X - x), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U + B, x = _ - U, Jt[1] = U - (_ - x) + (B - x), L = R + _, x = L - R, Jt[2] = R - (L - x) + (_ - x), Jt[3] = L, D = xt(4, Yt, 4, Jt, tn), k = u * m, S = Nt * u, P = S - (S - u), O = u - P, S = Nt * m, V = S - (S - m), T = m - V, j = O * T - (k - P * V - O * V - P * T), B = h * f, S = Nt * h, P = S - (S - h), O = h - P, S = Nt * f, V = S - (S - f), T = f - V, X = O * T - (B - P * V - O * V - P * T), _ = j - X, x = j - _, sn[0] = j - (_ + x) + (x - X), R = k + _, x = R - k, U = k - (R - x) + (_ - x), _ = U - B, x = U - _, sn[1] = U - (_ + x) + (x - B), L = R + _, x = L - R, sn[2] = R - (L - x) + (_ - x), sn[3] = L, C = 4) : (tn[0] = 0, D = 1, sn[0] = 0, C = 1), 0 !== d) {
          var _e61 = Pt(D, tn, d, hn);
          c = yn(c, xt(Pt(w, Zt, d, cn), cn, Pt(_e61, hn, 2 * z, dn), dn, mn), mn);
          var _t34 = Pt(C, sn, d, ln);
          c = yn(c, St(Pt(_t34, ln, 2 * z, cn), cn, Pt(_t34, ln, d, un), un, Pt(_e61, hn, d, dn), dn, fn, pn), pn), 0 !== f && (c = yn(c, Pt(Pt(4, Gt, d, ln), ln, f, cn), cn)), 0 !== m && (c = yn(c, Pt(Pt(4, qt, -d, ln), ln, m, cn), cn));
        }
        if (0 !== p) {
          var _e62 = Pt(D, tn, p, hn);
          c = yn(c, xt(Pt(E, en, p, cn), cn, Pt(_e62, hn, 2 * K, dn), dn, mn), mn);
          var _t35 = Pt(C, sn, p, ln);
          c = yn(c, St(Pt(_t35, ln, 2 * K, cn), cn, Pt(_t35, ln, p, un), un, Pt(_e62, hn, p, dn), dn, fn, pn), pn);
        }
      }
      return gn[c - 1];
    }(e, t, n, o, i, s, r, a, $);
  }
  var wn = function (e) {
      return Array.isArray(e) && 2 === e.length && Number.isFinite(e[0]) && Number.isFinite(e[1]);
    },
    En = function (e) {
      if ("function" == typeof e) return "a function";
      if (void 0 === e) return "undefined";
      try {
        return JSON.stringify(e);
      } catch (_unused) {
        return String(e);
      }
    };
  function Dn(e, t, n, o) {
    var i = function (e) {
        return Array.isArray(e) && e.length > 0 && e.every(wn);
      },
      s = [],
      r = [];
    if (Array.isArray(e)) {
      if (!i(e)) return o.push("".concat(t, " must be a list of [x, y] points of finite numbers; got ").concat(En(e))), null;
      e.forEach(function (e) {
        s.push(e), r.push(n);
      });
    } else if (e && "object" == _typeof(e) && void 0 !== e.points) {
      var _e$name;
      var _a3 = Object.keys(e).filter(function (e) {
        return "name" !== e && "points" !== e;
      });
      _a3.forEach(function (e) {
        return o.push("".concat(t, ": unknown setting ").concat(e, "; this form takes name and points"));
      });
      var _l3 = (_e$name = e.name) !== null && _e$name !== void 0 ? _e$name : n;
      if ("string" != typeof _l3 || "" === _l3) return o.push("".concat(t, ".name must be a word, the name of the boundary; got ").concat(En(e.name))), null;
      if (!i(e.points)) return o.push("".concat(t, ".points must be a list of [x, y] points of finite numbers; got ").concat(En(e.points))), null;
      if (_a3.length > 0) return null;
      e.points.forEach(function (e) {
        s.push(e), r.push(_l3);
      });
    } else {
      if (!e || "object" != _typeof(e) || void 0 === e.start) return o.push("".concat(t, " must be a path { start, boundaries: [{ name, to }] }, a polygon { name, points } or a list of [x, y] points; got ").concat(En(e))), null;
      {
        var _n26 = Object.keys(e).filter(function (e) {
          return "start" !== e && "boundaries" !== e;
        });
        if (_n26.forEach(function (e) {
          return o.push("".concat(t, ": unknown setting ").concat(e, "; a path takes start and boundaries"));
        }), !wn(e.start)) return o.push("".concat(t, ".start must be an [x, y] point of finite numbers; got ").concat(En(e.start))), null;
        var _a4 = e.boundaries;
        if (!Array.isArray(_a4) || 0 === _a4.length) return o.push("".concat(t, ".boundaries must be a list of boundaries { name, to }; got ").concat(En(_a4))), null;
        var _l4 = 0 === _n26.length;
        if (s.push(e.start), _a4.forEach(function (n, c) {
          var u = "".concat(t, ".boundaries[").concat(c, "]");
          if (!n || "object" != _typeof(n) || Array.isArray(n)) return o.push("".concat(u, " must be a boundary { name, to }; got ").concat(En(n))), void (_l4 = !1);
          Object.keys(n).filter(function (e) {
            return "name" !== e && "to" !== e;
          }).forEach(function (e) {
            o.push("".concat(u, ": unknown setting ").concat(e, "; a boundary takes name and to in this version")), _l4 = !1;
          });
          var h = n.name;
          "string" == typeof h && "" !== h || (o.push("".concat(u, ".name must be a word, the name of the boundary; got ").concat(En(h))), _l4 = !1);
          var d = c === _a4.length - 1;
          var f = n.to;
          if (void 0 === f) {
            if (!d) return o.push("".concat(u, " (\"").concat(h, "\") has no \"to\"; only the last boundary may leave it out, to close the shape")), void (_l4 = !1);
            f = [e.start];
          } else if (wn(f)) f = [f];else if (!i(f)) return o.push("".concat(u, ".to must be an [x, y] point or a list of points; got ").concat(En(n.to))), void (_l4 = !1);
          f.forEach(function (e) {
            s.push(e), r.push(h);
          });
        }), !_l4) return null;
        var _c4 = s[0],
          _u3 = s[s.length - 1];
        if (_c4[0] !== _u3[0] || _c4[1] !== _u3[1]) return o.push("".concat(t, ": the last boundary ends at (").concat(_u3[0], ", ").concat(_u3[1], "), not at the start (").concat(_c4[0], ", ").concat(_c4[1], "); end it at the start, or leave out its \"to\" to close the shape")), null;
        s.pop();
      }
    }
    if (s.length > 1 && r.length === s.length) {
      var _e63 = s[0],
        _t36 = s[s.length - 1];
      _e63[0] === _t36[0] && _e63[1] === _t36[1] && (s.pop(), r.pop());
    }
    return s.length < 3 ? (o.push("".concat(t, " needs at least 3 points; got ").concat(s.length)), null) : {
      label: t,
      points: s,
      names: r
    };
  }
  function An(e, t, n, o, i, s, r, a) {
    var l = jt(i, s, r, a, e, t),
      c = jt(i, s, r, a, n, o),
      u = jt(e, t, n, o, i, s),
      h = jt(e, t, n, o, r, a);
    if ((l > 0 && c < 0 || l < 0 && c > 0) && (u > 0 && h < 0 || u < 0 && h > 0)) return !0;
    var d = function (e, t, n, o, i, s) {
      return Math.min(e, n) <= i && i <= Math.max(e, n) && Math.min(t, o) <= s && s <= Math.max(t, o);
    };
    return !!(0 === l && d(i, s, r, a, e, t) || 0 === c && d(i, s, r, a, n, o) || 0 === u && d(e, t, n, o, i, s) || 0 === h && d(e, t, n, o, r, a));
  }
  function $n(e, t, n) {
    var o = !1;
    for (var _i13 = 0, _s1 = e.length - 1; _i13 < e.length; _s1 = _i13++) {
      var _e$_i = _slicedToArray(e[_i13], 2),
        _r5 = _e$_i[0],
        _a5 = _e$_i[1],
        _e$_s = _slicedToArray(e[_s1], 2),
        _l5 = _e$_s[0],
        _c5 = _e$_s[1];
      if (0 === jt(_r5, _a5, _l5, _c5, t, n) && Math.min(_r5, _l5) <= t && t <= Math.max(_r5, _l5) && Math.min(_a5, _c5) <= n && n <= Math.max(_a5, _c5)) return 0;
      _a5 > n != _c5 > n && t < (_l5 - _r5) * (n - _a5) / (_c5 - _a5) + _r5 && (o = !o);
    }
    return o ? 1 : -1;
  }
  function Cn(e, t, n, o, i) {
    var s = !1;
    var _iterator11 = _createForOfIteratorHelper(e),
      _step11;
    try {
      for (_iterator11.s(); !(_step11 = _iterator11.n()).done;) {
        var _r6 = _step11.value;
        for (var _e64 = 0, _a6 = _r6.length - 1; _e64 < _r6.length; _a6 = _e64++) {
          var _l6 = t[_r6[_e64]],
            _c6 = n[_r6[_e64]],
            _u4 = t[_r6[_a6]],
            _h2 = n[_r6[_a6]];
          _c6 > i != _h2 > i && o < (_u4 - _l6) * (i - _c6) / (_h2 - _c6) + _l6 && (s = !s);
        }
      }
    } catch (err) {
      _iterator11.e(err);
    } finally {
      _iterator11.f();
    }
    return s;
  }
  var Mn = function (_ref13) {
    var _ref14 = _slicedToArray(_ref13, 2),
      e = _ref14[0],
      t = _ref14[1];
    return "(".concat(e, ", ").concat(t, ")");
  };
  function Fn(e) {
    var t = [];
    if (!e || "object" != _typeof(e) || Array.isArray(e)) throw new He("INVALID_INPUT", "The geometry must be an object: { line: length }, { rectangle: [width, height] } or { shape, holes, points }; got ".concat(En(e), "."));
    var n = e.line,
      o = e.rectangle,
      i = e.shape,
      _e$holes = e.holes,
      s = _e$holes === void 0 ? [] : _e$holes,
      _e$points = e.points,
      r = _e$points === void 0 ? [] : _e$points,
      a = [void 0 !== n, void 0 !== o, void 0 !== i].filter(Boolean).length;
    if (void 0 !== e.shapes || void 0 !== e.blocks) throw new He("INVALID_INPUT", "The domain is one shape in this version: { shape, holes, points }. Several shapes, meeting edge to edge as blocks, come in 0.5.0.");
    if (1 !== a) throw new He("INVALID_INPUT", "The geometry must be one of { line: length }, { rectangle: [width, height] } and { shape, holes, points }; got ".concat(En(e), "."));
    if (Object.keys(e).filter(function (e) {
      return !["line", "rectangle", "shape", "holes", "points"].includes(e);
    }).forEach(function (e) {
      return t.push("shapes" === e || "blocks" === e ? "".concat(e, " is not supported in this version: the domain is one shape, with holes in \"holes\" (several blocks come in 0.5.0).") : "Unknown geometry setting ".concat(e, ". Settings: line, rectangle, shape, holes, points."));
    }), void 0 !== n) return Number.isFinite(n) && n > 0 || t.push("line must be a positive number, the length of the domain; got ".concat(En(n), ".")), (s.length > 0 || r.length > 0) && t.push("A line has no holes or points."), He.throwIfAny("INVALID_INPUT", t), {
      kind: "line",
      meshDimension: "1D",
      length: n,
      shapes: [],
      holes: [],
      points: [],
      boundaryNames: ["left", "right"],
      aliases: {
        0: "left",
        1: "right"
      }
    };
    var l,
      c = {},
      u = "polygon";
    if (void 0 !== o) {
      Array.isArray(o) && 2 === o.length && o.every(function (e) {
        return Number.isFinite(e) && e > 0;
      }) || t.push("rectangle must be [width, height], two positive numbers; got ".concat(En(o), ".")), He.throwIfAny("INVALID_INPUT", t);
      var _o17 = _slicedToArray(o, 2),
        _e65 = _o17[0],
        _n27 = _o17[1];
      l = {
        start: [0, 0],
        boundaries: [{
          name: "bottom",
          to: [_e65, 0]
        }, {
          name: "right",
          to: [_e65, _n27]
        }, {
          name: "top",
          to: [0, _n27]
        }, {
          name: "left"
        }]
      }, c = {
        0: "bottom",
        1: "left",
        2: "top",
        3: "right"
      }, u = "rectangle";
    } else l = i;
    He.throwIfAny("INVALID_INPUT", t);
    var h = {
        kind: u,
        meshDimension: "2D",
        shapes: [],
        holes: [],
        points: [],
        aliases: c
      },
      d = Dn(l, "shape", "boundary", t);
    d && h.shapes.push(d), Array.isArray(s) ? s.forEach(function (e, n) {
      var o = Dn(e, "holes[".concat(n, "]"), "hole", t);
      o && h.holes.push(o);
    }) : t.push("holes must be an array of polygons; got ".concat(En(s))), Array.isArray(r) ? r.forEach(function (e, n) {
      wn(e) ? h.points.push(e) : t.push("points[".concat(n, "] must be an [x, y] pair of finite numbers; got ").concat(En(e)));
    }) : t.push("points must be an array of [x, y] pairs; got ".concat(En(r))), He.throwIfAny("INVALID_INPUT", t), He.throwIfAny("INVALID_INPUT", function (e) {
      var t = [],
        n = [].concat(_toConsumableArray(e.shapes), _toConsumableArray(e.holes)),
        o = [];
      if (n.forEach(function (_ref15) {
        var e = _ref15.label,
          n = _ref15.points;
        n.forEach(function (i, s) {
          var r = n[(s + 1) % n.length];
          i[0] === r[0] && i[1] === r[1] ? t.push("".concat(e, ": points ").concat(s, " and ").concat((s + 1) % n.length, " coincide")) : o.push({
            a: i,
            b: r,
            label: e
          });
        });
      }), t.length > 0) return t;
      var i = function (_ref16) {
          var e = _ref16.a,
            t = _ref16.b;
          return "from ".concat(Mn(e), " to ").concat(Mn(t));
        },
        s = function (e, t) {
          return e[0] === t[0] && e[1] === t[1];
        };
      for (var _e66 = 0; _e66 < o.length; _e66++) {
        var _n28 = o[_e66];
        var _loop7 = function () {
          var e = o[_r7];
          if (s(_n28.a, e.a) && s(_n28.b, e.b) || s(_n28.a, e.b) && s(_n28.b, e.a)) {
            t.push("the boundary edge ".concat(i(_n28), " is given twice"));
            return 1; // continue
          }
          var a = [_n28.a, _n28.b].find(function (t) {
            return s(t, e.a) || s(t, e.b);
          });
          if (void 0 === a) An(_n28.a[0], _n28.a[1], _n28.b[0], _n28.b[1], e.a[0], e.a[1], e.b[0], e.b[1]) && t.push("the boundary edge ".concat(i(_n28), " crosses or touches the edge ").concat(i(e)));else {
            var _o18 = s(_n28.a, a) ? _n28.b : _n28.a,
              _r8 = s(e.a, a) ? e.b : e.a,
              _l7 = 0 === jt(a[0], a[1], _o18[0], _o18[1], _r8[0], _r8[1]),
              _c7 = (_o18[0] - a[0]) * (_r8[0] - a[0]) + (_o18[1] - a[1]) * (_r8[1] - a[1]) > 0;
            _l7 && _c7 && t.push("the boundary edges ".concat(i(_n28), " and ").concat(i(e), " overlap"));
          }
        };
        for (var _r7 = _e66 + 1; _r7 < o.length; _r7++) {
          if (_loop7()) continue;
        }
      }
      if (t.length > 0) return t;
      var r = e.shapes[0];
      return e.holes.forEach(function (n) {
        var o = n.points.find(function (e) {
          return $n(r.points, e[0], e[1]) < 0;
        });
        o ? t.push("".concat(n.label, " is not inside the shape: its point ").concat(Mn(o), " is outside")) : e.holes.forEach(function (e) {
          e !== n && n.points.every(function (t) {
            return $n(e.points, t[0], t[1]) >= 0;
          }) && t.push("".concat(n.label, " is inside ").concat(e.label));
        });
      }), t.length > 0 || e.points.forEach(function (n, o) {
        var i = $n(r.points, n[0], n[1]),
          s = e.holes.some(function (e) {
            return $n(e.points, n[0], n[1]) > 0;
          });
        (i < 0 || s) && t.push("points[".concat(o, "] = ").concat(Mn(n), " is outside the domain"));
      }), t;
    }(h));
    var f = [];
    [].concat(_toConsumableArray(h.shapes), _toConsumableArray(h.holes)).forEach(function (_ref17) {
      var e = _ref17.names;
      e.forEach(function (e) {
        f.includes(e) || f.push(e);
      });
    }), h.boundaryNames = f;
    var m = Object.values(c),
      p = f.find(function (e) {
        return void 0 !== c[e] && !m.includes(e);
      });
    if (p) throw new He("INVALID_INPUT", "The boundary name \"".concat(p, "\" is a numeric key kept for the meshes of FEAScript 0.3; use a word as the name."));
    return h;
  }
  function Nn(e) {
    var _e$elementOrder2;
    var t = e.meshDimension,
      n = e.numElementsX,
      o = e.numElementsY,
      i = e.maxX,
      s = e.maxY,
      _e$angleLeft = e.angleLeft,
      r = _e$angleLeft === void 0 ? 90 : _e$angleLeft,
      _e$angleRight = e.angleRight,
      a = _e$angleRight === void 0 ? 90 : _e$angleRight,
      l = (_e$elementOrder2 = e.elementOrder) !== null && _e$elementOrder2 !== void 0 ? _e$elementOrder2 : "linear",
      c = [],
      u = function (e, t) {
        Number.isInteger(t) && t > 0 || c.push("".concat(e, " must be a positive integer; got ").concat(En(t), "."));
      },
      h = function (e, t) {
        Number.isFinite(t) && t > 0 || c.push("".concat(e, " must be a positive number; got ").concat(En(t), "."));
      };
    if ("1D" === t) return u("numElementsX", n), h("maxX", i), He.throwIfAny("INVALID_INPUT", c), {
      geometry: {
        line: i
      },
      meshConfig: {
        elementOrder: l,
        divisions: n
      }
    };
    if ("2D" === t) {
      u("numElementsX", n), u("numElementsY", o), h("maxX", i), h("maxY", s), He.throwIfAny("INVALID_INPUT", c);
      var _e67 = {
        elements: "quadrilaterals",
        elementOrder: l,
        divisions: [n, o]
      };
      if (90 === r && 90 === a) return {
        geometry: {
          rectangle: [i, s]
        },
        meshConfig: _e67
      };
      var _t37 = Math.PI / 180,
        _d2 = function (e, n, o) {
          var i = Math.tan(e * _t37);
          return Math.abs(i) < 1e-12 ? n : n + o * s / i;
        };
      return {
        geometry: {
          shape: {
            start: [0, 0],
            boundaries: [{
              name: "bottom",
              to: [i, 0]
            }, {
              name: "right",
              to: [_d2(a, i, -1), s]
            }, {
              name: "top",
              to: [_d2(r, 0, 1), s]
            }, {
              name: "left"
            }]
          }
        },
        meshConfig: _e67,
        aliases: {
          0: "bottom",
          1: "left",
          2: "top",
          3: "right"
        }
      };
    }
    throw new He("INVALID_INPUT", "Mesh dimension must be either \"1D\" or \"2D\"; got ".concat(En(t), "."));
  }
  function In(e, t, n, o, i) {
    return void 0 !== n ? Number.isInteger(n) && n > 0 ? n : (i.push("".concat(o, " must be a positive integer; got ").concat(En(n), ".")), 1) : Number.isFinite(t) && t > 0 ? Math.max(1, Math.round(e / t)) : (i.push("size must be a positive number, the length of an element side; got ".concat(En(t), ".")), 1);
  }
  function xn(e, t) {
    "linear" !== e && "quadratic" !== e && t.push("elementOrder must be \"linear\" or \"quadratic\"; got ".concat(En(e), "."));
  }
  function Sn(e) {
    var _ref18 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
      _ref18$elementOrder = _ref18.elementOrder,
      t = _ref18$elementOrder === void 0 ? "linear" : _ref18$elementOrder,
      n = _ref18.size,
      o = _ref18.divisions;
    var i = e !== null && e !== void 0 && e.kind ? e : Fn(e),
      s = [];
    if ("2D" !== i.meshDimension) s.push("Quadrilateral elements need a 2D geometry: a rectangle or a shape of four points.");else {
      var _e68 = i.shapes[0];
      4 !== _e68.points.length && s.push("Quadrilateral elements need a shape of exactly 4 points in this version; the shape has ".concat(_e68.points.length, ". Use elements: \"triangles\" for other shapes, or split the domain into blocks (0.5.0).")), i.holes.length > 0 && s.push('Quadrilateral elements cannot mesh a shape with holes in this version; use elements: "triangles".'), i.points.length > 0 && s.push('Quadrilateral elements cannot embed points in this version; use elements: "triangles".');
    }
    xn(t, s), "function" == typeof n && s.push('size as a function of position is for elements: "triangles" in this version; give quadrilateral elements a number, or divisions: [nx, ny].'), void 0 === o || Array.isArray(o) && 2 === o.length || s.push("divisions must be [nx, ny] for quadrilateral elements; got ".concat(En(o), ".")), He.throwIfAny("INVALID_INPUT", s);
    var r = i.shapes[0];
    var a = r.points.map(function (e) {
        return e.slice();
      }),
      l = r.names.slice();
    var c = a.reduce(function (e, _ref19, o) {
      var _ref20 = _slicedToArray(_ref19, 2),
        t = _ref20[0],
        n = _ref20[1];
      var _a7 = _slicedToArray(a[(o + 1) % 4], 2),
        i = _a7[0],
        s = _a7[1];
      return e + t * s - i * n;
    }, 0);
    c < 0 && (a = [a[0], a[3], a[2], a[1]], l = [l[3], l[2], l[1], l[0]]);
    for (var _e69 = 0; _e69 < 4; _e69++) {
      var _a$_e = _slicedToArray(a[_e69], 2),
        _t38 = _a$_e[0],
        _n29 = _a$_e[1],
        _a8 = _slicedToArray(a[(_e69 + 1) % 4], 2),
        _o19 = _a8[0],
        _i14 = _a8[1],
        _a9 = _slicedToArray(a[(_e69 + 2) % 4], 2),
        _s10 = _a9[0],
        _r9 = _a9[1];
      if ((_o19 - _t38) * (_r9 - _i14) - (_i14 - _n29) * (_s10 - _o19) <= 0) throw new He("INVALID_INPUT", "Quadrilateral elements need a convex shape; the corner (".concat(_o19, ", ").concat(_i14, ") turns inwards. Use elements: \"triangles\" for this shape."));
    }
    var _a0 = a,
      _a1 = _slicedToArray(_a0, 4),
      u = _a1[0],
      h = _a1[1],
      d = _a1[2],
      f = _a1[3],
      m = function (e, t) {
        return Math.hypot(t[0] - e[0], t[1] - e[1]);
      },
      p = In(Math.max(m(u, h), m(f, d)), n, o === null || o === void 0 ? void 0 : o[0], "divisions[0]", s),
      g = In(Math.max(m(h, d), m(u, f)), n, o === null || o === void 0 ? void 0 : o[1], "divisions[1]", s);
    He.throwIfAny("INVALID_INPUT", s);
    var b = "quadratic" === t,
      y = b ? 2 * p + 1 : p + 1,
      v = b ? 2 * g + 1 : g + 1,
      w = new Array(y * v),
      E = new Array(y * v);
    for (var _e70 = 0; _e70 < y; _e70++) {
      var _t39 = _e70 / (y - 1);
      for (var _n30 = 0; _n30 < v; _n30++) {
        var _o20 = _n30 / (v - 1),
          _i15 = _e70 * v + _n30;
        w[_i15] = (1 - _t39) * (1 - _o20) * u[0] + _t39 * (1 - _o20) * h[0] + _t39 * _o20 * d[0] + (1 - _t39) * _o20 * f[0], E[_i15] = (1 - _t39) * (1 - _o20) * u[1] + _t39 * (1 - _o20) * h[1] + _t39 * _o20 * d[1] + (1 - _t39) * _o20 * f[1];
      }
    }
    var D = [];
    if (b) for (var _e71 = 1; _e71 <= p; _e71++) for (var _t40 = 1; _t40 <= g; _t40++) {
      var _n31 = [];
      for (var _o21 = 1; _o21 <= 3; _o21++) {
        var _i16 = v * (2 * _e71 + _o21 - 3) + 2 * _t40 - 1;
        _n31.push(_i16, _i16 + 1, _i16 + 2);
      }
      D.push(_n31);
    } else {
      var _e72 = 0,
        _t41 = 2;
      for (var _n32 = 0; _n32 < p * g; _n32++) {
        _e72 += 1;
        var _o22 = _n32 + _t41 - 1;
        D.push([_o22, _o22 + 1, _o22 + g + 1, _o22 + g + 2]), _e72 === g && (_t41 += 1, _e72 = 0);
      }
    }
    var A = l[0],
      $ = l[1],
      C = l[2],
      M = l[3],
      F = {};
    i.boundaryNames.forEach(function (e) {
      F[e] = [];
    });
    for (var _e73 = 0; _e73 < p; _e73++) for (var _t42 = 0; _t42 < g; _t42++) {
      var _n33 = _e73 * g + _t42;
      0 === _t42 && F[A].push([_n33, 0]), 0 === _e73 && F[M].push([_n33, 1]), _t42 === g - 1 && F[C].push([_n33, 2]), _e73 === p - 1 && F[$].push([_n33, 3]);
    }
    return Ze("Generated node X coordinates: " + JSON.stringify(w)), Ze("Generated node Y coordinates: " + JSON.stringify(E)), et("Generated a quadrilateral mesh of ".concat(w.length, " nodes and ").concat(D.length, " ").concat(t, " elements (").concat(p, " by ").concat(g, ")")), {
      meshDimension: "2D",
      elementOrder: t,
      elementShape: "quad",
      nodesXCoordinates: w,
      nodesYCoordinates: E,
      nodalNumbering: D,
      boundaryElements: F,
      aliases: _objectSpread({}, i.aliases),
      totalNodesX: y,
      totalNodesY: v
    };
  }
  var Pn = /*#__PURE__*/function () {
    function Pn(e, t) {
      _classCallCheck(this, Pn);
      this.W = e, this.bs = t;
    }
    return _createClass(Pn, [{
      key: "add",
      value: function (e) {
        var t = this.W,
          n = e / t | 0,
          o = e % t;
        return this.bs[n] |= 1 << o, this;
      }
    }, {
      key: "delete",
      value: function (e) {
        var t = this.W,
          n = e / t | 0,
          o = e % t;
        return this.bs[n] &= ~(1 << o), this;
      }
    }, {
      key: "set",
      value: function (e, t) {
        var n = this.W,
          o = e / n | 0,
          i = 1 << e % n;
        return this.bs[o] ^= (-t ^ this.bs[o]) & i, t;
      }
    }, {
      key: "has",
      value: function (e) {
        var t = this.W,
          n = e / t | 0,
          o = e % t;
        return !!(this.bs[n] & 1 << o);
      }
    }, {
      key: "forEach",
      value: function (e) {
        var t = this.W,
          n = this.bs,
          o = n.length;
        for (var _i17 = 0; _i17 < o; _i17++) {
          var _o23 = 0;
          for (; n[_i17] && _o23 < t;) n[_i17] & 1 << _o23 && e(_i17 * t + _o23), _o23++;
        }
        return this;
      }
    }]);
  }();
  var On = /*#__PURE__*/function (_Pn) {
    function On(e) {
      _classCallCheck(this, On);
      return _callSuper(this, On, [8, new Uint8Array(Math.ceil(e / 8)).fill(0)]);
    }
    _inherits(On, _Pn);
    return _createClass(On);
  }(Pn);
  function Vn(e) {
    return e % 3 == 2 ? e - 2 : e + 1;
  }
  function Tn(e) {
    return e % 3 == 0 ? e + 2 : e - 1;
  }
  var _n = Math.pow(2, 32) - 1;
  var Rn = /*#__PURE__*/function () {
    function Rn(e, t) {
      _classCallCheck(this, Rn);
      if (!(e && "object" == _typeof(e) && e.triangles && e.halfedges && e.coords)) throw new Error("Expected an object with Delaunator output");
      if (e.triangles.length % 3 || e.halfedges.length !== e.triangles.length || e.coords.length % 2) throw new Error("Delaunator output appears inconsistent");
      if (e.triangles.length < 3) throw new Error("No edges in triangulation");
      this.del = e;
      var n = e.coords.length >> 1,
        o = e.triangles.length;
      this.vertMap = new Uint32Array(n).fill(_n), this.flips = new On(o), this.consd = new On(o);
      var i = e.triangles,
        s = this.vertMap;
      for (var _e74 = 0; _e74 < o; _e74++) s[i[_e74]] === _n && this.updateVert(_e74);
      t && this.constrainAll(t);
    }
    return _createClass(Rn, [{
      key: "constrainOne",
      value: function (e, t) {
        var _this5 = this;
        var _this$del = this.del,
          n = _this$del.triangles,
          o = _this$del.halfedges,
          i = this.vertMap,
          s = this.consd,
          r = i[e];
        if (r === _n || i[t] === _n) throw new Error("Cannot constrain between points that are not triangulated");
        var a = r;
        do {
          var _i18 = n[a],
            _s11 = Vn(a);
          if (_i18 === t) return this.protect(a);
          var _r0 = Tn(a),
            _l8 = n[_r0];
          if (_l8 === t) return this.protect(_s11), _s11;
          if (this.intersectSegments(e, t, _l8, _i18)) {
            a = _r0;
            break;
          }
          a = o[_s11];
        } while (-1 !== a && a !== r);
        var l = a,
          c = -1;
        for (; -1 !== a;) {
          var _i19 = o[a],
            _r1 = Tn(a),
            _u5 = Tn(_i19),
            _h3 = Vn(_i19);
          if (-1 === _i19) throw new Error("Constraining edge exited the hull");
          if (s.has(a)) throw new Error("Edge intersects already constrained edge");
          if (this.isCollinear(e, t, n[a]) || this.isCollinear(e, t, n[_i19])) throw new Error("Constraining edge intersects point");
          if (this.intersectSegments(n[a], n[_i19], n[_r1], n[_u5])) {
            if (this.flipDiagonal(a), this.intersectSegments(e, t, n[_r1], n[_u5]) && (-1 === c && (c = _r1), c === _r1)) throw new Error("Infinite loop: flipped diagonal still intersects");
            n[_u5] === t ? (l = _u5, a = c, c = -1) : this.intersectSegments(e, t, n[_h3], n[_u5]) && (a = _h3);
          } else {
            if (-1 === c && (c = a), n[_u5] === t) {
              if (a === c) throw new Error("Infinite loop: non-convex quadrilateral");
              a = c, c = -1;
              continue;
            }
            if (this.intersectSegments(e, t, n[_u5], n[_i19])) a = _u5;else if (this.intersectSegments(e, t, n[_h3], n[_u5])) a = _h3;else if (c === a) throw new Error("Infinite loop: no further intersect after non-convex");
          }
        }
        var u = this.flips;
        this.protect(l);
        do {
          var h = 0;
          u.forEach(function (e) {
            u["delete"](e);
            var t = o[e];
            -1 !== t && (u["delete"](t), _this5.isDelaunay(e) || (_this5.flipDiagonal(e), h++));
          });
        } while (h > 0);
        return this.findEdge(e, t);
      }
    }, {
      key: "delaunify",
      value: function () {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !1;
        var t = this.del.halfedges,
          n = this.flips,
          o = this.consd,
          i = t.length;
        do {
          var s = 0;
          for (var _e75 = 0; _e75 < i; _e75++) {
            if (o.has(_e75)) continue;
            n["delete"](_e75);
            var _i20 = t[_e75];
            -1 !== _i20 && (n["delete"](_i20), this.isDelaunay(_e75) || (this.flipDiagonal(_e75), s++));
          }
        } while (e && s > 0);
        return this;
      }
    }, {
      key: "constrainAll",
      value: function (e) {
        var t = e.length;
        for (var _n34 = 0; _n34 < t; _n34++) {
          var _t43 = e[_n34];
          this.constrainOne(_t43[0], _t43[1]);
        }
        return this;
      }
    }, {
      key: "isConstrained",
      value: function (e) {
        return this.consd.has(e);
      }
    }, {
      key: "findEdge",
      value: function (e, t) {
        var n = this.vertMap[t],
          o = this.del.triangles,
          i = this.del.halfedges;
        var s = n,
          r = -1;
        do {
          if (o[s] === e) return s;
          r = Vn(s), s = i[r];
        } while (-1 !== s && s !== n);
        return o[Vn(r)] === e ? -r : 1 / 0;
      }
    }, {
      key: "untriangulatedPoints",
      value: function () {
        var e = [],
          t = this.vertMap,
          n = t.length;
        for (var _o24 = 0; _o24 < n; _o24++) t[_o24] === _n && e.push(_o24);
        return e;
      }
    }, {
      key: "protect",
      value: function (e) {
        var t = this.del.halfedges[e],
          n = this.flips,
          o = this.consd;
        return n["delete"](e), o.add(e), -1 !== t ? (n["delete"](t), o.add(t), t) : -e;
      }
    }, {
      key: "markFlip",
      value: function (e) {
        var t = this.del.halfedges,
          n = this.flips;
        if (this.consd.has(e)) return !1;
        var o = t[e];
        return -1 !== o && (n.add(e), n.add(o)), !0;
      }
    }, {
      key: "flipDiagonal",
      value: function (e) {
        var t = this.del.triangles,
          n = this.del.halfedges,
          o = this.flips,
          i = this.consd,
          s = n[e],
          r = Tn(e),
          a = Vn(e),
          l = Tn(s),
          c = Vn(s),
          u = n[r],
          h = n[l];
        if (i.has(e)) throw new Error("Trying to flip a constrained edge");
        return t[e] = t[l], n[e] = h, o.set(e, o.has(l)) || i.set(e, i.has(l)), -1 !== h && (n[h] = e), n[r] = l, t[s] = t[r], n[s] = u, o.set(s, o.has(r)) || i.set(s, i.has(r)), -1 !== u && (n[u] = s), n[l] = r, this.markFlip(e), this.markFlip(a), this.markFlip(s), this.markFlip(c), o.add(r), i["delete"](r), o.add(l), i["delete"](l), this.updateVert(e), this.updateVert(a), this.updateVert(s), this.updateVert(c), r;
      }
    }, {
      key: "isDelaunay",
      value: function (e) {
        var t = this.del.triangles,
          n = this.del.halfedges[e];
        if (-1 === n) return !0;
        var o = t[Tn(e)],
          i = t[e],
          s = t[Vn(e)],
          r = t[Tn(n)];
        return !this.inCircle(o, i, s, r);
      }
    }, {
      key: "updateVert",
      value: function (e) {
        var t = this.del.triangles,
          n = this.del.halfedges,
          o = this.vertMap,
          i = t[e];
        var s = Tn(e),
          r = n[s];
        for (; -1 !== r && r !== e;) s = Tn(r), r = n[s];
        return o[i] = s, s;
      }
    }, {
      key: "intersectSegments",
      value: function (e, t, n, o) {
        var i = this.del.coords;
        return e !== n && e !== o && t !== n && t !== o && Un(i[2 * e], i[2 * e + 1], i[2 * t], i[2 * t + 1], i[2 * n], i[2 * n + 1], i[2 * o], i[2 * o + 1]);
      }
    }, {
      key: "inCircle",
      value: function (e, t, n, o) {
        var i = this.del.coords;
        return vn(i[2 * e], i[2 * e + 1], i[2 * t], i[2 * t + 1], i[2 * n], i[2 * n + 1], i[2 * o], i[2 * o + 1]) < 0;
      }
    }, {
      key: "isCollinear",
      value: function (e, t, n) {
        var o = this.del.coords;
        return 0 === jt(o[2 * e], o[2 * e + 1], o[2 * t], o[2 * t + 1], o[2 * n], o[2 * n + 1]);
      }
    }]);
  }();
  function Un(e, t, n, o, i, s, r, a) {
    var l = jt(e, t, i, s, r, a),
      c = jt(n, o, i, s, r, a);
    if (l > 0 && c > 0 || l < 0 && c < 0) return !1;
    var u = jt(i, s, e, t, n, o),
      h = jt(r, a, e, t, n, o);
    return !(u > 0 && h > 0 || u < 0 && h < 0 || 0 === l && 0 === c && 0 === u && 0 === h && (Math.max(i, r) < Math.min(e, n) || Math.max(e, n) < Math.min(i, r) || Math.max(s, a) < Math.min(t, o) || Math.max(t, o) < Math.min(s, a)));
  }
  Rn.intersectSegments = Un;
  var kn = Math.pow(2, -52),
    jn = new Uint32Array(512);
  var Bn = /*#__PURE__*/function () {
    function Bn(e) {
      _classCallCheck(this, Bn);
      var t = e.length >> 1;
      if (t > 0 && "number" != typeof e[0]) throw new Error("Expected coords to contain numbers.");
      this.coords = e;
      var n = Math.max(2 * t - 5, 0);
      this._triangles = new Uint32Array(3 * n), this._halfedges = new Int32Array(3 * n), this._hashSize = Math.ceil(Math.sqrt(t)), this._hullPrev = new Uint32Array(t), this._hullNext = new Uint32Array(t), this._hullTri = new Uint32Array(t), this._hullHash = new Int32Array(this._hashSize), this._ids = new Uint32Array(t), this._dists = new Float64Array(t), this.trianglesLen = 0, this._cx = 0, this._cy = 0, this._hullStart = 0, this.hull = this._triangles, this.triangles = this._triangles, this.halfedges = this._halfedges, this.update();
    }
    return _createClass(Bn, [{
      key: "update",
      value: function () {
        var e = this.coords,
          t = this._hullPrev,
          n = this._hullNext,
          o = this._hullTri,
          i = this._hullHash,
          s = e.length >> 1;
        var r = 1 / 0,
          a = 1 / 0,
          l = -1 / 0,
          c = -1 / 0;
        for (var _t44 = 0; _t44 < s; _t44++) {
          var _n35 = e[2 * _t44],
            _o25 = e[2 * _t44 + 1];
          _n35 < r && (r = _n35), _o25 < a && (a = _o25), _n35 > l && (l = _n35), _o25 > c && (c = _o25), this._ids[_t44] = _t44;
        }
        var u = (r + l) / 2,
          h = (a + c) / 2;
        var d = 0,
          f = 0,
          m = 0;
        for (var _t45 = 0, _n36 = 1 / 0; _t45 < s; _t45++) {
          var _o26 = Xn(u, h, e[2 * _t45], e[2 * _t45 + 1]);
          _o26 < _n36 && (d = _t45, _n36 = _o26);
        }
        var p = e[2 * d],
          g = e[2 * d + 1];
        for (var _t46 = 0, _n37 = 1 / 0; _t46 < s; _t46++) {
          if (_t46 === d) continue;
          var _o27 = Xn(p, g, e[2 * _t46], e[2 * _t46 + 1]);
          _o27 < _n37 && _o27 > 0 && (f = _t46, _n37 = _o27);
        }
        var b = e[2 * f],
          y = e[2 * f + 1],
          v = 1 / 0;
        for (var _t47 = 0; _t47 < s; _t47++) {
          if (_t47 === d || _t47 === f) continue;
          var _n38 = qn(p, g, b, y, e[2 * _t47], e[2 * _t47 + 1]);
          _n38 < v && (m = _t47, v = _n38);
        }
        var w = e[2 * m],
          E = e[2 * m + 1];
        if (v === 1 / 0) {
          for (var _t48 = 0; _t48 < s; _t48++) this._dists[_t48] = e[2 * _t48] - e[0] || e[2 * _t48 + 1] - e[1];
          Gn(this._ids, this._dists, 0, s - 1);
          var _t49 = new Uint32Array(s);
          var _n39 = 0;
          for (var _e76 = 0, _o28 = -1 / 0; _e76 < s; _e76++) {
            var _i21 = this._ids[_e76],
              _s12 = this._dists[_i21];
            _s12 > _o28 && (_t49[_n39++] = _i21, _o28 = _s12);
          }
          return this.hull = _t49.subarray(0, _n39), this.triangles = new Uint32Array(0), void (this.halfedges = new Int32Array(0));
        }
        if (jt(p, g, b, y, w, E) < 0) {
          var _e77 = f,
            _t50 = b,
            _n40 = y;
          f = m, b = w, y = E, m = _e77, w = _t50, E = _n40;
        }
        var D = function (e, t, n, o, i, s) {
          var r = n - e,
            a = o - t,
            l = i - e,
            c = s - t,
            u = r * r + a * a,
            h = l * l + c * c,
            d = .5 / (r * c - a * l);
          return {
            x: e + (c * u - a * h) * d,
            y: t + (r * h - l * u) * d
          };
        }(p, g, b, y, w, E);
        this._cx = D.x, this._cy = D.y;
        for (var _t51 = 0; _t51 < s; _t51++) this._dists[_t51] = Xn(e[2 * _t51], e[2 * _t51 + 1], D.x, D.y);
        Gn(this._ids, this._dists, 0, s - 1), this._hullStart = d;
        var A = 3;
        n[d] = t[m] = f, n[f] = t[d] = m, n[m] = t[f] = d, o[d] = 0, o[f] = 1, o[m] = 2, i.fill(-1), i[this._hashKey(p, g)] = d, i[this._hashKey(b, y)] = f, i[this._hashKey(w, E)] = m, this.trianglesLen = 0, this._addTriangle(d, f, m, -1, -1, -1);
        for (var _s13 = 0, _r10 = 0, _a10 = 0; _s13 < this._ids.length; _s13++) {
          var _l9 = this._ids[_s13],
            _c8 = e[2 * _l9],
            _u6 = e[2 * _l9 + 1];
          if (_s13 > 0 && Math.abs(_c8 - _r10) <= kn && Math.abs(_u6 - _a10) <= kn) continue;
          if (_r10 = _c8, _a10 = _u6, _l9 === d || _l9 === f || _l9 === m) continue;
          var _h4 = 0;
          for (var _e78 = 0, _t52 = this._hashKey(_c8, _u6); _e78 < this._hashSize && (_h4 = i[(_t52 + _e78) % this._hashSize], -1 === _h4 || _h4 === n[_h4]); _e78++);
          _h4 = t[_h4];
          var _p3 = void 0,
            _g = _h4;
          for (; _p3 = n[_g], jt(_c8, _u6, e[2 * _g], e[2 * _g + 1], e[2 * _p3], e[2 * _p3 + 1]) >= 0;) if (_g = _p3, _g === _h4) {
            _g = -1;
            break;
          }
          if (-1 === _g) continue;
          var _b2 = this._addTriangle(_g, _l9, n[_g], -1, -1, o[_g]);
          o[_l9] = this._legalize(_b2 + 2), o[_g] = _b2, A++;
          var _y = n[_g];
          for (; _p3 = n[_y], jt(_c8, _u6, e[2 * _y], e[2 * _y + 1], e[2 * _p3], e[2 * _p3 + 1]) < 0;) _b2 = this._addTriangle(_y, _l9, _p3, o[_l9], -1, o[_y]), o[_l9] = this._legalize(_b2 + 2), n[_y] = _y, A--, _y = _p3;
          if (_g === _h4) for (; _p3 = t[_g], jt(_c8, _u6, e[2 * _p3], e[2 * _p3 + 1], e[2 * _g], e[2 * _g + 1]) < 0;) _b2 = this._addTriangle(_p3, _l9, _g, -1, o[_g], o[_p3]), this._legalize(_b2 + 2), o[_p3] = _b2, n[_g] = _g, A--, _g = _p3;
          this._hullStart = t[_l9] = _g, n[_g] = t[_y] = _l9, n[_l9] = _y, i[this._hashKey(_c8, _u6)] = _l9, i[this._hashKey(e[2 * _g], e[2 * _g + 1])] = _g;
        }
        this.hull = new Uint32Array(A);
        for (var _e79 = 0, _t53 = this._hullStart; _e79 < A; _e79++) this.hull[_e79] = _t53, _t53 = n[_t53];
        this.triangles = this._triangles.subarray(0, this.trianglesLen), this.halfedges = this._halfedges.subarray(0, this.trianglesLen);
      }
    }, {
      key: "_hashKey",
      value: function (e, t) {
        return Math.floor(function (e, t) {
          var n = e / (Math.abs(e) + Math.abs(t));
          return (t > 0 ? 3 - n : 1 + n) / 4;
        }(e - this._cx, t - this._cy) * this._hashSize) % this._hashSize;
      }
    }, {
      key: "_legalize",
      value: function (e) {
        var t = this._triangles,
          n = this._halfedges,
          o = this.coords;
        var i = 0,
          s = 0;
        for (;;) {
          var _r11 = n[e],
            _a11 = e - e % 3;
          if (s = _a11 + (e + 2) % 3, -1 === _r11) {
            if (0 === i) break;
            e = jn[--i];
            continue;
          }
          var _l0 = _r11 - _r11 % 3,
            _c9 = _a11 + (e + 1) % 3,
            _u7 = _l0 + (_r11 + 2) % 3,
            _h5 = t[s],
            _d3 = t[e],
            _f2 = t[_c9],
            _m2 = t[_u7];
          if (Ln(o[2 * _h5], o[2 * _h5 + 1], o[2 * _d3], o[2 * _d3 + 1], o[2 * _f2], o[2 * _f2 + 1], o[2 * _m2], o[2 * _m2 + 1])) {
            t[e] = _m2, t[_r11] = _h5;
            var _o29 = n[_u7];
            if (-1 === _o29) {
              var _t54 = this._hullStart;
              do {
                if (this._hullTri[_t54] === _u7) {
                  this._hullTri[_t54] = e;
                  break;
                }
                _t54 = this._hullPrev[_t54];
              } while (_t54 !== this._hullStart);
            }
            this._link(e, _o29), this._link(_r11, n[s]), this._link(s, _u7);
            var _a12 = _l0 + (_r11 + 1) % 3;
            i < jn.length && (jn[i++] = _a12);
          } else {
            if (0 === i) break;
            e = jn[--i];
          }
        }
        return s;
      }
    }, {
      key: "_link",
      value: function (e, t) {
        this._halfedges[e] = t, -1 !== t && (this._halfedges[t] = e);
      }
    }, {
      key: "_addTriangle",
      value: function (e, t, n, o, i, s) {
        var r = this.trianglesLen;
        return this._triangles[r] = e, this._triangles[r + 1] = t, this._triangles[r + 2] = n, this._link(r, o), this._link(r + 1, i), this._link(r + 2, s), this.trianglesLen += 3, r;
      }
    }], [{
      key: "from",
      value: function (e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : Yn;
        var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : Jn;
        var o = e.length,
          i = new Float64Array(2 * o);
        for (var _s14 = 0; _s14 < o; _s14++) {
          var _o30 = e[_s14];
          i[2 * _s14] = t(_o30), i[2 * _s14 + 1] = n(_o30);
        }
        return new Bn(i);
      }
    }]);
  }();
  function Xn(e, t, n, o) {
    var i = e - n,
      s = t - o;
    return i * i + s * s;
  }
  function Ln(e, t, n, o, i, s, r, a) {
    var l = e - r,
      c = t - a,
      u = n - r,
      h = o - a,
      d = i - r,
      f = s - a,
      m = u * u + h * h,
      p = d * d + f * f;
    return l * (h * p - m * f) - c * (u * p - m * d) + (l * l + c * c) * (u * f - h * d) < 0;
  }
  function qn(e, t, n, o, i, s) {
    var r = n - e,
      a = o - t,
      l = i - e,
      c = s - t,
      u = r * r + a * a,
      h = l * l + c * c,
      d = .5 / (r * c - a * l),
      f = (c * u - a * h) * d,
      m = (r * h - l * u) * d;
    return f * f + m * m;
  }
  function Gn(e, t, n, o) {
    if (o - n <= 20) for (var _i22 = n + 1; _i22 <= o; _i22++) {
      var _o31 = e[_i22],
        _s15 = t[_o31];
      var _r12 = _i22 - 1;
      for (; _r12 >= n && t[e[_r12]] > _s15;) e[_r12 + 1] = e[_r12--];
      e[_r12 + 1] = _o31;
    } else {
      var _i23 = n + 1,
        _s16 = o;
      zn(e, n + o >> 1, _i23), t[e[n]] > t[e[o]] && zn(e, n, o), t[e[_i23]] > t[e[o]] && zn(e, _i23, o), t[e[n]] > t[e[_i23]] && zn(e, n, _i23);
      var _r13 = e[_i23],
        _a13 = t[_r13];
      for (;;) {
        do {
          _i23++;
        } while (t[e[_i23]] < _a13);
        do {
          _s16--;
        } while (t[e[_s16]] > _a13);
        if (_s16 < _i23) break;
        zn(e, _i23, _s16);
      }
      e[n + 1] = e[_s16], e[_s16] = _r13, o - _i23 + 1 >= _s16 - n ? (Gn(e, t, _i23, o), Gn(e, t, n, _s16 - 1)) : (Gn(e, t, n, _s16 - 1), Gn(e, t, _i23, o));
    }
  }
  function zn(e, t, n) {
    var o = e[t];
    e[t] = e[n], e[n] = o;
  }
  function Yn(e) {
    return e[0];
  }
  function Jn(e) {
    return e[1];
  }
  function Kn(e) {
    var _ref21 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
      t = _ref21.size,
      _ref21$minAngle = _ref21.minAngle,
      n = _ref21$minAngle === void 0 ? 20 : _ref21$minAngle,
      _ref21$elementOrder = _ref21.elementOrder,
      o = _ref21$elementOrder === void 0 ? "linear" : _ref21$elementOrder,
      _ref21$maxNodes = _ref21.maxNodes,
      i = _ref21$maxNodes === void 0 ? 1e5 : _ref21$maxNodes;
    var s = e !== null && e !== void 0 && e.kind ? e : Fn(e);
    if ("2D" !== s.meshDimension) throw new He("INVALID_INPUT", "Triangle elements need a 2D geometry: a rectangle or a shape.");
    var r = function (e) {
      return Math.sqrt(3) / 4 * e * e;
    };
    var a;
    if ("function" == typeof t) a = function (e, n) {
      return r(t(e, n));
    };else if (void 0 !== t) {
      if (!("number" == typeof t && t > 0)) throw new He("INVALID_INPUT", "size must be a positive number or a function (x, y) => size; got ".concat(En(t)));
      a = r(t);
    }
    var l = function (e, t) {
        var n = t.maxArea,
          o = t.minAngle,
          i = t.elementOrder,
          s = t.maxNodes,
          r = e.points,
          a = [];
        "number" == typeof o && o >= 0 && o < 60 || a.push("minAngle must be a number of degrees from 0 to below 60; got ".concat(En(o))), void 0 === n || "function" == typeof n || "number" == typeof n && n > 0 || a.push("maxArea must be a positive number or a function (x, y) => area; got ".concat(En(n))), "linear" !== i && "quadratic" !== i && a.push("elementOrder must be \"linear\" or \"quadratic\"; got ".concat(En(i))), Number.isInteger(s) && s > 0 || a.push("maxNodes must be a positive integer; got ".concat(En(s)));
        var l = [].concat(_toConsumableArray(e.shapes), _toConsumableArray(e.holes));
        He.throwIfAny("INVALID_INPUT", a);
        var c = {
            x: [],
            y: [],
            kind: [],
            parent: []
          },
          u = new Map(),
          h = function (e, t, n) {
            var o = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : -1;
            return c.x.push(e), c.y.push(t), c.kind.push(n), c.parent.push(o), c.x.length - 1;
          },
          d = new Map(),
          f = [],
          m = [],
          p = l.map(function (_ref22) {
            var e = _ref22.label,
              t = _ref22.points,
              n = _ref22.names;
            var o = t.map(function (_ref23) {
              var _ref24 = _slicedToArray(_ref23, 2),
                e = _ref24[0],
                t = _ref24[1];
              return function (e, t) {
                var n = "".concat(e, ",").concat(t);
                var o = u.get(n);
                return void 0 === o && (o = h(e, t, 0), u.set(n, o)), o;
              }(e, t);
            });
            return o.forEach(function (t, i) {
              var s = (i + 1) % o.length,
                r = o[s];
              var l;
              t === r ? a.push("".concat(e, ": points ").concat(i, " and ").concat(s, " coincide")) : m.push({
                a: t,
                b: r,
                tag: (l = n[i], d.has(l) || (d.set(l, d.size + 1), f.push({
                  tag: d.size,
                  dimension: 1,
                  name: l
                })), d.get(l))
              });
            }), o;
          });
        He.throwIfAny("INVALID_INPUT", a);
        var g = c.x,
          b = c.y,
          y = {
            minX: Math.min.apply(Math, _toConsumableArray(g)),
            maxX: Math.max.apply(Math, _toConsumableArray(g)),
            minY: Math.min.apply(Math, _toConsumableArray(b)),
            maxY: Math.max.apply(Math, _toConsumableArray(b))
          },
          v = Math.hypot(y.maxX - y.minX, y.maxY - y.minY),
          w = m.map(function (_ref25, n) {
            var e = _ref25.a,
              t = _ref25.b;
            return {
              a: e,
              b: t,
              parent: n
            };
          }),
          E = 1e-12 * v;
        return r.forEach(function (_ref26, n) {
          var _ref27 = _slicedToArray(_ref26, 2),
            e = _ref27[0],
            t = _ref27[1];
          var o = "".concat(e, ",").concat(t);
          if (u.has(o)) Ze("points[".concat(n, "] = [").concat(e, ", ").concat(t, "] is already a vertex of the mesh"));else {
            for (var _n41 = 0; _n41 < w.length; _n41++) {
              var _w$_n = w[_n41],
                _i24 = _w$_n.a,
                _s17 = _w$_n.b,
                _r14 = _w$_n.parent,
                _a14 = g[_s17] - g[_i24],
                _l1 = b[_s17] - b[_i24],
                _c0 = _a14 * _a14 + _l1 * _l1,
                _d4 = ((e - g[_i24]) * _a14 + (t - b[_i24]) * _l1) / _c0;
              if (_d4 <= 0 || _d4 >= 1) continue;
              if (Math.abs((e - g[_i24]) * _l1 - (t - b[_i24]) * _a14) / Math.sqrt(_c0) > E) continue;
              var _f3 = 0 === jt(g[_i24], b[_i24], g[_s17], b[_s17], e, t),
                _m3 = h(_f3 ? e : g[_i24] + _d4 * _a14, _f3 ? t : b[_i24] + _d4 * _l1, 1, _r14);
              return u.set(o, _m3), w[_n41] = {
                a: _i24,
                b: _m3,
                parent: _r14
              }, void w.push({
                a: _m3,
                b: _s17,
                parent: _r14
              });
            }
            Cn(p, g, b, e, t) ? u.set(o, h(e, t, 3)) : a.push("points[".concat(n, "] = [").concat(e, ", ").concat(t, "] is outside the domain"));
          }
        }), He.throwIfAny("INVALID_INPUT", a), {
          vertices: c,
          segments: w,
          inputSegments: m,
          loops: p,
          physicalPropMap: f,
          box: y,
          scale: v,
          options: t
        };
      }(s, {
        maxArea: a,
        minAngle: n,
        elementOrder: o,
        maxNodes: i
      }),
      c = function (e) {
        var t = e.vertices,
          n = e.options,
          o = n.minAngle,
          i = n.maxArea,
          s = n.maxNodes,
          r = Math.cos(o * Math.PI / 180),
          a = r * r,
          l = o > 0 ? .475 * Math.sqrt((1 + a) / (1 - a)) : 0,
          c = "function" == typeof i ? i : void 0 === i ? null : function () {
            return i;
          };
        for (var _n42 = 1; _n42 <= 1e4; _n42++) {
          var _o32 = Zn(e),
            _i25 = eo(e, _o32, {
              cosMinAngle: r,
              offConstant: l,
              areaLimit: c
            });
          if (Ze("Mesh refinement pass ".concat(_n42, ": ").concat(t.x.length, " vertices, ").concat(_i25, " inserted")), 0 === _i25) return _o32;
          if (t.x.length > s) throw new He("MESH_TOO_FINE", "The mesh refinement passed ".concat(s, " nodes (maxNodes) before meeting maxArea and minAngle. Increase maxArea, lower minAngle, or raise maxNodes."));
        }
        throw new He("INTERNAL_ERROR", "The mesh refinement did not finish in 10000 passes");
      }(l),
      u = function (_ref28, s) {
        var e = _ref28.vertices,
          t = _ref28.segments,
          n = _ref28.inputSegments,
          o = _ref28.physicalPropMap,
          i = _ref28.options;
        var r = s.triangles,
          a = s.triangleCount,
          l = s.inside,
          c = "quadratic" === i.elementOrder,
          u = new Int32Array(e.x.length),
          h = [],
          d = [],
          f = function (t) {
            return 0 === u[t] && (h.push(e.x[t]), d.push(e.y[t]), u[t] = h.length), u[t];
          },
          m = [];
        for (var _t55 = 0; _t55 < a; _t55++) {
          var _ref30;
          if (!l[_t55]) continue;
          var _ref29 = [r[3 * _t55], r[3 * _t55 + 1], r[3 * _t55 + 2]],
            _n43 = _ref29[0],
            _o33 = _ref29[1],
            _i26 = _ref29[2];
          (e.x[_o33] - e.x[_n43]) * (e.y[_i26] - e.y[_n43]) - (e.x[_i26] - e.x[_n43]) * (e.y[_o33] - e.y[_n43]) < 0 && (_ref30 = [_i26, _o33], _o33 = _ref30[0], _i26 = _ref30[1], _ref30), m.push([f(_n43), f(_o33), f(_i26)]);
        }
        var p = {};
        if (t.forEach(function (_ref31) {
          var e = _ref31.a,
            t = _ref31.b,
            o = _ref31.parent;
          var i = n[o].tag;
          p[i] || (p[i] = []), p[i].push([f(e), f(t)]);
        }), c) {
          var _e80 = h.length,
            _t56 = new Map(),
            _n44 = function (n, o) {
              var i = n < o ? n * _e80 + o : o * _e80 + n;
              return _t56.has(i) || (h.push((h[n - 1] + h[o - 1]) / 2), d.push((d[n - 1] + d[o - 1]) / 2), _t56.set(i, h.length)), _t56.get(i);
            };
          m.forEach(function (e) {
            e.push(_n44(e[0], e[1]), _n44(e[1], e[2]), _n44(e[2], e[0]));
          }), Object.values(p).forEach(function (e) {
            e.forEach(function (e) {
              return e.push(_n44(e[0], e[1]));
            });
          });
        }
        var g = o.filter(function (_ref32) {
          var _p$e;
          var e = _ref32.tag;
          return ((_p$e = p[e]) === null || _p$e === void 0 ? void 0 : _p$e.length) > 0;
        }).map(function (_ref33) {
          var e = _ref33.name,
            t = _ref33.tag;
          return {
            name: e,
            tag: t,
            nodes: p[t]
          };
        });
        return {
          nodesXCoordinates: h,
          nodesYCoordinates: d,
          nodalNumbering: {
            quadElements: [],
            triangleElements: m
          },
          boundaryElements: [],
          boundaryConditions: g,
          boundaryNodePairs: p,
          gmshV: 0,
          ascii: !0,
          fltBytes: "8",
          totalNodesX: h.length,
          totalNodesY: h.length,
          physicalPropMap: [].concat(_toConsumableArray(o), [{
            tag: o.length + 1,
            dimension: 2,
            name: "domain"
          }]),
          elementTypes: _defineProperty(_defineProperty({}, c ? 8 : 1, t.length), c ? 9 : 2, m.length),
          meshDimension: "2D",
          elementOrder: i.elementOrder
        };
      }(l, c),
      h = Mt(u);
    return h.aliases = _objectSpread({}, s.aliases), et("Generated a triangle mesh of ".concat(h.nodesXCoordinates.length, " nodes and ").concat(h.nodalNumbering.length, " ").concat(o, " elements")), h;
  }
  var Wn = function (e, t, n) {
      return e < t ? e * n + t : t * n + e;
    },
    Hn = function (e) {
      return e % 3 == 2 ? e - 2 : e + 1;
    },
    Qn = function (e) {
      return e % 3 == 0 ? e + 2 : e - 1;
    };
  function Zn(_ref34) {
    var e = _ref34.vertices,
      t = _ref34.segments,
      n = _ref34.loops,
      o = _ref34.box,
      i = _ref34.scale;
    var s = e.x.length + 4,
      r = new Float64Array(2 * s);
    for (var _t57 = 0; _t57 < s - 4; _t57++) r[2 * _t57] = e.x[_t57], r[2 * _t57 + 1] = e.y[_t57];
    var a;
    [[o.minX - i, o.minY - i], [o.maxX + i, o.minY - i], [o.maxX + i, o.maxY + i], [o.minX - i, o.maxY + i]].forEach(function (_ref35, n) {
      var _ref36 = _slicedToArray(_ref35, 2),
        e = _ref36[0],
        t = _ref36[1];
      r[2 * (s - 4 + n)] = e, r[2 * (s - 4 + n) + 1] = t;
    });
    try {
      a = new Bn(r), new Rn(a).constrainAll(t.map(function (_ref37) {
        var e = _ref37.a,
          t = _ref37.b;
        return [e, t];
      }));
    } catch (e) {
      throw new He("INTERNAL_ERROR", "The constrained Delaunay triangulation of the mesh failed: ".concat(e.message));
    }
    var _a15 = a,
      l = _a15.triangles,
      c = _a15.halfedges,
      u = l.length / 3,
      _ref38 = [l[0], l[1], l[2]],
      h = _ref38[0],
      d = _ref38[1],
      f = _ref38[2],
      m = Math.sign(jt(r[2 * h], r[2 * h + 1], r[2 * d], r[2 * d + 1], r[2 * f], r[2 * f + 1])),
      p = Math.sign(vn(r[2 * h], r[2 * h + 1], r[2 * d], r[2 * d + 1], r[2 * f], r[2 * f + 1], (r[2 * h] + r[2 * d] + r[2 * f]) / 3, (r[2 * h + 1] + r[2 * d + 1] + r[2 * f + 1]) / 3)),
      g = new Map();
    t.forEach(function (_ref39, n) {
      var e = _ref39.a,
        t = _ref39.b;
      return g.set(Wn(e, t, s), n);
    });
    var b = new Int32Array(c.length).fill(-1),
      y = new Int32Array(t.length).fill(-1);
    for (var _e81 = 0; _e81 < c.length; _e81++) {
      var _t58 = g.get(Wn(l[_e81], l[Hn(_e81)], s));
      void 0 !== _t58 && (b[_e81] = _t58, y[_t58] = _e81);
    }
    if (y.includes(-1)) throw new He("INTERNAL_ERROR", "A boundary segment is missing from the triangulation");
    var v = new Uint8Array(u),
      w = new Uint8Array(u),
      E = [];
    var _loop8 = function () {
      if (w[_t59]) return 1; // continue
      var o = [_t59];
      for (w[_t59] = 1, E.push(_t59); E.length;) {
        var _e82 = E.pop();
        for (var _t60 = 0; _t60 < 3; _t60++) {
          var _n45 = 3 * _e82 + _t60;
          if (-1 !== b[_n45] || -1 === c[_n45]) continue;
          var _i27 = c[_n45] / 3 | 0;
          w[_i27] || (w[_i27] = 1, o.push(_i27), E.push(_i27));
        }
      }
      var _ref40 = [l[3 * _t59], l[3 * _t59 + 1], l[3 * _t59 + 2]],
        i = _ref40[0],
        s = _ref40[1],
        a = _ref40[2],
        u = (r[2 * i] + r[2 * s] + r[2 * a]) / 3,
        h = (r[2 * i + 1] + r[2 * s + 1] + r[2 * a + 1]) / 3,
        d = Cn(n, e.x, e.y, u, h) ? 1 : 0;
      o.forEach(function (e) {
        return v[e] = d;
      });
    };
    for (var _t59 = 0; _t59 < u; _t59++) {
      if (_loop8()) continue;
    }
    return {
      coords: r,
      triangles: l,
      halfedges: c,
      triangleCount: u,
      orientSign: m,
      incircleSign: p,
      segmentOfHalfedge: b,
      halfedgeOfSegment: y,
      inside: v
    };
  }
  function eo(e, t, _ref41) {
    var n = _ref41.cosMinAngle,
      o = _ref41.offConstant,
      i = _ref41.areaLimit;
    var s = e.vertices,
      r = e.segments,
      a = e.inputSegments,
      l = e.scale,
      c = t.coords,
      u = t.triangles,
      h = t.halfedges,
      d = t.triangleCount,
      f = t.orientSign,
      m = t.incircleSign,
      p = t.segmentOfHalfedge,
      g = t.halfedgeOfSegment,
      b = t.inside,
      y = s.kind,
      v = s.parent,
      w = function (e) {
        return c[2 * e];
      },
      E = function (e) {
        return c[2 * e + 1];
      },
      D = new Uint8Array(d),
      A = new Set(),
      $ = function (e) {
        if (A.has(e)) return;
        A.add(e);
        var t = g[e];
        D[t / 3 | 0] = 1, -1 !== h[t] && (D[h[t] / 3 | 0] = 1);
      },
      C = function (e) {
        var t = u[e],
          n = u[Hn(e)],
          o = u[Qn(e)];
        return (w(t) - w(o)) * (w(n) - w(o)) + (E(t) - E(o)) * (E(n) - E(o)) < 0;
      };
    for (var _e83 = 0; _e83 < r.length; _e83++) {
      var _t61 = g[_e83];
      for (var _i28 = 0, _arr = [_t61, h[_t61]]; _i28 < _arr.length; _i28++) {
        var _n46 = _arr[_i28];
        if (-1 !== _n46 && b[_n46 / 3 | 0] && C(_n46)) {
          $(_e83);
          break;
        }
      }
    }
    var M = function (e, t) {
        if (1 !== y[e] || 1 !== y[t] || v[e] === v[t]) return !1;
        var n = a[v[e]],
          o = a[v[t]],
          i = [n.a, n.b].find(function (e) {
            return e === o.a || e === o.b;
          });
        if (void 0 === i) return !1;
        var s = Math.pow(w(e) - w(i), 2) + Math.pow(E(e) - E(i), 2),
          r = Math.pow(w(t) - w(i), 2) + Math.pow(E(t) - E(i), 2);
        return s < 1.001 * r && s > .999 * r;
      },
      F = [];
    for (var _e84 = 0; _e84 < d; _e84++) {
      if (!b[_e84] || D[_e84]) continue;
      var _t62 = [u[3 * _e84], u[3 * _e84 + 1], u[3 * _e84 + 2]],
        _ref42 = [w(_t62[0]), E(_t62[0]), w(_t62[1]), E(_t62[1]), w(_t62[2]), E(_t62[2])],
        _s18 = _ref42[0],
        _r15 = _ref42[1],
        _a16 = _ref42[2],
        _l10 = _ref42[3],
        _c1 = _ref42[4],
        _h6 = _ref42[5],
        _d5 = [Math.pow(_c1 - _a16, 2) + Math.pow(_h6 - _l10, 2), Math.pow(_s18 - _c1, 2) + Math.pow(_r15 - _h6, 2), Math.pow(_a16 - _s18, 2) + Math.pow(_l10 - _r15, 2)];
      var _f4 = 0;
      _d5[1] < _d5[_f4] && (_f4 = 1), _d5[2] < _d5[_f4] && (_f4 = 2);
      var _m4 = (_f4 + 1) % 3,
        _p4 = (_f4 + 2) % 3,
        _g2 = Math.abs((_a16 - _s18) * (_h6 - _r15) - (_c1 - _s18) * (_l10 - _r15)) / 2;
      var _y2 = null !== i && _g2 > i((_s18 + _a16 + _c1) / 3, (_r15 + _l10 + _h6) / 3);
      if (!_y2 && n < 1 && (_y2 = (_d5[_m4] + _d5[_p4] - _d5[_f4]) / (2 * Math.sqrt(_d5[_m4] * _d5[_p4])) > n && !M(_t62[_m4], _t62[_p4])), !_y2) continue;
      var _v2 = _a16 - _s18,
        _A2 = _l10 - _r15,
        _$ = _c1 - _s18,
        _C = _h6 - _r15,
        _N = 2 * (_v2 * _C - _A2 * _$);
      if (0 === _N) continue;
      var _I = _v2 * _v2 + _A2 * _A2,
        _x = _$ * _$ + _C * _C,
        _S = _s18 + (_C * _I - _A2 * _x) / _N,
        _P = _r15 + (_v2 * _x - _$ * _I) / _N,
        _O = Math.hypot(_S - _s18, _P - _r15);
      if (!Number.isFinite(_O)) continue;
      var _V = _S,
        _T = _P;
      if (o > 0) {
        var _e85 = (w(_t62[_m4]) + w(_t62[_p4])) / 2,
          _n47 = (E(_t62[_m4]) + E(_t62[_p4])) / 2,
          _i29 = Math.hypot(_S - _e85, _P - _n47),
          _s19 = o * Math.sqrt(_d5[_f4]);
        _s19 < _i29 && (_V = _e85 + (_S - _e85) / _i29 * _s19, _T = _n47 + (_P - _n47) / _i29 * _s19);
      }
      F.push({
        t: _e84,
        radius: _O,
        x: _V,
        y: _T
      });
    }
    F.sort(function (e, t) {
      return t.radius - e.radius;
    });
    var N = function (e, t, n, o) {
        return jt(w(e), E(e), w(t), E(t), n, o) * f;
      },
      I = function (e, t, n) {
        var o = [u[3 * e], u[3 * e + 1], u[3 * e + 2]],
          i = (w(o[0]) + w(o[1]) + w(o[2])) / 3,
          s = (E(o[0]) + E(o[1]) + E(o[2])) / 3;
        var r = e;
        for (var _e86 = 0; _e86 < 3 * d; _e86++) {
          var _e87 = -1;
          for (var _o34 = 0; _o34 < 3; _o34++) {
            var _a17 = 3 * r + _o34,
              _l11 = u[_a17],
              _c10 = u[Hn(_a17)];
            if (!(N(_l11, _c10, t, n) >= 0) && jt(i, s, t, n, w(_l11), E(_l11)) * jt(i, s, t, n, w(_c10), E(_c10)) <= 0) {
              _e87 = _a17;
              break;
            }
          }
          if (-1 === _e87) return {
            triangle: r
          };
          if (-1 !== p[_e87]) return {
            segment: p[_e87]
          };
          if (-1 === h[_e87]) return {};
          r = h[_e87] / 3 | 0;
        }
        return {};
      },
      x = Math.pow(1e-10 * l, 2),
      S = function (e, t, n) {
        var _ref43 = [u[3 * e], u[3 * e + 1], u[3 * e + 2]],
          o = _ref43[0],
          i = _ref43[1],
          s = _ref43[2];
        return vn(w(o), E(o), w(i), E(i), w(s), E(s), t, n) * m >= 0;
      },
      P = function (e, t, n) {
        var o = [e],
          i = new Set(o),
          s = new Set(),
          r = [e];
        var a = !1;
        for (; r.length;) {
          var _e88 = r.pop();
          for (var _l12 = 0; _l12 < 3; _l12++) {
            var _c11 = 3 * _e88 + _l12,
              _d6 = u[_c11];
            if (Math.pow(w(_d6) - t, 2) + Math.pow(E(_d6) - n, 2) < x && (a = !0), -1 !== p[_c11]) {
              s.add(p[_c11]);
              continue;
            }
            if (-1 === h[_c11]) continue;
            var _f5 = h[_c11] / 3 | 0;
            !i.has(_f5) && S(_f5, t, n) && (i.add(_f5), o.push(_f5), r.push(_f5));
          }
        }
        return {
          triangles: o,
          borderSegments: s,
          atVertex: a
        };
      },
      O = function (e, t, n) {
        var _r$e = r[e],
          o = _r$e.a,
          i = _r$e.b;
        return (w(o) - t) * (w(i) - t) + (E(o) - n) * (E(i) - n) < 0;
      },
      V = 1e-9 * l,
      T = [],
      _ = new Map(),
      R = function (e, t) {
        var n = Math.floor(e / V),
          o = Math.floor(t / V);
        for (var _i30 = -1; _i30 <= 1; _i30++) for (var _s20 = -1; _s20 <= 1; _s20++) {
          var _$get;
          var _iterator12 = _createForOfIteratorHelper((_$get = _.get("".concat(n + _i30, ",").concat(o + _s20))) !== null && _$get !== void 0 ? _$get : []),
            _step12;
          try {
            for (_iterator12.s(); !(_step12 = _iterator12.n()).done;) {
              var _step12$value = _slicedToArray(_step12.value, 2),
                _r16 = _step12$value[0],
                _a18 = _step12$value[1];
              if (Math.pow(_r16 - e, 2) + Math.pow(_a18 - t, 2) < V * V) return !0;
            }
          } catch (err) {
            _iterator12.e(err);
          } finally {
            _iterator12.f();
          }
        }
        return !1;
      };
    var _loop9 = function () {
        var e = _F[_i31];
        if (D[e.t]) return 0; // continue
        var t = e.x,
          n = e.y,
          o = I(e.t, t, n);
        if (void 0 !== o.segment) {
          $(o.segment);
          return 0; // continue
        }
        if (void 0 === o.triangle) return 0; // continue
        var i = P(o.triangle, t, n);
        if (i.atVertex) return 0; // continue
        var s = _toConsumableArray(i.borderSegments).filter(function (e) {
          return O(e, t, n);
        });
        if (s.length > 0) {
          s.forEach($);
          return 0; // continue
        }
        if (R(t, n)) return 0; // continue
        i.triangles.forEach(function (e) {
          return D[e] = 1;
        }), T.push([t, n]);
        var r = "".concat(Math.floor(t / V), ",").concat(Math.floor(n / V));
        _.has(r) || _.set(r, []), _.get(r).push([t, n]);
      },
      _ret;
    for (var _i31 = 0, _F = F; _i31 < _F.length; _i31++) {
      _ret = _loop9();
      if (_ret === 0) continue;
    }
    for (var _i32 = 0, _T2 = T; _i32 < _T2.length; _i32++) {
      var _T2$_i = _slicedToArray(_T2[_i32], 2),
        _e89 = _T2$_i[0],
        _t63 = _T2$_i[1];
      s.x.push(_e89), s.y.push(_t63), s.kind.push(2), s.parent.push(-1);
    }
    var _iterator13 = _createForOfIteratorHelper(A),
      _step13;
    try {
      for (_iterator13.s(); !(_step13 = _iterator13.n()).done;) {
        var _e90 = _step13.value;
        var _r$_e = r[_e90],
          _t64 = _r$_e.a,
          _n48 = _r$_e.b,
          _o35 = _r$_e.parent,
          _i33 = 0 === y[_t64],
          _a19 = 0 === y[_n48];
        var _l13 = .5;
        if (_i33 || _a19) {
          var _e91 = Math.hypot(w(_n48) - w(_t64), E(_n48) - E(_t64));
          var _o36 = 1;
          for (; _e91 > 3 * _o36;) _o36 *= 2;
          for (; _e91 < 1.5 * _o36;) _o36 /= 2;
          _l13 = _o36 / _e91, _a19 && !_i33 && (_l13 = 1 - _l13);
        }
        s.x.push(w(_t64) + _l13 * (w(_n48) - w(_t64))), s.y.push(E(_t64) + _l13 * (E(_n48) - E(_t64))), s.kind.push(1), s.parent.push(_o35);
        var _c12 = s.x.length - 1;
        r[_e90] = {
          a: _t64,
          b: _c12,
          parent: _o35
        }, r.push({
          a: _c12,
          b: _n48,
          parent: _o35
        });
      }
    } catch (err) {
      _iterator13.e(err);
    } finally {
      _iterator13.f();
    }
    return T.length + A.size;
  }
  function to(e) {
    var t = [];
    if (!e || "object" != _typeof(e) || Array.isArray(e)) throw new He("INVALID_INPUT", "The mesh configuration must be an object, e.g. { elements: \"triangles\", elementOrder: \"quadratic\", size: 0.1 }; got ".concat(En(e), "."));
    var n = ["elements", "elementOrder", "size", "divisions", "minAngle", "maxNodes"];
    Object.keys(e).filter(function (e) {
      return !n.includes(e);
    }).forEach(function (e) {
      return t.push("Unknown mesh setting ".concat(e, ". Settings: ").concat(n.join(", "), "."));
    });
    var o = e.elements,
      _e$elementOrder3 = e.elementOrder,
      i = _e$elementOrder3 === void 0 ? "linear" : _e$elementOrder3,
      s = e.size,
      r = e.divisions,
      a = e.minAngle,
      l = e.maxNodes;
    return void 0 !== o && "quadrilaterals" !== o && "triangles" !== o && t.push("elements must be \"quadrilaterals\" or \"triangles\"; got ".concat(En(o), ".")), "linear" !== i && "quadratic" !== i && t.push("elementOrder must be \"linear\" or \"quadratic\"; got ".concat(En(i), ".")), void 0 === s && void 0 === r && t.push("The mesh needs a size (the length of an element side) or divisions (the number of elements)."), void 0 !== s && void 0 !== r && t.push("Give the mesh a size or divisions, not both."), void 0 === s || "function" == typeof s || Number.isFinite(s) && s > 0 || t.push("size must be a positive number or a function (x, y) => size; got ".concat(En(s), ".")), "triangles" === o && void 0 !== r && t.push("divisions is for quadrilateral and 1D elements; give triangles a size."), void 0 !== a && "triangles" !== o && t.push('minAngle is a setting of elements: "triangles".'), void 0 !== l && "triangles" !== o && t.push('maxNodes is a setting of elements: "triangles".'), He.throwIfAny("INVALID_INPUT", t), _objectSpread(_objectSpread({}, e), {}, {
      elementOrder: i
    });
  }
  function no(e, t) {
    var n = e !== null && e !== void 0 && e.kind ? e : Fn(e),
      o = to(t),
      i = o.elements,
      s = o.elementOrder,
      r = o.size,
      a = o.divisions,
      l = o.minAngle,
      c = o.maxNodes;
    if ("1D" === n.meshDimension) {
      if (void 0 !== i && Ze("elements: \"".concat(i, "\" is ignored for a line, which has 1D elements")), "function" == typeof r) throw new He("INVALID_INPUT", "size must be a number for a line.");
      return function (e) {
        var _ref44 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
          _ref44$elementOrder = _ref44.elementOrder,
          t = _ref44$elementOrder === void 0 ? "linear" : _ref44$elementOrder,
          n = _ref44.size,
          o = _ref44.divisions;
        var i = [];
        Number.isFinite(e) && e > 0 || i.push("line must be a positive number, the length of the domain; got ".concat(En(e), ".")), xn(t, i);
        var s = In(e, n, o, "divisions", i);
        He.throwIfAny("INVALID_INPUT", i);
        var r = "quadratic" === t,
          a = r ? 2 * s + 1 : s + 1,
          l = [],
          c = e / s / (r ? 2 : 1);
        for (var _e92 = 0; _e92 < a; _e92++) l.push(_e92 * c);
        l[a - 1] = e;
        var u = [];
        for (var _e93 = 0; _e93 < s; _e93++) {
          var _t65 = r ? 2 * _e93 + 1 : _e93 + 1;
          u.push(r ? [_t65, _t65 + 1, _t65 + 2] : [_t65, _t65 + 1]);
        }
        var h = {
          left: [[0, 0]],
          right: [[s - 1, 1]]
        };
        return Ze("Generated node X coordinates: " + JSON.stringify(l)), et("Generated a line mesh of ".concat(a, " nodes and ").concat(s, " ").concat(t, " elements")), {
          meshDimension: "1D",
          elementOrder: t,
          elementShape: "line",
          nodesXCoordinates: l,
          nodesYCoordinates: void 0,
          nodalNumbering: u,
          boundaryElements: h,
          aliases: {
            0: "left",
            1: "right"
          },
          totalNodesX: a,
          totalNodesY: 1
        };
      }(n.length, {
        elementOrder: s,
        size: r,
        divisions: a
      });
    }
    return "quadrilaterals" === (i !== null && i !== void 0 ? i : "quadrilaterals") ? Sn(n, {
      elementOrder: s,
      size: r,
      divisions: a
    }) : Kn(n, {
      elementOrder: s,
      size: r,
      minAngle: l,
      maxNodes: c
    });
  }
  function oo(e) {
    if (!e || "object" != _typeof(e)) throw new He("INVALID_INPUT", "setMesh takes the mesh of importGmshMesh, generateTriangleMesh or generateQuadrilateralMesh; got ".concat(En(e), "."));
    if (void 0 !== e.gmshV || void 0 !== e.boundaryNodePairs) return Mt(e);
    var t = [];
    if (Array.isArray(e.nodesXCoordinates) || t.push("nodesXCoordinates is missing."), Array.isArray(e.nodalNumbering) || t.push("nodalNumbering is missing."), e.boundaryElements && "object" == _typeof(e.boundaryElements) || t.push("boundaryElements is missing."), "1D" !== e.meshDimension && "2D" !== e.meshDimension && t.push("meshDimension must be \"1D\" or \"2D\"; got ".concat(En(e.meshDimension), ".")), t.length > 0) throw new He("INVALID_INPUT", "The mesh is not a FEAScript mesh object: ".concat(t.join(" "), " Use importGmshMesh, generateTriangleMesh or generateQuadrilateralMesh."), t);
    return e;
  }
  function io(e) {
    var _ref45, _ref46, _ref47, _e$meshDimension, _e$mesh, _e$geometry, _e$meshConfig, _e$meshConfig2;
    return "function" == typeof e.getMeshDimension ? e.getMeshDimension() : (_ref45 = (_ref46 = (_ref47 = (_e$meshDimension = e.meshDimension) !== null && _e$meshDimension !== void 0 ? _e$meshDimension : (_e$mesh = e.mesh) === null || _e$mesh === void 0 ? void 0 : _e$mesh.meshDimension) !== null && _ref47 !== void 0 ? _ref47 : (_e$geometry = e.geometry) === null || _e$geometry === void 0 ? void 0 : _e$geometry.meshDimension) !== null && _ref46 !== void 0 ? _ref46 : (_e$meshConfig = e.meshConfig) === null || _e$meshConfig === void 0 ? void 0 : _e$meshConfig.meshDimension) !== null && _ref45 !== void 0 ? _ref45 : (_e$meshConfig2 = e.meshConfig) === null || _e$meshConfig2 === void 0 || (_e$meshConfig2 = _e$meshConfig2.parsedMesh) === null || _e$meshConfig2 === void 0 ? void 0 : _e$meshConfig2.meshDimension;
  }
  function so() {
    tt("Model information with the mesh settings of FEAScript 0.3 in meshConfig (meshDimension, numElementsX, parsedMesh) is deprecated and will be removed in a future version. Pass the model itself, the information of FEAScriptWorker.getModelInfo(), or { solverConfig, mesh } with the mesh object.");
  }
  function ro(e) {
    var _t$elementShape, _t$totalNodesX, _t$totalNodesY, _t$aliases, _t$incompleteBoundari;
    var t = function (e) {
        if ("function" == typeof e.getMesh) return e.getMesh();
        if (e.mesh) return e.mesh;
        if (e.geometry && e.meshConfig) return no(e.geometry, e.meshConfig);
        var t = e.meshConfig;
        if (t !== null && t !== void 0 && t.parsedMesh) return so(), oo(t.parsedMesh);
        if (void 0 !== (t === null || t === void 0 ? void 0 : t.meshDimension) || void 0 !== (t === null || t === void 0 ? void 0 : t.numElementsX)) {
          so();
          var _Nn = Nn(t),
            _e94 = _Nn.geometry,
            _n49 = _Nn.meshConfig;
          return no(Fn(_e94), to(_n49));
        }
        throw new He("INVALID_INPUT", "The model has no mesh to plot. Solve it first, or pass the model itself.");
      }(e),
      n = t.nodalNumbering,
      o = t.nodesXCoordinates.length;
    return _objectSpread(_objectSpread({}, t), {}, {
      nodesYCoordinates: t.nodesYCoordinates,
      elementShape: (_t$elementShape = t.elementShape) !== null && _t$elementShape !== void 0 ? _t$elementShape : "1D" === t.meshDimension ? "line" : "quad",
      nop: n,
      totalElements: n.length,
      totalNodes: o,
      totalNodesX: (_t$totalNodesX = t.totalNodesX) !== null && _t$totalNodesX !== void 0 ? _t$totalNodesX : o,
      totalNodesY: (_t$totalNodesY = t.totalNodesY) !== null && _t$totalNodesY !== void 0 ? _t$totalNodesY : 1,
      aliases: (_t$aliases = t.aliases) !== null && _t$aliases !== void 0 ? _t$aliases : {},
      incompleteBoundaries: (_t$incompleteBoundari = t.incompleteBoundaries) !== null && _t$incompleteBoundari !== void 0 ? _t$incompleteBoundari : {}
    });
  }
  var ao = /*#__PURE__*/function () {
    function ao(e, t, n, o, i) {
      var s = arguments.length > 5 && arguments[5] !== undefined ? arguments[5] : "quad";
      _classCallCheck(this, ao);
      this.boundaryConditions = e, this.boundaryElements = t, this.nop = n, this.meshDimension = o, this.elementOrder = i, this.elementShape = s;
    }
    return _createClass(ao, [{
      key: "forEachConstantValueNode",
      value: function (e) {
        var _this6 = this;
        var t = ct(this.meshDimension, this.elementOrder, this.elementShape);
        Object.keys(this.boundaryConditions).forEach(function (n) {
          if ("constantValue" === _this6.boundaryConditions[n][0]) {
            var _o37 = _this6.boundaryConditions[n][1];
            Ze("Boundary ".concat(n, ": Applying constant value of ").concat(_o37, " (Dirichlet condition)")), _this6.boundaryElements[n].forEach(function (_ref48) {
              var _ref49 = _slicedToArray(_ref48, 2),
                n = _ref49[0],
                i = _ref49[1];
              t[i].forEach(function (t) {
                var i = _this6.nop[n][t] - 1;
                Ze("  - Applied constant value to node ".concat(i + 1, " (element ").concat(n + 1, ", local node ").concat(t + 1, ")")), e(i, _o37);
              });
            });
          }
        });
      }
    }, {
      key: "imposeDirichletBoundaryConditions",
      value: function (e, t, n) {
        var o = new Map();
        this.forEachConstantValueNode(function (e, t) {
          o.set(e, n ? t - n[e] : t);
        }), t.imposeDirichletValues(o, e);
      }
    }, {
      key: "imposeDirichletBoundaryConditionsFront",
      value: function (e, t, n) {
        this.forEachConstantValueNode(function (o, i) {
          e[o] = 1, t[o] = n ? i - n[o] : i;
        });
      }
    }]);
  }();
  function lo(e, t, n, o) {
    var i = t.gaussWeights,
      s = t.integrationPoints2D,
      r = t.referenceBasisFunctions,
      a = t.nodesPerElement,
      l = n.nodesXCoordinates,
      c = n.nodesYCoordinates,
      u = n.meshDimension,
      h = n.elementOrder;
    var d = 0;
    if ("1D" === u) for (var _e95 = 0; _e95 < i.length; _e95++) {
      var _r$_e2 = r[_e95],
        _t66 = _r$_e2.basisFunction,
        _n50 = _r$_e2.basisFunctionDerivKsi,
        _ft = ft({
          basisFunction: _t66,
          basisFunctionDerivKsi: _n50,
          nodesXCoordinates: l,
          localToGlobalMap: o,
          nodesPerElement: a
        }),
        _s21 = _ft.detJacobian;
      d += i[_e95] * Math.abs(_s21);
    } else for (var _e96 = 0; _e96 < s.length; _e96++) {
      var _r$_e3 = r[_e96],
        _t67 = _r$_e3.basisFunction,
        _n51 = _r$_e3.basisFunctionDerivKsi,
        _i34 = _r$_e3.basisFunctionDerivEta,
        _mt = mt({
          basisFunction: _t67,
          basisFunctionDerivKsi: _n51,
          basisFunctionDerivEta: _i34,
          nodesXCoordinates: l,
          nodesYCoordinates: c,
          localToGlobalMap: o,
          nodesPerElement: a
        }),
        _u8 = _mt.detJacobian;
      d += s[_e96][2] * Math.abs(_u8);
    }
    var f = ("1D" === u ? d : Math.sqrt(d)) / ("quadratic" === h ? 2 : 1);
    return 1 - e + Math.max(.01, .1 * f);
  }
  function co(e, t, n, o) {
    et("Starting front propagation matrix assembly..."), Ze("eikonalActivationFlag: ".concat(o));
    var i = e.nodesXCoordinates,
      s = e.nodesYCoordinates,
      r = e.nop,
      a = e.boundaryElements,
      l = e.totalElements,
      c = e.meshDimension,
      u = e.elementOrder,
      h = e.elementShape,
      d = pt(e),
      f = d.residualVector,
      m = d.jacobianMatrix,
      p = d.localToGlobalMap,
      g = d.gaussPoints,
      b = d.gaussWeights,
      y = d.integrationPoints2D,
      v = d.referenceBasisFunctions,
      w = d.nodesPerElement,
      E = new Float64Array(w * w),
      D = new Float64Array(w),
      A = new Float64Array(w);
    if ("1D" === c) for (var _t68 = 0; _t68 < l; _t68++) {
      for (var _e97 = 0; _e97 < w; _e97++) p[_e97] = r[_t68][_e97] - 1;
      E.fill(0);
      var _s22 = lo(o, d, e, p);
      for (var _e98 = 0; _e98 < g.length; _e98++) {
        var _v$_e = v[_e98],
          _t69 = _v$_e.basisFunction,
          _r17 = _v$_e.basisFunctionDerivKsi,
          _ft2 = ft({
            basisFunction: _t69,
            basisFunctionDerivKsi: _r17,
            nodesXCoordinates: i,
            localToGlobalMap: p,
            nodesPerElement: w,
            basisFunctionDerivX: D
          }),
          _a20 = _ft2.detJacobian;
        var _l14 = 0;
        for (var _e99 = 0; _e99 < w; _e99++) _l14 += n[p[_e99]] * D[_e99];
        var _c13 = b[_e98] * _a20,
          _u9 = _s22 * _c13,
          _h7 = Math.abs(_l14),
          _d7 = -o * _c13 * _l14 / Math.sqrt(Math.pow(_l14, 2) + 1e-8);
        for (var _e100 = 0; _e100 < w; _e100++) {
          var _n52 = p[_e100];
          f[_n52] += _u9 * D[_e100] * _l14, 0 !== o && (f[_n52] += o * _c13 * _t69[_e100] * (_h7 - 1));
          var _i35 = _e100 * w;
          for (var _n53 = 0; _n53 < w; _n53++) E[_i35 + _n53] += -_u9 * D[_e100] * D[_n53] + _t69[_e100] * _d7 * D[_n53];
        }
      }
      m.addLocalMatrix(p, E);
    } else if ("2D" === c) for (var _t70 = 0; _t70 < l; _t70++) {
      for (var _e101 = 0; _e101 < w; _e101++) p[_e101] = r[_t70][_e101] - 1;
      E.fill(0);
      var _a21 = lo(o, d, e, p);
      for (var _e102 = 0; _e102 < y.length; _e102++) {
        var _t71 = y[_e102][2],
          _v$_e2 = v[_e102],
          _r18 = _v$_e2.basisFunction,
          _l15 = _v$_e2.basisFunctionDerivKsi,
          _c14 = _v$_e2.basisFunctionDerivEta,
          _mt2 = mt({
            basisFunction: _r18,
            basisFunctionDerivKsi: _l15,
            basisFunctionDerivEta: _c14,
            nodesXCoordinates: i,
            nodesYCoordinates: s,
            localToGlobalMap: p,
            nodesPerElement: w,
            basisFunctionDerivX: D,
            basisFunctionDerivY: A
          }),
          _u0 = _mt2.detJacobian;
        var _h8 = 0,
          _d8 = 0;
        for (var _e103 = 0; _e103 < w; _e103++) _h8 += n[p[_e103]] * D[_e103], _d8 += n[p[_e103]] * A[_e103];
        var _m5 = _t71 * _u0,
          _g3 = _a21 * _m5,
          _b3 = Math.sqrt(Math.pow(_h8, 2) + Math.pow(_d8, 2)),
          _$2 = Math.sqrt(Math.pow(_h8, 2) + Math.pow(_d8, 2) + 1e-8),
          _C2 = -o * _m5 * _h8 / _$2,
          _M = -o * _m5 * _d8 / _$2;
        for (var _e104 = 0; _e104 < w; _e104++) {
          var _t72 = p[_e104];
          f[_t72] += _g3 * D[_e104] * _h8 + _g3 * A[_e104] * _d8, 0 !== o && (f[_t72] += o * _m5 * _r18[_e104] * (_b3 - 1));
          var _n54 = _e104 * w;
          for (var _t73 = 0; _t73 < w; _t73++) E[_n54 + _t73] += -_g3 * (D[_e104] * D[_t73] + A[_e104] * A[_t73]) + _r18[_e104] * (_C2 * D[_t73] + _M * A[_t73]);
        }
      }
      m.addLocalMatrix(p, E);
    }
    return new ao(t, a, r, c, u, h).imposeDirichletBoundaryConditions(f, m, n), et("Front propagation matrix assembly completed"), {
      jacobianMatrix: m,
      residualVector: f
    };
  }
  var uo = /*#__PURE__*/function () {
    function uo(e, t, n, o, i) {
      var s = arguments.length > 5 && arguments[5] !== undefined ? arguments[5] : "quad";
      _classCallCheck(this, uo);
      this.boundaryConditions = e, this.boundaryElements = t, this.nop = n, this.meshDimension = o, this.elementOrder = i, this.elementShape = s;
    }
    return _createClass(uo, [{
      key: "computeTriangleConvectionContributions",
      value: function (e, t, n, o, i, s, r) {
        var a = this.nop[e].length,
          l = rt[this.elementOrder][t],
          c = Array(a).fill().map(function () {
            return Array(a).fill(0);
          }),
          u = Array(a).fill(0),
          _$1$2$t = {
            0: {
              start: [0, 0],
              direction: [1, 0]
            },
            1: {
              start: [0, 0],
              direction: [0, 1]
            },
            2: {
              start: [0, 1],
              direction: [1, -1]
            }
          }[t],
          h = _$1$2$t.start,
          d = _$1$2$t.direction,
          _ht$getGaussPointsAnd = new ht({
            meshDimension: "1D",
            elementOrder: "quadratic"
          }).getGaussPointsAndWeights(),
          f = _ht$getGaussPointsAnd.gaussPoints,
          m = _ht$getGaussPointsAnd.gaussWeights;
        for (var _t74 = 0; _t74 < f.length; _t74++) {
          var _p5 = f[_t74],
            _r$getBasisFunctions = r.getBasisFunctions(h[0] + _p5 * d[0], h[1] + _p5 * d[1]),
            _g4 = _r$getBasisFunctions.basisFunction,
            _b4 = _r$getBasisFunctions.basisFunctionDerivKsi,
            _y3 = _r$getBasisFunctions.basisFunctionDerivEta;
          var _v3 = 0,
            _w2 = 0;
          for (var _t75 = 0; _t75 < a; _t75++) {
            var _n55 = this.nop[e][_t75] - 1,
              _o38 = _b4[_t75] * d[0] + _y3[_t75] * d[1];
            _v3 += i[_n55] * _o38, _w2 += s[_n55] * _o38;
          }
          var _E2 = Math.sqrt(Math.pow(_v3, 2) + Math.pow(_w2, 2));
          var _iterator14 = _createForOfIteratorHelper(l),
            _step14;
          try {
            for (_iterator14.s(); !(_step14 = _iterator14.n()).done;) {
              var _e105 = _step14.value;
              u[_e105] += -m[_t74] * _E2 * _g4[_e105] * n * o;
              var _iterator15 = _createForOfIteratorHelper(l),
                _step15;
              try {
                for (_iterator15.s(); !(_step15 = _iterator15.n()).done;) {
                  var _o39 = _step15.value;
                  c[_e105][_o39] += -m[_t74] * _E2 * _g4[_e105] * _g4[_o39] * n;
                }
              } catch (err) {
                _iterator15.e(err);
              } finally {
                _iterator15.f();
              }
            }
          } catch (err) {
            _iterator14.e(err);
          } finally {
            _iterator14.f();
          }
        }
        return {
          sideNodeIndices: l,
          localJacobianMatrix: c,
          localResidualVector: u
        };
      }
    }, {
      key: "computeConvectionContributions",
      value: function (e, t, n, o, i, s, r, a, l) {
        if ("2D" === this.meshDimension && "triangle" === this.elementShape) return this.computeTriangleConvectionContributions(e, t, n, o, i, s, l);
        var c = this.nop[e].length,
          u = ct(this.meshDimension, this.elementOrder, this.elementShape)[t],
          h = Array(c).fill().map(function () {
            return Array(c).fill(0);
          }),
          d = Array(c).fill(0);
        if ("1D" === this.meshDimension) {
          var _e106 = u[0];
          return d[_e106] += -n * o, h[_e106][_e106] += -n, {
            sideNodeIndices: u,
            localJacobianMatrix: h,
            localResidualVector: d
          };
        }
        for (var _f6 = 0; _f6 < r.length; _f6++) {
          var _m6 = r[_f6],
            _p6 = {
              0: [_m6, 0],
              1: [0, _m6],
              2: [_m6, 1],
              3: [1, _m6]
            },
            _p$t = _slicedToArray(_p6[t], 2),
            _g5 = _p$t[0],
            _b5 = _p$t[1],
            _l$getBasisFunctions = l.getBasisFunctions(_g5, _b5),
            _y4 = _l$getBasisFunctions.basisFunction,
            _v4 = _l$getBasisFunctions.basisFunctionDerivKsi,
            _w3 = _l$getBasisFunctions.basisFunctionDerivEta,
            _E3 = 0 === t || 2 === t;
          var _D2 = 0,
            _A3 = 0;
          for (var _t76 = 0; _t76 < c; _t76++) {
            var _n56 = this.nop[e][_t76] - 1,
              _o40 = _E3 ? _v4[_t76] : _w3[_t76];
            _D2 += i[_n56] * _o40, _A3 += s[_n56] * _o40;
          }
          var _$3 = Math.sqrt(Math.pow(_D2, 2) + Math.pow(_A3, 2));
          var _iterator16 = _createForOfIteratorHelper(u),
            _step16;
          try {
            for (_iterator16.s(); !(_step16 = _iterator16.n()).done;) {
              var _e107 = _step16.value;
              d[_e107] += -a[_f6] * _$3 * _y4[_e107] * n * o;
              var _iterator17 = _createForOfIteratorHelper(u),
                _step17;
              try {
                for (_iterator17.s(); !(_step17 = _iterator17.n()).done;) {
                  var _t77 = _step17.value;
                  h[_e107][_t77] += -a[_f6] * _$3 * _y4[_e107] * _y4[_t77] * n;
                }
              } catch (err) {
                _iterator17.e(err);
              } finally {
                _iterator17.f();
              }
            }
          } catch (err) {
            _iterator16.e(err);
          } finally {
            _iterator16.f();
          }
        }
        return {
          sideNodeIndices: u,
          localJacobianMatrix: h,
          localResidualVector: d
        };
      }
    }, {
      key: "forEachConstantTemperatureNode",
      value: function (e) {
        var _this7 = this;
        var t = ct(this.meshDimension, this.elementOrder, this.elementShape);
        Object.keys(this.boundaryConditions).forEach(function (n) {
          if ("constantTemperature" === _this7.boundaryConditions[n][0]) {
            var _o41 = _this7.boundaryConditions[n][1];
            Ze("Boundary ".concat(n, ": Applying constant temperature of ").concat(_o41, " K (Dirichlet condition)")), _this7.boundaryElements[n].forEach(function (_ref50) {
              var _ref51 = _slicedToArray(_ref50, 2),
                n = _ref51[0],
                i = _ref51[1];
              t[i].forEach(function (t) {
                var i = _this7.nop[n][t] - 1;
                Ze("  - Applied constant temperature to node ".concat(i + 1, " (element ").concat(n + 1, ", local node ").concat(t + 1, ")")), e(i, _o41);
              });
            });
          }
        });
      }
    }, {
      key: "imposeConstantTempBoundaryConditions",
      value: function (e, t) {
        var n = new Map();
        this.forEachConstantTemperatureNode(function (e, t) {
          n.set(e, t);
        }), t.imposeDirichletValues(n, e);
      }
    }, {
      key: "imposeDirichletBoundaryConditionsFront",
      value: function (e, t) {
        this.forEachConstantTemperatureNode(function (n, o) {
          e[n] = 1, t[n] = o;
        });
      }
    }, {
      key: "imposeConvectionBoundaryConditions",
      value: function (e, t, n, o, i, s, r) {
        var _this8 = this;
        Object.keys(this.boundaryConditions).forEach(function (a) {
          if ("convection" === _this8.boundaryConditions[a][0]) {
            var _this8$boundaryCondit = _slicedToArray(_this8.boundaryConditions[a], 3),
              _l16 = _this8$boundaryCondit[1],
              _c15 = _this8$boundaryCondit[2];
            Ze("Boundary ".concat(a, ": Applying convection with heat transfer coefficient h=").concat(_l16, " W/(m\xB2\xB7K) and external temperature T\u221E=").concat(_c15, " K")), _this8.boundaryElements[a].forEach(function (_ref52) {
              var _ref53 = _slicedToArray(_ref52, 2),
                a = _ref53[0],
                u = _ref53[1];
              var _this8$computeConvect = _this8.computeConvectionContributions(a, u, _l16, _c15, i, s, n, o, r),
                h = _this8$computeConvect.sideNodeIndices,
                d = _this8$computeConvect.localJacobianMatrix,
                f = _this8$computeConvect.localResidualVector;
              var _iterator18 = _createForOfIteratorHelper(h),
                _step18;
              try {
                for (_iterator18.s(); !(_step18 = _iterator18.n()).done;) {
                  var _n57 = _step18.value;
                  var _o42 = _this8.nop[a][_n57] - 1;
                  Ze("  - Applied convection boundary condition to node ".concat(_o42 + 1, " (element ").concat(a + 1, ", local node ").concat(_n57 + 1, ")")), e[_o42] += f[_n57];
                  var _iterator19 = _createForOfIteratorHelper(h),
                    _step19;
                  try {
                    for (_iterator19.s(); !(_step19 = _iterator19.n()).done;) {
                      var _e108 = _step19.value;
                      var _i36 = _this8.nop[a][_e108] - 1;
                      t.addValue(_o42, _i36, d[_n57][_e108]);
                    }
                  } catch (err) {
                    _iterator19.e(err);
                  } finally {
                    _iterator19.f();
                  }
                }
              } catch (err) {
                _iterator18.e(err);
              } finally {
                _iterator18.f();
              }
            });
          }
        });
      }
    }, {
      key: "imposeRobinBoundaryConditionsFront",
      value: function (e, t, n, o, i, s) {
        var _this9 = this;
        var r = null,
          a = null;
        var _loop0 = function (_l17) {
          var _this9$boundaryCondit;
          if ("convection" !== ((_this9$boundaryCondit = _this9.boundaryConditions[_l17]) === null || _this9$boundaryCondit === void 0 ? void 0 : _this9$boundaryCondit[0])) return 1; // continue
          var _this9$boundaryCondit2 = _slicedToArray(_this9.boundaryConditions[_l17], 3),
            c = _this9$boundaryCondit2[1],
            u = _this9$boundaryCondit2[2];
          _this9.boundaryElements[_l17].filter(function (_ref54) {
            var _ref55 = _slicedToArray(_ref54, 1),
              t = _ref55[0];
            return t === e;
          }).forEach(function (_ref56) {
            var _ref57 = _slicedToArray(_ref56, 2),
              h = _ref57[1];
            if (Ze("Boundary ".concat(_l17, ": Applying convection to element ").concat(e + 1, ", side ").concat(h, " with heat transfer coefficient h=").concat(c, " W/(m\xB2\xB7K) and external temperature T\u221E=").concat(u, " K")), !r) {
              var _t78 = _this9.nop[e].length;
              r = Array(_t78).fill().map(function () {
                return Array(_t78).fill(0);
              }), a = Array(_t78).fill(0);
            }
            var d = _this9.computeConvectionContributions(e, h, c, u, t, n, o, i, s);
            var _iterator20 = _createForOfIteratorHelper(d.sideNodeIndices),
              _step20;
            try {
              for (_iterator20.s(); !(_step20 = _iterator20.n()).done;) {
                var _e109 = _step20.value;
                a[_e109] += d.localResidualVector[_e109];
                var _iterator21 = _createForOfIteratorHelper(d.sideNodeIndices),
                  _step21;
                try {
                  for (_iterator21.s(); !(_step21 = _iterator21.n()).done;) {
                    var _t79 = _step21.value;
                    r[_e109][_t79] += d.localJacobianMatrix[_e109][_t79];
                  }
                } catch (err) {
                  _iterator21.e(err);
                } finally {
                  _iterator21.f();
                }
              }
            } catch (err) {
              _iterator20.e(err);
            } finally {
              _iterator20.f();
            }
          });
        };
        for (var _l17 in this.boundaryElements) {
          if (_loop0(_l17)) continue;
        }
        return r ? {
          localJacobianMatrix: r,
          localResidualVector: a
        } : null;
      }
    }]);
  }();
  function ho(e, t, n) {
    var _n$thermalConductivit, _n$heatSource;
    et("Starting solid heat transfer matrix assembly...");
    var o = e.nodesXCoordinates,
      i = e.nodesYCoordinates,
      s = e.nop,
      r = e.boundaryElements,
      a = e.totalElements,
      l = e.meshDimension,
      c = e.elementOrder,
      u = e.elementShape,
      h = (_n$thermalConductivit = n === null || n === void 0 ? void 0 : n.thermalConductivity) !== null && _n$thermalConductivit !== void 0 ? _n$thermalConductivit : 1,
      d = (_n$heatSource = n === null || n === void 0 ? void 0 : n.heatSource) !== null && _n$heatSource !== void 0 ? _n$heatSource : 0,
      f = "function" == typeof h ? h : function () {
        return h;
      },
      m = "function" == typeof d ? d : function () {
        return d;
      },
      p = pt(e),
      g = p.residualVector,
      b = p.jacobianMatrix,
      y = p.localToGlobalMap,
      v = p.basisFunctions,
      w = p.gaussPoints,
      E = p.gaussWeights,
      D = p.integrationPoints2D,
      A = p.referenceBasisFunctions,
      $ = p.nodesPerElement,
      C = new Float64Array($ * $),
      M = new Float64Array($),
      F = new Float64Array($);
    if ("1D" === l) for (var _e110 = 0; _e110 < a; _e110++) {
      for (var _t80 = 0; _t80 < $; _t80++) y[_t80] = s[_e110][_t80] - 1;
      C.fill(0);
      for (var _e111 = 0; _e111 < w.length; _e111++) {
        var _A$_e = A[_e111],
          _t81 = _A$_e.basisFunction,
          _n58 = _A$_e.basisFunctionDerivKsi,
          _ft3 = ft({
            basisFunction: _t81,
            basisFunctionDerivKsi: _n58,
            nodesXCoordinates: o,
            localToGlobalMap: y,
            nodesPerElement: $,
            basisFunctionDerivX: M
          }),
          _i37 = _ft3.xCoordinates,
          _s23 = _ft3.detJacobian,
          _r19 = f(_i37),
          _a22 = m(_i37),
          _l18 = E[_e111] * _s23,
          _c16 = -_l18 * _r19;
        for (var _e112 = 0; _e112 < $; _e112++) {
          g[y[_e112]] -= _l18 * _a22 * _t81[_e112];
          var _n59 = _e112 * $;
          for (var _t82 = 0; _t82 < $; _t82++) C[_n59 + _t82] += _c16 * (M[_e112] * M[_t82]);
        }
      }
      b.addLocalMatrix(y, C);
    } else if ("2D" === l) for (var _e113 = 0; _e113 < a; _e113++) {
      for (var _t83 = 0; _t83 < $; _t83++) y[_t83] = s[_e113][_t83] - 1;
      C.fill(0);
      for (var _e114 = 0; _e114 < D.length; _e114++) {
        var _t84 = D[_e114][2],
          _A$_e2 = A[_e114],
          _n60 = _A$_e2.basisFunction,
          _s24 = _A$_e2.basisFunctionDerivKsi,
          _r20 = _A$_e2.basisFunctionDerivEta,
          _mt3 = mt({
            basisFunction: _n60,
            basisFunctionDerivKsi: _s24,
            basisFunctionDerivEta: _r20,
            nodesXCoordinates: o,
            nodesYCoordinates: i,
            localToGlobalMap: y,
            nodesPerElement: $,
            basisFunctionDerivX: M,
            basisFunctionDerivY: F
          }),
          _a23 = _mt3.xCoordinates,
          _l19 = _mt3.yCoordinates,
          _c17 = _mt3.detJacobian,
          _u1 = f(_a23, _l19),
          _h9 = m(_a23, _l19),
          _d9 = _t84 * _c17,
          _p7 = -_d9 * _u1;
        for (var _e115 = 0; _e115 < $; _e115++) {
          g[y[_e115]] -= _d9 * _h9 * _n60[_e115];
          var _t85 = _e115 * $;
          for (var _n61 = 0; _n61 < $; _n61++) C[_t85 + _n61] += _p7 * (M[_e115] * M[_n61] + F[_e115] * F[_n61]);
        }
      }
      b.addLocalMatrix(y, C);
    }
    var N = new uo(t, r, s, l, c, u);
    return N.imposeConvectionBoundaryConditions(g, b, w, E, o, i, v), N.imposeConstantTempBoundaryConditions(g, b), et("Solid heat transfer matrix assembly completed"), {
      jacobianMatrix: b,
      residualVector: g
    };
  }
  var fo = /*#__PURE__*/function () {
    function fo(e, t, n, o, i, s, r, a) {
      var l = arguments.length > 8 && arguments[8] !== undefined ? arguments[8] : "quad";
      _classCallCheck(this, fo);
      this.boundaryConditions = e, this.boundaryElements = t, this.nop = n, this.meshDimension = o, this.elementOrder = i, this.totalNodesVelocity = s, this.totalNodesPressure = r, this.q2ToPressureMap = a, this.elementShape = l;
    }
    return _createClass(fo, [{
      key: "imposeDirichletBoundaryConditions",
      value: function (e, t) {
        var _this0 = this;
        var n = !1;
        var o = new Map();
        if ("2D" === this.meshDimension) {
          var _e116 = function (e) {
              var _this0$boundaryCondit = _slicedToArray(_this0.boundaryConditions[e], 3),
                t = _this0$boundaryCondit[0],
                n = _this0$boundaryCondit[1],
                o = _this0$boundaryCondit[2];
              return "constantVelocity" === t && (0 !== n || 0 !== o);
            },
            _t86 = Object.keys(this.boundaryConditions);
          if ([].concat(_toConsumableArray(_t86.filter(_e116)), _toConsumableArray(_t86.filter(function (t) {
            return !_e116(t);
          }))).forEach(function (e) {
            var t = _this0.boundaryConditions[e][0];
            if ("stressFree" === t) n = !0, Ze("Boundary ".concat(e, ": Applying stress-free condition (natural BC)"));else if ("constantVelocity" === t) {
              var _t87 = _this0.boundaryConditions[e][1],
                _n62 = _this0.boundaryConditions[e][2];
              Ze("Boundary ".concat(e, ": Applying constant velocity condition (u=").concat(_t87, ", v=").concat(_n62, ")")), _this0.boundaryElements[e].forEach(function (_ref58) {
                var _ref59 = _slicedToArray(_ref58, 2),
                  e = _ref59[0],
                  i = _ref59[1];
                "triangle" === _this0.elementShape ? rt[_this0.elementOrder][i].forEach(function (i) {
                  var s = _this0.nop[e][i] - 1,
                    r = s,
                    a = _this0.totalNodesVelocity + s;
                  Ze("  - Applied velocity Dirichlet to node ".concat(s + 1, " (element ").concat(e + 1, ", local node ").concat(i + 1, ")")), o.set(r, _t87), o.set(a, _n62);
                }) : "quadratic" === _this0.elementOrder ? {
                  0: [0, 3, 6],
                  1: [0, 1, 2],
                  2: [2, 5, 8],
                  3: [6, 7, 8]
                }[i].forEach(function (i) {
                  var s = _this0.nop[e][i] - 1,
                    r = s,
                    a = _this0.totalNodesVelocity + s;
                  Ze("  - Applied velocity Dirichlet to node ".concat(s + 1, " (element ").concat(e + 1, ", local node ").concat(i + 1, ")")), o.set(r, _t87), o.set(a, _n62);
                }) : "linear" === _this0.elementOrder && {
                  0: [0, 2],
                  1: [0, 1],
                  2: [1, 3],
                  3: [2, 3]
                }[i].forEach(function (i) {
                  var s = _this0.nop[e][i] - 1,
                    r = s,
                    a = _this0.totalNodesVelocity + s;
                  Ze("  - Applied velocity Dirichlet to node ".concat(s + 1, " (element ").concat(e + 1, ", local node ").concat(i + 1, ")")), o.set(r, _t87), o.set(a, _n62);
                });
              });
            }
          }), !n) {
            var _e117 = 2 * this.totalNodesVelocity;
            o.set(_e117, 0), Ze("Pinned pressure at first pressure node (p = 0) to remove null space");
          }
        }
        t.imposeDirichletValues(o, e);
      }
    }]);
  }();
  var mo = /*#__PURE__*/function () {
    function mo(e, t, n) {
      _classCallCheck(this, mo);
      this.boundaryConditions = e, this.totalNodesX = t, this.dofsPerNode = n;
    }
    return _createClass(mo, [{
      key: "imposeNaturalAndSpringBoundaryConditions",
      value: function (e, t) {
        var _this1 = this;
        Object.keys(this.boundaryConditions).forEach(function (n) {
          var o = Number(n) - 1,
            i = _this1.dofsPerNode * o,
            s = i + 1;
          _this1.boundaryConditions[n].forEach(function (o) {
            var _o43 = _slicedToArray(o, 3),
              r = _o43[0],
              a = _o43[1],
              l = _o43[2];
            if ("force" === r) e[i] += a, Ze("Node ".concat(n, ": Applied point force ").concat(a, " (natural BC)"));else if ("moment" === r) e[s] += a, Ze("Node ".concat(n, ": Applied point moment ").concat(a, " (natural BC)"));else if ("spring" === r) {
              var _o44 = a,
                _s25 = l !== null && l !== void 0 ? l : 0;
              t.addValue(i, i, _o44), e[i] += _o44 * _s25, Ze("Node ".concat(n, ": Applied transverse elastic spring, k=").concat(_o44, " (mixed/Robin BC)"));
            }
          });
        });
      }
    }, {
      key: "imposeEssentialBoundaryConditions",
      value: function (e, t) {
        var _this10 = this;
        var n = new Map(),
          o = function (e, t) {
            return n.set(e, t);
          };
        Object.keys(this.boundaryConditions).forEach(function (e) {
          var t = Number(e) - 1,
            n = _this10.dofsPerNode * t,
            i = n + 1;
          _this10.boundaryConditions[e].forEach(function (t) {
            var _t88 = _slicedToArray(t, 2),
              s = _t88[0],
              r = _t88[1];
            if ("fixed" === s) o(n, 0), o(i, 0), Ze("Node ".concat(e, ": Applied fixed (clamped) support: w=0, theta=0 (essential BC)"));else if ("pinned" === s || "deflection" === s) o(n, r !== null && r !== void 0 ? r : 0), Ze("Node ".concat(e, ": Applied deflection w=").concat(r !== null && r !== void 0 ? r : 0, " (essential BC)"));else if ("rotationFixed" === s || "rotation" === s) o(i, r !== null && r !== void 0 ? r : 0), Ze("Node ".concat(e, ": Applied rotation theta=").concat(r !== null && r !== void 0 ? r : 0, " (essential BC)"));else if ("force" !== s && "moment" !== s && "spring" !== s) throw new He("INVALID_INPUT", "Unknown beam boundary condition type: \"".concat(s, "\""));
          });
        }), t.imposeDirichletValues(n, e);
      }
    }]);
  }();
  var po = {
      heatConductionScript: "heatConduction",
      generalFormPDEScript: "generalFormPDE",
      frontPropagationScript: "frontPropagation",
      creepingFlowScript: "creepingFlow",
      eulerBernoulliBeamScript: "eulerBernoulliBeam"
    },
    go = {
      heatConduction: {
        constantTemperature: [{
          name: "temperature"
        }],
        convection: [{
          name: "h"
        }, {
          name: "ambientTemperature"
        }],
        symmetry: []
      },
      generalFormPDE: {
        constantValue: [{
          name: "value"
        }],
        zeroGradient: []
      },
      frontPropagation: {
        constantValue: [{
          name: "value"
        }],
        zeroGradient: []
      },
      creepingFlow: {
        constantVelocity: [{
          name: "u"
        }, {
          name: "v"
        }],
        stressFree: []
      },
      eulerBernoulliBeam: {
        fixed: [],
        pinned: [],
        rotationFixed: [],
        deflection: [{
          name: "deflection",
          optional: !0
        }],
        rotation: [{
          name: "rotation",
          optional: !0
        }],
        force: [{
          name: "force"
        }],
        moment: [{
          name: "moment"
        }],
        spring: [{
          name: "stiffness"
        }, {
          name: "referenceDeflection",
          optional: !0
        }]
      }
    },
    bo = _callSpread(Object.assign, Object, [{}].concat(_toConsumableArray(Object.values(go)))),
    yo = {
      constantTemp: 'renamed "constantTemperature" in FEAScript 0.3.0, and the old name was removed in 0.4.0'
    },
    vo = Object.fromEntries(Object.entries(go).map(function (_ref60) {
      var _ref61 = _slicedToArray(_ref60, 2),
        e = _ref61[0],
        t = _ref61[1];
      return [e, Object.fromEntries(Object.entries(t).map(function (_ref62) {
        var _ref63 = _slicedToArray(_ref62, 2),
          e = _ref63[0],
          t = _ref63[1];
        return [e, [t.filter(function (e) {
          return !e.optional;
        }).length, t.length]];
      }))];
    })),
    wo = {
      heatConduction: {
        required: [],
        optional: ["thermalConductivity", "heatSource"]
      },
      generalFormPDE: {
        required: ["A", "B", "C", "D"],
        optional: [],
        nonlinear: ["dDdu"]
      },
      frontPropagation: {
        required: [],
        optional: []
      },
      creepingFlow: {
        required: [],
        optional: ["viscosity"]
      },
      eulerBernoulliBeam: {
        required: ["EI"],
        optional: [],
        functions: ["c0", "q"]
      }
    },
    Eo = function (e) {
      return "string" == typeof e ? "\"".concat(e, "\"") : String(e);
    },
    Do = {
      heatConduction: ["jacobi", "frontal"],
      generalFormPDE: ["jacobi", "frontal"],
      frontPropagation: ["jacobi", "frontal"],
      creepingFlow: [],
      eulerBernoulliBeam: []
    },
    Ao = ["lusolve", "jacobi", "frontal", "jacobi-gpu"],
    $o = ["method", "maxIterations", "tolerance"];
  function Co(e, t) {
    e.iterations = t.iterations, e.residual = t.residual;
  }
  function Mo(e, t) {
    var _e$iterations, _e$newton$iterations, _e$newton;
    null !== t.linearIterations && (e.iterations = ((_e$iterations = e.iterations) !== null && _e$iterations !== void 0 ? _e$iterations : 0) + t.linearIterations), e.newton = {
      iterations: ((_e$newton$iterations = (_e$newton = e.newton) === null || _e$newton === void 0 ? void 0 : _e$newton.iterations) !== null && _e$newton$iterations !== void 0 ? _e$newton$iterations : 0) + t.iterations,
      increment: t.increment
    };
  }
  function Fo(e) {
    var _bo$t;
    var _e118 = _toArray(e),
      t = _e118[0],
      n = _arrayLikeToArray(_e118).slice(1),
      o = (_bo$t = bo[t]) !== null && _bo$t !== void 0 ? _bo$t : [],
      i = n.slice(0, o.length).map(function (e, t) {
        return "".concat(o[t].name, ": ").concat(Eo(e));
      });
    return "{ ".concat(["type: ".concat(Eo(t))].concat(_toConsumableArray(i)).join(", "), " }");
  }
  function No(e, t) {
    var n = e.type,
      o = _objectWithoutProperties(e, _excluded);
    if ("string" != typeof n) throw new He("INVALID_INPUT", "Boundary condition on ".concat(t, " needs a type, e.g. { type: \"constantValue\", value: 0 }; got ").concat(JSON.stringify(e), "."));
    var i = bo[n];
    if (!i) {
      var _e119 = yo[n] ? " (\"".concat(n, "\" was ").concat(yo[n], ")") : "";
      throw new He("INVALID_INPUT", "Unknown boundary condition type ".concat(Eo(n), " on ").concat(t).concat(_e119, ". Known types: ").concat(Object.keys(bo).join(", "), "."));
    }
    var s = [],
      r = i.map(function (e) {
        return e.name;
      });
    Object.keys(o).filter(function (e) {
      return !r.includes(e);
    }).forEach(function (e) {
      s.push("Boundary condition \"".concat(n, "\" on ").concat(t, " has no parameter ").concat(e, ". Its parameters: ").concat(r.length > 0 ? r.join(", ") : "none", "."));
    });
    var a = [];
    return i.forEach(function (_ref64, l) {
      var e = _ref64.name,
        r = _ref64.optional;
      void 0 !== o[e] ? a.push(o[e]) : r ? i.slice(l + 1).some(function (e) {
        return void 0 !== o[e.name];
      }) && s.push("Boundary condition \"".concat(n, "\" on ").concat(t, " needs the parameter ").concat(e, " when a later one is given.")) : s.push("Boundary condition \"".concat(n, "\" on ").concat(t, " needs the parameter ").concat(e, "."));
    }), He.throwIfAny("INVALID_INPUT", s), [n].concat(a);
  }
  var Io = {
    creepingFlow: "velocityMagnitude",
    eulerBernoulliBeam: "w",
    creepingFlowScript: "velocityMagnitude",
    eulerBernoulliBeamScript: "w"
  };
  function xo(e, t, n) {
    var _Io$e$solverConfig;
    if (!t.fields) {
      if (n) throw new He("INVALID_INPUT", "Field \"".concat(n, "\" was requested, but this ").concat(e.solverConfig, " result has no named fields. Leave out the field option to plot the solution."));
      return {
        values: t.solutionVector,
        fieldName: null
      };
    }
    var o = (_Io$e$solverConfig = Io[e.solverConfig]) !== null && _Io$e$solverConfig !== void 0 ? _Io$e$solverConfig : Object.keys(t.fields)[0];
    if (n && !(n in t.fields)) throw new He("INVALID_INPUT", "Unknown field \"".concat(n, "\". Available fields: ").concat(Object.keys(t.fields).join(", "), "."));
    var i = n || o;
    return {
      values: t.fields[i],
      fieldName: i
    };
  }
  function So(e, t, n) {
    var _n63 = _slicedToArray(n, 3),
      o = _n63[0],
      i = _n63[1],
      s = _n63[2],
      r = (i[1] - s[1]) * (o[0] - s[0]) + (s[0] - i[0]) * (o[1] - s[1]),
      a = ((i[1] - s[1]) * (e - s[0]) + (s[0] - i[0]) * (t - s[1])) / r,
      l = ((s[1] - o[1]) * (e - s[0]) + (o[0] - s[0]) * (t - s[1])) / r;
    return {
      inside: a >= -1e-12 && l >= -1e-12 && 1 - a - l >= -1e-12,
      ksi: a,
      eta: l
    };
  }
  function Po(e, t, n) {
    var o = t.nodesXCoordinates,
      i = t.nodesYCoordinates,
      s = ro(e),
      r = s.nop,
      a = s.elementShape,
      l = new ut({
        meshDimension: "2D",
        elementOrder: s.elementOrder,
        elementShape: a
      }),
      c = function (e) {
        var t = [];
        var n = e.nodesXCoordinates,
          o = e.nodesYCoordinates,
          i = e.nop,
          s = e.boundaryElements,
          r = e.meshDimension,
          a = e.elementOrder,
          l = e.elementShape,
          c = ct(r, a, l);
        return Object.values(s).forEach(function (e) {
          e.forEach(function (_ref66) {
            var _ref67 = _slicedToArray(_ref66, 2),
              e = _ref67[0],
              s = _ref67[1];
            var r = c[s],
              a = [],
              l = [];
            r.forEach(function (t) {
              var s = i[e][t] - 1;
              a.push(n[s]), l.push(o[s]);
            });
            for (var _e120 = 0; _e120 < a.length - 1; _e120++) t.push([[a[_e120], l[_e120]], [a[_e120 + 1], l[_e120 + 1]]]);
          });
        }), t;
      }(s),
      _ref65 = function (e) {
        var t = e.nop,
          n = e.nodesXCoordinates,
          o = n.length,
          i = t[0].length,
          s = Array.from({
            length: o
          }, function () {
            return [];
          }),
          r = Array(o).fill(0);
        for (var _e121 = 0; _e121 < t.length; _e121++) for (var _n64 = 0; _n64 < i; _n64++) {
          var _o45 = t[_e121][_n64] - 1;
          r[_o45] = r[_o45] + 1, s[_o45].push(_e121);
        }
        return {
          nodeNeighbors: s,
          neighborCount: r
        };
      }(s),
      u = _ref65.nodeNeighbors,
      h = _ref65.neighborCount,
      d = function (e, t, s) {
        var c = function (e, t, n, o, i) {
          var s = n.length;
          if ("triangle" === o) {
            if (3 === s) return function (e, t, n) {
              var _So = So(e, t, n),
                o = _So.inside,
                i = _So.ksi,
                s = _So.eta;
              return {
                inside: o,
                ksi: 1 - i - s,
                eta: s
              };
            }(e, t, n);
          } else if (4 === s) return function (e, t, n) {
            var _ref68 = function (e) {
                var _e122 = _slicedToArray(e, 4),
                  t = _e122[0],
                  n = _e122[1],
                  o = _e122[2],
                  i = _e122[3];
                return [[t, n, i], [t, o, i]];
              }(n),
              _ref69 = _slicedToArray(_ref68, 2),
              o = _ref69[0],
              i = _ref69[1],
              s = So(e, t, o),
              r = So(e, t, i),
              a = s.inside || r.inside;
            var l = 0,
              c = 0;
            if (a) {
              var _n65 = _slicedToArray(n, 4),
                _o46 = _n65[0],
                _i38 = _n65[1],
                _s26 = _n65[2],
                _r21 = _n65[3],
                _a24 = function (n, o) {
                  return Math.abs((o[0] - n[0]) * (n[1] - t) - (n[0] - e) * (o[1] - n[1])) / Math.sqrt(Math.pow(o[0] - n[0], 2) + Math.pow(o[1] - n[1], 2));
                },
                _u10 = _a24(_o46, _i38),
                _h0 = _a24(_s26, _r21),
                _d0 = _a24(_o46, _s26);
              l = _u10 / (_u10 + _h0), c = _d0 / (_d0 + _a24(_i38, _r21));
              for (var _n66 = 0; _n66 < 20; _n66++) {
                var _n67 = _o46[0] * (1 - l) * (1 - c) + _i38[0] * (1 - l) * c + _s26[0] * l * (1 - c) + _r21[0] * l * c,
                  _a25 = _o46[1] * (1 - l) * (1 - c) + _i38[1] * (1 - l) * c + _s26[1] * l * (1 - c) + _r21[1] * l * c,
                  _u11 = (_s26[0] - _o46[0]) * (1 - c) + (_r21[0] - _i38[0]) * c,
                  _h1 = (_s26[1] - _o46[1]) * (1 - c) + (_r21[1] - _i38[1]) * c,
                  _d1 = (_i38[0] - _o46[0]) * (1 - l) + (_r21[0] - _s26[0]) * l,
                  _f7 = (_i38[1] - _o46[1]) * (1 - l) + (_r21[1] - _s26[1]) * l,
                  _m7 = _u11 * _f7 - _d1 * _h1,
                  _p8 = e - _n67,
                  _g6 = t - _a25,
                  _b6 = (_f7 * _p8 - _d1 * _g6) / _m7,
                  _y5 = (_u11 * _g6 - _h1 * _p8) / _m7;
                if (l += _b6, c += _y5, Math.abs(_b6) + Math.abs(_y5) < 1e-14) break;
              }
            }
            return {
              inside: a,
              ksi: l,
              eta: c
            };
          }(e, t, n);
          return function (e, t, n, o, i) {
            var s = {
              inside: !1,
              ksi: 0,
              eta: 0
            };
            var r = 1 / 0,
              a = -1 / 0,
              l = 1 / 0,
              c = -1 / 0;
            var _iterator22 = _createForOfIteratorHelper(n),
              _step22;
            try {
              for (_iterator22.s(); !(_step22 = _iterator22.n()).done;) {
                var _step22$value = _slicedToArray(_step22.value, 2),
                  _e124 = _step22$value[0],
                  _t90 = _step22$value[1];
                _e124 < r && (r = _e124), _e124 > a && (a = _e124), _t90 < l && (l = _t90), _t90 > c && (c = _t90);
              }
            } catch (err) {
              _iterator22.e(err);
            } finally {
              _iterator22.f();
            }
            var u = .25 * Math.max(a - r, c - l);
            if (e < r - u || e > a + u || t < l - u || t > c + u) return s;
            var h = "triangle" === o;
            var d = h ? 1 / 3 : .5,
              f = h ? 1 / 3 : .5,
              m = !1;
            for (var _o47 = 0; _o47 < 30; _o47++) {
              var _i$getBasisFunctions = i.getBasisFunctions(d, f),
                _o48 = _i$getBasisFunctions.basisFunction,
                _r22 = _i$getBasisFunctions.basisFunctionDerivKsi,
                _a26 = _i$getBasisFunctions.basisFunctionDerivEta;
              var _l20 = 0,
                _c18 = 0,
                _u12 = 0,
                _h10 = 0,
                _p9 = 0,
                _g7 = 0;
              for (var _e123 = 0; _e123 < n.length; _e123++) {
                var _n$_e = _slicedToArray(n[_e123], 2),
                  _t89 = _n$_e[0],
                  _i39 = _n$_e[1];
                _l20 += _o48[_e123] * _t89, _c18 += _o48[_e123] * _i39, _u12 += _r22[_e123] * _t89, _h10 += _r22[_e123] * _i39, _p9 += _a26[_e123] * _t89, _g7 += _a26[_e123] * _i39;
              }
              var _b7 = _u12 * _g7 - _p9 * _h10;
              if (!Number.isFinite(_b7) || 0 === _b7) return s;
              var _y6 = e - _l20,
                _v5 = t - _c18,
                _w4 = (_g7 * _y6 - _p9 * _v5) / _b7,
                _E4 = (_u12 * _v5 - _h10 * _y6) / _b7;
              if (d += _w4, f += _E4, !Number.isFinite(d) || !Number.isFinite(f)) return s;
              if (Math.abs(_w4) + Math.abs(_E4) < 1e-12) {
                m = !0;
                break;
              }
            }
            if (!m) return s;
            var p = 1e-10;
            return {
              inside: h ? d >= -1e-10 && f >= -1e-10 && d + f <= 1 + p : d >= -1e-10 && d <= 1 + p && f >= -1e-10 && f <= 1 + p,
              ksi: d,
              eta: f
            };
          }(e, t, n, o, i);
        }(t, s, r[e].map(function (e) {
          return [o[e - 1], i[e - 1]];
        }), a, l);
        if (!c.inside) return null;
        var _l$getBasisFunctions2 = l.getBasisFunctions(c.ksi, c.eta),
          u = _l$getBasisFunctions2.basisFunction;
        var h = 0;
        for (var _t91 = 0; _t91 < r[e].length; _t91++) h += n[r[e][_t91] - 1] * u[_t91];
        return h;
      };
    var f = 0;
    return function (e, t) {
      if (!function (e, t, n) {
        var o = !1;
        for (var _i40 = 0; _i40 < n.length; _i40++) {
          var _n$_i = _slicedToArray(n[_i40], 2),
            _n$_i$ = _slicedToArray(_n$_i[0], 2),
            _s27 = _n$_i$[0],
            _r23 = _n$_i$[1],
            _n$_i$2 = _slicedToArray(_n$_i[1], 2),
            _a27 = _n$_i$2[0],
            _l21 = _n$_i$2[1],
            _c19 = _a27 - _s27,
            _u13 = _l21 - _r23,
            _h11 = 1e-9 * (Math.abs(_c19) + Math.abs(_u13));
          if (e >= Math.min(_s27, _a27) - _h11 && e <= Math.max(_s27, _a27) + _h11 && t >= Math.min(_r23, _l21) - _h11 && t <= Math.max(_r23, _l21) + _h11 && Math.abs(_c19 * (t - _r23) - _u13 * (e - _s27)) <= _h11 * Math.hypot(_c19, _u13)) return !0;
          _r23 > t != _l21 > t && e < _c19 * (t - _r23) / _u13 + _s27 && (o = !o);
        }
        return o;
      }(e, t, c)) return null;
      var _iterator23 = _createForOfIteratorHelper(r[f]),
        _step23;
      try {
        for (_iterator23.s(); !(_step23 = _iterator23.n()).done;) {
          var _n69 = _step23.value;
          var _o50 = _n69 - 1;
          for (var _n70 = 0; _n70 < h[_o50]; _n70++) {
            var _i41 = u[_o50][_n70],
              _s28 = d(_i41, e, t);
            if (null !== _s28) return f = _i41, _s28;
          }
        }
      } catch (err) {
        _iterator23.e(err);
      } finally {
        _iterator23.f();
      }
      for (var _n68 = 0; _n68 < r.length; _n68++) {
        var _o49 = d(_n68, e, t);
        if (null !== _o49) return f = _n68, _o49;
      }
      return null;
    };
  }
  function Oo(e) {
    if ("undefined" != typeof document && !document.getElementById(e)) throw new He("INVALID_INPUT", "Could not find plot container with id: ".concat(e));
  }
  var Vo = {
    l: 50,
    r: 100,
    t: 50,
    b: 50
  };
  function To(e) {
    var _globalThis$document;
    var t = ((_globalThis$document = globalThis.document) === null || _globalThis$document === void 0 || (_globalThis$document = _globalThis$document.getElementById(e)) === null || _globalThis$document === void 0 ? void 0 : _globalThis$document.clientWidth) || window.innerWidth;
    return Math.min(t, 600);
  }
  function _o(e, t, _ref70, r) {
    var n = _ref70.l,
      o = _ref70.r,
      i = _ref70.t,
      s = _ref70.b;
    var a = Math.min((r.width - n - o) / e, (r.height - i - s) / t);
    return {
      width: Math.round(a * e) + n + o,
      height: Math.round(a * t) + i + s
    };
  }
  function Ro(e, t, n, o, i, s) {
    var _globalThis$document2;
    var r = Math.min.apply(Math, _toConsumableArray(o)),
      a = Math.max.apply(Math, _toConsumableArray(o)),
      l = Math.min.apply(Math, _toConsumableArray(i)),
      c = Math.max.apply(Math, _toConsumableArray(i)),
      u = {
        width: To(e),
        height: 600
      },
      h = _objectSpread(_objectSpread({
        title: n
      }, _o(a - r, c - l, Vo, u)), {}, {
        xaxis: {
          title: "x",
          range: [r, a]
        },
        yaxis: {
          title: "y",
          range: [l, c],
          scaleanchor: "x",
          scaleratio: 1
        },
        margin: Vo,
        hovermode: "closest"
      }),
      d = _objectSpread(_objectSpread({}, t), {}, {
        colorbar: {
          title: {
            text: s,
            side: "right"
          },
          thickness: 15
        }
      });
    Plotly.newPlot(e, [d], h, {
      responsive: !0
    });
    var f = (_globalThis$document2 = globalThis.document) === null || _globalThis$document2 === void 0 || (_globalThis$document2 = _globalThis$document2.getElementById(e)) === null || _globalThis$document2 === void 0 || (_globalThis$document2 = _globalThis$document2._fullLayout) === null || _globalThis$document2 === void 0 ? void 0 : _globalThis$document2._size;
    !f || f.l === Vo.l && f.r === Vo.r || Plotly.relayout(e, _o(a - r, c - l, f, u));
  }
  var Uo = function () {
      throw new He("UNSUPPORTED_SOLVER", "The lite build of FEAScript has no VTK.js plots. Use plotSolution (Plotly), or the full build. ");
    },
    ko = Uo,
    jo = Uo,
    Bo = Uo,
    Xo = Uo,
    Lo = Uo,
    qo = Uo,
    Go = Uo;
  e.FEAScriptError = He, e.FEAScriptModel = /*#__PURE__*/function () {
    function _class() {
      _classCallCheck(this, _class);
      this.solverConfig = null, this.geometry = null, this.meshConfig = null, this.mesh = null, this.boundaryConditions = {}, this.solverMethod = "frontal", this.solverOptions = null, this.coefficientFunctions = null, tt("FEAScript is provided \u201cas is\u201d without any warranty. The authors are not responsible for any damages or losses that may result from using the software. See the license for more details: github.com/FEAScript/FEAScript-core/blob/main/LICENSE"), et("FEAScriptModel instance created");
    }
    return _createClass(_class, [{
      key: "setModelConfig",
      value: function (e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        if (Object.prototype.hasOwnProperty.call(po, e)) {
          var _t92 = po[e];
          tt("Model name \"".concat(e, "\" is deprecated and will be removed in a future version. Use \"").concat(_t92, "\".")), e = _t92;
        }
        this.solverConfig = e, void 0 !== (t === null || t === void 0 ? void 0 : t.solver) && this.setSolverOptions(t.solver), void 0 !== (t === null || t === void 0 ? void 0 : t.coefficientFunctions) && (this.coefficientFunctions = t.coefficientFunctions, Ze("coefficientFunctions set")), void 0 !== (t === null || t === void 0 ? void 0 : t.nonlinear) && (this.nonlinear = t.nonlinear, Ze("nonlinear set to ".concat(this.nonlinear))), void 0 !== (t === null || t === void 0 ? void 0 : t.maxIterations) && (this.maxIterations = t.maxIterations, Ze("maxIterations set to ".concat(this.maxIterations))), void 0 !== (t === null || t === void 0 ? void 0 : t.tolerance) && (this.tolerance = t.tolerance, Ze("tolerance set to ".concat(this.tolerance))), Ze("solverConfig set to ".concat(e));
      }
    }, {
      key: "setGeometry",
      value: function (e) {
        this.geometry = Fn(e), this.mesh = null, Ze("geometry set: ".concat(this.geometry.kind, ", boundaries ").concat(this.geometry.boundaryNames.join(", ")));
      }
    }, {
      key: "setMeshConfig",
      value: function (e) {
        if (e && "object" == _typeof(e)) {
          if (void 0 !== e.parsedMesh) return tt("setMeshConfig({ parsedMesh }) is deprecated and will be removed in a future version. Use setMesh(mesh)."), void this.setMesh(e.parsedMesh);
          if (void 0 !== e.meshDimension || void 0 !== e.numElementsX) {
            var _Nn2 = Nn(e),
              _t93 = _Nn2.geometry,
              _n71 = _Nn2.meshConfig,
              _o51 = _Nn2.aliases;
            return tt("setMeshConfig with meshDimension, numElementsX and maxX is deprecated and will be removed in a future version. Use setGeometry(".concat(JSON.stringify(_t93), ") and setMeshConfig(").concat(JSON.stringify(_n71), "), with the boundaries keyed by name.")), this.setGeometry(_t93), _o51 && (this.geometry.aliases = _o51), void this.setMeshConfig(_n71);
          }
        }
        this.meshConfig = to(e), this.mesh = null, Ze("meshConfig set: ".concat(JSON.stringify(this.meshConfig)));
      }
    }, {
      key: "setMesh",
      value: function (e) {
        this.mesh = oo(e), et("Mesh set: ".concat(this.mesh.nodesXCoordinates.length, " nodes, ").concat(this.mesh.nodalNumbering.length, " ").concat(this.mesh.elementOrder, " elements, boundaries ").concat(Object.keys(this.mesh.boundaryElements).join(", ")));
      }
    }, {
      key: "getMesh",
      value: function () {
        if (this.mesh) return this.mesh;
        if (!this.geometry || !this.meshConfig) throw new He("INVALID_INPUT", "No mesh is set. Call setGeometry() and setMeshConfig(), or setMesh() with an imported or generated mesh.");
        return this.mesh = no(this.geometry, this.meshConfig), this.mesh;
      }
    }, {
      key: "getMeshDimension",
      value: function () {
        var _ref71, _this$mesh$meshDimens, _this$mesh, _this$geometry;
        return (_ref71 = (_this$mesh$meshDimens = (_this$mesh = this.mesh) === null || _this$mesh === void 0 ? void 0 : _this$mesh.meshDimension) !== null && _this$mesh$meshDimens !== void 0 ? _this$mesh$meshDimens : (_this$geometry = this.geometry) === null || _this$geometry === void 0 ? void 0 : _this$geometry.meshDimension) !== null && _ref71 !== void 0 ? _ref71 : null;
      }
    }, {
      key: "resolveBoundaryConditions",
      value: function (e) {
        if ("eulerBernoulliBeam" === this.solverConfig) return this.boundaryConditions;
        var t = {};
        return Object.entries(this.boundaryConditions).forEach(function (_ref72) {
          var _ref73 = _slicedToArray(_ref72, 2),
            n = _ref73[0],
            o = _ref73[1];
          var i = void 0 !== e.boundaryElements[n] ? n : e.aliases[n];
          void 0 !== i && i !== n && tt("Boundary key \"".concat(n, "\" is deprecated and will be removed in a future version; use the boundary name \"").concat(i, "\".")), t[i !== null && i !== void 0 ? i : n] = o;
        }), t;
      }
    }, {
      key: "setSolverOptions",
      value: function (e) {
        if (null === e || "object" != _typeof(e) || Array.isArray(e)) throw new He("INVALID_INPUT", "The solver options must be an object, e.g. { method: \"jacobi\", tolerance: 1e-8 }; got ".concat(Eo(e), "."));
        var t = [];
        Object.keys(e).filter(function (e) {
          return !$o.includes(e);
        }).forEach(function (e) {
          return t.push("Unknown solver option ".concat(e, ". Solver options: ").concat($o.join(", "), "."));
        }), void 0 === e.method || Ao.includes(e.method) || t.push("Unknown solver method ".concat(Eo(e.method), ". Solver methods: ").concat(Ao.join(", "), ".")), void 0 === e.maxIterations || Number.isInteger(e.maxIterations) && e.maxIterations > 0 || t.push("Solver option maxIterations must be a positive integer; got ".concat(Eo(e.maxIterations), ".")), void 0 === e.tolerance || "number" == typeof e.tolerance && e.tolerance > 0 || t.push("Solver option tolerance must be a positive number; got ".concat(Eo(e.tolerance), ".")), He.throwIfAny("INVALID_INPUT", t), void 0 !== e.method && (this.solverMethod = e.method), this.solverOptions = _objectSpread({}, e), Ze("solver options set: ".concat(JSON.stringify(this.solverOptions)));
      }
    }, {
      key: "getLinearSolverOptions",
      value: function () {
        var _ref74, _e$maxIterations, _this$solverOptions, _ref75, _e$tolerance, _this$solverOptions2;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
        return {
          maxIterations: (_ref74 = (_e$maxIterations = e.maxIterations) !== null && _e$maxIterations !== void 0 ? _e$maxIterations : (_this$solverOptions = this.solverOptions) === null || _this$solverOptions === void 0 ? void 0 : _this$solverOptions.maxIterations) !== null && _ref74 !== void 0 ? _ref74 : this.maxIterations,
          tolerance: (_ref75 = (_e$tolerance = e.tolerance) !== null && _e$tolerance !== void 0 ? _e$tolerance : (_this$solverOptions2 = this.solverOptions) === null || _this$solverOptions2 === void 0 ? void 0 : _this$solverOptions2.tolerance) !== null && _ref75 !== void 0 ? _ref75 : this.tolerance
        };
      }
    }, {
      key: "addBoundaryCondition",
      value: function (e, t) {
        var n = "boundary ".concat(e),
          o = function (e) {
            return null !== e && "object" == _typeof(e) && !Array.isArray(e);
          };
        if ("string" == typeof t && (tt("Boundary condition for boundary ".concat(e, " should be an object: use { type: \"").concat(t, "\" } instead of \"").concat(t, "\".")), t = {
          type: t
        }), o(t)) t = No(t, n), "eulerBernoulliBeam" === this.solverConfig && (t = [t]);else if (Array.isArray(t) && t.length > 0 && t.every(o)) t = t.map(function (e) {
          return No(e, n);
        });else {
          if (!Array.isArray(t)) throw new He("INVALID_INPUT", "Boundary condition for boundary ".concat(e, " must be an object with its type and parameters, e.g. { type: \"constantValue\", value: 0 }; got ").concat(Eo(t), "."));
          {
            var _n72 = (t.length > 0 && t.every(Array.isArray) ? t : [t]).map(Fo);
            tt("The array form of boundary conditions is deprecated and will be removed in a future version. For boundary ".concat(e, ", use ").concat(_n72.length > 1 ? "[".concat(_n72.join(", "), "]") : _n72[0], " instead of ").concat(JSON.stringify(t), "."));
          }
        }
        this.boundaryConditions[e] = t, Ze("boundaryConditions added for boundary: ".concat(e, ", condition: ").concat(JSON.stringify(t)));
      }
    }, {
      key: "validateSolverMethod",
      value: function () {
        var _Do$e$includes, _Do$e;
        var e = this.solverConfig,
          t = this.solverMethod,
          n = this.nonlinear;
        if (!((_Do$e$includes = (_Do$e = Do[e]) === null || _Do$e === void 0 ? void 0 : _Do$e.includes(t)) !== null && _Do$e$includes !== void 0 ? _Do$e$includes : 1)) throw new He("UNSUPPORTED_SOLVER", "Solver method \"".concat(t, "\" is not supported for ").concat(n ? "nonlinear " : "").concat(e, ".").concat("jacobi-gpu" === t ? " Use solveAsync() for it" : "", " The lite build of FEAScript has the frontal and jacobi solvers only; the full build has them all."));
      }
    }, {
      key: "validateModel",
      value: function () {
        var e = [],
          t = Object.keys(vo);
        this.solverConfig ? t.includes(this.solverConfig) || e.push("Unknown model \"".concat(this.solverConfig, "\". Supported models: ").concat(t.join(", "), ".")) : e.push("No model is set. Call setModelConfig() first, with one of: ".concat(t.join(", "), ".")), this.mesh || this.geometry && this.meshConfig || e.push("No mesh is set. Call setGeometry() and setMeshConfig(), or setMesh() with an imported or generated mesh."), t.includes(this.solverConfig) && _callSpread(e.push, e, _toConsumableArray(this.findBoundaryConditionProblems()).concat(_toConsumableArray(this.findCoefficientFunctionProblems()))), He.throwIfAny("INVALID_INPUT", e);
      }
    }, {
      key: "findBoundaryConditionProblems",
      value: function () {
        var _this11 = this;
        var e = [],
          t = vo[this.solverConfig],
          n = Object.keys(t).join(", "),
          o = function (_o54, i) {
            var _o52 = _toArray(_o54),
              s = _o52[0],
              r = _arrayLikeToArray(_o52).slice(1);
            if (!Object.prototype.hasOwnProperty.call(t, s)) {
              var _t94 = yo[s] ? " (\"".concat(s, "\" was ").concat(yo[s], ")") : "";
              return void e.push("Unknown boundary condition type ".concat(Eo(s), " on ").concat(i, " for ").concat(_this11.solverConfig).concat(_t94, ". Supported types: ").concat(n, "."));
            }
            var _t$s = _slicedToArray(t[s], 2),
              a = _t$s[0],
              l = _t$s[1];
            r.length < a && e.push("Boundary condition \"".concat(s, "\" on ").concat(i, " needs ").concat(a, " number").concat(a > 1 ? "s" : "", " after the type; got ").concat(r.length, ".")), r.slice(0, l).forEach(function (t, n) {
              if ("number" != typeof t || !Number.isFinite(t)) {
                var _o53 = bo[s][n].name;
                e.push("Value ".concat(n + 1, " (").concat(_o53, ") of boundary condition \"").concat(s, "\" on ").concat(i, " must be a finite number; got ").concat(Eo(t), "."));
              }
            });
          };
        return Object.entries(this.boundaryConditions).forEach(function (_ref76) {
          var _ref77 = _slicedToArray(_ref76, 2),
            t = _ref77[0],
            n = _ref77[1];
          if ("eulerBernoulliBeam" === _this11.solverConfig) {
            if (!n.every(Array.isArray)) return void e.push("Boundary conditions of node ".concat(t, " must be a condition object or a list of them, e.g. { type: \"fixed\" } or [{ type: \"pinned\" }, { type: \"moment\", moment: 1250 }]; in the array form of 0.3, an array of conditions, e.g. [[\"fixed\"]]. Set the model with setModelConfig() before adding the conditions."));
            n.forEach(function (e) {
              return o(e, "node ".concat(t));
            });
          } else o(n, "boundary ".concat(t));
        }), e;
      }
    }, {
      key: "findCoefficientFunctionProblems",
      value: function () {
        var _this$coefficientFunc,
          _this12 = this;
        var e = [],
          _wo$this$solverConfig = wo[this.solverConfig],
          t = _wo$this$solverConfig.required,
          n = _wo$this$solverConfig.optional,
          _wo$this$solverConfig2 = _wo$this$solverConfig.nonlinear,
          o = _wo$this$solverConfig2 === void 0 ? [] : _wo$this$solverConfig2,
          _wo$this$solverConfig3 = _wo$this$solverConfig.functions,
          i = _wo$this$solverConfig3 === void 0 ? [] : _wo$this$solverConfig3,
          s = this.nonlinear ? [].concat(_toConsumableArray(t), _toConsumableArray(o)) : t,
          r = (_this$coefficientFunc = this.coefficientFunctions) !== null && _this$coefficientFunc !== void 0 ? _this$coefficientFunc : {};
        s.forEach(function (t) {
          "function" != typeof r[t] && e.push("".concat(_this12.solverConfig, " needs the coefficient function ").concat(t, ", e.g. coefficientFunctions: { ").concat(t, ": (x) => 1 }; got ").concat(Eo(r[t]), "."));
        }), i.forEach(function (t) {
          var n = r[t];
          void 0 !== n && "function" != typeof n && e.push("Coefficient ".concat(t, " must be a function of x; got ").concat(Eo(n), "."));
        }), n.forEach(function (t) {
          var n = r[t],
            o = "number" == typeof n && Number.isFinite(n);
          void 0 === n || o || "function" == typeof n || e.push("Coefficient ".concat(t, " must be a finite number or a function; got ").concat(Eo(n), "."));
        });
        var a = [].concat(_toConsumableArray(t), _toConsumableArray(n), _toConsumableArray(o), _toConsumableArray(i)),
          l = Object.keys(r).filter(function (e) {
            return !a.includes(e);
          }),
          c = a.length > 0 ? "Coefficients of this model: ".concat(a.join(", "), ".") : "This model has no coefficients.";
        return l.forEach(function (t) {
          e.push("Coefficient ".concat(t, " is not used by ").concat(_this12.solverConfig, ". ").concat(c));
        }), e;
      }
    }, {
      key: "validateBoundaries",
      value: function (e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : this.boundaryConditions;
        var n = [];
        if ("eulerBernoulliBeam" === this.solverConfig) {
          var _o55 = e.totalNodesX;
          Object.keys(t).forEach(function (e) {
            var t = Number(e);
            (!Number.isInteger(t) || t < 1 || t > _o55) && n.push("Node ".concat(e, " does not exist; the beam mesh has nodes 1 to ").concat(_o55, "."));
          });
        } else {
          var _e$boundaryElements, _e$incompleteBoundari;
          var _o56 = (_e$boundaryElements = e.boundaryElements) !== null && _e$boundaryElements !== void 0 ? _e$boundaryElements : {},
            _i42 = Object.keys(_o56).map(function (e) {
              return "\"".concat(e, "\"");
            }),
            _s29 = (_e$incompleteBoundari = e.incompleteBoundaries) !== null && _e$incompleteBoundari !== void 0 ? _e$incompleteBoundari : {};
          Object.keys(t).forEach(function (e) {
            var t = _s29[e];
            t && n.push("Boundary \"".concat(e, "\" of the imported mesh is incomplete: ").concat(t.missingPairs, " of its node pair").concat(t.missingPairs > 1 ? "s are" : " is", " not on an element side, so its condition would apply to only part of it. Check the physical group of tag ").concat(t.tag, " in the Gmsh file.")), Array.isArray(_o56[e]) || n.push("Boundary \"".concat(e, "\" does not exist in the mesh. Boundaries of the mesh: ").concat(_i42.join(", "), "."));
          });
        }
        He.throwIfAny("INVALID_INPUT", n);
      }
    }, {
      key: "validateHeatConductionConditions",
      value: function (e) {
        if (!Object.values(e).some(function (_ref78) {
          var _ref79 = _slicedToArray(_ref78, 2),
            e = _ref79[0],
            t = _ref79[1];
          return "constantTemperature" === e || "convection" === e && 0 !== t;
        })) throw new He("SINGULAR_MATRIX", 'No boundary fixes the temperature: every boundary has zero heat flux ("symmetry", no condition, or convection with h = 0), so the temperature is determined only up to a constant, and with a heat source there is no steady solution. Give at least one boundary a "constantTemperature" or "convection" condition.');
      }
    }, {
      key: "validateSolution",
      value: function (e) {
        var t = e.findIndex(function (e) {
          return !Number.isFinite(e);
        });
        if (-1 !== t) throw new He("NON_FINITE_VALUES", "The solution contains NaN or infinite values (first at entry ".concat(t, " of ").concat(e.length, "). Check that the coefficient functions return finite numbers over the whole domain."));
      }
    }, {
      key: "setSolverMethod",
      value: function (e) {
        tt("setSolverMethod() is deprecated and will be removed in a future version. Use setModelConfig(model, { solver: { method: \"".concat(e, "\" } }).")), this.solverMethod = e, Ze("solverMethod set to: ".concat(e));
      }
    }, {
      key: "solve",
      value: function () {
        var _this13 = this;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
        var t = performance.now();
        this.validateModel(), this.validateSolverMethod();
        var n = [],
          o = [],
          i = new Float64Array(0),
          s = [],
          r = null;
        var a = {
          iterations: null,
          residual: null,
          newton: null
        };
        et("Preparing mesh...");
        var l = ro(this),
          c = this.resolveBoundaryConditions(l);
        this.validateBoundaries(l, c), "heatConduction" === this.solverConfig && this.validateHeatConductionConditions(c), et("Mesh preparation completed");
        var u = {
          nodesXCoordinates: l.nodesXCoordinates,
          nodesYCoordinates: l.nodesYCoordinates
        };
        if (et("Beginning solving process..."), console.time("totalSolvingTime"), et("Using solver ".concat(this.solverConfig)), "heatConduction" === this.solverConfig) {
          if ("frontal" === this.solverMethod) i = Et(function (e) {
            return function (_ref80, _s$thermalConductivit, _s$heatSource) {
              var e = _ref80.elementIndex,
                t = _ref80.nop,
                n = _ref80.meshData,
                o = _ref80.basisFunctions,
                i = _ref80.FEAData,
                s = _ref80.coefficientFunctions;
              var r = i.gaussPoints,
                a = i.gaussWeights,
                l = i.integrationPoints2D,
                c = i.referenceBasisFunctions,
                u = i.nodesPerElement,
                h = n.nodesXCoordinates,
                d = n.nodesYCoordinates,
                f = n.meshDimension,
                m = (_s$thermalConductivit = s === null || s === void 0 ? void 0 : s.thermalConductivity) !== null && _s$thermalConductivit !== void 0 ? _s$thermalConductivit : 1,
                p = (_s$heatSource = s === null || s === void 0 ? void 0 : s.heatSource) !== null && _s$heatSource !== void 0 ? _s$heatSource : 0,
                g = "function" == typeof m ? m : function () {
                  return m;
                },
                b = "function" == typeof p ? p : function () {
                  return p;
                },
                y = Array(u).fill().map(function () {
                  return Array(u).fill(0);
                }),
                v = Array(u).fill(0),
                w = Array(u),
                E = Array(u);
              for (var _n73 = 0; _n73 < u; _n73++) w[_n73] = Math.abs(t[e][_n73]), E[_n73] = Math.abs(t[e][_n73]) - 1;
              if ("1D" === f) for (var _e125 = 0; _e125 < r.length; _e125++) {
                var _c$_e = c[_e125],
                  _t95 = _c$_e.basisFunction,
                  _n74 = _c$_e.basisFunctionDerivKsi,
                  _ft4 = ft({
                    basisFunction: _t95,
                    basisFunctionDerivKsi: _n74,
                    nodesXCoordinates: h,
                    localToGlobalMap: E,
                    nodesPerElement: u
                  }),
                  _o57 = _ft4.xCoordinates,
                  _i43 = _ft4.detJacobian,
                  _s30 = _ft4.basisFunctionDerivX,
                  _r24 = g(_o57),
                  _l22 = b(_o57),
                  _d10 = a[_e125] * _i43,
                  _f8 = _d10 * _r24;
                for (var _e126 = 0; _e126 < u; _e126++) {
                  v[_e126] -= _d10 * _l22 * _t95[_e126];
                  for (var _t96 = 0; _t96 < u; _t96++) y[_e126][_t96] -= _f8 * (_s30[_e126] * _s30[_t96]);
                }
              } else if ("2D" === f) for (var _e127 = 0; _e127 < l.length; _e127++) {
                var _t97 = l[_e127][2],
                  _c$_e2 = c[_e127],
                  _n75 = _c$_e2.basisFunction,
                  _o58 = _c$_e2.basisFunctionDerivKsi,
                  _i44 = _c$_e2.basisFunctionDerivEta,
                  _mt4 = mt({
                    basisFunction: _n75,
                    basisFunctionDerivKsi: _o58,
                    basisFunctionDerivEta: _i44,
                    nodesXCoordinates: h,
                    nodesYCoordinates: d,
                    localToGlobalMap: E,
                    nodesPerElement: u
                  }),
                  _s31 = _mt4.xCoordinates,
                  _r25 = _mt4.yCoordinates,
                  _a28 = _mt4.detJacobian,
                  _f9 = _mt4.basisFunctionDerivX,
                  _m8 = _mt4.basisFunctionDerivY,
                  _p0 = g(_s31, _r25),
                  _w5 = b(_s31, _r25),
                  _D3 = _t97 * _a28,
                  _A4 = _D3 * _p0;
                for (var _e128 = 0; _e128 < u; _e128++) {
                  v[_e128] -= _D3 * _w5 * _n75[_e128];
                  for (var _t98 = 0; _t98 < u; _t98++) y[_e128][_t98] -= _A4 * (_f9[_e128] * _f9[_t98] + _m8[_e128] * _m8[_t98]);
                }
              }
              return {
                localJacobianMatrix: y,
                localResidualVector: v,
                ngl: w
              };
            }(_objectSpread(_objectSpread({}, e), {}, {
              coefficientFunctions: _this13.coefficientFunctions
            }));
          }, l, new uo(c, l.boundaryElements, l.nop, l.meshDimension, l.elementOrder, l.elementShape)).solutionVector;else {
            var _ho = ho(l, c, this.coefficientFunctions);
            n = _ho.jacobianMatrix;
            o = _ho.residualVector;
            var _t99 = st(this.solverMethod, n, o, this.getLinearSolverOptions(e));
            i = _t99.solutionVector, Co(a, _t99);
          }
        } else if ("frontPropagation" === this.solverConfig) {
          var _e$maxIterations2, _e$tolerance2;
          var _t100 = 0;
          var _r26 = 5,
            _u14 = {
              meshData: l,
              boundaryConditions: c,
              eikonalActivationFlag: _t100,
              solverMethod: this.solverMethod,
              initialSolution: s,
              maxIterations: (_e$maxIterations2 = e.maxIterations) !== null && _e$maxIterations2 !== void 0 ? _e$maxIterations2 : this.maxIterations,
              tolerance: (_e$tolerance2 = e.tolerance) !== null && _e$tolerance2 !== void 0 ? _e$tolerance2 : this.tolerance,
              linearSolverOptions: _objectSpread(_objectSpread({}, this.solverOptions), {}, {
                method: void 0
              }),
              assembleFront: function (e) {
                return function (_ref81) {
                  var e = _ref81.elementIndex,
                    t = _ref81.nop,
                    n = _ref81.meshData,
                    o = _ref81.basisFunctions,
                    i = _ref81.FEAData,
                    s = _ref81.solutionVector,
                    r = _ref81.eikonalActivationFlag;
                  var a = i.gaussPoints,
                    l = i.gaussWeights,
                    c = i.integrationPoints2D,
                    u = i.referenceBasisFunctions,
                    h = i.nodesPerElement,
                    d = n.nodesXCoordinates,
                    f = n.nodesYCoordinates,
                    m = n.meshDimension,
                    p = Array(h).fill().map(function () {
                      return Array(h).fill(0);
                    }),
                    g = Array(h).fill(0),
                    b = Array(h),
                    y = Array(h);
                  for (var _n76 = 0; _n76 < h; _n76++) b[_n76] = Math.abs(t[e][_n76]), y[_n76] = Math.abs(t[e][_n76]) - 1;
                  if ("1D" === m) {
                    var _e129 = lo(r, i, n, y);
                    for (var _t101 = 0; _t101 < a.length; _t101++) {
                      var _u$_t = u[_t101],
                        _n77 = _u$_t.basisFunction,
                        _o59 = _u$_t.basisFunctionDerivKsi,
                        _ft5 = ft({
                          basisFunction: _n77,
                          basisFunctionDerivKsi: _o59,
                          nodesXCoordinates: d,
                          localToGlobalMap: y,
                          nodesPerElement: h
                        }),
                        _i45 = _ft5.detJacobian,
                        _a29 = _ft5.basisFunctionDerivX;
                      var _c20 = 0;
                      for (var _e130 = 0; _e130 < h; _e130++) _c20 += s[y[_e130]] * _a29[_e130];
                      var _f0 = l[_t101] * _i45,
                        _m9 = _e129 * _f0,
                        _b8 = Math.abs(_c20),
                        _v6 = -r * _f0 * _c20 / Math.sqrt(Math.pow(_c20, 2) + 1e-8);
                      for (var _e131 = 0; _e131 < h; _e131++) {
                        g[_e131] += _m9 * _a29[_e131] * _c20, 0 !== r && (g[_e131] += r * _f0 * _n77[_e131] * (_b8 - 1));
                        for (var _t102 = 0; _t102 < h; _t102++) p[_e131][_t102] += -_m9 * _a29[_e131] * _a29[_t102] + _n77[_e131] * _v6 * _a29[_t102];
                      }
                    }
                  } else if ("2D" === m) {
                    var _e132 = lo(r, i, n, y);
                    for (var _t103 = 0; _t103 < c.length; _t103++) {
                      var _n78 = c[_t103][2],
                        _u$_t2 = u[_t103],
                        _o60 = _u$_t2.basisFunction,
                        _i46 = _u$_t2.basisFunctionDerivKsi,
                        _a30 = _u$_t2.basisFunctionDerivEta,
                        _mt5 = mt({
                          basisFunction: _o60,
                          basisFunctionDerivKsi: _i46,
                          basisFunctionDerivEta: _a30,
                          nodesXCoordinates: d,
                          nodesYCoordinates: f,
                          localToGlobalMap: y,
                          nodesPerElement: h
                        }),
                        _l23 = _mt5.detJacobian,
                        _m0 = _mt5.basisFunctionDerivX,
                        _b9 = _mt5.basisFunctionDerivY;
                      var _v7 = 0,
                        _w6 = 0;
                      for (var _e133 = 0; _e133 < h; _e133++) _v7 += s[y[_e133]] * _m0[_e133], _w6 += s[y[_e133]] * _b9[_e133];
                      var _E5 = _n78 * _l23,
                        _D4 = _e132 * _E5,
                        _A5 = Math.sqrt(Math.pow(_v7, 2) + Math.pow(_w6, 2)),
                        _$4 = Math.sqrt(Math.pow(_v7, 2) + Math.pow(_w6, 2) + 1e-8),
                        _C3 = -r * _E5 * _v7 / _$4,
                        _M2 = -r * _E5 * _w6 / _$4;
                      for (var _e134 = 0; _e134 < h; _e134++) {
                        g[_e134] += _D4 * _m0[_e134] * _v7 + _D4 * _b9[_e134] * _w6, 0 !== r && (g[_e134] += r * _E5 * _o60[_e134] * (_A5 - 1));
                        for (var _t104 = 0; _t104 < h; _t104++) p[_e134][_t104] += -_D4 * (_m0[_e134] * _m0[_t104] + _b9[_e134] * _b9[_t104]) + _o60[_e134] * (_C3 * _m0[_t104] + _M2 * _b9[_t104]);
                      }
                    }
                  }
                  return {
                    localJacobianMatrix: p,
                    localResidualVector: g,
                    ngl: b
                  };
                }(_objectSpread(_objectSpread({}, e), {}, {
                  eikonalActivationFlag: _u14.eikonalActivationFlag
                }));
              },
              boundaryConditionsHandler: new ao(c, l.boundaryElements, l.nop, l.meshDimension, l.elementOrder, l.elementShape)
            };
          for (var _e135 = 0; _e135 <= _r26; _e135++) {
            _t100 = _e135 / _r26, _u14.eikonalActivationFlag = _t100, i.length > 0 && (_u14.initialSolution = _toConsumableArray(i));
            var _s32 = Ct(co, _u14);
            if (n = _s32.jacobianMatrix, o = _s32.residualVector, i = _s32.solutionVector, Mo(a, _s32), !_s32.converged) throw new He("NOT_CONVERGED", "Front propagation did not converge at eikonal activation ".concat(_t100, " (step ").concat(_e135, " of ").concat(_r26, "). The solution is not valid; a finer mesh may be required."));
          }
        } else if ("generalFormPDE" === this.solverConfig) {
          if ("frontal" !== this.solverMethod || this.nonlinear) {
            if (this.nonlinear) {
              var _e$maxIterations3, _e$tolerance3;
              var _t105 = {
                  meshData: l,
                  boundaryConditions: c,
                  solverMethod: this.solverMethod,
                  maxIterations: (_e$maxIterations3 = e.maxIterations) !== null && _e$maxIterations3 !== void 0 ? _e$maxIterations3 : this.maxIterations,
                  tolerance: (_e$tolerance3 = e.tolerance) !== null && _e$tolerance3 !== void 0 ? _e$tolerance3 : this.tolerance,
                  linearSolverOptions: _objectSpread(_objectSpread({}, this.solverOptions), {}, {
                    method: void 0
                  }),
                  assembleFront: function (e) {
                    return function (_ref82) {
                      var e = _ref82.elementIndex,
                        t = _ref82.nop,
                        n = _ref82.meshData,
                        o = _ref82.basisFunctions,
                        i = _ref82.FEAData,
                        s = _ref82.coefficientFunctions,
                        r = _ref82.solutionVector;
                      var a = i.gaussPoints,
                        l = i.gaussWeights,
                        c = i.referenceBasisFunctions,
                        u = i.nodesPerElement,
                        h = n.nodesXCoordinates,
                        d = n.meshDimension,
                        f = s.A,
                        m = s.B,
                        p = s.C,
                        g = s.D,
                        b = s.dDdu,
                        y = Array(u).fill().map(function () {
                          return Array(u).fill(0);
                        }),
                        v = Array(u).fill(0),
                        w = Array(u),
                        E = Array(u);
                      for (var _n79 = 0; _n79 < u; _n79++) w[_n79] = Math.abs(t[e][_n79]), E[_n79] = Math.abs(t[e][_n79]) - 1;
                      if ("1D" === d) for (var _e136 = 0; _e136 < a.length; _e136++) {
                        var _c$_e3 = c[_e136],
                          _t106 = _c$_e3.basisFunction,
                          _n80 = _c$_e3.basisFunctionDerivKsi,
                          _ft6 = ft({
                            basisFunction: _t106,
                            basisFunctionDerivKsi: _n80,
                            nodesXCoordinates: h,
                            localToGlobalMap: E,
                            nodesPerElement: u
                          }),
                          _o61 = _ft6.xCoordinates,
                          _i47 = _ft6.detJacobian,
                          _s34 = _ft6.basisFunctionDerivX;
                        var _a31 = 0,
                          _d11 = 0;
                        for (var _e137 = 0; _e137 < u; _e137++) _a31 += r[E[_e137]] * _t106[_e137], _d11 += r[E[_e137]] * _s34[_e137];
                        var _w7 = f(_o61),
                          _D5 = m(_o61),
                          _A6 = p(_o61),
                          _$5 = g(_o61, _a31),
                          _C4 = b(_o61, _a31),
                          _M3 = l[_e136] * _i47;
                        for (var _e138 = 0; _e138 < u; _e138++) {
                          v[_e138] += _M3 * (_w7 * _d11 * _s34[_e138] - _D5 * _d11 * _t106[_e138] - _A6 * _a31 * _t106[_e138] + _$5 * _t106[_e138]);
                          for (var _n81 = 0; _n81 < u; _n81++) y[_e138][_n81] += -_M3 * (_w7 * _s34[_e138] * _s34[_n81] - _D5 * _s34[_n81] * _t106[_e138] - _A6 * _t106[_e138] * _t106[_n81] + _C4 * _t106[_e138] * _t106[_n81]);
                        }
                      } else if ("2D" === d) throw new He("UNSUPPORTED_MESH", "The nonlinear general form PDE supports only 1D meshes yet.");
                      return {
                        localJacobianMatrix: y,
                        localResidualVector: v,
                        ngl: w
                      };
                    }(_objectSpread(_objectSpread({}, e), {}, {
                      coefficientFunctions: _this13.coefficientFunctions
                    }));
                  },
                  boundaryConditionsHandler: new ao(c, l.boundaryElements, l.nop, l.meshDimension, l.elementOrder, l.elementShape)
                },
                _s33 = Ct(function (e, t, n) {
                  return function (e, t, n, o) {
                    et("Starting nonlinear general form PDE matrix assembly...");
                    var i = e.nodesXCoordinates,
                      s = e.nop,
                      r = e.boundaryElements,
                      a = e.totalElements,
                      l = e.meshDimension,
                      c = e.elementOrder,
                      u = e.elementShape,
                      h = n.A,
                      d = n.B,
                      f = n.C,
                      m = n.D,
                      p = n.dDdu,
                      g = pt(e),
                      b = g.residualVector,
                      y = g.jacobianMatrix,
                      v = g.localToGlobalMap,
                      w = g.gaussPoints,
                      E = g.gaussWeights,
                      D = g.referenceBasisFunctions,
                      A = g.nodesPerElement,
                      $ = new Float64Array(A * A),
                      C = new Float64Array(A);
                    if ("1D" === l) for (var _e139 = 0; _e139 < a; _e139++) {
                      for (var _t107 = 0; _t107 < A; _t107++) v[_t107] = Math.abs(s[_e139][_t107]) - 1;
                      $.fill(0);
                      for (var _e140 = 0; _e140 < w.length; _e140++) {
                        var _D$_e = D[_e140],
                          _t108 = _D$_e.basisFunction,
                          _n82 = _D$_e.basisFunctionDerivKsi,
                          _ft7 = ft({
                            basisFunction: _t108,
                            basisFunctionDerivKsi: _n82,
                            nodesXCoordinates: i,
                            localToGlobalMap: v,
                            nodesPerElement: A,
                            basisFunctionDerivX: C
                          }),
                          _s35 = _ft7.xCoordinates,
                          _r27 = _ft7.detJacobian;
                        var _a32 = 0,
                          _l24 = 0;
                        for (var _e141 = 0; _e141 < A; _e141++) _a32 += o[v[_e141]] * _t108[_e141], _l24 += o[v[_e141]] * C[_e141];
                        var _c21 = h(_s35),
                          _u15 = d(_s35),
                          _g8 = f(_s35),
                          _y7 = m(_s35, _a32),
                          _w8 = p(_s35, _a32),
                          _M4 = E[_e140] * _r27;
                        for (var _e142 = 0; _e142 < A; _e142++) {
                          b[v[_e142]] += _M4 * (_c21 * _l24 * C[_e142] - _u15 * _l24 * _t108[_e142] - _g8 * _a32 * _t108[_e142] + _y7 * _t108[_e142]);
                          var _n83 = _e142 * A;
                          for (var _o62 = 0; _o62 < A; _o62++) $[_n83 + _o62] += -_M4 * (_c21 * C[_e142] * C[_o62] - _u15 * C[_o62] * _t108[_e142] - _g8 * _t108[_e142] * _t108[_o62] + _w8 * _t108[_e142] * _t108[_o62]);
                        }
                      }
                      y.addLocalMatrix(v, $);
                    } else if ("2D" === l) throw new He("UNSUPPORTED_MESH", "The nonlinear general form PDE supports only 1D meshes yet.");
                    return new ao(t, r, s, l, c, u).imposeDirichletBoundaryConditions(b, y, o), et("Nonlinear general form PDE matrix assembly completed"), {
                      jacobianMatrix: y,
                      residualVector: b
                    };
                  }(e, t, _this13.coefficientFunctions, n);
                }, _t105);
              if (!_s33.converged) throw new He("NOT_CONVERGED", "Nonlinear general form PDE did not converge after ".concat(_s33.iterations, " iterations"));
              n = _s33.jacobianMatrix, o = _s33.residualVector, i = _s33.solutionVector, Mo(a, _s33);
            } else {
              var _ref83 = function (e, t, n) {
                et("Starting general form PDE matrix assembly...");
                var o = e.nodesXCoordinates,
                  i = e.nop,
                  s = e.boundaryElements,
                  r = e.totalElements,
                  a = e.meshDimension,
                  l = e.elementOrder,
                  c = e.elementShape,
                  u = n.A,
                  h = n.B,
                  d = n.C,
                  f = n.D,
                  m = pt(e),
                  p = m.residualVector,
                  g = m.jacobianMatrix,
                  b = m.localToGlobalMap,
                  y = m.gaussPoints,
                  v = m.gaussWeights,
                  w = m.referenceBasisFunctions,
                  E = m.nodesPerElement,
                  D = new Float64Array(E * E),
                  A = new Float64Array(E);
                if ("1D" === a) for (var _e143 = 0; _e143 < r; _e143++) {
                  for (var _t110 = 0; _t110 < E; _t110++) b[_t110] = Math.abs(i[_e143][_t110]) - 1;
                  D.fill(0);
                  for (var _e144 = 0; _e144 < y.length; _e144++) {
                    var _w$_e = w[_e144],
                      _t111 = _w$_e.basisFunction,
                      _n84 = _w$_e.basisFunctionDerivKsi,
                      _ft8 = ft({
                        basisFunction: _t111,
                        basisFunctionDerivKsi: _n84,
                        nodesXCoordinates: o,
                        localToGlobalMap: b,
                        nodesPerElement: E,
                        basisFunctionDerivX: A
                      }),
                      _i48 = _ft8.xCoordinates,
                      _s36 = _ft8.detJacobian,
                      _r28 = u(_i48),
                      _a33 = h(_i48),
                      _l25 = d(_i48),
                      _c22 = f(_i48),
                      _m1 = v[_e144] * _s36,
                      _g9 = _m1 * _r28,
                      _y8 = -_m1 * _a33,
                      _$6 = -_m1 * _l25;
                    for (var _e145 = 0; _e145 < E; _e145++) {
                      p[b[_e145]] -= _m1 * _c22 * _t111[_e145];
                      var _n85 = _e145 * E;
                      for (var _o63 = 0; _o63 < E; _o63++) D[_n85 + _o63] += _g9 * A[_e145] * A[_o63], D[_n85 + _o63] += _y8 * A[_o63] * _t111[_e145], D[_n85 + _o63] += _$6 * _t111[_e145] * _t111[_o63];
                    }
                  }
                  g.addLocalMatrix(b, D);
                } else if ("2D" === a) throw new He("UNSUPPORTED_MESH", "The general form PDE supports only 1D meshes yet.");
                return new ao(t, s, i, a, l, c).imposeDirichletBoundaryConditions(p, g), et("General form PDE matrix assembly completed"), {
                  jacobianMatrix: g,
                  residualVector: p
                };
              }(l, c, this.coefficientFunctions);
              n = _ref83.jacobianMatrix;
              o = _ref83.residualVector;
              var _t109 = st(this.solverMethod, n, o, this.getLinearSolverOptions(e));
              i = _t109.solutionVector, Co(a, _t109);
            }
          } else {
            var _e146 = Et(function (e) {
              return function (_ref84) {
                var e = _ref84.elementIndex,
                  t = _ref84.nop,
                  n = _ref84.meshData,
                  o = _ref84.basisFunctions,
                  i = _ref84.FEAData,
                  s = _ref84.coefficientFunctions;
                var r = i.gaussPoints,
                  a = i.gaussWeights,
                  l = i.referenceBasisFunctions,
                  c = i.nodesPerElement,
                  u = n.nodesXCoordinates,
                  h = n.meshDimension,
                  d = s.A,
                  f = s.B,
                  m = s.C,
                  p = s.D,
                  g = Array(c).fill().map(function () {
                    return Array(c).fill(0);
                  }),
                  b = Array(c).fill(0),
                  y = Array(c),
                  v = Array(c);
                for (var _n86 = 0; _n86 < c; _n86++) y[_n86] = Math.abs(t[e][_n86]), v[_n86] = Math.abs(t[e][_n86]) - 1;
                if ("1D" === h) for (var _e147 = 0; _e147 < r.length; _e147++) {
                  var _l$_e = l[_e147],
                    _t112 = _l$_e.basisFunction,
                    _n87 = _l$_e.basisFunctionDerivKsi,
                    _ft9 = ft({
                      basisFunction: _t112,
                      basisFunctionDerivKsi: _n87,
                      nodesXCoordinates: u,
                      localToGlobalMap: v,
                      nodesPerElement: c
                    }),
                    _o64 = _ft9.xCoordinates,
                    _i49 = _ft9.detJacobian,
                    _s37 = _ft9.basisFunctionDerivX,
                    _r29 = d(_o64),
                    _h12 = f(_o64),
                    _y9 = m(_o64),
                    _w9 = p(_o64),
                    _E6 = a[_e147] * _i49,
                    _D6 = _E6 * _r29,
                    _A7 = _E6 * _h12,
                    _$7 = _E6 * _y9;
                  for (var _e148 = 0; _e148 < c; _e148++) {
                    b[_e148] -= _E6 * _w9 * _t112[_e148];
                    for (var _n88 = 0; _n88 < c; _n88++) g[_e148][_n88] += _D6 * _s37[_e148] * _s37[_n88], g[_e148][_n88] -= _A7 * _s37[_n88] * _t112[_e148], g[_e148][_n88] -= _$7 * _t112[_e148] * _t112[_n88];
                  }
                } else if ("2D" === h) throw new He("UNSUPPORTED_MESH", "The general form PDE supports only 1D meshes yet.");
                return {
                  localJacobianMatrix: g,
                  localResidualVector: b,
                  ngl: y
                };
              }(_objectSpread(_objectSpread({}, e), {}, {
                coefficientFunctions: _this13.coefficientFunctions
              }));
            }, l, new ao(c, l.boundaryElements, l.nop, l.meshDimension, l.elementOrder, l.elementShape));
            i = _e146.solutionVector;
          }
        } else if ("creepingFlow" === this.solverConfig) {
          var _t113 = function (e, t, n, _n$viscosity) {
            et("Starting creeping flow matrix assembly...");
            var o = e.nodesXCoordinates,
              i = e.nodesYCoordinates,
              s = e.nop,
              r = e.boundaryElements,
              a = e.totalElements,
              l = e.totalNodes,
              c = e.meshDimension,
              u = e.elementOrder,
              h = e.elementShape;
            if ("2D" !== c) throw new He("UNSUPPORTED_MESH", "Creeping flow requires a 2D mesh. For fully developed 1D channel flow (\u03bc u\u2033 = dp/dx), use generalFormPDE or heatConduction.");
            if ("quadratic" !== u) throw new He("UNSUPPORTED_MESH", "Creeping flow requires quadratic elements (Taylor-Hood Q2-Q1 / P2-P1); set elementOrder: 'quadratic'. Linear (equal-order) elements need stabilization, which is not yet supported.");
            var d = l,
              f = "triangle" === h,
              m = f ? 6 : 9,
              p = f ? 3 : 4,
              g = f ? [0, 2, 5] : [0, 2, 6, 8],
              b = new Map(),
              y = [];
            var v = 0;
            for (var _e149 = 0; _e149 < a; _e149++) for (var _t114 = 0; _t114 < g.length; _t114++) {
              var _n89 = s[_e149][g[_t114]] - 1;
              b.has(_n89) || (b.set(_n89, v), y.push(_n89), v++);
            }
            var w = v,
              E = 2 * d + w;
            Ze("Creeping flow DOFs: ".concat(d, " velocity nodes (Q2), ").concat(w, " pressure nodes (Q1), ").concat(E, " total DOFs"));
            var D = new Array(E).fill(0);
            var A = 2 * m + p,
              $ = function (e, t) {
                for (var _n90 = 0; _n90 < m; _n90++) {
                  var _o65 = s[e][_n90] - 1;
                  t[_n90] = _o65, t[m + _n90] = d + _o65;
                }
                for (var _n91 = 0; _n91 < p; _n91++) {
                  var _o66 = s[e][g[_n91]] - 1;
                  t[2 * m + _n91] = 2 * d + b.get(_o66);
                }
                return t;
              };
            var C = We.fromElementDofs(E, a, function (e) {
              return $(e, new Array(A));
            });
            var M = new ut({
                meshDimension: "2D",
                elementOrder: "quadratic",
                elementShape: h
              }),
              F = new ut({
                meshDimension: "2D",
                elementOrder: "linear",
                elementShape: h
              });
            var N = new ht({
              meshDimension: "2D",
              elementOrder: "quadratic",
              elementShape: h
            }).getGaussPointsAndWeights();
            var I = dt(N.gaussPoints, N.gaussWeights, h),
              x = I.map(function (_ref85) {
                var _ref86 = _slicedToArray(_ref85, 2),
                  e = _ref86[0],
                  t = _ref86[1];
                return M.getBasisFunctions(e, t);
              }),
              S = I.map(function (_ref87) {
                var _ref88 = _slicedToArray(_ref87, 2),
                  e = _ref88[0],
                  t = _ref88[1];
                return F.getBasisFunctions(e, t);
              }),
              P = (_n$viscosity = n === null || n === void 0 ? void 0 : n.viscosity) !== null && _n$viscosity !== void 0 ? _n$viscosity : 1,
              O = "function" == typeof P ? P : function () {
                return P;
              };
            if ("function" != typeof P && !(P > 0)) throw new He("INVALID_INPUT", "Creeping flow viscosity must be a positive number or a function of (x, y); got ".concat(P, "."));
            var V = new Array(A),
              T = new Float64Array(A * A),
              _ = new Float64Array(m),
              R = new Float64Array(m);
            for (var _e150 = 0; _e150 < a; _e150++) {
              $(_e150, V);
              var _t115 = V.slice(0, m);
              T.fill(0);
              for (var _e151 = 0; _e151 < I.length; _e151++) {
                var _n92 = I[_e151][2],
                  _x$_e = x[_e151],
                  _s38 = _x$_e.basisFunction,
                  _r30 = _x$_e.basisFunctionDerivKsi,
                  _a34 = _x$_e.basisFunctionDerivEta,
                  _l26 = S[_e151].basisFunction,
                  _mt6 = mt({
                    basisFunction: _s38,
                    basisFunctionDerivKsi: _r30,
                    basisFunctionDerivEta: _a34,
                    nodesXCoordinates: o,
                    nodesYCoordinates: i,
                    localToGlobalMap: _t115,
                    nodesPerElement: m,
                    basisFunctionDerivX: _,
                    basisFunctionDerivY: R
                  }),
                  _c23 = _mt6.xCoordinates,
                  _u16 = _mt6.yCoordinates,
                  _h13 = _mt6.detJacobian,
                  _d12 = _n92 * _h13,
                  _f1 = -_d12 * O(_c23, _u16);
                for (var _e152 = 0; _e152 < m; _e152++) {
                  var _t116 = _e152 * A,
                    _n93 = (m + _e152) * A;
                  for (var _o67 = 0; _o67 < m; _o67++) {
                    var _i50 = _f1 * (_[_e152] * _[_o67] + R[_e152] * R[_o67]);
                    T[_t116 + _o67] += _i50, T[_n93 + m + _o67] += _i50;
                  }
                  for (var _o68 = 0; _o68 < p; _o68++) {
                    var _i51 = 2 * m + _o68,
                      _s39 = _i51 * A,
                      _r31 = _d12 * _l26[_o68] * _[_e152],
                      _a35 = _d12 * _l26[_o68] * R[_e152];
                    T[_t116 + _i51] += _r31, T[_n93 + _i51] += _a35, T[_s39 + _e152] += -_r31, T[_s39 + m + _e152] += -_a35;
                  }
                }
              }
              C.addLocalMatrix(V, T);
            }
            return new fo(t, r, s, c, u, d, w, b, h).imposeDirichletBoundaryConditions(D, C), et("Creeping flow matrix assembly completed"), {
              jacobianMatrix: C,
              residualVector: D,
              totalNodesVelocity: d,
              totalNodesPressure: w,
              pressureNodeIndices: y
            };
          }(l, c, this.coefficientFunctions);
          n = _t113.jacobianMatrix, o = _t113.residualVector;
          var _s40 = st(this.solverMethod, n, o, _objectSpread(_objectSpread({}, this.getLinearSolverOptions(e)), {}, {
            ordering: 3,
            pivotThreshold: .001
          }));
          i = _s40.solutionVector, Co(a, _s40), r = function (e, t, n) {
            var o = t.nop,
              i = t.totalNodes,
              s = t.elementShape,
              r = Float64Array.from(e.slice(0, i)),
              a = Float64Array.from(e.slice(i, 2 * i)),
              l = r.map(function (e, t) {
                return Math.hypot(e, a[t]);
              }),
              c = new Float64Array(i);
            n.forEach(function (t, n) {
              c[t] = e[2 * i + n];
            });
            var u = "triangle" === s ? [[1, [0, 2]], [3, [0, 5]], [4, [2, 5]]] : [[1, [0, 2]], [3, [0, 6]], [5, [2, 8]], [7, [6, 8]], [4, [0, 2, 6, 8]]];
            var _iterator24 = _createForOfIteratorHelper(o),
              _step24;
            try {
              var _loop1 = function () {
                var e = _step24.value;
                for (var _i52 = 0, _u17 = u; _i52 < _u17.length; _i52++) {
                  var _u17$_i = _slicedToArray(_u17[_i52], 2),
                    _t117 = _u17$_i[0],
                    _n94 = _u17$_i[1];
                  var _o69 = _n94.reduce(function (t, n) {
                    return t + c[e[n] - 1];
                  }, 0);
                  c[e[_t117] - 1] = _o69 / _n94.length;
                }
              };
              for (_iterator24.s(); !(_step24 = _iterator24.n()).done;) {
                _loop1();
              }
            } catch (err) {
              _iterator24.e(err);
            } finally {
              _iterator24.f();
            }
            return {
              velocityMagnitude: l,
              u: r,
              v: a,
              p: c
            };
          }(i, l, _t113.pressureNodeIndices);
        } else if ("eulerBernoulliBeam" === this.solverConfig) {
          var _t118 = function (e, t, n) {
            et("Starting Euler-Bernoulli beam matrix assembly...");
            var o = e.nodesXCoordinates,
              i = e.nop,
              s = e.totalElements,
              r = e.totalNodesX,
              a = e.meshDimension,
              l = e.elementOrder;
            if ("1D" !== a) throw new He("UNSUPPORTED_MESH", "Euler-Bernoulli beam solver requires a 1D mesh");
            if ("linear" !== l) throw new He("UNSUPPORTED_MESH", "Euler-Bernoulli beam solver requires 'linear' (2-node) elements for the beam geometry; the cubic Hermite field interpolation for w(x) is applied internally regardless of this setting");
            var c = n.EI,
              _n$c = n.c0,
              u = _n$c === void 0 ? function () {
                return 0;
              } : _n$c,
              _n$q = n.q,
              h = _n$q === void 0 ? function () {
                return 0;
              } : _n$q,
              d = 2 * r;
            var f = new Array(d).fill(0),
              m = We.fromElementDofs(d, s, function (e) {
                return [i[e][0] - 1, i[e][1] - 1].flatMap(function (e) {
                  return [2 * e, 2 * e + 1];
                });
              });
            var p = new ut({
                meshDimension: "1D",
                elementOrder: "hermiteCubic"
              }),
              g = new ht({
                meshDimension: "1D",
                elementOrder: "hermiteCubic"
              }),
              _g$getGaussPointsAndW = g.getGaussPointsAndWeights(),
              b = _g$getGaussPointsAndW.gaussPoints,
              y = _g$getGaussPointsAndW.gaussWeights,
              v = new Float64Array(16),
              w = new Float64Array(4);
            for (var _e153 = 0; _e153 < s; _e153++) {
              var _t119 = i[_e153][0] - 1,
                _n95 = i[_e153][1] - 1,
                _s41 = o[_t119],
                _r32 = o[_n95] - _s41,
                _a36 = [2 * _t119, 2 * _t119 + 1, 2 * _n95, 2 * _n95 + 1];
              v.fill(0);
              for (var _e154 = 0; _e154 < b.length; _e154++) {
                var _t120 = b[_e154],
                  _p$getBasisFunctions = p.getBasisFunctions(_t120, null, _r32),
                  _n96 = _p$getBasisFunctions.basisFunction,
                  _o70 = _p$getBasisFunctions.basisFunctionDerivKsi2,
                  _i53 = _r32;
                for (var _e155 = 0; _e155 < 4; _e155++) w[_e155] = _o70[_e155] / Math.pow(_i53, 2);
                var _l27 = _s41 + _r32 * _t120,
                  _d13 = c(_l27),
                  _m10 = u(_l27),
                  _g0 = h(_l27),
                  _E7 = y[_e154] * _i53,
                  _D7 = _E7 * _d13,
                  _A8 = _E7 * _m10;
                for (var _e156 = 0; _e156 < 4; _e156++) {
                  f[_a36[_e156]] += _E7 * _g0 * _n96[_e156];
                  for (var _t121 = 0; _t121 < 4; _t121++) v[4 * _e156 + _t121] += _D7 * w[_e156] * w[_t121] + _A8 * _n96[_e156] * _n96[_t121];
                }
              }
              m.addLocalMatrix(_a36, v);
            }
            var E = new mo(t, r, 2);
            return E.imposeNaturalAndSpringBoundaryConditions(f, m), E.imposeEssentialBoundaryConditions(f, m), et("Euler-Bernoulli beam matrix assembly completed"), {
              jacobianMatrix: m,
              residualVector: f,
              dofsPerNode: 2,
              totalDOFs: d
            };
          }(l, c, this.coefficientFunctions);
          n = _t118.jacobianMatrix, o = _t118.residualVector;
          var _s42 = st(this.solverMethod, n, o, this.getLinearSolverOptions(e));
          i = _s42.solutionVector, Co(a, _s42), r = function (e, t) {
            return {
              w: Float64Array.from(e.filter(function (e, n) {
                return n % t === 0;
              })),
              theta: Float64Array.from(e.filter(function (e, n) {
                return n % t === 1;
              }))
            };
          }(i, _t118.dofsPerNode);
        }
        console.timeEnd("totalSolvingTime"), this.validateSolution(i), et("Solving process completed");
        var h = _objectSpread(_objectSpread({
          method: this.solverMethod,
          converged: !0
        }, a), {}, {
          solveTime: performance.now() - t
        });
        return r ? {
          solutionVector: i,
          nodesCoordinates: u,
          fields: r,
          info: h
        } : {
          solutionVector: i,
          nodesCoordinates: u,
          info: h
        };
      }
    }, {
      key: "solveAsync",
      value: function () {
        var _solveAsync = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function ownName2(e) {
          var _this14 = this;
          var t,
            n,
            o,
            i,
            s,
            r,
            a,
            l,
            c,
            u,
            _ho2,
            _n97,
            _args4 = arguments;
          return _regenerator().w(function (_context4) {
            while (1) switch (_context4.n) {
              case 0:
                t = _args4.length > 1 && _args4[1] !== undefined ? _args4[1] : {};
                n = performance.now();
                this.validateModel();
                o = function () {
                  return new He("UNSUPPORTED_SOLVER", "solveAsync() supports heatConduction with \"jacobi-gpu\", not ".concat(_this14.solverConfig, " with \"").concat(_this14.solverMethod, "\""));
                };
                if (!("heatConduction" !== this.solverConfig)) {
                  _context4.n = 1;
                  break;
                }
                throw o();
              case 1:
                i = [], s = [], r = new Float64Array(0);
                a = {
                  iterations: null,
                  residual: null,
                  newton: null
                };
                et("Preparing mesh...");
                l = ro(this), c = this.resolveBoundaryConditions(l);
                this.validateBoundaries(l, c), "heatConduction" === this.solverConfig && this.validateHeatConductionConditions(c), et("Mesh preparation completed");
                u = {
                  nodesXCoordinates: l.nodesXCoordinates,
                  nodesYCoordinates: l.nodesYCoordinates
                };
                if (!(et("Beginning solving process..."), console.time("totalSolvingTime"), et("Using solver: ".concat(this.solverConfig)), "heatConduction" === this.solverConfig)) {
                  _context4.n = 4;
                  break;
                }
                if (!(_ho2 = ho(l, c, this.coefficientFunctions), i = _ho2.jacobianMatrix, s = _ho2.residualVector, "jacobi-gpu" !== this.solverMethod)) {
                  _context4.n = 2;
                  break;
                }
                throw console.timeEnd("totalSolvingTime"), o();
              case 2:
                _context4.n = 3;
                return function () {
                  var _ref89 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function ownName3(e, t, n) {
                    var _t$toArray, _t$toArray2, _n$toArray, _n$toArray2, _u$destroy, _u18;
                    var o,
                      _o$maxIterations2,
                      i,
                      _o$tolerance2,
                      s,
                      r,
                      a,
                      l,
                      c,
                      u,
                      h,
                      d,
                      _e157,
                      _t122,
                      _args3 = arguments,
                      _t123;
                    return _regenerator().w(function (_context3) {
                      while (1) switch (_context3.n) {
                        case 0:
                          o = _args3.length > 3 && _args3[3] !== undefined ? _args3[3] : {};
                          _o$maxIterations2 = o.maxIterations, i = _o$maxIterations2 === void 0 ? 1e4 : _o$maxIterations2, _o$tolerance2 = o.tolerance, s = _o$tolerance2 === void 0 ? 1e-4 : _o$tolerance2;
                          et("Solving system using ".concat(e, "...")), console.time("systemSolving");
                          r = t instanceof We ? t.toDense() : Array.isArray(t) ? t : (_t$toArray = t === null || t === void 0 || (_t$toArray2 = t.toArray) === null || _t$toArray2 === void 0 ? void 0 : _t$toArray2.call(t)) !== null && _t$toArray !== void 0 ? _t$toArray : t, a = Array.isArray(n) ? n : (_n$toArray = n === null || n === void 0 || (_n$toArray2 = n.toArray) === null || _n$toArray2 === void 0 ? void 0 : _n$toArray2.call(n)) !== null && _n$toArray !== void 0 ? _n$toArray : n;
                          ot(r, a);
                          c = null, u = null, h = new Float64Array(0), d = !0;
                          if (!("jacobi-gpu" !== e)) {
                            _context3.n = 1;
                            break;
                          }
                          throw console.timeEnd("systemSolving"), new He("UNSUPPORTED_SOLVER", "Unknown solver method: ".concat(e));
                        case 1:
                          if (!o.computeEngine) {
                            _context3.n = 2;
                            break;
                          }
                          u = o.computeEngine;
                          _context3.n = 4;
                          break;
                        case 2:
                          _context3.n = 3;
                          return _asyncToGenerator(/*#__PURE__*/_regenerator().m(function ownName4() {
                            return _regenerator().w(function (_context2) {
                              while (1) switch (_context2.n) {
                                case 0:
                                  _context2.n = 1;
                                  return _asyncToGenerator(/*#__PURE__*/_regenerator().m(function ownName5() {
                                    return _regenerator().w(function (_context) {
                                      while (1) switch (_context.n) {
                                        case 0:
                                          throw new He("UNSUPPORTED_SOLVER", 'The lite build of FEAScript has no "jacobi-gpu" solver. Use "frontal" or "jacobi", or the full build for "jacobi-gpu".');
                                        case 1:
                                          return _context.a(2);
                                      }
                                    }, ownName5);
                                  }))();
                                case 1:
                                  return _context2.a(2, {
                                    computeEngine: null,
                                    worker: null
                                  });
                              }
                            }, ownName4);
                          }))();
                        case 3:
                          c = _context3.v;
                          u = c.computeEngine;
                        case 4:
                          _e157 = new Array(a.length).fill(0);
                          _context3.n = 5;
                          return u.webgpuJacobiSolver(r, a, _e157, {
                            maxIterations: i,
                            tolerance: s
                          });
                        case 5:
                          _t122 = _context3.v;
                          h = Float64Array.from(_t122.solutionVector);
                          d = _t122.converged;
                          l = _t122.iterations;
                          d && Ze("Jacobi method converged in ".concat(l, " iterations"));
                          console.timeEnd("systemSolving");
                          _t123 = c;
                          if (!_t123) {
                            _context3.n = 7;
                            break;
                          }
                          _context3.n = 6;
                          return u === null || u === void 0 || (_u$destroy = (_u18 = u).destroy) === null || _u$destroy === void 0 ? void 0 : _u$destroy.call(_u18)["catch"](function () {});
                        case 6:
                          c.worker.terminate();
                        case 7:
                          if (d) {
                            _context3.n = 8;
                            break;
                          }
                          throw new He("NOT_CONVERGED", "Jacobi method did not converge after ".concat(l, " iterations"));
                        case 8:
                          return _context3.a(2, (et("System solved successfully (".concat(e, ")")), {
                            solutionVector: h,
                            converged: d,
                            iterations: l,
                            residual: it(r, a, h)
                          }));
                      }
                    }, ownName3);
                  }));
                  return function (_x3, _x4, _x5) {
                    return _ref89.apply(this, arguments);
                  };
                }()("jacobi-gpu", i, s, _objectSpread({
                  computeEngine: e
                }, this.getLinearSolverOptions(t)));
              case 3:
                _n97 = _context4.v;
                r = _n97.solutionVector, Co(a, _n97);
              case 4:
                return _context4.a(2, (console.timeEnd("totalSolvingTime"), this.validateSolution(r), et("Solving process completed"), {
                  solutionVector: r,
                  nodesCoordinates: u,
                  info: _objectSpread(_objectSpread({
                    method: this.solverMethod,
                    converged: !0
                  }, a), {}, {
                    solveTime: performance.now() - n
                  })
                }));
            }
          }, ownName2, this);
        }));
        function solveAsync(_x2) {
          return _solveAsync.apply(this, arguments);
        }
        return solveAsync;
      }()
    }]);
  }(), e.FEAScriptWorker = /*#__PURE__*/_createClass(function ownName6() {
    _classCallCheck(this, ownName6);
    throw new He("UNSUPPORTED_SOLVER", "The lite build of FEAScript has no web worker (FEAScriptWorker). Use the full build (feascript instead of feascript/lite) for it.");
  }), e.createColorScale = Bo, e.createContourLineOptions = Xo, e.evaluateSolution = function (e, t, n) {
    var o = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    var i = io(e);
    if ("2D" !== i) throw new He("INVALID_INPUT", "evaluateSolution supports 2D meshes in this version; this model has a ".concat(i, " mesh."));
    if (!Array.isArray(n)) throw new He("INVALID_INPUT", "evaluateSolution expects the points as an array of [x, y] pairs.");
    var _xo = xo(e, t, o.field),
      s = _xo.values,
      r = Po(e, t.nodesCoordinates, s),
      a = new Float64Array(n.length);
    for (var _e158 = 0; _e158 < n.length; _e158++) {
      var _r33;
      var _t124 = n[_e158],
        _o71 = _t124 === null || _t124 === void 0 ? void 0 : _t124[0],
        _i54 = _t124 === null || _t124 === void 0 ? void 0 : _t124[1];
      if (!Number.isFinite(_o71) || !Number.isFinite(_i54)) throw new He("INVALID_INPUT", "Point ".concat(_e158, " is ").concat(JSON.stringify(_t124), "; each point must be an [x, y] pair of finite numbers."));
      a[_e158] = (_r33 = r(_o71, _i54)) !== null && _r33 !== void 0 ? _r33 : NaN;
    }
    return a;
  }, e.generateQuadrilateralMesh = Sn, e.generateTriangleMesh = Kn, e.importGmshMesh = /*#__PURE__*/function () {
    var _ref92 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function ownName7(e) {
      var t, n, o, i, s, r, a, l, c, u, h, d, f, m, p, g, b, y, v, w, E, D, A, $, _e159, _C5, _e160, _n98, _o72, _e161, _t125, _o73, _e162, _iterator25, _step25, _e163, _e164, _e165, _o74, _e166, C, M, _t126;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.p = _context5.n) {
          case 0:
            t = {
              nodesXCoordinates: [],
              nodesYCoordinates: [],
              nodalNumbering: {
                quadElements: [],
                triangleElements: []
              },
              boundaryElements: [],
              boundaryConditions: [],
              boundaryNodePairs: {},
              gmshV: 0,
              ascii: !1,
              fltBytes: "8",
              totalNodesX: 0,
              totalNodesY: 0,
              physicalPropMap: [],
              elementTypes: {}
            };
            n = {
              curves: {}
            };
            _context5.n = 1;
            return e.text();
          case 1:
            o = _context5.v.split("\n").map(function (e) {
              return e.trim();
            }).filter(function (e) {
              return "" !== e;
            });
            i = "";
            s = 0;
            r = 0;
            a = 0;
            l = 0;
            c = {
              numNodes: 0
            };
            u = [];
            h = 0;
            d = 0;
            f = null;
            m = 0;
            p = 0;
            g = {
              numElements: 0
            };
            b = 0;
            y = 0;
            v = {};
            w = null;
            E = null;
            D = 0;
            A = 0;
            $ = 0;
          case 2:
            if (!(s < o.length)) {
              _context5.n = 30;
              break;
            }
            _e159 = o[s];
            if (!("$MeshFormat" === _e159)) {
              _context5.n = 3;
              break;
            }
            i = "meshFormat", s++;
            return _context5.a(3, 29);
          case 3:
            if (!("$EndMeshFormat" === _e159)) {
              _context5.n = 4;
              break;
            }
            i = "", s++;
            return _context5.a(3, 29);
          case 4:
            if (!("$PhysicalNames" === _e159)) {
              _context5.n = 5;
              break;
            }
            i = "physicalNames", s++;
            return _context5.a(3, 29);
          case 5:
            if (!("$EndPhysicalNames" === _e159)) {
              _context5.n = 6;
              break;
            }
            i = "", s++;
            return _context5.a(3, 29);
          case 6:
            if (!("$Entities" === _e159)) {
              _context5.n = 7;
              break;
            }
            i = "entities", E = "counts", s++;
            return _context5.a(3, 29);
          case 7:
            if (!("$EndEntities" === _e159)) {
              _context5.n = 8;
              break;
            }
            i = "", w = null, E = null, s++;
            return _context5.a(3, 29);
          case 8:
            if (!("$Nodes" === _e159)) {
              _context5.n = 9;
              break;
            }
            i = "nodes", s++;
            return _context5.a(3, 29);
          case 9:
            if (!("$EndNodes" === _e159)) {
              _context5.n = 10;
              break;
            }
            i = "", s++;
            return _context5.a(3, 29);
          case 10:
            if (!("$Elements" === _e159)) {
              _context5.n = 11;
              break;
            }
            i = "elements", s++;
            return _context5.a(3, 29);
          case 11:
            if (!("$EndElements" === _e159)) {
              _context5.n = 12;
              break;
            }
            i = "", s++;
            return _context5.a(3, 29);
          case 12:
            _C5 = _e159.split(/\s+/);
            if (!("meshFormat" === i)) {
              _context5.n = 13;
              break;
            }
            t.gmshV = parseFloat(_C5[0]), t.ascii = "0" === _C5[1], t.fltBytes = _C5[2];
            _context5.n = 28;
            break;
          case 13:
            if (!("physicalNames" === i)) {
              _context5.n = 14;
              break;
            }
            _e160 = parseInt(_C5[0], 10), _n98 = parseInt(_C5[1], 10);
            _o72 = _C5.slice(2).join(" ").replace(/^"|"$/g, "");
            t.physicalPropMap.push({
              tag: _n98,
              dimension: _e160,
              name: _o72
            });
            _context5.n = 28;
            break;
          case 14:
            if (!("entities" === i)) {
              _context5.n = 15;
              break;
            }
            if ("counts" === E) w = {
              points: parseInt(_C5[0], 10),
              curves: parseInt(_C5[1], 10),
              surfaces: parseInt(_C5[2], 10),
              volumes: parseInt(_C5[3], 10)
            }, E = "points";else if ("points" === E) D++, D === w.points && (E = "curves");else if ("curves" === E) {
              _e161 = parseInt(_C5[0], 10), _t125 = parseInt(_C5[7], 10), _o73 = _C5.slice(8, 8 + _t125).map(function (e) {
                return parseInt(e, 10);
              });
              n.curves[_e161] = _o73, A++, A === w.curves && (E = "surfaces");
            } else "surfaces" === E && ($++, $ === w.surfaces && (E = "volumes"));
            _context5.n = 28;
            break;
          case 15:
            if (!("nodes" === i)) {
              _context5.n = 27;
              break;
            }
            if (!(0 === r)) {
              _context5.n = 16;
              break;
            }
            r = parseInt(_C5[0], 10), a = parseInt(_C5[1], 10);
            _e162 = parseInt(_C5[3], 10);
            _e162 !== a && (f = new Map(), Ze("Gmsh node tags are not contiguous (max tag ".concat(_e162, ", ").concat(a, " nodes); renumbering"))), t.nodesXCoordinates = new Array(a).fill(0), t.nodesYCoordinates = new Array(a).fill(0);
            _context5.n = 26;
            break;
          case 16:
            if (!(l < r && 0 === c.numNodes)) {
              _context5.n = 17;
              break;
            }
            c = {
              dim: parseInt(_C5[0], 10),
              tag: parseInt(_C5[1], 10),
              parametric: parseInt(_C5[2], 10),
              numNodes: parseInt(_C5[3], 10)
            }, u = [], h = 0, d = 0;
            _context5.n = 26;
            break;
          case 17:
            if (!(h < c.numNodes)) {
              _context5.n = 25;
              break;
            }
            _iterator25 = _createForOfIteratorHelper(_C5);
            _context5.p = 18;
            _iterator25.s();
          case 19:
            if ((_step25 = _iterator25.n()).done) {
              _context5.n = 21;
              break;
            }
            _e163 = _step25.value;
            if (!(u.push(parseInt(_e163, 10)), h++, h === c.numNodes)) {
              _context5.n = 20;
              break;
            }
            return _context5.a(3, 21);
          case 20:
            _context5.n = 19;
            break;
          case 21:
            _context5.n = 23;
            break;
          case 22:
            _context5.p = 22;
            _t126 = _context5.v;
            _iterator25.e(_t126);
          case 23:
            _context5.p = 23;
            _iterator25.f();
            return _context5.f(23);
          case 24:
            _context5.n = 26;
            break;
          case 25:
            if (d < c.numNodes) {
              _e164 = u[d] - 1;
              f && (_e164 = f.size, f.set(u[d], _e164 + 1)), t.nodesXCoordinates[_e164] = parseFloat(_C5[0]), t.nodesYCoordinates[_e164] = parseFloat(_C5[1]), t.totalNodesX++, t.totalNodesY++, d++, d === c.numNodes && (l++, c = {
                numNodes: 0
              });
            }
          case 26:
            _context5.n = 28;
            break;
          case 27:
            if ("elements" === i) if (0 === m) m = parseInt(_C5[0], 10);else if (p < m && 0 === g.numElements) g = {
              dim: parseInt(_C5[0], 10),
              tag: parseInt(_C5[1], 10),
              elementType: parseInt(_C5[2], 10),
              numElements: parseInt(_C5[3], 10)
            }, t.elementTypes[g.elementType] = (t.elementTypes[g.elementType] || 0) + g.numElements, y = Math.max(y, g.dim), b = 0;else if (b < g.numElements) {
              _e165 = _C5.slice(1).map(function (e) {
                return parseInt(e, 10);
              });
              f && (_e165 = _e165.map(function (e) {
                return f.get(e);
              }));
              _o74 = g.tag;
              if (1 === g.dim) {
                _e166 = n.curves[g.tag];
                _e166 && _e166.length > 0 && (_o74 = _e166[0]);
              }
              1 === g.elementType || 8 === g.elementType ? (v[_o74] || (v[_o74] = []), v[_o74].push(_e165), t.boundaryNodePairs[_o74] || (t.boundaryNodePairs[_o74] = []), t.boundaryNodePairs[_o74].push(_e165)) : 2 === g.elementType || 9 === g.elementType ? t.nodalNumbering.triangleElements.push(_e165) : 3 !== g.elementType && 10 !== g.elementType || t.nodalNumbering.quadElements.push(_e165), b++, b === g.numElements && (p++, g = {
                numElements: 0
              });
            }
          case 28:
            s++;
          case 29:
            _context5.n = 2;
            break;
          case 30:
            if (!(t.physicalPropMap.forEach(function (e) {
              if (1 === e.dimension) {
                var _n99 = v[e.tag] || [];
                _n99.length > 0 && t.boundaryConditions.push({
                  name: e.name,
                  tag: e.tag,
                  nodes: _n99
                });
              }
            }), Ze("Parsed boundary node pairs by physical tag: ".concat(JSON.stringify(t.boundaryNodePairs))), t.meshDimension = "".concat(y, "D"), "2D" !== t.meshDimension)) {
              _context5.n = 31;
              break;
            }
            throw new He("UNSUPPORTED_MESH", "The Gmsh mesh is ".concat(t.meshDimension, "; only 2D meshes (triangles and quadrilaterals) are supported yet."));
          case 31:
            Ze("Detected mesh dimension from Gmsh mesh: ".concat(t.meshDimension));
            C = Boolean(t.elementTypes[2] || t.elementTypes[3]), M = Boolean(t.elementTypes[9] || t.elementTypes[10]);
            if (!(C && M)) {
              _context5.n = 32;
              break;
            }
            throw new He("UNSUPPORTED_MESH", "Mixed linear and quadratic elements in the same Gmsh mesh are not supported.");
          case 32:
            return _context5.a(2, (t.elementOrder = M ? "quadratic" : "linear", Ze("Detected element order from Gmsh mesh: ".concat(t.elementOrder)), t));
        }
      }, ownName7, null, [[18, 22, 23, 24]]);
    }));
    return function (_x6) {
      return _ref92.apply(this, arguments);
    };
  }(), e.logSystem = function (e) {
    "none" !== e && "basic" !== e && "debug" !== e ? (console.log("%c[WARN] Invalid log level: " + e + ". Using basic instead. Allowed levels: none, basic, debug.", "color: #FFC107; font-weight: bold;"), Qe = "basic") : (Qe = e, et("Log level set to: ".concat(e)));
  }, e.plotInterpolatedSolution = function (e, t, n, o) {
    var i = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : {};
    Oo(o), console.time("plottingTime");
    var _xo2 = xo(e, t, i.field),
      s = _xo2.values,
      r = _xo2.fieldName,
      _t$nodesCoordinates = t.nodesCoordinates,
      a = _t$nodesCoordinates.nodesXCoordinates,
      l = _t$nodesCoordinates.nodesYCoordinates,
      c = io(e);
    if ("2D" !== c || "contour" !== n) throw console.timeEnd("plottingTime"), new He("INVALID_INPUT", "plotInterpolatedSolution cannot draw a \"".concat(n, "\" plot of a ").concat(c, " mesh. Supported: \"contour\" for 2D meshes (use plotSolution for 1D)."));
    {
      var _i55 = [],
        _c24 = [],
        u = Math.max.apply(Math, _toConsumableArray(a)) - Math.min.apply(Math, _toConsumableArray(a)),
        h = Math.max.apply(Math, _toConsumableArray(l)) - Math.min.apply(Math, _toConsumableArray(l)),
        d = 50,
        f = Math.round(u * d),
        m = Math.round(h * d),
        p = u / (f - 1),
        g = h / (m - 1);
      var b = [];
      _i55[0] = Math.min.apply(Math, _toConsumableArray(a)), _c24[0] = Math.min.apply(Math, _toConsumableArray(l));
      for (var _e167 = 1; _e167 < m; _e167++) _i55[_e167] = _i55[0], _c24[_e167] = _c24[0] + _e167 * g;
      for (var _e168 = 1; _e168 < f; _e168++) {
        var _t127 = _e168 * m;
        _i55[_t127] = _i55[0] + _e168 * p, _c24[_t127] = _c24[0];
        for (var _e169 = 1; _e169 < m; _e169++) _i55[_t127 + _e169] = _i55[_t127], _c24[_t127 + _e169] = _c24[_t127] + _e169 * g;
      }
      var y = Po(e, t.nodesCoordinates, s);
      b = _i55.map(function (e, t) {
        return y(e, _c24[t]);
      }), Ro(o, {
        x: _i55,
        y: _c24,
        z: b,
        type: "contour",
        connectgaps: !1,
        hoverongaps: !1,
        line: {
          smoothing: .85
        },
        contours: {
          coloring: "heatmap",
          showlabels: !1
        },
        name: "Interpolated Solution Field"
      }, "".concat(n, " plot (interpolated) - ").concat(e.solverConfig), _i55, _c24, r !== null && r !== void 0 ? r : "Solution"), console.timeEnd("plottingTime");
    }
  }, e.plotInterpolatedSolutionVtk = jo, e.plotSolution = function (e, t, n, o) {
    var i = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : {};
    Oo(o), console.time("plottingTime");
    var _t$nodesCoordinates2 = t.nodesCoordinates,
      s = _t$nodesCoordinates2.nodesXCoordinates,
      r = _t$nodesCoordinates2.nodesYCoordinates,
      _xo3 = xo(e, t, i.field),
      a = _xo3.values,
      l = _xo3.fieldName,
      c = l !== null && l !== void 0 ? l : "Solution",
      u = e.solverConfig,
      h = io(e);
    if ("1D" === h && "line" === n) {
      var _e170 = {
          x: s,
          y: Array.from(a),
          mode: "lines",
          type: "scatter",
          line: {
            color: "rgb(219, 64, 82)",
            width: 2
          },
          name: c
        },
        _t128 = {
          title: "line plot - ".concat(u),
          width: To(o),
          height: 300,
          xaxis: {
            title: "x"
          },
          yaxis: {
            title: c
          },
          margin: {
            l: 50,
            r: 50,
            t: 50,
            b: 50
          }
        };
      Plotly.newPlot(o, [_e170], _t128, {
        responsive: !0
      }), console.timeEnd("plottingTime");
    } else {
      if ("2D" !== h || "contour" !== n) throw console.timeEnd("plottingTime"), new He("INVALID_INPUT", "plotSolution cannot draw a \"".concat(n, "\" plot of a ").concat(h, " mesh. Supported: \"line\" for 1D and \"contour\" for 2D meshes."));
      Ro(o, {
        x: s,
        y: r,
        z: Array.from(a),
        type: "contour",
        line: {
          smoothing: .85
        },
        contours: {
          coloring: "heatmap",
          showlabels: !1
        },
        name: "Solution Field"
      }, "".concat(n, " plot - ").concat(u), s, r, c), console.timeEnd("plottingTime");
    }
  }, e.plotSolutionVtk = ko, e.printVersion = "0.4.3", e.transformSolverOutputToMLBuffers = Go, e.transformSolverOutputToVTP = qo, e.transformSolverOutputToVtkData = Lo, e.version = "0.4.3", Object.defineProperty(e, "__esModule", {
    value: !0
  });
});
