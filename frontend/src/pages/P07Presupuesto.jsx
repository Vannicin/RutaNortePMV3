import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';

const dinero = (valor) => `S/ ${Number(valor || 0).toFixed(0)}`;

export default function P07Presupuesto() {
  const { datos, tramos, presupuesto, cargandoPresupuesto, error, actualizarDato, calcular } = useRutaNorte();

  const enviarFormulario = async (event) => {
    event.preventDefault();
    try { await calcular(); } catch { /* El mensaje visible vive en el contexto. */ }
  };

  return (
    <div className="page">
      <PageHeader />
      <main className="content-stack">
        <section className="section-heading compact-heading">
          <div><p className="eyebrow">Presupuesto de viaje</p><h1>Resumen de presupuesto</h1></div>
          <span className="number-badge">04</span>
        </section>
        <p className="intro-copy">Calcula cuánto necesitas para disfrutar cada parada sin perderte ningún sabor.</p>

        <form className="form-card" onSubmit={enviarFormulario}>
          <label className="field-label" htmlFor="tramo">Tramo</label>
          <select id="tramo" value={datos.tramo} onChange={(event) => actualizarDato('tramo', event.target.value)}>
            {tramos.map((tramo) => <option key={tramo.nombre} value={tramo.nombre}>{tramo.nombre}</option>)}
          </select>

          <div className="form-grid">
            <label className="field-label">Personas<input type="number" min="1" value={datos.personas} onChange={(event) => actualizarDato('personas', Number(event.target.value))} /></label>
            <label className="field-label">Días<input type="number" min="1" value={datos.dias} onChange={(event) => actualizarDato('dias', Number(event.target.value))} /></label>
            <label className="field-label">Atractivos<input type="number" min="0" value={datos.atractivos} onChange={(event) => actualizarDato('atractivos', Number(event.target.value))} /></label>
            <label className="field-label">S/ por plato<input type="number" min="0" value={datos.presupuestoPorPlato} onChange={(event) => actualizarDato('presupuestoPorPlato', Number(event.target.value))} /></label>
          </div>

          <fieldset className="transport-options">
            <legend className="field-label">Transporte</legend>
            <label className={`choice-pill ${datos.transporte === 'bus' ? 'selected' : ''}`}><input type="radio" name="transporte" value="bus" checked={datos.transporte === 'bus'} onChange={(event) => actualizarDato('transporte', event.target.value)} />Bus</label>
            <label className={`choice-pill ${datos.transporte === 'auto propio' ? 'selected' : ''}`}><input type="radio" name="transporte" value="auto propio" checked={datos.transporte === 'auto propio'} onChange={(event) => actualizarDato('transporte', event.target.value)} />Auto propio</label>
          </fieldset>

          <button className="primary-button button-reset" type="submit" disabled={cargandoPresupuesto}>{cargandoPresupuesto ? 'Calculando…' : 'Calcular presupuesto'}</button>
        </form>

        {error ? <p className="error-message" role="alert">{error}</p> : null}
        {presupuesto ? (
          <section className="budget-result" aria-live="polite">
            <div className="result-total"><span>Total estimado</span><strong>{dinero(presupuesto.total)}</strong></div>
            <div className="budget-lines">
              <div><span>Transporte</span><strong>{dinero(presupuesto.transporteCosto)}</strong></div>
              <div><span>Entradas</span><strong>{dinero(presupuesto.entradas)}</strong></div>
              <div><span>Alimentación</span><strong>{dinero(presupuesto.alimentacion)}</strong></div>
            </div>
            <Link className="secondary-button" to="/sugerencias">Ir a sugerencias gastronómicas <span aria-hidden="true">→</span></Link>
          </section>
        ) : null}
      </main>
      <BottomNav />
    </div>
  );
}
