import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearPlato } from '../src/domain/entities/Plato.js';
import { CsvPlatoRepository } from '../src/adapters/out/CsvPlatoRepository.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Etiquetas de platos', () => {
  it('deduplica las etiquetas de cada plato al cargar el CSV y conserva economico una sola vez', async () => {
    const repository = new CsvPlatoRepository(path.resolve(__dirname, '../../data/platos_norte.csv'));
    const platos = await repository.listar();

    expect(platos.length).toBeGreaterThan(0);
    expect(platos.every((plato) => new Set(plato.etiquetas).size === plato.etiquetas.length)).toBe(true);
    expect(platos.filter((plato) => plato.precio <= 20).every((plato) => (
      plato.etiquetas.filter((etiqueta) => etiqueta === 'economico').length === 1
    ))).toBe(true);
  });

  it('usa un Set para eliminar etiquetas repetidas antes de crear la entidad', () => {
    const plato = crearPlato({
      plato: 'Plato de prueba',
      lugar: 'Piura',
      zona: 'Piura',
      precio: 20,
      etiquetas: ['marino', 'marino', 'economico', 'economico']
    });

    expect(plato.etiquetas).toEqual(['marino', 'economico']);
  });
});
