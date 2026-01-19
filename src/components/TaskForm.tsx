import { html, createState } from "slash";
import { TaskFormData, TaskStatus } from "../types/task";
import styles from "../styles/tasks.module.css";

type TaskFormProps = {
  mode: "create" | "edit";
  initialData?: TaskFormData;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
};

export function TaskForm({ mode, initialData, onSubmit, onCancel }: TaskFormProps) {
  const formState = createState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    status: initialData?.status || TaskStatus.Pending,
    errors: {
      title: "",
      description: "",
    },
  });

  function validate(): boolean {
    const errors = {
      title: "",
      description: "",
    };

    const title = formState.title.get().trim();
    const description = formState.description.get().trim();

    if (!title) {
      errors.title = "Título é obrigatório";
    } else if (title.length < 3) {
      errors.title = "Título deve ter no mínimo 3 caracteres";
    }

    if (!description) {
      errors.description = "Descrição é obrigatória";
    } else if (description.length < 10) {
      errors.description = "Descrição deve ter no mínimo 10 caracteres";
    }

    formState.set((prev) => ({ ...prev, errors }));

    return !errors.title && !errors.description;
  }

  function handleSubmit(e: Event) {
    e.preventDefault();

    if (!validate()) return;

    const data: TaskFormData = {
      title: formState.title.get().trim(),
      description: formState.description.get().trim(),
      status: formState.status.get(),
    };

    onSubmit(data);
  }

  return html`
    <form class=${styles.form} onSubmit=${handleSubmit}>
      <div class=${styles.formGroup}>
        <label for="title">Título</label>
        <input
          type="text"
          id="title"
          class=${styles.input}
          value=${formState.title}
          onInput=${(e: Event) => {
            const value = (e.target as HTMLInputElement).value;
            formState.set((prev) => ({ ...prev, title: value, errors: { ...prev.errors, title: "" } }));
          }}
          placeholder="Digite o título da tarefa"
        />
        ${() => {
          const error = formState.errors.get().title;
          return error ? html`<span class=${styles.error}>${error}</span>` : null;
        }}
      </div>

      <div class=${styles.formGroup}>
        <label for="description">Descrição</label>
        <textarea
          id="description"
          class=${styles.textarea}
          value=${formState.description}
          onInput=${(e: Event) => {
            const value = (e.target as HTMLTextAreaElement).value;
            formState.set((prev) => ({ ...prev, description: value, errors: { ...prev.errors, description: "" } }));
          }}
          placeholder="Digite a descrição da tarefa"
          rows="5"
        ></textarea>
        ${() => {
          const error = formState.errors.get().description;
          return error ? html`<span class=${styles.error}>${error}</span>` : null;
        }}
      </div>

      <div class=${styles.formGroup}>
        <label for="status">Status</label>
        <select
          id="status"
          class=${styles.select}
          value=${formState.status}
          onChange=${(e: Event) => {
            const value = (e.target as HTMLSelectElement).value as TaskStatus;
            formState.set((prev) => ({ ...prev, status: value }));
          }}
        >
          <option value=${TaskStatus.Pending}>Pendente</option>
          <option value=${TaskStatus.InProgress}>Em Progresso</option>
          <option value=${TaskStatus.Completed}>Concluída</option>
        </select>
      </div>

      <div class=${styles.formActions}>
        <button type="submit" class=${styles.btnPrimary}>
          ${mode === "create" ? "Criar Tarefa" : "Salvar Alterações"}
        </button>
        <button type="button" class=${styles.btnSecondary} onClick=${onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  `;
}
