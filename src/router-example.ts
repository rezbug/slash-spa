// Exemplo de uso do Router em SPA
import { html, render } from "slash";
import { Router, Route, Link, router } from "slash/router";

// Componentes de página
function Home() {
  return html`
    <div>
      <h1>Home Page</h1>
      <p>Welcome to the Slash Router SPA example!</p>
      <nav>
        <${Link} to="/about">Go to About</${Link}>
        <${Link} to="/users/123">User Profile</${Link}>
      </nav>
    </div>
  `;
}

function About() {
  return html`
    <div>
      <h1>About Page</h1>
      <p>This is a client-side routing example using Slash Router.</p>
      <p>Current path: ${router.pathname}</p>
      <nav>
        <${Link} to="/">Back to Home</${Link}>
      </nav>
    </div>
  `;
}

function UserProfile({ id }: { id: string }) {
  return html`
    <div>
      <h1>User Profile</h1>
      <p>Viewing profile for user ID: <strong>${id}</strong></p>
      <p>Query params: ${router.query.toString()}</p>
      <nav>
        <${Link} to="/">Back to Home</${Link}>
      </nav>
    </div>
  `;
}

function NotFound() {
  return html`
    <div>
      <h1>404 - Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <nav>
        <${Link} to="/">Back to Home</${Link}>
      </nav>
    </div>
  `;
}

// App principal com router
function App() {
  return html`
    <div>
      <header>
        <h1>Slash Router - SPA Example</h1>
        <nav>
          <${Link} to="/" activeClass="active">Home</${Link}>
          <${Link} to="/about" activeClass="active">About</${Link}>
        </nav>
      </header>

      <main>
        <${Router}>
          ${() => html`
            <${Route} path="/" component=${Home} />
            <${Route} path="/about" component=${About} />
            <${Route} path="/users/:id" component=${UserProfile} />
            <${Route} path="*" component=${NotFound} />
          `}
        </${Router}>
      </main>
    </div>
  `;
}

// Renderizar apenas se este arquivo for executado diretamente
if (import.meta.url.includes('router-example')) {
  render(html`<${App} />`, document.getElementById("app")!);
}

export { App };
