import { html, Repeat, createState } from "slash";
import { Link, router } from "slash/router";
import { taskStore, deleteTask } from "../store/tasks";
import { TaskStatus } from "../types/task";
import styles from "../styles/tasks.module.css";

function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case TaskStatus.Pending:
      return "Pendente";
    case TaskStatus.InProgress:
      return "Em Progresso";
    case TaskStatus.Completed:
      return "Concluída";
    default:
      return status;
  }
}

function getStatusClass(status: TaskStatus): string {
  switch (status) {
    case TaskStatus.Pending:
      return styles.statusPending;
    case TaskStatus.InProgress:
      return styles.statusInProgress;
    case TaskStatus.Completed:
      return styles.statusCompleted;
    default:
      return "";
  }
}

export function Tasks() {
  const filterState = createState({
    status: "all" as "all" | TaskStatus,
  });

  function handleDelete(id: string) {
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
      deleteTask(id);
    }
  }

  return html`
    <div class=${styles.container}>
      <div class=${styles.header}>
        <h1>Tarefas</h1>
        <div class=${styles.nav}>
          <${Link} to="/" class=${styles.navLink}>Dashboard</${Link}>
          <${Link} to="/tasks/new" class=${styles.btnPrimary}>Nova Tarefa</${Link}>
        </div>
      </div>

      <div class=${styles.filter}>
        <label>Filtrar por status:</label>
        <select
          class=${styles.select}
          value=${filterState.status}
          onChange=${(e: Event) => {
            const value = (e.target as HTMLSelectElement).value;
            filterState.set({ status: value as "all" | TaskStatus });
          }}
        >
          <option value="all">Todas</option>
          <option value=${TaskStatus.Pending}>Pendentes</option>
          <option value=${TaskStatus.InProgress}>Em Progresso</option>
          <option value=${TaskStatus.Completed}>Concluídas</option>
        </select>
      </div>

      ${() => {
        const allTasks = taskStore.tasks.get();
        const status = filterState.status.get();

        const filteredTasks =
          status === "all" ? allTasks : allTasks.filter((task) => task.status === status);

        if (filteredTasks.length === 0) {
          return html`
            <div class=${styles.empty}>
              <h3>Nenhuma tarefa encontrada</h3>
              <p>${status === "all" ? "Comece criando sua primeira tarefa!" : "Nenhuma tarefa com este status."}</p>
              <${Link} to="/tasks/new" class=${styles.btnPrimary}>Criar Tarefa</${Link}>
            </div>
          `;
        }

        return html`
          <ul class=${styles.taskList}>
            ${Repeat(
              filteredTasks,
              (task) => task.id,
              (task) => html`
                <li class=${styles.taskItem}>
                  <div class=${styles.taskInfo}>
                    <h3 class=${styles.taskTitle}>${task.title}</h3>
                    <p class=${styles.taskDescription}>${task.description}</p>
                    <div class=${styles.taskMeta}>
                      <span class="${styles.status} ${getStatusClass(task.status)}">
                        ${getStatusLabel(task.status)}
                      </span>
                      <span> • Criada em ${task.createdAt.toLocaleDateString()}</span>
                      <span> • Atualizada em ${task.updatedAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div class=${styles.taskActions}>
                    <${Link} to=${`/tasks/${task.id}`} class=${styles.btnEdit}>Editar</${Link}>
                    <button class=${styles.btnDanger} onClick=${() => handleDelete(task.id)}>Excluir</button>
                  </div>
                </li>
              `
            )}
          </ul>
        `;
      }}
    </div>
  `;
}
