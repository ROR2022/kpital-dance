'use client'

// Último recurso: falla el layout raíz. No hay CSS ni fuentes garantizados, de ahí los estilos en línea.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#0a0a0a', color: '#f5f0e6', fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 500 }}>Algo salió mal</h1>
          <p style={{ opacity: 0.7 }}>Intenta de nuevo en un momento.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: '10px 20px', borderRadius: 8, border: 0, background: '#c9a86a', color: '#0a0a0a', fontSize: 16, cursor: 'pointer' }}
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  )
}
