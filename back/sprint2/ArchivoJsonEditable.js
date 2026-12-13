/**
 * RESUMEN: Es un ArchivoJson que además sabe MODIFICAR y ELIMINAR registros. Lo usan los ControlEditar... del 2do sprint.
 *
 * ARCHIVO: back/sprint2/ArchivoJsonEditable.js
 * CAPA:    persistencia (acceso a la base de datos) — 2do SPRINT
 *
 * QUÉ ES:  Una clase HIJA de ArchivoJson ("extends" = hereda).
 *          Hereda de ArchivoJson: leerTodos(), buscarPorId() y agregar().
 *          Le agrega dos métodos nuevos:  modificar()  y  eliminar().
 *          Así la clase ArchivoJson del 1er sprint queda igual que en el diagrama de clases.
 *
 * LA USAN: todas las clases de back/sprint2/ (ControlEditarClientes, ControlEditarMascotas, ...)
 */

const ArchivoJson = require('../persistencia/ArchivoJson'); // la clase padre (1er sprint)
const { Redis } = require('@upstash/redis');                // librería para hablar con la base de datos
const redis = Redis.fromEnv();                              // misma conexión que usa ArchivoJson

class ArchivoJsonEditable extends ArchivoJson {

  // Cambia el registro que tiene ese id por el registro nuevo (el id no cambia)
  async modificar(id, registro) {
    const lista = await this.leerTodos();
    for (let i = 0; i < lista.length; i++) {
      if (lista[i].id == id) {
        registro.id = lista[i].id; // conserva el mismo id
        lista[i] = registro;       // reemplaza el registro viejo por el nuevo
      }
    }
    await redis.set(this.nombre, lista);
  }

  // Quita de la lista el registro que tiene ese id
  async eliminar(id) {
    const lista = await this.leerTodos();
    const listaNueva = [];
    for (const registro of lista) {
      if (registro.id != id) {
        listaNueva.push(registro); // se quedan todos menos el que se elimina
      }
    }
    await redis.set(this.nombre, listaNueva);
  }
}

module.exports = ArchivoJsonEditable;
