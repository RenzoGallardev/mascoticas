/**
 * RESUMEN: El cerebro de "Modificar cliente": revisa los datos y que la cédula no sea de otro cliente; guarda con ArchivoJsonEditable. Lo llama server.js.
 *
 * ARCHIVO: back/sprint2/ControlEditarClientes.js
 * CAPA:    control (lógica y reglas de negocio) — 2do SPRINT
 * HISTORIA: Modificar cliente
 *
 * LO LLAMA: server.js  (ruta PUT /api/clientes/:id)
 * LLAMA A:  modelo/Cliente.js (1er sprint) y sprint2/ArchivoJsonEditable.js
 *
 * Todos los métodos devuelven: { ok: true o false, mensaje: '...' }
 */

const ArchivoJsonEditable = require('./ArchivoJsonEditable');
const Cliente = require('../modelo/Cliente');

class ControlEditarClientes {

  constructor() {
    this.archivo = new ArchivoJsonEditable('clientes'); // lista "clientes" en la base de datos Redis
  }

  // HU Modificar cliente: valida → verifica que exista → verifica la cédula → guarda los cambios
  async modificar(id, datos) {
    // 1. Valida que estén los datos obligatorios
    if (datos.cedula == '' || datos.nombre == '' || datos.apellido == '' || datos.telefono == '') {
      return { ok: false, mensaje: 'Datos inválidos: cédula, nombre, apellido y teléfono son obligatorios' };
    }

    // 2. Verifica que el cliente exista
    const cliente = await this.archivo.buscarPorId(id);
    if (cliente == null) {
      return { ok: false, mensaje: 'El cliente no existe' };
    }

    // 3. Verifica que la cédula no la tenga OTRO cliente
    const clientes = await this.archivo.leerTodos();
    for (const otro of clientes) {
      if (otro.cedula == datos.cedula && otro.id != id) {
        return { ok: false, mensaje: 'Esa cédula ya pertenece a otro cliente' };
      }
    }

    // 4. Arma el cliente con los datos nuevos y lo guarda en el lugar del viejo
    const clienteModificado = new Cliente(datos);
    await this.archivo.modificar(id, clienteModificado);
    return { ok: true, mensaje: 'Cliente modificado con éxito' };
  }
}

module.exports = ControlEditarClientes;
