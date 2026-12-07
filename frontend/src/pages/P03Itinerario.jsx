import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import Greca from '../components/Greca.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';

function RouteMap({ zonas }) {
  return (
    <div className="route-map" aria-label="Mapa esquemático del tramo">
      <div className="map-label">Mapa esquemático</div>
      <svg className="route-svg" viewBox="0 0 360 150" role="img" aria-label="Línea de ruta entre las paradas">
        <path className="route-water" d="M0 0h360v150H0z" />
        <path className="route-track" d="M38 112 C84 30 116 112 166 64 S253 30 322 96" />
        {zonas.map((zona, index) => {
          const positions = [[38, 112], [98, 73], [166, 64], [237, 51], [322, 96]];
          const [x, y] = positions[index % positions.length];
          return <circle key={zona} className="route-stop-dot" cx={x} cy={y} r="7" />;
        })}
      </svg>
      <div className="route-coastline" aria-hidden="true" />
    </div>
  );
}

export default function P03Itinerario() {
  const { datos, tramos, paradas, cargandoCatalogo, error } = useRutaNorte();
  const tramo = tramos.find((item) => item.nombre === datos.tramo);
  const zonas = tramo?.zonas || ['Piura', 'Catacaos', 'Paita', 'Los Órganos', 'Máncora'];

  return (
    <div className="page page-route">
      <header className="hero-header">
        <div className="hero-brand"><span className="sun-token" aria-hidden="true" />RutaNorte</div>
        <p className="hero-tagline">Tu ruta por el norte</p>
        <Greca className="hero-greca" />
      </header>

      <main className="content-stack">
        <section className="section-heading">
          <div>
            <p className="eyebrow">Tu ruta</p>
            <h2>{datos.tramo}</h2>
          </div>
          <span className="route-km">{tramo?.km || 190} km</span>
        </section>

        {cargandoCatalogo ? <LoadingState>Cargando tu ruta…</LoadingState> : null}
        {error ? <p className="error-message" role="alert">{error}</p> : null}

        <RouteMap zonas={zonas} />

        <section className="stop-card">
          <div className="card-topline"><span>Paradas del tramo</span><span className="tag-chip">{zonas.length} lugares</span></div>
          <ol className="stop-list">
            {zonas.map((zona, index) => (
              <li key={zona} className="stop-item">
                <span className="stop-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{zona}</span>
              </li>
            ))}
          </ol>
          {paradas.length > 0 ? (
            <div className="added-stop-note"><span className="success-mark" aria-hidden="true">✓</span>{paradas.length} parada gastronómica añadida</div>
          ) : null}
        </section>

        <Link className="primary-button full-button copilot-entry" to="/copiloto">
          <RouteAlertIcon />
          Abrir copiloto de ruta
        </Link>
        <Link className="secondary-button full-button" to="/presupuesto">Ver resumen de presupuesto <span aria-hidden="true">→</span></Link>
      </main>
      <BottomNav />
    </div>
  );
}

function RouteAlertIcon() {
  return (
    <svg className="copilot-button-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 20 6v5c0 4.8-3.1 8.1-8 10-4.9-1.9-8-5.2-8-10V6l8-3Z" />
      <path d="M12 8v4M12 15v.5" />
    </svg>
  );
}
