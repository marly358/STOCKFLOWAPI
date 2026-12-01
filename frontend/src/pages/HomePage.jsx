function HomePage() {
  return (
    <main className="page-shell">
      <section className="welcome-panel" aria-labelledby="welcome-title">
        <p className="welcome-eyebrow">Base de aplicación</p>
        <h1 id="welcome-title">StockFlowAPI</h1>
        <p className="welcome-copy">
          La aplicación frontend está lista para continuar su desarrollo.
        </p>
        <div className="setup-status">
          <span className="setup-status-indicator" aria-hidden="true" />
          React y Vite están configurados
        </div>
      </section>
    </main>
  )
}

export default HomePage
