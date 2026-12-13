/**
 * RESUMEN: El cerebro de "Modificar mascota" y "Eliminar mascota": revisa los datos y que la mascota no tenga citas ni notificaciones antes de borrarla. Lo llama server.js.
 *
 * ARCHIVO: back/sprint2/ControlEditarMascotas.js
 * CAPA:    control (lógica y reglas de negocio) — 2do SPRINT
 * HISTORIAS: Modificar mascota y Eliminar mascota
 *
 * LO LLAMA: server.js  (rutas PUT y DELETE /api/mascotas/:id)
 * LLAMA A:  modelo/Mascota.js (1er sprint) y sprint2/ArchivoJsonEditable.js
 */

const ArchivoJsonEditable = require('./ArchivoJsonEditable');
const Mascota = require('../modelo/Mascota');

class ControlEditarMascotas {

  constructor() {
    this.archivo = new ArchivoJsonEditable('mascotas');
    this.archivoCitas = new ArchivoJsonEditable('citas');                   // para revisar si tiene citas
    this.archivoNotificaciones = new ArchivoJsonEditable('notificaciones'); // para revisar si tiene notificaciones
  }

  // HU Modificar mascota: valida → verifica que exista → guarda los cambios
  // El dueño NO se cambia aquí: la mascota sigue con el mismo dueño (regla: no hay mascotas sin dueño)
  async modificar(id, datos) {
    // 1. Valida que estén los datos obligatorios
    if (datos.nombre == '' || datos.especie == '') {
      return { ok: false, mensaje: 'Datos inválidos: nombre y especie son obligatorios' };
    }

    // 2. Verifica que la mascota exista
    const mascota = await this.archivo.buscarPorId(id);
    if (mascota == null) {
      return { ok: false, mensaje: 'La mascota no existe' };
    }

    // 3. Arma la mascota con los datos nuevos (con el MISMO dueño) y la guarda
    datos.clienteId = mascota.clienteId;
    const mascotaModificada = new Mascota(datos);
    await this.archivo.modificar(id, mascotaModificada);
    return { ok: true, mensaje: 'Mascota modificada con éxito' };
  }

  // HU Eliminar mascota: verifica que exista → que no tenga citas ni notificaciones → la elimina
  async eliminar(id) {
    // 1. Verifica que la mascota exista
    const mascota = await this.archivo.buscarPorId(id);
    if (mascota == null) {
      return { ok: false, mensaje: 'La mascota no existe' };
    }

    // 2. Regla: no se puede eliminar una mascota que tiene citas registradas
    const citas = await this.archivoCitas.leerTodos();
    for (const cita of citas) {
      if (cita.mascotaId == id) {
        return { ok: false, mensaje: 'No se puede eliminar: la mascota tiene citas registradas' };
      }
    }

    // 3. Regla: no se puede eliminar una mascota que tiene notificaciones registradas
    const notificaciones = await this.archivoNotificaciones.leerTodos();
    for (const notificacion of notificaciones) {
      if (notificacion.mascotaId == id) {
        return { ok: false, mensaje: 'No se puede eliminar: la mascota tiene notificaciones registradas' };
      }
    }

    // 4. La elimina
    await this.archivo.eliminar(id);
    return { ok: true, mensaje: 'Mascota eliminada con éxito' };
  }
}

module.exports = ControlEditarMascotas;
