import { Link } from 'react-router-dom';
import Greca from './Greca.jsx';

export default function PageHeader({ backTo = '/itinerario', backLabel = '← Mi itinerario' }) {
  return (
    <header className="page-header">
      <div className="header-row">
        {backTo ? <Link className="back-link" to={backTo}>{backLabel}</Link> : <span className="back-link placeholder-link">Itinerario público</span>}
        <span className="brand">RutaNorte</span>
      </div>
      <Greca />
    </header>
  );
}
