// apps/playground/src/client.ts
import { html, render, createSignal, Repeat } from "slash";
import styles from "./styles.module.css";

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
  todos.set([...todos.get(), { id: nextId++, text }]);
  name.set("");
}

function remove(id: number) {
  todos.set(todos.get().filter((t) => t.id !== id));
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
        <${Repeat} each=${todos} key=${(t: Todo) => t.id}>
          ${ (t: Todo) => html`
            <li class=${styles.todo}>
              <span>${t.text}</span>
              <button class=${styles.rm} onClick=${() => remove(t.id)}>x</button>
            </li>
          `}
        </${Repeat}>
      </ul>
    </section>
  `;
}

render(document.getElementById("app")!, html`<${App} />`);

