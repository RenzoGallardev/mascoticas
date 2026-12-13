# Mascoticas — Equipo 57-7

Sistema interno para un consultorio veterinario. Primer y Segundo Sprint.

## Link

**[https://mascoticas.vercel.app](https://mascoticas.vercel.app/inicio/menu.html)** — se abre desde cualquier dispositivo.

Está publicado en Vercel y conectado a GitHub: cada vez que se sube algo a GitHub, Vercel se actualiza solo.
Los datos se guardan en una base de datos en línea (Upstash Redis, conectada desde la pestaña Storage de Vercel).


## Carpetas

```
public/                ← FRONT: las páginas (HTML + JavaScript). Vercel exige el nombre "public".
  comun/               código que usan todas las pantallas (conexión con el back, tablas, estilos)
  inicio/              login y menú principal
  clientes/            Renzo    — Crear cliente, Consultar cliente
  mascotas/            Ian      — Registrar mascota, Consultar mascota
  empleados/           Ángel    — Crear empleado, Consultar empleado
  citas/               Jawi     — Crear cita médica, Consultar citas del día
  notificaciones/      Niyerlin — Crear notificación, Consultar notificación
  imagenes/            logo
  sprint2/             2do SPRINT: pantallas de Modificar y Eliminar (editarClientes, editarMascotas, ...)

server.js              ← BACK: la "puerta". RECIBE todas las peticiones del front (rutas /api/...)
back/                  ← BACK: el resto
  control/             LÓGICA: reglas de negocio (una clase por módulo)
  modelo/              ENTIDADES: qué datos tiene un cliente, una mascota, etc.
  persistencia/        ArchivoJson: la única clase que lee y guarda datos
  datos/               datos con los que arranca el sistema (los usuarios de prueba)
  sprint2/             2do SPRINT: ControlEditar... (lógica de Modificar y Eliminar) y ArchivoJsonEditable
```

Front y back siguen separados: el front solo habla con el back pidiendo direcciones `/api/...`.

## El recorrido (lo que pregunta la profe en la defensa)

Todas las historias siguen **el mismo camino**. Ejemplo con *Crear cliente*:

| # | Pregunta de la profe | Respuesta | Archivo |
|---|---|---|---|
| 1 | ¿Dónde está la interfaz? | Formulario "Registrar cliente" | `public/clientes/clientes.html` |
| 2 | ¿Qué método se ejecuta al presionar OK? | `PantallaClientes.guardarCliente()` (el botón llama a `pantalla.guardarCliente()`) | `public/clientes/clientes.js` |
| 3 | ¿Qué método valida los campos? | `ValidadorCliente.validar()` | `public/clientes/clientes.js` |
| 4 | ¿Qué método comunica el front con el back? | `conexion.enviar('POST', '/clientes')` | `public/comun/comun.js` |
| 5 | ¿Quién recibe en el back? | `app.post('/api/clientes')` | `server.js` |
| 6 | ¿Y qué hace después? | `ControlClientes.crear()`: revisa que la cédula no exista | `back/control/ControlClientes.js` |
| 7 | ¿Quién guarda? | `ArchivoJson.agregar()` | `back/persistencia/ArchivoJson.js` |
| 8 | ¿Dónde queda? | En la base de datos en línea (Upstash Redis), en la lista "clientes" | |

Para las demás historias, cambia "clientes" por "mascotas", "empleados", "citas" o "notificaciones".

### Preguntas típicas
- **¿El front es orientado a objetos?** Sí. Cada archivo `.js` tiene sus clases y de cada clase se crea **un objeto**:
  - `comun.js`: `ConexionBack` → `conexion`, `Sesion` → `sesion`, `Ayudante` → `ayudante`.
  - Cada pantalla: `Validador...` (revisa el formulario) y `Pantalla...` → `pantalla` (los métodos que llaman los botones).
  - Ejemplo: el botón OK de clientes hace `onclick="pantalla.guardarCliente()"`.
- **¿Por qué validan en el front y también en el back?** En el front se revisa el formato (campos vacíos, números) para no mandar datos malos al back. En el back se revisan las reglas que necesitan los datos guardados (cédula repetida, cruce de horarios) y el rol (solo la secretaria crea).
- **¿Quién habla con la base de datos?** Solo `ArchivoJson` (carpeta `back/persistencia`).
- **¿Cómo sabe el back quién está usando el sistema?** Al iniciar sesión se guarda el rol en el navegador, y `conexion.enviar` lo manda en cada petición. El back revisa que sea `secretaria` antes de crear.
- **¿Dónde están las reglas del Brief?**
  - Horario de 8–12 y 2–6, y no dos citas a la misma hora: `ControlCitas.crear()`
  - Mascota con dueño existente: `ControlMascotas.crear()`
  - Cliente con Telegram: `ControlNotificaciones.crear()`
  - Solo la secretaria crea: `server.js` (la línea `if (req.headers.rol != 'secretaria')`)


## Segundo Sprint (Modificar y Eliminar)

Historias del Backlog (Brief), todas **solo de la secretaria**:

| Módulo | Historias | Pantalla (front) | Lógica (back) |
|---|---|---|---|
| Clientes | Modificar cliente | `public/sprint2/editarClientes` | `back/sprint2/ControlEditarClientes.js` |
| Mascotas | Modificar mascota, Eliminar mascota | `public/sprint2/editarMascotas` | `back/sprint2/ControlEditarMascotas.js` |
| Empleados | Modificar empleado, Eliminar empleado | `public/sprint2/editarEmpleados` | `back/sprint2/ControlEditarEmpleados.js` |
| Citas | Modificar cita, Eliminar cita | `public/sprint2/editarCitas` | `back/sprint2/ControlEditarCitas.js` |
| Notificaciones | Modificar notificación, Eliminar notificación | `public/sprint2/editarNotificaciones` | `back/sprint2/ControlEditarNotificaciones.js` |

**Por qué una carpeta aparte (`sprint2/`):** las clases del 1er sprint quedan **exactamente** como en el diagrama de clases de la 4ta entrega. Lo nuevo del 2do sprint está separado (la profe acepta diferencias del 2do sprint si están en una carpeta propia y se justifican).

**Mismo recorrido que el 1er sprint.** Ejemplo con *Modificar cliente*:

| # | Pregunta de la profe | Respuesta | Archivo |
|---|---|---|---|
| 1 | ¿Dónde está la interfaz? | "Modificar cliente" (lista para elegir + formulario) | `public/sprint2/editarClientes.html` |
| 2 | ¿Qué método se ejecuta al presionar OK? | `PantallaEditarClientes.modificarCliente()` | `public/sprint2/editarClientes.js` |
| 3 | ¿Qué método valida los campos? | `ValidadorEditarCliente.validar()` | `public/sprint2/editarClientes.js` |
| 4 | ¿Qué método comunica el front con el back? | `conexion.enviar('PUT', '/clientes/' + id)` | `public/comun/comun.js` |
| 5 | ¿Quién recibe en el back? | `app.put('/api/clientes/:id')` | `server.js` |
| 6 | ¿Y qué hace después? | `ControlEditarClientes.modificar()`: revisa que la cédula no sea de otro cliente | `back/sprint2/ControlEditarClientes.js` |
| 7 | ¿Quién guarda? | `ArchivoJsonEditable.modificar()` (hija de `ArchivoJson`) | `back/sprint2/ArchivoJsonEditable.js` |
| 8 | ¿Dónde queda? | En Upstash Redis, en la lista "clientes" | |

*Eliminar* es igual, pero con el botón **Eliminar**, `conexion.enviar('DELETE', ...)`, `app.delete(...)`, `ControlEditar....eliminar()` y `ArchivoJsonEditable.eliminar()`.

**Reglas nuevas del 2do sprint:**
- No se elimina una mascota con citas o notificaciones: `ControlEditarMascotas.eliminar()`
- No se elimina un veterinario con citas, ni la única secretaria: `ControlEditarEmpleados.eliminar()`
- Al modificar una cita se revisan otra vez el horario y el cruce de horarios: `ControlEditarCitas.modificar()`
- Al modificar una notificación se revisa otra vez el Telegram y se vuelve a armar el mensaje: `ControlEditarNotificaciones.modificar()`

**Lo único que se tocó del 1er sprint** (ninguna clase cambió de atributos ni de métodos):
- `server.js`: las 9 rutas nuevas (`app.put` y `app.delete`).
- `inicio/menu.html`: los 5 botones nuevos del menú.
- `comun.js`: `ConexionBack.enviar()` ahora manda los datos también con `PUT` (antes solo con `POST`).
- `ArchivoJson.agregar()`: el id nuevo es el mayor id + 1 (antes era la cantidad + 1, y al eliminar se habría repetido un id).
