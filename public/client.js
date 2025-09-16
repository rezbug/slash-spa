// ../../node_modules/htm/dist/htm.module.js
var n = function(t, s, r, e) {
  var u;
  s[0] = 0;
  for (var h = 1;h < s.length; h++) {
    var p = s[h++], a = s[h] ? (s[0] |= p ? 1 : 2, r[s[h++]]) : s[++h];
    p === 3 ? e[0] = a : p === 4 ? e[1] = Object.assign(e[1] || {}, a) : p === 5 ? (e[1] = e[1] || {})[s[++h]] = a : p === 6 ? e[1][s[++h]] += a + "" : p ? (u = t.apply(a, n(t, a, r, ["", null])), e.push(u), a[0] ? s[0] |= 2 : (s[h - 2] = 0, s[h] = u)) : e.push(a);
  }
  return e;
};
var t = new Map;
function htm_module_default(s) {
  var r = t.get(this);
  return r || (r = new Map, t.set(this, r)), (r = n(this, r.get(s) || (r.set(s, r = function(n2) {
    for (var t2, s2, r2 = 1, e = "", u = "", h = [0], p = function(n3) {
      r2 === 1 && (n3 || (e = e.replace(/^\s*\n\s*|\s*\n\s*$/g, ""))) ? h.push(0, n3, e) : r2 === 3 && (n3 || e) ? (h.push(3, n3, e), r2 = 2) : r2 === 2 && e === "..." && n3 ? h.push(4, n3, 0) : r2 === 2 && e && !n3 ? h.push(5, 0, true, e) : r2 >= 5 && ((e || !n3 && r2 === 5) && (h.push(r2, 0, e, s2), r2 = 6), n3 && (h.push(r2, n3, 0, s2), r2 = 6)), e = "";
    }, a = 0;a < n2.length; a++) {
      a && (r2 === 1 && p(), p(a));
      for (var l = 0;l < n2[a].length; l++)
        t2 = n2[a][l], r2 === 1 ? t2 === "<" ? (p(), h = [h], r2 = 3) : e += t2 : r2 === 4 ? e === "--" && t2 === ">" ? (r2 = 1, e = "") : e = t2 + e[0] : u ? t2 === u ? u = "" : e += t2 : t2 === '"' || t2 === "'" ? u = t2 : t2 === ">" ? (p(), r2 = 1) : r2 && (t2 === "=" ? (r2 = 5, s2 = e, e = "") : t2 === "/" && (r2 < 5 || n2[a][l + 1] === ">") ? (p(), r2 === 3 && (h = h[0]), r2 = h, (h = h[0]).push(2, 0, r2), r2 = 0) : t2 === " " || t2 === "\t" || t2 === `
` || t2 === "\r" ? (p(), r2 = 2) : e += t2), r2 === 3 && e === "!--" && (r2 = 4, h = h[0]);
    }
    return p(), h;
  }(s)), r), arguments, [])).length > 1 ? r : r[0];
}

// ../../packages/slash/src/hyper.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var html = htm_module_default.bind(hyper);
function hyper(type, rawProps, ...rawChildren) {
  const props = rawProps ?? {};
  const children = flattenChildren(rawChildren);
  if (typeof type === "function") {
    return toNode(type({ ...props, children }));
  }
  const isSvg = type === "svg" || props && props["isSvg"] === true;
  const el = isSvg ? document.createElementNS(SVG_NS, type) : document.createElement(type);
  for (const [key, val] of Object.entries(props)) {
    if (key === "children" || key === "isSvg")
      continue;
    if (isEventProp(key) && typeof val === "function") {
      el.addEventListener(eventName(key), val);
      continue;
    }
    if (key === "style") {
      if (isSignal(val)) {
        const s = val;
        const apply = (v) => applyStyle(el, v);
        apply(s.get());
        s.subscribe(apply);
      } else {
        applyStyle(el, val);
      }
      continue;
    }
    if (key === "class" || key === "className") {
      if (isSignal(val)) {
        const s = val;
        const apply = (v) => el.setAttribute("class", normalizeClass(v));
        apply(s.get());
        s.subscribe(apply);
      } else {
        el.setAttribute("class", normalizeClass(val));
      }
      continue;
    }
    if (isSignal(val)) {
      bindSignalToProp(el, key, val);
      continue;
    }
    if (typeof val === "boolean") {
      if (val)
        el.setAttribute(key, "");
      else
        el.removeAttribute(key);
      continue;
    }
    if (key in el) {
      el[key] = val;
    } else {
      el.setAttribute(key, String(val));
    }
  }
  for (const child of children)
    appendChild(el, child);
  return el;
}
function render(target, tree) {
  target.replaceChildren(toNode(tree));
}
function isSignal(x) {
  return !!x && typeof x === "object" && "get" in x && "set" in x;
}
function isIterable(x) {
  return x != null && typeof x === "object" && typeof x[Symbol.iterator] === "function";
}
function isPlainObject(x) {
  return !!x && Object.getPrototypeOf(x) === Object.prototype;
}
function isEventProp(k) {
  return /^on[A-Z]/.test(k);
}
function eventName(k) {
  return k.slice(2).toLowerCase();
}
function normalizeClass(v) {
  if (!v)
    return "";
  if (typeof v === "string")
    return v;
  if (Array.isArray(v))
    return v.filter(Boolean).map(String).join(" ");
  if (v instanceof Set)
    return Array.from(v).map(String).join(" ");
  if (isPlainObject(v)) {
    const out = [];
    for (const [k, on] of Object.entries(v))
      if (on)
        out.push(k);
    return out.join(" ");
  }
  return String(v);
}
function applyStyle(node, v) {
  const styles = Array.isArray(v) ? Object.assign({}, ...v) : isPlainObject(v) ? v : {};
  for (const [k, val] of Object.entries(styles)) {
    const cssVal = typeof val === "number" ? `${val}px` : String(val);
    node.style.setProperty(k, cssVal);
  }
}
function bindSignalToProp(el, key, sig) {
  const apply = (v) => {
    if (key === "textContent") {
      el.textContent = v == null ? "" : String(v);
      return;
    }
    if (key === "class" || key === "className") {
      el.setAttribute("class", normalizeClass(v));
      return;
    }
    if (key in el) {
      el[key] = v;
    } else {
      if (v == null)
        el.removeAttribute(key);
      else
        el.setAttribute(key, String(v));
    }
  };
  apply(sig.get());
  sig.subscribe(apply);
}
function appendChild(parent, child) {
  if (child == null || child === false)
    return;
  if (isSignal(child)) {
    const text = document.createTextNode("");
    parent.appendChild(text);
    const s = child;
    const apply = (v) => {
      text.data = v == null ? "" : String(v);
    };
    apply(s.get());
    s.subscribe(apply);
    return;
  }
  if (child instanceof Node) {
    parent.appendChild(child);
    return;
  }
  if (isIterable(child)) {
    for (const c of child)
      appendChild(parent, c);
    return;
  }
  parent.appendChild(document.createTextNode(String(child)));
}
function toNode(x) {
  if (x instanceof Node)
    return x;
  if (isSignal(x)) {
    const t2 = document.createTextNode("");
    const s = x;
    t2.data = s.get() == null ? "" : String(s.get());
    s.subscribe((v) => {
      t2.data = v == null ? "" : String(v);
    });
    return t2;
  }
  if (isIterable(x)) {
    const frag = document.createDocumentFragment();
    for (const c of x)
      frag.appendChild(toNode(c));
    return frag;
  }
  return document.createTextNode(String(x ?? ""));
}
function flattenChildren(list) {
  const out = [];
  (function rec(a) {
    for (const x of a) {
      if (x == null || x === false)
        continue;
      if (isIterable(x) && !(x instanceof Node))
        rec(Array.from(x));
      else
        out.push(x);
    }
  })(list);
  return out;
}
// ../../packages/slash/src/signals.ts
function createSignal(initial) {
  let value = initial;
  const subs = new Set;
  return {
    get: () => value,
    set: (v) => {
      if (Object.is(v, value))
        return;
      value = v;
      subs.forEach((fn) => fn(value));
    },
    subscribe: (fn) => {
      subs.add(fn);
      return () => subs.delete(fn);
    }
  };
}
// ../../packages/slash/src/components.ts
function Repeat(props) {
  const anchor = document.createComment("repeat");
  const frag = document.createDocumentFragment();
  frag.appendChild(anchor);
  const renderer = normalizeChildrenToRenderer(props.children);
  const byKey = new Map;
  const renderAll = (arr) => {
    const parent = anchor.parentNode;
    if (!parent)
      return;
    const next = [];
    const seen = new Set;
    arr.forEach((item, i) => {
      const k = props.key(item, i);
      seen.add(k);
      let n2 = byKey.get(k);
      if (!n2) {
        n2 = renderer(item, i);
        byKey.set(k, n2);
      } else {}
      next.push(n2);
    });
    for (const [k, n2] of byKey) {
      if (!seen.has(k)) {
        byKey.delete(k);
        n2.parentNode?.removeChild(n2);
      }
    }
    let ptr = anchor.nextSibling;
    next.forEach((n2) => {
      if (n2 !== ptr)
        parent.insertBefore(n2, ptr);
      ptr = n2.nextSibling;
    });
  };
  renderAll(props.each.get());
  props.each.subscribe(renderAll);
  return frag;
}
function normalizeChildrenToRenderer(children) {
  if (typeof children === "function") {
    return children;
  }
  if (Array.isArray(children)) {
    const fn = children.find((c) => typeof c === "function");
    if (fn)
      return fn;
    if (children.length === 1) {
      const v = children[0];
      return () => coerceToNode(v);
    }
  }
  return () => document.createComment("repeat-item");
}
function coerceToNode(v) {
  if (v instanceof Node)
    return v.cloneNode(true);
  if (v == null || v === false)
    return document.createComment("empty");
  return document.createTextNode(String(v));
}
// src/styles.module.css
var styles_module_default = {
  row: "row_rq_3Wg",
  todo: "todo_rq_3Wg",
  rm: "rm_rq_3Wg",
  button: "button_rq_3Wg",
  primary: "primary_rq_3Wg",
  secondary: "secondary_rq_3Wg"
};

