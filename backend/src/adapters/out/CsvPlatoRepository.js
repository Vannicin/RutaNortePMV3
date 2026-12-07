import fs from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { crearPlato } from '../../domain/entities/Plato.js';

// Repara valores UTF-8 que fueron guardados como Latin-1 sin tocar el CSV original.
function repararCodificacion(valor) {
  const texto = String(valor ?? '');
  return /Ã|Â|â|�/.test(texto)
    ? Buffer.from(texto, 'latin1').toString('utf8')
    : texto;
}

export class CsvPlatoRepository {
  constructor(rutaCsv) {
    this.rutaCsv = rutaCsv;
    this.platos = null;
  }

  async listar() {
    if (!this.platos) {
      const contenido = await fs.readFile(this.rutaCsv, 'utf8');
      const filas = parse(contenido, { columns: true, skip_empty_lines: true, trim: true });
      this.platos = filas.map((fila) => crearPlato({
        plato: repararCodificacion(fila.plato),
        lugar: repararCodificacion(fila.lugar),
        zona: repararCodificacion(fila.zona),
        precio: fila.precio,
        etiquetas: repararCodificacion(fila.etiquetas).split('|')
      }));
    }
    return this.platos;
  }
}
