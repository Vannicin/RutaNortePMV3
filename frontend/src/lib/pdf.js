const COLORES = {
  pacifico: [10, 61, 74],
  turquesa: [31, 181, 168],
  sol: [255, 176, 32],
  espuma: [242, 248, 247],
  tinta: [16, 34, 42]
};

function dinero(valor) {
  return `S/ ${Number(valor || 0).toFixed(2)}`;
}

export async function descargarPdfItinerario(itinerario, enlaceCompartible) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const ancho = pdf.internal.pageSize.getWidth();
  const alto = pdf.internal.pageSize.getHeight();
  const margen = 18;
  let y = 22;

  const asegurarEspacio = (altoNecesario = 10) => {
    if (y + altoNecesario > alto - 18) {
      pdf.addPage();
      y = 20;
    }
  };

  pdf.setFillColor(...COLORES.espuma);
  pdf.rect(0, 0, ancho, alto, 'F');
  pdf.setFillColor(...COLORES.pacifico);
  pdf.rect(0, 0, ancho, 38, 'F');
  pdf.setFillColor(...COLORES.sol);
  pdf.circle(ancho - 25, 19, 7, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.text('RutaNorte', margen, 23);
  pdf.setTextColor(...COLORES.tinta);
  y = 53;

  pdf.setFontSize(18);
  pdf.setTextColor(...COLORES.pacifico);
  pdf.text('Itinerario de viaje', margen, y);
  y += 10;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(`Tramo: ${textoPdf(itinerario.tramo || 'Sin tramo')}`, margen, y);
  y += 7;
  pdf.text(`Personas: ${itinerario.personas} - Días: ${itinerario.dias}`, margen, y);
  y += 7;
  pdf.text(`Transporte: ${itinerario.transporte || 'No especificado'}`, margen, y);
  y += 7;
  const rutaElegida = itinerario.rutaElegida;
  if (rutaElegida) {
    pdf.text(`Ruta: ${textoPdf(nombreRutaPdf(rutaElegida))} - ${rutaElegida.km} km - ${formatearDuracionPdf(rutaElegida.minutos)}`, margen, y);
  }
  y += 13;
  pdf.text(`Presupuesto por plato: ${dinero(itinerario.presupuestoPorPlato)}`, margen, y);
  y += 13;

  pdf.setFillColor(...COLORES.turquesa);
  pdf.rect(margen, y - 5, ancho - margen * 2, 1.5, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(...COLORES.pacifico);
  pdf.text('Desglose del presupuesto', margen, y + 6);
  y += 14;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  const presupuesto = itinerario.presupuesto || {};
  [
    ['Transporte', presupuesto.transporteCosto],
    ['Entradas', presupuesto.entradas],
    ['Alimentación', presupuesto.alimentacion],
    ['Total estimado', presupuesto.total]
  ].forEach(([etiqueta, valor], indice) => {
    asegurarEspacio();
    if (indice === 3) pdf.setFont('helvetica', 'bold');
    pdf.text(etiqueta, margen, y);
    pdf.text(dinero(valor), ancho - margen, y, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    y += 7;
  });

  y += 8;
  asegurarEspacio(30);
  pdf.setFillColor(...COLORES.turquesa);
  pdf.rect(margen, y - 5, ancho - margen * 2, 1.5, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(...COLORES.pacifico);
  pdf.text('Paradas gastronómicas', margen, y + 6);
  y += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  const paradas = Array.isArray(itinerario.paradas) ? itinerario.paradas : [];
  if (!paradas.length) {
    pdf.setTextColor(...COLORES.tinta);
    pdf.text('No hay paradas gastronómicas añadidas todavía.', margen, y);
    y += 8;
  } else {
    paradas.forEach((parada, indice) => {
      asegurarEspacio(15);
      pdf.setTextColor(...COLORES.pacifico);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${indice + 1}. ${textoPdf(parada.plato || 'Plato')}`, margen, y);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...COLORES.tinta);
      pdf.text(`${textoPdf(parada.lugar || parada.zona || 'Lugar no indicado')} - ${dinero(parada.precio)}`, margen + 5, y + 6);
      y += 15;
    });
  }

  asegurarEspacio(28);
  y += 3;
  pdf.setTextColor(...COLORES.pacifico);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Datos para compartir', margen, y);
  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...COLORES.tinta);
  pdf.text(`Fecha de creación: ${formatearFecha(itinerario.fechaCreacion)}`, margen, y);
  y += 7;
  const enlaceLineas = pdf.splitTextToSize(`Enlace: ${textoPdf(enlaceCompartible || 'Disponible al copiar el enlace')}`, ancho - margen * 2);
  pdf.text(enlaceLineas, margen, y);
  pdf.save('rutanorte-itinerario.pdf');
}

function textoPdf(valor) {
  return String(valor)
    .replace(/\s*→\s*/g, ' a ')
    .replaceAll('·', ' - ')
    .replace(/[^\u0020-\u007E\u00A0-\u017F]/g, '');
}

function nombreRutaPdf(rutaElegida) {
  const nombre = String(rutaElegida.nombre || '').replace(/^./, (letra) => letra.toLowerCase());
  return rutaElegida.tipo === 'alternativa'
    ? `Alternativa ${nombre}`
    : 'Ruta principal';
}

function formatearDuracionPdf(minutos) {
  const valor = Math.max(0, Number(minutos) || 0);
  const horas = Math.floor(valor / 60);
  const restantes = valor % 60;
  return horas ? `${horas} h ${restantes} min` : `${restantes} min`;
}

function formatearFecha(fecha) {
  if (!fecha) return 'No disponible';
  return new Date(fecha).toLocaleString('es-PE');
}
