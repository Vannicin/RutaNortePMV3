const colores = {
  marino: ['#1FB5A8', '#0A3D4A'],
  criollo: ['#FFB020', '#FF6B4A'],
  dulce: ['#FF6B4A', '#FFB020'],
  vegetariano: ['#1FB5A8', '#7BCB8A']
};

export default function PlatoIllustration({ etiquetas = [] }) {
  const tipo = Object.keys(colores).find((etiqueta) => etiquetas.includes(etiqueta)) || 'criollo';
  const [primario, secundario] = colores[tipo];

  return (
    <svg className="plato-illustration" viewBox="0 0 84 84" role="img" aria-label={`Ilustración de plato ${tipo}`}>
      <circle cx="42" cy="42" r="35" fill={primario} opacity=".16" />
      <path d="M18 47c11-15 37-15 48 0-3 13-12 20-24 20S21 60 18 47Z" fill={primario} />
      <path d="M25 43c10-8 24-8 34 0" fill="none" stroke={secundario} strokeWidth="4" strokeLinecap="round" />
      <circle cx="31" cy="52" r="3" fill={secundario} />
      <circle cx="43" cy="57" r="3" fill={secundario} />
      <circle cx="54" cy="50" r="3" fill={secundario} />
      <path d="M42 15v13M35 15v8M49 15v8" fill="none" stroke={secundario} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
