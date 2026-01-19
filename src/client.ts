import { html, render } from "slash";
import { Router, Route } from "slash/router";
import { Dashboard } from "./pages/Dashboard";
import { Tasks } from "./pages/Tasks";
import { TaskEdit } from "./pages/TaskEdit";
import { TaskNew } from "./pages/TaskNew";
import { NotFound } from "./pages/NotFound";

if (__DEV__) {
  console.log("[DEV] Task Manager iniciando em modo desenvolvimento");
  console.log("[DEV] Ambiente:", process.env.NODE_ENV);
}

function App() {
  return Router({
    children: () => html`
      <${Route} path="/" component=${Dashboard} />
      <${Route} path="/tasks" component=${Tasks} />
      <${Route} path="/tasks/new" component=${TaskNew} />
      <${Route} path="/tasks/:id" component=${TaskEdit} />
      <${Route} path="*" component=${NotFound} />
    `
  });
}

render(html`<${App} />`, document.getElementById("app")!);