// src/client.ts
var todos = createSignal([]);
var name = createSignal("");
var primary = createSignal(true);
var nextId = 1;
var btnClasses = createSignal([
  styles_module_default.button,
  primary.get() ? styles_module_default.primary : styles_module_default.secondary
]);
primary.subscribe((on) => {
  btnClasses.set([styles_module_default.button, on ? styles_module_default.primary : styles_module_default.secondary]);
});
function add() {
  const text = name.get().trim();
  if (!text)
    return;
  todos.set([...todos.get(), { id: nextId++, text }]);
  name.set("");
}
function remove(id) {
  todos.set(todos.get().filter((t2) => t2.id !== id));
}
function App() {
  return html`
    <section>
      <div class=${styles_module_default.row}>
        <label>
          name:
          <input
            value=${name}
            onInput=${(e) => name.set(e.target.value)}
          />
        </label>
        <button onClick=${add}>adicionar</button>
        <button onClick=${() => todos.set([])}>limpar</button>
      </div>

      <div class=${styles_module_default.row}>
        <button class=${btnClasses} onClick=${() => primary.set(!primary.get())}>
          toggle primary
        </button>
      </div>

      <ul class=${styles_module_default.row}>
        <${Repeat} each=${todos} key=${(t2) => t2.id}>
          ${(t2) => html`
            <li class=${styles_module_default.todo}>
              <span>${t2.text}</span>
              <button class=${styles_module_default.rm} onClick=${() => remove(t2.id)}>x</button>
            </li>
          `}
        </${Repeat}>
      </ul>
    </section>
  `;
}
render(document.getElementById("app"), html`<${App} />`);

