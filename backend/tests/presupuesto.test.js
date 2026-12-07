import { describe, expect, it } from 'vitest';
import { crearCalcularPresupuestoUseCase } from '../src/application/calcularPresupuestoUseCase.js';

const calcular = crearCalcularPresupuestoUseCase();

describe('HU04 / calcularPresupuesto', () => {
  it('Given bus y 2 personas, When se calculan 3 días, 2 atractivos y S/ 30 por plato, Then suma los tres rubros', () => {
    const resultado = calcular({ tramo: 'Piura → Máncora', transporte: 'bus', personas: 2, dias: 3, atractivos: 2, presupuestoPorPlato: 30 });
    expect(resultado).toMatchObject({ transporteCosto: 50, entradas: 60, alimentacion: 360, total: 470 });
  });

  it('Given auto propio y 1 persona, When se calculan 2 días y 1 atractivo, Then usa km × 0.8', () => {
    const resultado = calcular({ tramo: 'Trujillo → Cajamarca', transporte: 'auto propio', personas: 1, dias: 2, atractivos: 1, presupuestoPorPlato: 20 });
    expect(resultado).toMatchObject({ transporteCosto: 232, entradas: 15, alimentacion: 80, total: 327 });
  });

  it('Given los mismos valores de P07, Then alimentación usa personas × días × 2 × presupuesto por plato', () => {
    const resultado = calcular({ tramo: 'Piura → Máncora', transporte: 'bus', personas: 2, dias: 3, atractivos: 0, presupuestoPorPlato: 30 });
    expect(resultado.alimentacion).toBe(360);
  });
});
