import { calcularPresupuesto } from '../domain/services/calcularPresupuesto.js';

export function crearCalcularPresupuestoUseCase() {
  return (datos) => calcularPresupuesto(datos);
}