//# debugId=6F456CA11D764BF064756E2164756E21
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vLi4vbm9kZV9tb2R1bGVzL2h0bS9kaXN0L2h0bS5tb2R1bGUuanMiLCAiLi4vLi4vLi4vcGFja2FnZXMvc2xhc2gvc3JjL2h5cGVyLnRzIiwgIi4uLy4uLy4uL3BhY2thZ2VzL3NsYXNoL3NyYy9zaWduYWxzLnRzIiwgIi4uLy4uLy4uL3BhY2thZ2VzL3NsYXNoL3NyYy9jb21wb25lbnRzLnRzIiwgIi4uL3NyYy9jbGllbnQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbCiAgICAidmFyIG49ZnVuY3Rpb24odCxzLHIsZSl7dmFyIHU7c1swXT0wO2Zvcih2YXIgaD0xO2g8cy5sZW5ndGg7aCsrKXt2YXIgcD1zW2grK10sYT1zW2hdPyhzWzBdfD1wPzE6MixyW3NbaCsrXV0pOnNbKytoXTszPT09cD9lWzBdPWE6ND09PXA/ZVsxXT1PYmplY3QuYXNzaWduKGVbMV18fHt9LGEpOjU9PT1wPyhlWzFdPWVbMV18fHt9KVtzWysraF1dPWE6Nj09PXA/ZVsxXVtzWysraF1dKz1hK1wiXCI6cD8odT10LmFwcGx5KGEsbih0LGEscixbXCJcIixudWxsXSkpLGUucHVzaCh1KSxhWzBdP3NbMF18PTI6KHNbaC0yXT0wLHNbaF09dSkpOmUucHVzaChhKX1yZXR1cm4gZX0sdD1uZXcgTWFwO2V4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uKHMpe3ZhciByPXQuZ2V0KHRoaXMpO3JldHVybiByfHwocj1uZXcgTWFwLHQuc2V0KHRoaXMscikpLChyPW4odGhpcyxyLmdldChzKXx8KHIuc2V0KHMscj1mdW5jdGlvbihuKXtmb3IodmFyIHQscyxyPTEsZT1cIlwiLHU9XCJcIixoPVswXSxwPWZ1bmN0aW9uKG4pezE9PT1yJiYobnx8KGU9ZS5yZXBsYWNlKC9eXFxzKlxcblxccyp8XFxzKlxcblxccyokL2csXCJcIikpKT9oLnB1c2goMCxuLGUpOjM9PT1yJiYobnx8ZSk/KGgucHVzaCgzLG4sZSkscj0yKToyPT09ciYmXCIuLi5cIj09PWUmJm4/aC5wdXNoKDQsbiwwKToyPT09ciYmZSYmIW4/aC5wdXNoKDUsMCwhMCxlKTpyPj01JiYoKGV8fCFuJiY1PT09cikmJihoLnB1c2gociwwLGUscykscj02KSxuJiYoaC5wdXNoKHIsbiwwLHMpLHI9NikpLGU9XCJcIn0sYT0wO2E8bi5sZW5ndGg7YSsrKXthJiYoMT09PXImJnAoKSxwKGEpKTtmb3IodmFyIGw9MDtsPG5bYV0ubGVuZ3RoO2wrKyl0PW5bYV1bbF0sMT09PXI/XCI8XCI9PT10PyhwKCksaD1baF0scj0zKTplKz10OjQ9PT1yP1wiLS1cIj09PWUmJlwiPlwiPT09dD8ocj0xLGU9XCJcIik6ZT10K2VbMF06dT90PT09dT91PVwiXCI6ZSs9dDonXCInPT09dHx8XCInXCI9PT10P3U9dDpcIj5cIj09PXQ/KHAoKSxyPTEpOnImJihcIj1cIj09PXQ/KHI9NSxzPWUsZT1cIlwiKTpcIi9cIj09PXQmJihyPDV8fFwiPlwiPT09blthXVtsKzFdKT8ocCgpLDM9PT1yJiYoaD1oWzBdKSxyPWgsKGg9aFswXSkucHVzaCgyLDAscikscj0wKTpcIiBcIj09PXR8fFwiXFx0XCI9PT10fHxcIlxcblwiPT09dHx8XCJcXHJcIj09PXQ/KHAoKSxyPTIpOmUrPXQpLDM9PT1yJiZcIiEtLVwiPT09ZSYmKHI9NCxoPWhbMF0pfXJldHVybiBwKCksaH0ocykpLHIpLGFyZ3VtZW50cyxbXSkpLmxlbmd0aD4xP3I6clswXX1cbiIsCiAgICAiLy8gaHlwZXIudHNcbmltcG9ydCBodG0gZnJvbSAnaHRtJztcbmltcG9ydCB0eXBlIHsgU2lnbmFsIH0gZnJvbSAnLi9zaWduYWxzJztcblxuXG4vLyBodG0gKyBoeXBlciAoc2VtIFZET00pIGNvbSBiaW5kcyB1bmlkaXJlY2lvbmFpcywgZXZlbnRvcyBvblgsIGNsYXNzL3N0eWxlIGF2YW7Dp2Fkb3MuXG5cbi8qKiBUaXBvcyBkZSBjaGlsZHJlbiBhY2VpdG9zIG5vIHRlbXBsYXRlIGxpdGVyYWwgKi9cbnR5cGUgQ2hpbGQgPVxuICB8IE5vZGVcbiAgfCBzdHJpbmdcbiAgfCBudW1iZXJcbiAgfCBib29sZWFuXG4gIHwgbnVsbFxuICB8IHVuZGVmaW5lZFxuICB8IFNpZ25hbDx1bmtub3duPlxuICB8IEl0ZXJhYmxlPENoaWxkPjtcblxudHlwZSBQcm9wcyA9IFJlY29yZDxzdHJpbmcsIHVua25vd24+ICYgeyBjaGlsZHJlbj86IENoaWxkW10gfTtcbmV4cG9ydCB0eXBlIENvbXBvbmVudDxQID0gUmVjb3JkPHN0cmluZywgdW5rbm93bj4+ID1cbiAgKHByb3BzOiBQICYgeyBjaGlsZHJlbj86IENoaWxkW10gfSkgPT4gQ2hpbGQ7XG5cbmNvbnN0IFNWR19OUyA9IFwiaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmdcIjtcblxuLyoqIEJpbmQgZG8gaHRtIGFvIG5vc3NvIGh5cGVyICovXG5leHBvcnQgY29uc3QgaHRtbCA9IGh0bS5iaW5kKGh5cGVyKTtcblxuLyoqIEZ1bsOnw6NvIFwiaFwiIHVzYWRhIHBlbG8gaHRtICovXG5leHBvcnQgZnVuY3Rpb24gaHlwZXIoXG4gIHR5cGU6IHN0cmluZyB8IENvbXBvbmVudCxcbiAgcmF3UHJvcHM6IFByb3BzIHwgbnVsbCxcbiAgLi4ucmF3Q2hpbGRyZW46IENoaWxkW11cbik6IE5vZGUge1xuICBjb25zdCBwcm9wczogUHJvcHMgPSByYXdQcm9wcyA/PyB7fTtcbiAgY29uc3QgY2hpbGRyZW4gPSBmbGF0dGVuQ2hpbGRyZW4ocmF3Q2hpbGRyZW4pO1xuXG4gIC8vIENvbXBvbmVudGUtZnVuw6fDo29cbiAgaWYgKHR5cGVvZiB0eXBlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICByZXR1cm4gdG9Ob2RlKHR5cGUoeyAuLi5wcm9wcywgY2hpbGRyZW4gfSkpO1xuICB9XG5cbiAgLy8gRWxlbWVudG8gbmF0aXZvXG4gIGNvbnN0IGlzU3ZnID0gdHlwZSA9PT0gXCJzdmdcIiB8fCAocHJvcHMgJiYgcHJvcHNbXCJpc1N2Z1wiXSA9PT0gdHJ1ZSk7XG4gIGNvbnN0IGVsID0gaXNTdmdcbiAgICA/IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUyhTVkdfTlMsIHR5cGUgYXMgc3RyaW5nKVxuICAgIDogZG9jdW1lbnQuY3JlYXRlRWxlbWVudCh0eXBlIGFzIHN0cmluZyk7XG5cbiAgLy8gQXRyaWJ1acOnw6NvIGRlIHByb3BzXG4gIGZvciAoY29uc3QgW2tleSwgdmFsXSBvZiBPYmplY3QuZW50cmllcyhwcm9wcykpIHtcbiAgICBpZiAoa2V5ID09PSBcImNoaWxkcmVuXCIgfHwga2V5ID09PSBcImlzU3ZnXCIpIGNvbnRpbnVlO1xuXG4gICAgLy8gRXZlbnRvczogb25DbGljayAtPiBcImNsaWNrXCIsIG9uS2V5VXAgLT4gXCJrZXl1cFwiXG4gICAgaWYgKGlzRXZlbnRQcm9wKGtleSkgJiYgdHlwZW9mIHZhbCA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKGV2ZW50TmFtZShrZXkpLCB2YWwgYXMgRXZlbnRMaXN0ZW5lcik7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICAvLyBzdHlsZTogb2JqZXRvL2FycmF5L3NpbmFsXG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoaXNTaWduYWwodmFsKSkge1xuICAgICAgICBjb25zdCBzID0gdmFsIGFzIFNpZ25hbDx1bmtub3duPjtcbiAgICAgICAgY29uc3QgYXBwbHkgPSAodjogdW5rbm93bikgPT4gYXBwbHlTdHlsZShlbCBhcyBIVE1MRWxlbWVudCwgdik7XG4gICAgICAgIGFwcGx5KHMuZ2V0KCkpOyBzLnN1YnNjcmliZShhcHBseSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhcHBseVN0eWxlKGVsIGFzIEhUTUxFbGVtZW50LCB2YWwpO1xuICAgICAgfVxuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgLy8gY2xhc3MvY2xhc3NOYW1lOiBzdHJpbmcgfCBzdHJpbmdbXSB8IFNldDxzdHJpbmc+IHwgUmVjb3JkPHN0cmluZyxib29sZWFuPiB8IFNpZ25hbDwuLi4+XG4gICAgaWYgKGtleSA9PT0gXCJjbGFzc1wiIHx8IGtleSA9PT0gXCJjbGFzc05hbWVcIikge1xuICAgICAgaWYgKGlzU2lnbmFsKHZhbCkpIHtcbiAgICAgICAgY29uc3QgcyA9IHZhbCBhcyBTaWduYWw8dW5rbm93bj47XG4gICAgICAgIGNvbnN0IGFwcGx5ID0gKHY6IHVua25vd24pID0+IGVsLnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIG5vcm1hbGl6ZUNsYXNzKHYpKTtcbiAgICAgICAgYXBwbHkocy5nZXQoKSk7IHMuc3Vic2NyaWJlKGFwcGx5KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVsLnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIG5vcm1hbGl6ZUNsYXNzKHZhbCkpO1xuICAgICAgfVxuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgLy8gU2lnbmFsIGVtIHByb3AgLT4gYXR1YWxpemEgcHJvcHJpZWRhZGUvYXRyaWJ1dG8gcXVhbmRvIG11ZGFyXG4gICAgaWYgKGlzU2lnbmFsKHZhbCkpIHtcbiAgICAgIGJpbmRTaWduYWxUb1Byb3AoZWwsIGtleSwgdmFsIGFzIFNpZ25hbDx1bmtub3duPik7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICAvLyBCb29sZWFub3MgdmlyYW0gYXRyaWJ1dG9zIGJvb2xlYW5vc1xuICAgIGlmICh0eXBlb2YgdmFsID09PSBcImJvb2xlYW5cIikge1xuICAgICAgaWYgKHZhbCkgZWwuc2V0QXR0cmlidXRlKGtleSwgXCJcIik7XG4gICAgICBlbHNlIGVsLnJlbW92ZUF0dHJpYnV0ZShrZXkpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgLy8gRmFsbGJhY2s6IHByb3ByaWVkYWRlIHNlIGV4aXN0aXI7IHNlbsOjbyBhdHJpYnV0b1xuICAgIGlmIChrZXkgaW4gKGVsIGFzIGFueSkpIHtcbiAgICAgIChlbCBhcyBhbnkpW2tleV0gPSB2YWwgYXMgYW55O1xuICAgIH0gZWxzZSB7XG4gICAgICBlbC5zZXRBdHRyaWJ1dGUoa2V5LCBTdHJpbmcodmFsKSk7XG4gICAgfVxuICB9XG5cbiAgLy8gQ2hpbGRyZW5cbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikgYXBwZW5kQ2hpbGQoZWwsIGNoaWxkKTtcblxuICByZXR1cm4gZWw7XG59XG5cbi8qKiBNb250YWdlbSByYWl6ICh1bWEgdmV6KSDigJQgZGlmZnMgdsOqbSBkb3Mgc2luYWlzIGxpZ2Fkb3MgYW9zIG7Ds3MgKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXIodGFyZ2V0OiBFbGVtZW50LCB0cmVlOiBDaGlsZCk6IHZvaWQge1xuICB0YXJnZXQucmVwbGFjZUNoaWxkcmVuKHRvTm9kZSh0cmVlKSk7XG59XG5cbi8qID09PT09PT09PT09PT09PT09PT09PSBIZWxwZXJzID09PT09PT09PT09PT09PT09PT09PSAqL1xuXG5mdW5jdGlvbiBpc1NpZ25hbCh4OiB1bmtub3duKTogeCBpcyBTaWduYWw8dW5rbm93bj4ge1xuICByZXR1cm4gISF4ICYmIHR5cGVvZiB4ID09PSBcIm9iamVjdFwiXG4gICAgJiYgXCJnZXRcIiBpbiAoeCBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAmJiBcInNldFwiIGluICh4IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KTtcbn1cblxudHlwZSBNYXliZUl0ZXJhYmxlID0geyBbU3ltYm9sLml0ZXJhdG9yXT86ICgpID0+IEl0ZXJhdG9yPHVua25vd24+IH07XG5cbmZ1bmN0aW9uIGlzSXRlcmFibGUoeDogdW5rbm93bik6IHggaXMgSXRlcmFibGU8dW5rbm93bj4ge1xuICByZXR1cm4geCAhPSBudWxsXG4gICAgJiYgdHlwZW9mIHggPT09IFwib2JqZWN0XCJcbiAgICAmJiB0eXBlb2YgKHggYXMgTWF5YmVJdGVyYWJsZSlbU3ltYm9sLml0ZXJhdG9yXSA9PT0gXCJmdW5jdGlvblwiO1xufVxuXG5mdW5jdGlvbiBpc1BsYWluT2JqZWN0KHg6IHVua25vd24pOiB4IGlzIFJlY29yZDxzdHJpbmcsIHVua25vd24+IHtcbiAgcmV0dXJuICEheCAmJiBPYmplY3QuZ2V0UHJvdG90eXBlT2YoeCkgPT09IE9iamVjdC5wcm90b3R5cGU7XG59XG5cbmZ1bmN0aW9uIGlzRXZlbnRQcm9wKGs6IHN0cmluZykge1xuICByZXR1cm4gL15vbltBLVpdLy50ZXN0KGspO1xufVxuZnVuY3Rpb24gZXZlbnROYW1lKGs6IHN0cmluZykge1xuICByZXR1cm4gay5zbGljZSgyKS50b0xvd2VyQ2FzZSgpOyAvLyBvbkNsaWNrIC0+IFwiY2xpY2tcIlxufVxuXG4vKiogY2xhc3M6IGFjZWl0YSBzdHJpbmcgfCBzdHJpbmdbXSB8IFNldDxzdHJpbmc+IHwgUmVjb3JkPHN0cmluZywgYm9vbGVhbj4gfCBTaWduYWw8Li4uPiAqL1xuZnVuY3Rpb24gbm9ybWFsaXplQ2xhc3ModjogdW5rbm93bik6IHN0cmluZyB7XG4gIGlmICghdikgcmV0dXJuIFwiXCI7XG4gIGlmICh0eXBlb2YgdiA9PT0gXCJzdHJpbmdcIikgcmV0dXJuIHY7XG4gIGlmIChBcnJheS5pc0FycmF5KHYpKSByZXR1cm4gdi5maWx0ZXIoQm9vbGVhbikubWFwKFN0cmluZykuam9pbihcIiBcIik7XG4gIGlmICh2IGluc3RhbmNlb2YgU2V0KSByZXR1cm4gQXJyYXkuZnJvbSh2KS5tYXAoU3RyaW5nKS5qb2luKFwiIFwiKTtcbiAgaWYgKGlzUGxhaW5PYmplY3QodikpIHtcbiAgICBjb25zdCBvdXQ6IHN0cmluZ1tdID0gW107XG4gICAgZm9yIChjb25zdCBbaywgb25dIG9mIE9iamVjdC5lbnRyaWVzKHYpKSBpZiAob24pIG91dC5wdXNoKGspO1xuICAgIHJldHVybiBvdXQuam9pbihcIiBcIik7XG4gIH1cbiAgcmV0dXJuIFN0cmluZyh2KTtcbn1cblxuLyoqIHN0eWxlOiBhY2VpdGEgb2JqZXRvLCBhcnJheSBkZSBvYmpldG9zLCBvdSBTaWduYWwgZGlzc28uIE7Dum1lcm9zIHZpcmFtIFwicHhcIi4gKi9cbmZ1bmN0aW9uIGFwcGx5U3R5bGUobm9kZTogSFRNTEVsZW1lbnQsIHY6IHVua25vd24pIHtcbiAgY29uc3Qgc3R5bGVzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID1cbiAgICBBcnJheS5pc0FycmF5KHYpXG4gICAgICA/IE9iamVjdC5hc3NpZ24oe30sIC4uLih2IGFzIEFycmF5PFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4+KSlcbiAgICAgIDogKGlzUGxhaW5PYmplY3QodikgPyAodiBhcyBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+KSA6IHt9KTtcblxuICBmb3IgKGNvbnN0IFtrLCB2YWxdIG9mIE9iamVjdC5lbnRyaWVzKHN0eWxlcykpIHtcbiAgICBjb25zdCBjc3NWYWwgPSB0eXBlb2YgdmFsID09PSBcIm51bWJlclwiID8gYCR7dmFsfXB4YCA6IFN0cmluZyh2YWwpO1xuICAgIG5vZGUuc3R5bGUuc2V0UHJvcGVydHkoaywgY3NzVmFsKTtcbiAgfVxufVxuXG4vKiogUHJvcCByZWF0aXZhIChTaWduYWwgZW0gcHJvcCkgKi9cbmZ1bmN0aW9uIGJpbmRTaWduYWxUb1Byb3AoZWw6IEVsZW1lbnQsIGtleTogc3RyaW5nLCBzaWc6IFNpZ25hbDx1bmtub3duPikge1xuICBjb25zdCBhcHBseSA9ICh2OiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGtleSA9PT0gXCJ0ZXh0Q29udGVudFwiKSB7XG4gICAgICBlbC50ZXh0Q29udGVudCA9IHYgPT0gbnVsbCA/IFwiXCIgOiBTdHJpbmcodik7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwiY2xhc3NcIiB8fCBrZXkgPT09IFwiY2xhc3NOYW1lXCIpIHtcbiAgICAgIGVsLnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIG5vcm1hbGl6ZUNsYXNzKHYpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGtleSBpbiAoZWwgYXMgYW55KSkge1xuICAgICAgKGVsIGFzIGFueSlba2V5XSA9IHYgYXMgYW55O1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodiA9PSBudWxsKSBlbC5yZW1vdmVBdHRyaWJ1dGUoa2V5KTtcbiAgICAgIGVsc2UgZWwuc2V0QXR0cmlidXRlKGtleSwgU3RyaW5nKHYpKTtcbiAgICB9XG4gIH07XG4gIGFwcGx5KHNpZy5nZXQoKSk7XG4gIHNpZy5zdWJzY3JpYmUoYXBwbHkpO1xufVxuXG4vKiogQXBwZW5kIGRlIGZpbGhvczogc3Vwb3J0YSBTaWduYWwgZW0gY2hpbGRyZW4gKFRleHROb2RlIHJlYXRpdm8pICovXG5mdW5jdGlvbiBhcHBlbmRDaGlsZChwYXJlbnQ6IEVsZW1lbnQsIGNoaWxkOiBDaGlsZCkge1xuICBpZiAoY2hpbGQgPT0gbnVsbCB8fCBjaGlsZCA9PT0gZmFsc2UpIHJldHVybjtcblxuICBpZiAoaXNTaWduYWwoY2hpbGQpKSB7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKFwiXCIpO1xuICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0ZXh0KTtcbiAgICBjb25zdCBzID0gY2hpbGQgYXMgU2lnbmFsPHVua25vd24+O1xuICAgIGNvbnN0IGFwcGx5ID0gKHY6IHVua25vd24pID0+IHsgdGV4dC5kYXRhID0gdiA9PSBudWxsID8gXCJcIiA6IFN0cmluZyh2KTsgfTtcbiAgICBhcHBseShzLmdldCgpKTsgcy5zdWJzY3JpYmUoYXBwbHkpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChjaGlsZCBpbnN0YW5jZW9mIE5vZGUpIHtcbiAgICBwYXJlbnQuYXBwZW5kQ2hpbGQoY2hpbGQpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChpc0l0ZXJhYmxlKGNoaWxkKSkge1xuICAgIGZvciAoY29uc3QgYyBvZiBjaGlsZCBhcyBJdGVyYWJsZTxDaGlsZD4pIGFwcGVuZENoaWxkKHBhcmVudCwgYyk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgcGFyZW50LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKFN0cmluZyhjaGlsZCkpKTtcbn1cblxuLyoqIENvbnZlcnRlIHF1YWxxdWVyIENoaWxkIGVtIE5vZGUgKHBhcmEgcmVuZGVyIGluaWNpYWwpICovXG5mdW5jdGlvbiB0b05vZGUoeDogQ2hpbGQpOiBOb2RlIHtcbiAgaWYgKHggaW5zdGFuY2VvZiBOb2RlKSByZXR1cm4geDtcbiAgaWYgKGlzU2lnbmFsKHgpKSB7XG4gICAgY29uc3QgdCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKFwiXCIpO1xuICAgIGNvbnN0IHMgPSB4IGFzIFNpZ25hbDx1bmtub3duPjtcbiAgICB0LmRhdGEgPSBzLmdldCgpID09IG51bGwgPyBcIlwiIDogU3RyaW5nKHMuZ2V0KCkpO1xuICAgIHMuc3Vic2NyaWJlKCh2KSA9PiB7IHQuZGF0YSA9IHYgPT0gbnVsbCA/IFwiXCIgOiBTdHJpbmcodik7IH0pO1xuICAgIHJldHVybiB0O1xuICB9XG4gIGlmIChpc0l0ZXJhYmxlKHgpKSB7XG4gICAgY29uc3QgZnJhZyA9IGRvY3VtZW50LmNyZWF0ZURvY3VtZW50RnJhZ21lbnQoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgeCBhcyBJdGVyYWJsZTxDaGlsZD4pIGZyYWcuYXBwZW5kQ2hpbGQodG9Ob2RlKGMpKTtcbiAgICByZXR1cm4gZnJhZztcbiAgfVxuICByZXR1cm4gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoU3RyaW5nKHggPz8gXCJcIikpO1xufVxuXG4vKiogQWNoYXRhIGZpbGhvcyAoZXZpdGEgZXJybyBcIkNhbm5vdCBmaW5kIG5hbWUgJ2ZsYXQnXCIpICovXG5mdW5jdGlvbiBmbGF0dGVuQ2hpbGRyZW4obGlzdDogQ2hpbGRbXSk6IENoaWxkW10ge1xuICBjb25zdCBvdXQ6IENoaWxkW10gPSBbXTtcbiAgKGZ1bmN0aW9uIHJlYyhhOiBDaGlsZFtdKSB7XG4gICAgZm9yIChjb25zdCB4IG9mIGEpIHtcbiAgICAgIGlmICh4ID09IG51bGwgfHwgeCA9PT0gZmFsc2UpIGNvbnRpbnVlO1xuICAgICAgaWYgKGlzSXRlcmFibGUoeCkgJiYgISh4IGluc3RhbmNlb2YgTm9kZSkpIHJlYyhBcnJheS5mcm9tKHggYXMgSXRlcmFibGU8Q2hpbGQ+KSBhcyBDaGlsZFtdKTtcbiAgICAgIGVsc2Ugb3V0LnB1c2goeCk7XG4gICAgfVxuICB9KShsaXN0KTtcbiAgcmV0dXJuIG91dDtcbn1cblxuIiwKICAgICIvLyBzaWduYWxzLnRzXG5leHBvcnQgaW50ZXJmYWNlIFNpZ25hbDxUPiB7XG4gIGdldCgpOiBUO1xuICBzZXQodjogVCk6IHZvaWQ7XG4gIHN1YnNjcmliZShmbjogKHY6IFQpID0+IHZvaWQpOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlU2lnbmFsPFQ+KGluaXRpYWw6IFQpOiBTaWduYWw8VD4ge1xuICBsZXQgdmFsdWUgPSBpbml0aWFsO1xuICBjb25zdCBzdWJzID0gbmV3IFNldDwodjogVCkgPT4gdm9pZD4oKTtcbiAgcmV0dXJuIHtcbiAgICBnZXQ6ICgpID0+IHZhbHVlLFxuICAgIHNldDogKHYpID0+IHtcbiAgICAgIGlmIChPYmplY3QuaXModiwgdmFsdWUpKSByZXR1cm47XG4gICAgICB2YWx1ZSA9IHY7XG4gICAgICBzdWJzLmZvckVhY2goKGZuKSA9PiBmbih2YWx1ZSkpO1xuICAgIH0sXG4gICAgc3Vic2NyaWJlOiAoZm4pID0+IHtcbiAgICAgIHN1YnMuYWRkKGZuKTtcbiAgICAgIHJldHVybiAoKSA9PiBzdWJzLmRlbGV0ZShmbik7XG4gICAgfSxcbiAgfTtcbn1cblxuLy8gZGVyaXZhZG8gc2ltcGxlcyAocmVjYWxjdWxhIHF1YW5kbyB2b2PDqiDigJxwaW5nYeKAnSBtYW51YWxtZW50ZSk6XG5leHBvcnQgZnVuY3Rpb24gZGVyaXZlZDxUPihjYWxjOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgY29uc3QgcyA9IGNyZWF0ZVNpZ25hbChjYWxjKCkpO1xuICAvLyBleHDDtWUgc2V0IHPDsyBwYXJhIGZvcsOnYSBleHRlcm5hIChvcGNpb25hbClcbiAgcmV0dXJuIHtcbiAgICBnZXQ6IHMuZ2V0LFxuICAgIHNldDogKHY6IFQpID0+IHMuc2V0KHYpLFxuICAgIHN1YnNjcmliZTogcy5zdWJzY3JpYmUsXG4gIH07XG59XG5cbiIsCiAgICAiaW1wb3J0IHR5cGUgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxzXCI7XG5cbi8qKlxuICogUmVwZWF0IGtleWVkOiB1c2EgdW0gYW5jaG9yIGUgZ2VyZW5jaWEgbsOzcyBwb3IgY2hhdmUuXG4gKiBBY2VpdGEgY2hpbGRyZW4gcGFzc2FkbyBwZWxvIGh0bSBjb21vIGFycmF5OyBlc2NvbGhlIGEgMcKqIGZ1bsOnw6NvIGRvIGFycmF5LlxuICovXG5leHBvcnQgZnVuY3Rpb24gUmVwZWF0PFQsIEs+KHByb3BzOiB7XG4gIGVhY2g6IFNpZ25hbDxUW10+O1xuICBrZXk6IChpdGVtOiBULCBpZHg6IG51bWJlcikgPT4gSztcbiAgLy8gaHRtIHBhc3NhIGNoaWxkcmVuIGNvbW8gYXJyYXk7IGFxdWkgdGlwYW1vcyBjb21vIHVua25vd24gZSBub3JtYWxpemFtb3NcbiAgY2hpbGRyZW4/OiB1bmtub3duO1xufSkge1xuICBjb25zdCBhbmNob3IgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwicmVwZWF0XCIpO1xuICBjb25zdCBmcmFnID0gZG9jdW1lbnQuY3JlYXRlRG9jdW1lbnRGcmFnbWVudCgpO1xuICBmcmFnLmFwcGVuZENoaWxkKGFuY2hvcik7XG5cbiAgLy8gLS0tIG5vcm1hbGl6YSBjaGlsZHJlbiAtPiByZW5kZXJlcihpdGVtLCBpZHgpOiBOb2RlXG4gIGNvbnN0IHJlbmRlcmVyID0gbm9ybWFsaXplQ2hpbGRyZW5Ub1JlbmRlcmVyPFQ+KHByb3BzLmNoaWxkcmVuKTtcblxuICBjb25zdCBieUtleSA9IG5ldyBNYXA8SywgTm9kZT4oKTtcblxuICBjb25zdCByZW5kZXJBbGwgPSAoYXJyOiBUW10pID0+IHtcbiAgICBjb25zdCBwYXJlbnQgPSBhbmNob3IucGFyZW50Tm9kZSBhcyBQYXJlbnROb2RlIHwgbnVsbDtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbmV4dDogTm9kZVtdID0gW107XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8Sz4oKTtcblxuICAgIGFyci5mb3JFYWNoKChpdGVtLCBpKSA9PiB7XG4gICAgICBjb25zdCBrID0gcHJvcHMua2V5KGl0ZW0sIGkpO1xuICAgICAgc2Vlbi5hZGQoayk7XG5cbiAgICAgIGxldCBuID0gYnlLZXkuZ2V0KGspO1xuICAgICAgaWYgKCFuKSB7XG4gICAgICAgIG4gPSByZW5kZXJlcihpdGVtLCBpKTtcbiAgICAgICAgYnlLZXkuc2V0KGssIG4pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gc2UgbyByZW5kZXJlciByZS1yZW5kZXJpemEgY29udGXDumRvIHRleHR1YWwvYXRyaWJ1dG9zIGludGVybmFtZW50ZSxcbiAgICAgICAgLy8gbsOjbyBwcmVjaXNhbW9zIHRyb2NhciBvIG7DszsgbWFzIHNlIHZvY8OqIHF1aXNlciBwZXJtaXRpciDigJxyZXBsYWNl4oCdOlxuICAgICAgICAvLyBjb25zdCBmcmVzaCA9IHJlbmRlcmVyKGl0ZW0sIGkpO1xuICAgICAgICAvLyBpZiAoZnJlc2ggIT09IG4pIHsgbi5yZXBsYWNlV2l0aChmcmVzaCk7IGJ5S2V5LnNldChrLCBmcmVzaCk7IG4gPSBmcmVzaDsgfVxuICAgICAgICAvLyBQYXJhIGFnb3JhLCBtYW50ZW1vcyBvIE5vZGUgZSBzw7MgYXR1YWxpemFtb3MgcG9yIGRlbnRybywgc2UgbyByZW5kZXJlciBmaXplciBpc3NvLlxuICAgICAgfVxuXG4gICAgICBuZXh0LnB1c2gobik7XG4gICAgfSk7XG5cbiAgICAvLyByZW1vdmUgbsOzcyBhdXNlbnRlc1xuICAgIGZvciAoY29uc3QgW2ssIG5dIG9mIGJ5S2V5KSB7XG4gICAgICBpZiAoIXNlZW4uaGFzKGspKSB7XG4gICAgICAgIGJ5S2V5LmRlbGV0ZShrKTtcbiAgICAgICAgbi5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZChuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBhcGxpY2Egb3JkZW0gY29tIG3DrW5pbW8gZGUgbW92aW1lbnRvc1xuICAgIGxldCBwdHI6IENoaWxkTm9kZSB8IG51bGwgPSBhbmNob3IubmV4dFNpYmxpbmc7XG4gICAgbmV4dC5mb3JFYWNoKChuKSA9PiB7XG4gICAgICBpZiAobiAhPT0gcHRyKSBwYXJlbnQuaW5zZXJ0QmVmb3JlKG4sIHB0cik7XG4gICAgICBwdHIgPSBuLm5leHRTaWJsaW5nO1xuICAgIH0pO1xuICB9O1xuXG4gIHJlbmRlckFsbChwcm9wcy5lYWNoLmdldCgpKTtcbiAgcHJvcHMuZWFjaC5zdWJzY3JpYmUocmVuZGVyQWxsKTtcblxuICByZXR1cm4gZnJhZztcbn1cblxuZnVuY3Rpb24gbm9ybWFsaXplQ2hpbGRyZW5Ub1JlbmRlcmVyPFQ+KFxuICBjaGlsZHJlbjogdW5rbm93blxuKTogKGl0ZW06IFQsIGlkeDogbnVtYmVyKSA9PiBOb2RlIHtcbiAgLy8gY2FzbyAxOiBqw6Egw6kgZnVuw6fDo29cbiAgaWYgKHR5cGVvZiBjaGlsZHJlbiA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcmV0dXJuIGNoaWxkcmVuIGFzIChpdGVtOiBULCBpZHg6IG51bWJlcikgPT4gTm9kZTtcbiAgfVxuXG4gIC8vIGNhc28gMjogYXJyYXkgdmluZG8gZG8gaHRtOyBhY2hlIGEgcHJpbWVpcmEgZnVuw6fDo29cbiAgaWYgKEFycmF5LmlzQXJyYXkoY2hpbGRyZW4pKSB7XG4gICAgY29uc3QgZm4gPSBjaGlsZHJlbi5maW5kKChjKSA9PiB0eXBlb2YgYyA9PT0gXCJmdW5jdGlvblwiKTtcbiAgICBpZiAoZm4pIHJldHVybiBmbiBhcyAoaXRlbTogVCwgaWR4OiBudW1iZXIpID0+IE5vZGU7XG5cbiAgICAvLyBzZSB2ZWlvIHVtIMO6bmljbyBOb2RlL3ZhbG9yLCByZW5kZXJpemUgZXNzZSBtZXNtbyAoY2xvbmFkbyBxdWFuZG8gcG9zc8OtdmVsKVxuICAgIGlmIChjaGlsZHJlbi5sZW5ndGggPT09IDEpIHtcbiAgICAgIGNvbnN0IHYgPSBjaGlsZHJlblswXTtcbiAgICAgIHJldHVybiAoKSA9PiBjb2VyY2VUb05vZGUodik7XG4gICAgfVxuICB9XG5cbiAgLy8gZmFsbGJhY2sgc2VndXJvICh2YXppbylcbiAgcmV0dXJuICgpID0+IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoXCJyZXBlYXQtaXRlbVwiKTtcbn1cblxuZnVuY3Rpb24gY29lcmNlVG9Ob2RlKHY6IHVua25vd24pOiBOb2RlIHtcbiAgaWYgKHYgaW5zdGFuY2VvZiBOb2RlKSByZXR1cm4gdi5jbG9uZU5vZGUodHJ1ZSk7XG4gIGlmICh2ID09IG51bGwgfHwgdiA9PT0gZmFsc2UpIHJldHVybiBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwiZW1wdHlcIik7XG4gIHJldHVybiBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShTdHJpbmcodikpO1xufVxuXG4iLAogICAgIi8vIGFwcHMvcGxheWdyb3VuZC9zcmMvY2xpZW50LnRzXG5pbXBvcnQgeyBodG1sLCByZW5kZXIsIGNyZWF0ZVNpZ25hbCwgUmVwZWF0IH0gZnJvbSBcInNsYXNoXCI7XG5pbXBvcnQgc3R5bGVzIGZyb20gXCIuL3N0eWxlcy5tb2R1bGUuY3NzXCI7XG5cbnR5cGUgVG9kbyA9IHsgaWQ6IG51bWJlcjsgdGV4dDogc3RyaW5nIH07XG5cbmNvbnN0IHRvZG9zID0gY3JlYXRlU2lnbmFsPFRvZG9bXT4oW10pO1xuY29uc3QgbmFtZSA9IGNyZWF0ZVNpZ25hbChcIlwiKTtcbmNvbnN0IHByaW1hcnkgPSBjcmVhdGVTaWduYWwodHJ1ZSk7XG5sZXQgbmV4dElkID0gMTtcblxuLy8gY2xhc3NlcyByZWF0aXZhcyBkbyBib3TDo28gKGFycmF5IGRlIHN0cmluZ3MgZXZpdGEgY29tcHV0ZWQga2V5cylcbmNvbnN0IGJ0bkNsYXNzZXMgPSBjcmVhdGVTaWduYWw8c3RyaW5nW10+KFtcbiAgc3R5bGVzLmJ1dHRvbixcbiAgcHJpbWFyeS5nZXQoKSA/IHN0eWxlcy5wcmltYXJ5IDogc3R5bGVzLnNlY29uZGFyeSxcbl0pO1xuXG4vLyBzaW5jcm9uaXphIHF1YW5kbyBvIFwicHJpbWFyeVwiIG11ZGFcbnByaW1hcnkuc3Vic2NyaWJlKChvbikgPT4ge1xuICBidG5DbGFzc2VzLnNldChbc3R5bGVzLmJ1dHRvbiwgb24gPyBzdHlsZXMucHJpbWFyeSA6IHN0eWxlcy5zZWNvbmRhcnldKTtcbn0pO1xuXG5mdW5jdGlvbiBhZGQoKSB7XG4gIGNvbnN0IHRleHQgPSBuYW1lLmdldCgpLnRyaW0oKTtcbiAgaWYgKCF0ZXh0KSByZXR1cm47XG4gIHRvZG9zLnNldChbLi4udG9kb3MuZ2V0KCksIHsgaWQ6IG5leHRJZCsrLCB0ZXh0IH1dKTtcbiAgbmFtZS5zZXQoXCJcIik7XG59XG5cbmZ1bmN0aW9uIHJlbW92ZShpZDogbnVtYmVyKSB7XG4gIHRvZG9zLnNldCh0b2Rvcy5nZXQoKS5maWx0ZXIoKHQpID0+IHQuaWQgIT09IGlkKSk7XG59XG5cbmZ1bmN0aW9uIEFwcCgpIHtcbiAgcmV0dXJuIGh0bWxgXG4gICAgPHNlY3Rpb24+XG4gICAgICA8ZGl2IGNsYXNzPSR7c3R5bGVzLnJvd30+XG4gICAgICAgIDxsYWJlbD5cbiAgICAgICAgICBuYW1lOlxuICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgdmFsdWU9JHtuYW1lfVxuICAgICAgICAgICAgb25JbnB1dD0keyhlOiBFdmVudCkgPT4gbmFtZS5zZXQoKGUudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlKX1cbiAgICAgICAgICAvPlxuICAgICAgICA8L2xhYmVsPlxuICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9JHthZGR9PmFkaWNpb25hcjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9JHsoKSA9PiB0b2Rvcy5zZXQoW10pfT5saW1wYXI8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPSR7c3R5bGVzLnJvd30+XG4gICAgICAgIDxidXR0b24gY2xhc3M9JHtidG5DbGFzc2VzfSBvbkNsaWNrPSR7KCkgPT4gcHJpbWFyeS5zZXQoIXByaW1hcnkuZ2V0KCkpfT5cbiAgICAgICAgICB0b2dnbGUgcHJpbWFyeVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8dWwgY2xhc3M9JHtzdHlsZXMucm93fT5cbiAgICAgICAgPCR7UmVwZWF0fSBlYWNoPSR7dG9kb3N9IGtleT0keyh0OiBUb2RvKSA9PiB0LmlkfT5cbiAgICAgICAgICAkeyAodDogVG9kbykgPT4gaHRtbGBcbiAgICAgICAgICAgIDxsaSBjbGFzcz0ke3N0eWxlcy50b2RvfT5cbiAgICAgICAgICAgICAgPHNwYW4+JHt0LnRleHR9PC9zcGFuPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPSR7c3R5bGVzLnJtfSBvbkNsaWNrPSR7KCkgPT4gcmVtb3ZlKHQuaWQpfT54PC9idXR0b24+XG4gICAgICAgICAgICA8L2xpPlxuICAgICAgICAgIGB9XG4gICAgICAgIDwvJHtSZXBlYXR9PlxuICAgICAgPC91bD5cbiAgICA8L3NlY3Rpb24+XG4gIGA7XG59XG5cbnJlbmRlcihkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImFwcFwiKSEsIGh0bWxgPCR7QXBwfSAvPmApO1xuXG4iCiAgXSwKICAibWFwcGluZ3MiOiAiO0FBQUEsSUFBSSxJQUFFLFFBQVEsQ0FBQyxHQUFFLEdBQUUsR0FBRSxHQUFFO0FBQUEsRUFBQyxJQUFJO0FBQUEsRUFBRSxFQUFFLEtBQUc7QUFBQSxFQUFFLFNBQVEsSUFBRSxFQUFFLElBQUUsRUFBRSxRQUFPLEtBQUk7QUFBQSxJQUFDLElBQUksSUFBRSxFQUFFLE1BQUssSUFBRSxFQUFFLE1BQUksRUFBRSxNQUFJLElBQUUsSUFBRSxHQUFFLEVBQUUsRUFBRSxTQUFPLEVBQUUsRUFBRTtBQUFBLElBQU8sTUFBSixJQUFNLEVBQUUsS0FBRyxJQUFNLE1BQUosSUFBTSxFQUFFLEtBQUcsT0FBTyxPQUFPLEVBQUUsTUFBSSxDQUFDLEdBQUUsQ0FBQyxJQUFNLE1BQUosS0FBTyxFQUFFLEtBQUcsRUFBRSxNQUFJLENBQUMsR0FBRyxFQUFFLEVBQUUsTUFBSSxJQUFNLE1BQUosSUFBTSxFQUFFLEdBQUcsRUFBRSxFQUFFLE9BQUssSUFBRSxLQUFHLEtBQUcsSUFBRSxFQUFFLE1BQU0sR0FBRSxFQUFFLEdBQUUsR0FBRSxHQUFFLENBQUMsSUFBRyxJQUFJLENBQUMsQ0FBQyxHQUFFLEVBQUUsS0FBSyxDQUFDLEdBQUUsRUFBRSxLQUFHLEVBQUUsTUFBSSxLQUFHLEVBQUUsSUFBRSxLQUFHLEdBQUUsRUFBRSxLQUFHLE1BQUksRUFBRSxLQUFLLENBQUM7QUFBQSxFQUFDO0FBQUEsRUFBQyxPQUFPO0FBQUE7QUFBN1QsSUFBZ1UsSUFBRSxJQUFJO0FBQUksU0FBTyxrQkFBZ0IsQ0FBQyxHQUFFO0FBQUEsRUFBQyxJQUFJLElBQUUsRUFBRSxJQUFJLElBQUk7QUFBQSxFQUFFLE9BQU8sTUFBSSxJQUFFLElBQUksS0FBSSxFQUFFLElBQUksTUFBSyxDQUFDLEtBQUksSUFBRSxFQUFFLE1BQUssRUFBRSxJQUFJLENBQUMsTUFBSSxFQUFFLElBQUksR0FBRSxJQUFFLFFBQVEsQ0FBQyxJQUFFO0FBQUEsSUFBQyxTQUFRLElBQUUsSUFBRSxLQUFFLEdBQUUsSUFBRSxJQUFHLElBQUUsSUFBRyxJQUFFLENBQUMsQ0FBQyxHQUFFLElBQUUsUUFBUSxDQUFDLElBQUU7QUFBQSxNQUFLLE9BQUosTUFBUSxPQUFJLElBQUUsRUFBRSxRQUFRLHdCQUF1QixFQUFFLE1BQUksRUFBRSxLQUFLLEdBQUUsSUFBRSxDQUFDLElBQU0sT0FBSixNQUFRLE1BQUcsTUFBSSxFQUFFLEtBQUssR0FBRSxJQUFFLENBQUMsR0FBRSxLQUFFLEtBQU8sT0FBSixLQUFlLE1BQVIsU0FBVyxLQUFFLEVBQUUsS0FBSyxHQUFFLElBQUUsQ0FBQyxJQUFNLE9BQUosS0FBTyxNQUFJLEtBQUUsRUFBRSxLQUFLLEdBQUUsR0FBRSxNQUFHLENBQUMsSUFBRSxNQUFHLE9BQUssTUFBSSxNQUFPLE9BQUosT0FBUyxFQUFFLEtBQUssSUFBRSxHQUFFLEdBQUUsRUFBQyxHQUFFLEtBQUUsSUFBRyxPQUFJLEVBQUUsS0FBSyxJQUFFLElBQUUsR0FBRSxFQUFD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LEtBQUssUUFBUSxNQUFNO0FBQUEsSUFBTyxPQUFPLFNBQVMsY0FBYyxPQUFPO0FBQUEsRUFDbkUsT0FBTyxTQUFTLGVBQWUsT0FBTyxDQUFDLENBQUM7QUFBQTs7Ozs7Ozs7Ozs7O0FDMUYxQyxJQUFNLFFBQVEsYUFBcUIsQ0FBQyxDQUFDO0FBQ3JDLElBQU0sT0FBTyxhQUFhLEVBQUU7QUFDNUIsSUFBTSxVQUFVLGFBQWEsSUFBSTtBQUNqQyxJQUFJLFNBQVM7QUFHYixJQUFNLGFBQWEsYUFBdUI7QUFBQSxFQUN4QyxzQkFBTztBQUFBLEVBQ1AsUUFBUSxJQUFJLElBQUksc0JBQU8sVUFBVSxzQkFBTztBQUMxQyxDQUFDO0FBR0QsUUFBUSxVQUFVLENBQUMsT0FBTztBQUFBLEVBQ3hCLFdBQVcsSUFBSSxDQUFDLHNCQUFPLFFBQVEsS0FBSyxzQkFBTyxVQUFVLHNCQUFPLFNBQVMsQ0FBQztBQUFBLENBQ3ZFO0FBRUQsU0FBUyxHQUFHLEdBQUc7QUFBQSxFQUNiLE1BQU0sT0FBTyxLQUFLLElBQUksRUFBRSxLQUFLO0FBQUEsRUFDN0IsS0FBSztBQUFBLElBQU07QUFBQSxFQUNYLE1BQU0sSUFBSSxDQUFDLEdBQUcsTUFBTSxJQUFJLEdBQUcsRUFBRSxJQUFJLFVBQVUsS0FBSyxDQUFDLENBQUM7QUFBQSxFQUNsRCxLQUFLLElBQUksRUFBRTtBQUFBO0FBR2IsU0FBUyxNQUFNLENBQUMsSUFBWTtBQUFBLEVBQzFCLE1BQU0sSUFBSSxNQUFNLElBQUksRUFBRSxPQUFPLENBQUMsT0FBTSxHQUFFLE9BQU8sRUFBRSxDQUFDO0FBQUE7QUFHbEQsU0FBUyxHQUFHLEdBQUc7QUFBQSxFQUNiLE9BQU87QUFBQTtBQUFBLG1CQUVVLHNCQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUEsb0JBSU47QUFBQSxzQkFDRSxDQUFDLE1BQWEsS0FBSyxJQUFLLEVBQUUsT0FBNEIsS0FBSztBQUFBO0FBQUE7QUFBQSwwQkFHdkQ7QUFBQSwwQkFDQSxNQUFNLE1BQU0sSUFBSSxDQUFDLENBQUM7QUFBQTtBQUFBO0FBQUEsbUJBR3pCLHNCQUFPO0FBQUEsd0JBQ0Ysc0JBQXNCLE1BQU0sUUFBUSxLQUFLLFFBQVEsSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxrQkFLNUQsc0JBQU87QUFBQSxXQUNkLGVBQWUsYUFBYSxDQUFDLE9BQVksR0FBRTtBQUFBLFlBQ3pDLENBQUMsT0FBWTtBQUFBLHdCQUNGLHNCQUFPO0FBQUEsc0JBQ1QsR0FBRTtBQUFBLDhCQUNNLHNCQUFPLGNBQWMsTUFBTSxPQUFPLEdBQUUsRUFBRTtBQUFBO0FBQUE7QUFBQSxZQUd4RDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBTVosT0FBTyxTQUFTLGVBQWUsS0FBSyxHQUFJLFFBQVEsUUFBUTsiLAogICJkZWJ1Z0lkIjogIjZGNDU2Q0ExMUQ3NjRCRjA2NDc1NkUyMTY0NzU2RTIxIiwKICAibmFtZXMiOiBbXQp9
