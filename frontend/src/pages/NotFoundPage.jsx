import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="page-shell">
      <section className="welcome-panel" aria-labelledby="not-found-title">
        <p className="welcome-eyebrow">Error 404</p>
        <h1 id="not-found-title">Página no encontrada</h1>
        <p className="welcome-copy">
          La ruta solicitada no existe en la aplicación.
        </p>
        <Link className="setup-status" to="/">
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
