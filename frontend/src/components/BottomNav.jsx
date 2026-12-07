import { NavLink, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const { pathname } = useLocation();
  const inicioActivo = pathname === '/itinerario';
  const rutaActiva = pathname === '/itinerario/actualizado' || pathname.startsWith('/sugerencias');
  const presupuestoActivo = pathname.startsWith('/presupuesto');

  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      <NavLink to="/itinerario" className={inicioActivo ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true" className="nav-mark">⌂</span>
        <span>Inicio</span>
      </NavLink>
      <NavLink to="/itinerario/actualizado" className={rutaActiva ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true" className="nav-mark">⌁</span>
        <span>Ruta</span>
      </NavLink>
      <NavLink to="/presupuesto" className={presupuestoActivo ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true" className="nav-mark">S/</span>
        <span>Presupuesto</span>
      </NavLink>
    </nav>
  );
}
