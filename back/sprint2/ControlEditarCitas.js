/**
 * RESUMEN: El cerebro de "Modificar cita" y "Eliminar cita": revisa el horario laboral y que no haya cruce de horarios; guarda con ArchivoJsonEditable. Lo llama server.js.
 *
 * ARCHIVO: back/sprint2/ControlEditarCitas.js
 * CAPA:    control (lógica y reglas de negocio) — 2do SPRINT
 * HISTORIAS: Modificar cita y Eliminar cita
 *
 * LO LLAMA: server.js  (rutas PUT y DELETE /api/citas/:id)
 * LLAMA A:  modelo/Cita.js (1er sprint) y sprint2/ArchivoJsonEditable.js
 */

const ArchivoJsonEditable = require('./ArchivoJsonEditable');
const Cita = require('../modelo/Cita');

// Regla del Brief: solo de 8:00 a 12:00 y de 2:00 a 6:00 (bloques de 1 hora). Igual que en ControlCitas.
const HORAS_PERMITIDAS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

class ControlEditarCitas {

  constructor() {
    this.archivo = new ArchivoJsonEditable('citas');
  }

  // HU Modificar cita: valida → verifica que exista → verifica que no haya cruce → guarda
  // La mascota NO se cambia: se cambia el veterinario, el tipo, la fecha o la hora
  async modificar(id, datos) {
    // 1. Valida datos
    if (datos.veterinarioId == '' || datos.tipo == '' || datos.fecha == '' || datos.hora == '') {
      return { ok: false, mensaje: 'Datos inválidos: todos los campos son obligatorios' };
    }
    if (!HORAS_PERMITIDAS.includes(datos.hora)) {
      return { ok: false, mensaje: 'Datos inválidos: la hora debe estar entre 8:00-12:00 o 2:00-6:00' };
    }

    // 2. Verifica que la cita exista
    const cita = await this.archivo.buscarPorId(id);
    if (cita == null) {
      return { ok: false, mensaje: 'La cita no existe' };
    }
    datos.mascotaId = cita.mascotaId; // la mascota sigue siendo la misma

    // 3. Verifica disponibilidad: ni el veterinario ni la mascota pueden tener OTRA cita a esa hora
    const citas = await this.archivo.leerTodos();
    for (const otra of citas) {
      const mismaHora = otra.fecha == datos.fecha && otra.hora == datos.hora;
      const mismoVeterinario = otra.veterinarioId == datos.veterinarioId;
      const mismaMascota = otra.mascotaId == datos.mascotaId;
      if (otra.id != id && mismaHora && (mismoVeterinario || mismaMascota)) {
        return { ok: false, mensaje: 'Cruce de horarios detectado: el veterinario o la mascota ya tienen una cita a esa hora' };
      }
    }

    // 4. Arma la cita con los datos nuevos (conserva su estado) y la guarda
    const citaModificada = new Cita(datos);
    citaModificada.estado = cita.estado;
    await this.archivo.modificar(id, citaModificada);
    return { ok: true, mensaje: 'Cita modificada con éxito' };
  }

  // HU Eliminar cita: verifica que exista → la elimina
  async eliminar(id) {
    const cita = await this.archivo.buscarPorId(id);
    if (cita == null) {
      return { ok: false, mensaje: 'La cita no existe' };
    }
    await this.archivo.eliminar(id);
    return { ok: true, mensaje: 'Cita eliminada con éxito' };
  }
}

module.exports = ControlEditarCitas;
