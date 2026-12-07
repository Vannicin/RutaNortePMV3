# RutaNorte - PMV 3

Plataforma de experiencias turísticas inteligentes para el norte del Perú. El PMV 3 extiende el itinerario gastronómico del PMV 2 con el copiloto predictivo de ruta ante imprevistos.

## Funcionalidades

- Backend Node.js + Express con arquitectura hexagonal.
- HU04: cálculo de transporte, entradas y alimentación.
- HU-IA02/HU05: recomendaciones gastronómicas y paradas rápidas.
- HU06: itinerarios en memoria, enlace público de solo lectura y PDF descargable.
- HU-IA03: riesgo de clima, derrumbes y tráfico, comparación de rutas y actualización del itinerario.
- Frontend React + Vite + React Router con diseño mobile-first, fuentes Bricolage Grotesque/Figtree, paleta RutaNorte y grecas SVG.

## Requisitos

Node.js 20 o superior y npm.

## Instalación en Windows

Desde PowerShell, en la raíz del proyecto:

```powershell
cd D:\Proyectos\proy_pmv3
npm.cmd install
```

Se usa `npm.cmd` para evitar bloqueos de `npm.ps1` en PowerShell.

## Ejecución

Abrir dos terminales en `D:\Proyectos\proy_pmv3`.

Terminal 1 - backend:

```powershell
npm.cmd run dev
```

API disponible en `http://localhost:3000`.

Terminal 2 - frontend:

```powershell
npm.cmd run dev:frontend
```

Aplicación disponible normalmente en `http://localhost:5173`.

## Modo demostración

El selector de escenarios del copiloto solo aparece cuando la URL incluye `?demo=1`:

```text
http://localhost:5173/copiloto?demo=1
```

| Parámetro | Resultado |
| --- | --- |
| `real` | Consulta clima real en Open-Meteo y usa incidentes demo. |
| `alto` | Lluvia 6 mm/h, viento 35 km/h, congestión 40 y derrumbe nivel 2. |
| `medio` | Lluvia 2 mm/h, viento 20 km/h, congestión 55 y sin derrumbe. |
| `bajo` | Sin lluvia, viento 8 km/h, congestión 20 y sin derrumbe. |
| `sin_datos` | Simula la caída de la fuente y muestra el estado sin datos. |

## Recorrido completo del PMV 3

1. Abrir `http://localhost:5173/itinerario` (P03).
2. Pulsar `Abrir copiloto de ruta`.
3. En P08 consultar las condiciones y pulsar `Ver alternativa`.
4. En P08-B elegir `Aceptar cambio`.
5. En P03-C comprobar `Ruta actualizada` y la alternativa elegida.
6. Pulsar `Descargar PDF`; el PDF incluye la ruta con formato `Ruta: Alternativa por la costa - 215 km - 3 h 45 min`.
7. Pulsar `Copiar enlace` y abrir la URL pública `/i/:id`.

El botón `Buscar parada cerca` del copiloto lleva a P06 y reutiliza HU-IA02 con el tramo actual.

## Pruebas y build

```powershell
npm.cmd test
npm.cmd run build
```

Las pruebas de backend usan puertos simulados para que no dependan de internet.

## Limitaciones conocidas

- Derrumbes y tráfico son datos simulados en `data/incidentes_demo.json`; no son reportes oficiales ni tiempo real.
- El clima real requiere internet y consulta la API gratuita de Open-Meteo.
- Los itinerarios se guardan en memoria mediante `MemoryItinerarioRepository` y se pierden al reiniciar el backend.
- Los coeficientes de `backend/src/domain/modelo_riesgo.json` son iniciales y deben reemplazarse por los entrenados en Colab.
- No se implementan login, pagos, PostgreSQL, Docker ni mapas reales.

## API principal

- `GET /api/tramos`
- `GET /api/preferencias`
- `POST /api/presupuesto`
- `POST /api/recomendaciones`
- `POST /api/itinerarios`
- `GET /api/itinerarios/:id`
- `GET /i/:id`
- `GET /api/copiloto/riesgo?tramo=...&escenario=...`
- `GET /api/copiloto/alternativa?tramo=...&escenario=...`
