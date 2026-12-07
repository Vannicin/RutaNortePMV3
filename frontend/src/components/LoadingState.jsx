export default function LoadingState({ children = 'Cargando…' }) {
  return <p className="loading-state" role="status"><span className="loading-dot" aria-hidden="true" />{children}</p>;
}
