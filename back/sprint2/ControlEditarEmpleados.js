/**
 * RESUMEN: El cerebro de "Modificar empleado" y "Eliminar empleado": revisa que no se repitan cédula ni usuario, y que no se borre un veterinario con citas ni la última secretaria. Lo llama server.js.
 *
 * ARCHIVO: back/sprint2/ControlEditarEmpleados.js
 * CAPA:    control (lógica y reglas de negocio) — 2do SPRINT
 * HISTORIAS: Modificar empleado y Eliminar empleado
 *
 * LO LLAMA: server.js  (rutas PUT y DELETE /api/empleados/:id)
 * LLAMA A:  modelo/Empleado.js (1er sprint) y sprint2/ArchivoJsonEditable.js
 */

const ArchivoJsonEditable = require('./ArchivoJsonEditable');
const Empleado = require('../modelo/Empleado');

class ControlEditarEmpleados {

  constructor() {
    this.archivo = new ArchivoJsonEditable('empleados');
    this.archivoCitas = new ArchivoJsonEditable('citas'); // para revisar si el veterinario tiene citas
  }

  // HU Modificar empleado: valida → verifica que exista → que cédula y usuario no sean de otro → guarda
  // Si la clave llega vacía, se deja la clave que ya tenía
  async modificar(id, datos) {
    // 1. Valida que los datos básicos estén completos
    if (datos.cedula == '' || datos.nombre == '' || datos.apellido == '' || datos.rol == '' || datos.usuario == '') {
      return { ok: false, mensaje: 'Debe completar todos los campos requeridos del empleado' };
    }

    // 2. Verifica que el empleado exista
    const empleado = await this.archivo.buscarPorId(id);
    if (empleado == null) {
      return { ok: false, mensaje: 'El empleado no existe' };
    }

    // 3. Verifica que la cédula y el usuario no los tenga OTRO empleado
    const empleados = await this.archivo.leerTodos();
    for (const otro of empleados) {
      if (otro.cedula == datos.cedula && otro.id != id) {
        return { ok: false, mensaje: 'Esa cédula ya pertenece a otro empleado' };
      }
      if (otro.usuario == datos.usuario && otro.id != id) {
        return { ok: false, mensaje: 'Ese nombre de usuario ya está en uso' };
      }
    }

    // 4. Si no escribió clave nueva, conserva la anterior
    if (datos.clave == '') {
      datos.clave = empleado.clave;
    }

    // 5. Arma el empleado con los datos nuevos y lo guarda
    const empleadoModificado = new Empleado(datos);
    await this.archivo.modificar(id, empleadoModificado);
    return { ok: true, mensaje: 'Empleado modificado con éxito' };
  }

  // HU Eliminar empleado: verifica que exista → reglas → lo elimina
  async eliminar(id) {
    // 1. Verifica que el empleado exista
    const empleado = await this.archivo.buscarPorId(id);
    if (empleado == null) {
      return { ok: false, mensaje: 'El empleado no existe' };
    }

    // 2. Regla: no se puede eliminar un veterinario que tiene citas registradas
    const citas = await this.archivoCitas.leerTodos();
    for (const cita of citas) {
      if (cita.veterinarioId == id) {
        return { ok: false, mensaje: 'No se puede eliminar: el veterinario tiene citas registradas' };
      }
    }

    // 3. Regla: debe quedar al menos una secretaria (si no, nadie podría crear ni modificar nada)
    if (empleado.rol == 'secretaria') {
      const empleados = await this.archivo.leerTodos();
      let cantidadSecretarias = 0;
      for (const otro of empleados) {
        if (otro.rol == 'secretaria') {
          cantidadSecretarias = cantidadSecretarias + 1;
        }
      }
      if (cantidadSecretarias == 1) {
        return { ok: false, mensaje: 'No se puede eliminar: es la única secretaria del sistema' };
      }
    }

    // 4. Lo elimina
    await this.archivo.eliminar(id);
    return { ok: true, mensaje: 'Empleado eliminado con éxito' };
  }
}

module.exports = ControlEditarEmpleados;
