import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';

export default function P06SinResultados() {
  const navigate = useNavigate();
  const { datos, actualizarDato } = useRutaNorte();

  const aumentarPresupuesto = () => {
    actualizarDato('presupuestoPorPlato', Math.max(10, datos.presupuestoPorPlato + 10));
    navigate('/sugerencias');
  };

  const verEconomicas = () => {
    actualizarDato('preferencias', ['economico']);
    navigate('/sugerencias');
  };

  return (
    <div className="page">
      <PageHeader />
      <main className="content-stack empty-page">
        <section className="selection-card empty-selection-card">
          <div className="selection-line"><span className="field-inline-label">Tramo:</span><span className="selection-value">{datos.tramo}</span></div>
          <div className="selection-line"><span className="field-inline-label">Presupuesto de comida: S/ {datos.presupuestoPorPlato}</span><Link className="text-button" to="/sugerencias">Editar</Link></div>
        </section>
        <div className="empty-illustration" aria-hidden="true"><span>∅</span><i /><i /><i /></div>
        <p className="eyebrow">Ajustemos la ruta</p>
        <h1>No encontramos opciones con ese presupuesto</h1>
        <p className="empty-copy">Prueba con un poco más de presupuesto o déjanos buscar opciones más económicas para este tramo.</p>
        <button className="primary-button button-reset full-button" type="button" onClick={aumentarPresupuesto}>Aumentar presupuesto</button>
        <button className="secondary-button button-reset full-button" type="button" onClick={verEconomicas}>Ver opciones más económicas</button>
        <Link className="quiet-link" to="/itinerario">← Volver a mi itinerario</Link>
      </main>
      <BottomNav />
    </div>
  );
}
