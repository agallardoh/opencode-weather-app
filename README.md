## Weather CLI APP

El objetivo de esta aplicación es que creemos una aplicación de consola que pida que ingresemos la ciudad, Al final, generaremos un binario ejecutable.

### Opciones:

- Ingresar el nombre de una ciudad.
- Guardar la ciudad por defecto.
- Registrar varias otras ciudades para buscar el clima en esas otras ciudades.
- Consultar el pronóstico de una ciudad guardada para hoy y los seis días siguientes, según su hora local. Cada fecha muestra el estado del tiempo y las temperaturas mínima y máxima en la unidad configurada.

## Stack

- Bun.js
- OpenMeteo

## Ejemplo de petición http:

1. Paso 1: Geocoding API.
2. Paso 2: OpenMeteo API.

```
https://geocoding-api.open-meteo.com/v1/search?name=Ottawa&count=1&language=es&format=json
https://api.open-meteo.com/v1/forecast?latitude=45.41117&longitude=-75.69812&current=temperature_2m
```

## Ejecutar y compilar

El punto de entrada de la CLI es `src/index.ts`.

```bash
bun install --frozen-lockfile
bun dev
bun run test
bun run build
```

`bun run test` ejecuta las pruebas de `tests/` con `bun:test`, sin conexión a Internet y con ajustes temporales. `bun run build` ejecuta primero esas mismas pruebas: si alguna falla, se detiene antes de compilar.

El ejecutable se genera en `dist/weather` (`dist/weather.exe` en Windows) y no requiere Bun. Necesita conexión a Internet para buscar ciudades y consultar temperaturas.

La primera ciudad guardada queda como default. Si la eliminas, la primera restante pasa a ser la default. Las ciudades y la unidad (°C o °F) se conservan en `.weather-cli/ajustes.json` dentro de tu carpeta de usuario.

### Ejemplo del menú
Esta es la apariencia que deseamos crear

```bash
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (1)
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  6. Pronóstico de 7 días
  8. Ajustes (°C)
  9. Salir
════════════════════════════════════════
  Selecciona una opción: 5
```
