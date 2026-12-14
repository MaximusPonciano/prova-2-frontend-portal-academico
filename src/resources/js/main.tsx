import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

const App = () => (
    <main
        style={{
            maxWidth: '720px',
            margin: '4rem auto',
            padding: '0 1.5rem',
            fontFamily: '"Helvetica Neue", Arial, sans-serif',
            color: '#111111'
        }}
    >
        <h1
            style={{
                fontSize: '2rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                borderBottom: '1px solid #111111',
                paddingBottom: '0.75rem'
            }}
        >
            Portal Acadêmico
        </h1>
        <p style={{ marginTop: '1rem', color: '#595959', lineHeight: 1.6 }}>
            Infraestrutura Docker, Vite (public-volume) e Nginx operacionais.
        </p>
    </main>
)

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <App />
        </StrictMode>
    )
}
