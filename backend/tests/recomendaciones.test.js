import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearRecomendarPlatosUseCase } from '../src/application/recomendarPlatosUseCase.js';
import { CsvPlatoRepository } from '../src/adapters/out/CsvPlatoRepository.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repository = new CsvPlatoRepository(path.resolve(__dirname, '../../data/platos_norte.csv'));
const recomendar = crearRecomendarPlatosUseCase(repository);

describe('HU-IA02 / recomendarPlatos', () => {
  it('C1 - Given Piura → Máncora, When presupuesto es 30 y preferencias marino/economico, Then devuelve 3 opciones completas', async () => {
    const resultado = await recomendar({ tramo: 'Piura → Máncora', presupuestoPorPlato: 30, preferencias: ['marino', 'economico'] });

    expect(resultado.opciones).toHaveLength(3);
    expect(resultado.opciones).toEqual(expect.arrayContaining([
      expect.objectContaining({ plato: expect.any(String), lugar: expect.any(String), precio: expect.any(Number), motivo: expect.any(String) })
    ]));
  });

  it.each([10, 20, 30, 45])('C2 - Given presupuesto S/ %s, Then ninguna opción supera el presupuesto', async (presupuesto) => {
    const resultado = await recomendar({ tramo: 'Piura → Máncora', presupuestoPorPlato: presupuesto, preferencias: ['marino'] });
    expect(resultado.opciones.every((opcion) => opcion.precio <= presupuesto)).toBe(true);
  });

  it('C3 - Given otro tramo, When se consulta, Then cambian las sugerencias y pertenecen a sus zonas', async () => {
    const piura = await recomendar({ tramo: 'Piura → Máncora', presupuestoPorPlato: 30, preferencias: ['marino'] });
    const chiclayo = await recomendar({ tramo: 'Chiclayo → Trujillo', presupuestoPorPlato: 30, preferencias: ['marino'] });
    const zonasPermitidas = new Set(['Chiclayo', 'Lambayeque', 'Pimentel', 'Trujillo', 'Huanchaco']);

    expect(chiclayo.opciones.map((opcion) => opcion.plato)).not.toEqual(piura.opciones.map((opcion) => opcion.plato));
    expect(chiclayo.opciones.every((opcion) => zonasPermitidas.has(opcion.zona))).toBe(true);
  });

  it('C4 - Given presupuesto S/ 3, Then devuelve vacío y el mensaje exacto', async () => {
    const resultado = await recomendar({ tramo: 'Piura → Máncora', presupuestoPorPlato: 3, preferencias: ['marino'] });
    expect(resultado).toEqual({ opciones: [], mensaje: 'No encontramos opciones con ese presupuesto' });
  });
});
