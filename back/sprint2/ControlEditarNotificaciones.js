/**
 * RESUMEN: El cerebro de "Modificar notificación" y "Eliminar notificación": revisa que el cliente siga teniendo Telegram y vuelve a armar el mensaje. Lo llama server.js.
 *
 * ARCHIVO: back/sprint2/ControlEditarNotificaciones.js
 * CAPA:    control (lógica y reglas de negocio) — 2do SPRINT
 * HISTORIAS: Modificar notificación y Eliminar notificación
 *
 * LO LLAMA: server.js  (rutas PUT y DELETE /api/notificaciones/:id)
 * LLAMA A:  modelo/Notificacion.js (1er sprint) y sprint2/ArchivoJsonEditable.js
 */

const ArchivoJsonEditable = require('./ArchivoJsonEditable');
const Notificacion = require('../modelo/Notificacion');

class ControlEditarNotificaciones {

  constructor() {
    this.archivo = new ArchivoJsonEditable('notificaciones');
    this.archivoClientes = new ArchivoJsonEditable('clientes');
    this.archivoMascotas = new ArchivoJsonEditable('mascotas');
  }

  // HU Modificar notificación: valida → verifica que exista → revisa Telegram → arma el mensaje → guarda
  // El cliente y la mascota NO se cambian: se cambia el servicio, la fecha o la hora
  async modificar(id, datos) {
    // 1. Valida que estén todos los campos
    if (datos.servicio == '' || datos.fecha == '' || datos.hora == '') {
      return { ok: false, mensaje: 'Debe completar todos los campos requeridos' };
    }

    // 2. Verifica que la notificación exista
    const notificacion = await this.archivo.buscarPorId(id);
    if (notificacion == null) {
      return { ok: false, mensaje: 'La notificación no existe' };
    }
    datos.clienteId = notificacion.clienteId; // mismo cliente
    datos.mascotaId = notificacion.mascotaId; // misma mascota

    // 3. Regla: el cliente debe tener cuenta de Telegram (pudo habérsela quitado en "Modificar cliente")
    const cliente = await this.archivoClientes.buscarPorId(datos.clienteId);
    if (cliente.telegram == '') {
      return { ok: false, mensaje: 'El cliente no posee cuenta de telegram' };
    }

    // 4. Vuelve a armar el mensaje con los datos nuevos (igual que en Crear notificación)
    const mascota = await this.archivoMascotas.buscarPorId(datos.mascotaId);
    datos.mensaje = 'Hola ' + cliente.nombre + ', le recordamos: ' + datos.servicio +
                    ' para ' + mascota.nombre + ' el ' + datos.fecha + ' a las ' + datos.hora;

    // 5. Arma la notificación (queda "Pendiente") y la guarda
    const notificacionModificada = new Notificacion(datos);
    await this.archivo.modificar(id, notificacionModificada);
    return { ok: true, mensaje: 'Notificación modificada exitosamente' };
  }

  // HU Eliminar notificación: verifica que exista → la elimina
  async eliminar(id) {
    const notificacion = await this.archivo.buscarPorId(id);
    if (notificacion == null) {
      return { ok: false, mensaje: 'La notificación no existe' };
    }
    await this.archivo.eliminar(id);
    return { ok: true, mensaje: 'Notificación eliminada exitosamente' };
  }
}

module.exports = ControlEditarNotificaciones;
