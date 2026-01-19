import { html } from "slash";
import { Link, router } from "slash/router";
import { TaskForm } from "../components/TaskForm";
import { addTask } from "../store/tasks";
import { TaskFormData } from "../types/task";
import styles from "../styles/tasks.module.css";

export function TaskNew() {
  function handleSubmit(data: TaskFormData) {
    addTask(data);
    router.navigate("/tasks");
  }

  function handleCancel() {
    router.navigate("/tasks");
  }

  return html`
    <div class=${styles.container}>
      <div class=${styles.header}>
        <h1>Nova Tarefa</h1>
        <div class=${styles.nav}>
          <${Link} to="/" class=${styles.navLink}>Dashboard</${Link}>
          <${Link} to="/tasks" class=${styles.navLink}>Tarefas</${Link}>
        </div>
      </div>

      <${TaskForm} mode="create" onSubmit=${handleSubmit} onCancel=${handleCancel} />
    </div>
  `;
}
