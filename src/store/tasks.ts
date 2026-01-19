import { createState } from "slash";
import { Task, TaskFormData, TaskStatus, TaskSummary } from "../types/task";

const STORAGE_KEY = "task-manager-tasks";

function loadFromStorage(): Task[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    return parsed.map((task: any) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      updatedAt: new Date(task.updatedAt),
    }));
  } catch {
    return [];
  }
}

function saveToStorage(tasks: Task[]) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage errors
  }
}

export const taskStore = createState({
  tasks: loadFromStorage(),
});

// Subscribe to changes and persist to localStorage
taskStore.tasks.subscribe((tasks) => {
  saveToStorage(tasks);
});

export function addTask(data: TaskFormData): Task {
  const newTask: Task = {
    id: crypto.randomUUID(),
    title: data.title,
    description: data.description,
    status: data.status,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  taskStore.set((prev) => ({
    ...prev,
    tasks: [...prev.tasks, newTask],
  }));

  return newTask;
}

export function updateTask(id: string, data: Partial<TaskFormData>): Task | null {
  const tasks = taskStore.tasks.get();
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) return null;

  const updatedTask: Task = {
    ...tasks[index],
    ...data,
    updatedAt: new Date(),
  };

  const newTasks = [...tasks];
  newTasks[index] = updatedTask;

  taskStore.set((prev) => ({
    ...prev,
    tasks: newTasks,
  }));

  return updatedTask;
}

export function deleteTask(id: string): boolean {
  const tasks = taskStore.tasks.get();
  const filtered = tasks.filter((t) => t.id !== id);

  if (filtered.length === tasks.length) return false;

  taskStore.set((prev) => ({
    ...prev,
    tasks: filtered,
  }));

  return true;
}

export function getTaskById(id: string): Task | null {
  const tasks = taskStore.tasks.get();
  return tasks.find((t) => t.id === id) || null;
}

export function getRecentTasks(limit: number = 5): Task[] {
  const tasks = taskStore.tasks.get();
  return [...tasks]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, limit);
}

export function getTaskSummary(): TaskSummary {
  const tasks = taskStore.tasks.get();

  return {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === TaskStatus.Pending).length,
    inProgress: tasks.filter((t) => t.status === TaskStatus.InProgress).length,
    completed: tasks.filter((t) => t.status === TaskStatus.Completed).length,
  };
}

// Computed reactive values for reactive rendering
export const taskSummary = taskStore.tasks.map((tasks): TaskSummary => ({
  total: tasks.length,
  pending: tasks.filter((t) => t.status === TaskStatus.Pending).length,
  inProgress: tasks.filter((t) => t.status === TaskStatus.InProgress).length,
  completed: tasks.filter((t) => t.status === TaskStatus.Completed).length,
}));

export const recentTasks = taskStore.tasks.map((tasks) =>
  [...tasks]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5)
);

export function clearAllTasks() {
  taskStore.set((prev) => ({
    ...prev,
    tasks: [],
  }));
}
