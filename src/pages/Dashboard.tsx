import { html, Repeat } from "slash";
import { Link } from "slash/router";
import { taskSummary, recentTasks } from "../store/tasks";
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

export function Dashboard() {
  const summary = taskSummary.get();
  const tasks = recentTasks.get();

  return html`
    <div class=${styles.container}>
      <div class=${styles.header}>
        <h1>Dashboard - Gerenciador de Tarefas</h1>
      </div>

      <div class=${styles.summary}>
        <div class=${styles.summaryCard}>
          <h3>Total</h3>
          <div class="count">${taskSummary.map(s => s.total)}</div>
        </div>
        <div class=${styles.summaryCard}>
          <h3>Pendentes</h3>
          <div class="count">${taskSummary.map(s => s.pending)}</div>
        </div>
        <div class=${styles.summaryCard}>
          <h3>Em Progresso</h3>
          <div class="count">${taskSummary.map(s => s.inProgress)}</div>
        </div>
        <div class=${styles.summaryCard}>
          <h3>Concluídas</h3>
          <div class="count">${taskSummary.map(s => s.completed)}</div>
        </div>
      </div>

      <div class=${styles.recentTasks}>
        <h2>Tarefas Recentes</h2>

        ${recentTasks.map(taskList => {
          if (taskList.length === 0) {
            return html`
              <div class=${styles.empty}>
                <h3>Nenhuma tarefa cadastrada</h3>
                <p>Comece criando sua primeira tarefa!</p>
                <${Link} to="/tasks/new" class=${styles.btnPrimary}>Criar Tarefa</${Link}>
              </div>
            `;
          }

          return html`
            <ul class=${styles.taskList}>
              ${Repeat(
                taskList,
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
                        <span> • Atualizada em ${task.updatedAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div class=${styles.taskActions}>
                      <${Link} to=${`/tasks/${task.id}`} class=${styles.btnEdit}>Editar</${Link}>
                    </div>
                  </li>
                `
              )}
            </ul>
            <div style="margin-top: 20px;">
              <${Link} to="/tasks" class=${styles.btnPrimary}>Ver Todas as Tarefas</${Link}>
              <${Link} to="/tasks/new" class=${styles.btnSecondary} style="margin-left: 10px;">
                Criar Nova Tarefa
              </${Link}>
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
