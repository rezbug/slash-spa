import { html } from "slash";
import { Link, router } from "slash/router";
import { TaskForm } from "../components/TaskForm";
import { getTaskById, updateTask } from "../store/tasks";
import { TaskFormData } from "../types/task";
import styles from "../styles/tasks.module.css";

export function TaskEdit({ id }: { id: string }) {
  const task = getTaskById(id);

  if (!task) {
    return html`
      <div class=${styles.container}>
        <div class=${styles.notFound}>
          <h1>404</h1>
          <h2>Tarefa não encontrada</h2>
          <p>A tarefa que você está procurando não existe.</p>
          <${Link} to="/tasks" class=${styles.btnPrimary}>Voltar para Tarefas</${Link}>
        </div>
      </div>
    `;
  }

  function handleSubmit(data: TaskFormData) {
    updateTask(id, data);
    router.navigate("/tasks");
  }

  function handleCancel() {
    router.navigate("/tasks");
  }

  return html`
    <div class=${styles.container}>
      <div class=${styles.header}>
        <h1>Editar Tarefa</h1>
        <div class=${styles.nav}>
          <${Link} to="/" class=${styles.navLink}>Dashboard</${Link}>
          <${Link} to="/tasks" class=${styles.navLink}>Tarefas</${Link}>
        </div>
      </div>

      <${TaskForm}
        mode="edit"
        initialData=${{
          title: task.title,
          description: task.description,
          status: task.status,
        }}
        onSubmit=${handleSubmit}
        onCancel=${handleCancel}
      />
    </div>
  `;
}
