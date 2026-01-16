// apps/playground/src/client.ts
import { html, render, createSignal } from "slash";
import styles from "./styles.module.css";

// Logs úteis apenas em desenvolvimento
if (__DEV__) {
  console.log("[DEV] App iniciando em modo desenvolvimento");
  console.log("[DEV] Ambiente:", process.env.NODE_ENV);
}

type Todo = { id: number; text: string };

const todos = createSignal<Todo[]>([]);
const name = createSignal("");
const primary = createSignal(true);
let nextId = 1;

// classes reativas do botão (array de strings evita computed keys)
const btnClasses = createSignal<string[]>([
  styles.button,
  primary.get() ? styles.primary : styles.secondary,
]);

// sincroniza quando o "primary" muda
primary.subscribe((on) => {
  btnClasses.set([styles.button, on ? styles.primary : styles.secondary]);
});

function add() {
  const text = name.get().trim();
  if (!text) return;
  const newTodo: Todo = { id: nextId++, text };
  todos.set((prev) => [...prev, newTodo]);
  name.set("");
}

function remove(id: number) {
  todos.set((prev) => prev.filter((t) => t.id !== id));
}

function App() {
  return html`
    <section>
      <div class=${styles.row}>
        <label>
          name:
          <input
            value=${name}
            onInput=${(e: Event) => name.set((e.target as HTMLInputElement).value)}
          />
        </label>
        <button onClick=${add}>adicionar</button>
        <button onClick=${() => todos.set([])}>limpar</button>
      </div>

      <div class=${styles.row}>
        <button class=${btnClasses} onClick=${() => primary.set(!primary.get())}>
          toggle primary
        </button>
      </div>

      <ul class=${styles.row}>
        ${todos.map((t: Todo) => html`
          <li class=${styles.todo}>
            <span>${t.text}</span>
            <button class=${styles.rm} onClick=${() => remove(t.id)}>x</button>
          </li>
        `)}
      </ul>
    </section>
  `;
}

render(html`<${App} />`, document.getElementById("app")!);

