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
