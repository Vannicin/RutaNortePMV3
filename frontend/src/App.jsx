import { Navigate, Route, Routes } from 'react-router-dom';
import P03Actualizado from './pages/P03Actualizado.jsx';
import P03Itinerario from './pages/P03Itinerario.jsx';
import P03Publico from './pages/P03Publico.jsx';
import P06SinResultados from './pages/P06SinResultados.jsx';
import P06Sugerencias from './pages/P06Sugerencias.jsx';
import P07Presupuesto from './pages/P07Presupuesto.jsx';
import P08Copiloto from './pages/P08Copiloto.jsx';
import P08Alternativa from './pages/P08Alternativa.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/itinerario" replace />} />
      <Route path="/itinerario" element={<P03Itinerario />} />
      <Route path="/presupuesto" element={<P07Presupuesto />} />
      <Route path="/sugerencias" element={<P06Sugerencias />} />
      <Route path="/sugerencias/sin-resultados" element={<P06SinResultados />} />
      <Route path="/itinerario/actualizado" element={<P03Actualizado />} />
      <Route path="/copiloto" element={<P08Copiloto />} />
      <Route path="/copiloto/alternativa" element={<P08Alternativa />} />
      <Route path="/i/:id" element={<P03Publico />} />
      <Route path="*" element={<Navigate to="/itinerario" replace />} />
    </Routes>
  );
}

export default App;
