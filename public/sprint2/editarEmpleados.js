/**
 * RESUMEN: El código de la pantalla "Modificar / eliminar empleado": muestra los datos del empleado elegido, los valida y los manda al back con comun.js. Lo activan los botones de editarEmpleados.html.
 *
 * ARCHIVO: public/sprint2/editarEmpleados.js   (2do SPRINT)
 * HISTORIAS: Modificar empleado y Eliminar empleado
 *
 * RECORRIDO DE "MODIFICAR EMPLEADO":
 *   1. Interfaz ............ editarEmpleados.html
 *   2. Botón OK ............ PantallaEditarEmpleados.modificarEmpleado()   (este archivo)
 *   3. Valida campos ....... ValidadorEditarEmpleado.validar()              (este archivo)
 *   4. Front → back ........ conexion.enviar('PUT', '/empleados/' + id)     (comun.js)
 *   5. Recibe en el back ... app.put('/api/empleados/:id')                  (server.js)
 *   6. Lógica .............. ControlEditarEmpleados.modificar()             (cédula y usuario no repetidos)
 *   7. Guarda .............. ArchivoJsonEditable.modificar()  →  Redis, lista "empleados"
 *
 * RECORRIDO DE "ELIMINAR EMPLEADO":
 *   1. Interfaz ............ editarEmpleados.html
 *   2. Botón Eliminar ...... PantallaEditarEmpleados.eliminarEmpleado()    (pide confirmación)
 *   3. Front → back ........ conexion.enviar('DELETE', '/empleados/' + id)
 *   4. Recibe en el back ... app.delete('/api/empleados/:id')              (server.js)
 *   5. Lógica .............. ControlEditarEmpleados.eliminar()             (veterinario sin citas; no la única secretaria)
 *   6. Borra ............... ArchivoJsonEditable.eliminar()   →  Redis, lista "empleados"
 */

class ValidadorEditarEmpleado {
  validar(datos) {
    const errores = [];
    if (datos.cedula == '') {
      errores.push({ campo: 'cedula', mensaje: 'La cédula es obligatoria' });
    } else if (isNaN(datos.cedula)) {
      errores.push({ campo: 'cedula', mensaje: 'La cédula solo debe tener números' });
    }
    if (datos.rol == '') {
      errores.push({ campo: 'rol', mensaje: 'El rol es obligatorio' });
    }
    if (datos.nombre == '') {
      errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
    }
    if (datos.apellido == '') {
      errores.push({ campo: 'apellido', mensaje: 'El apellido es obligatorio' });
    }
    if (datos.usuario == '') {
      errores.push({ campo: 'usuario', mensaje: 'El usuario es obligatorio' });
    }
    // La clave es opcional: vacía = no se cambia. Si escribe una nueva, debe tener al menos 6 caracteres.
    if (datos.clave != '' && datos.clave.length < 6) {
      errores.push({ campo: 'clave', mensaje: 'La clave debe tener al menos 6 caracteres' });
    }
    return errores;
  }
}


// Clase de la pantalla: tiene los métodos que llaman los botones de editarEmpleados.html
class PantallaEditarEmpleados {

  constructor() {
    this.listaEmpleados = [];    // los empleados que se muestran en la lista
    this.empleadoElegido = null; // el empleado que se está modificando o eliminando
  }

  // Pide los empleados al back (de todos los roles) y los pone en la lista para elegir
  async cargarEmpleados() {
    const respuesta = await conexion.enviar('GET', '/empleados?rol=');
    this.listaEmpleados = respuesta.datos;

    const opciones = [];
    for (const empleado of this.listaEmpleados) {
      opciones.push({ valor: empleado.id, texto: empleado.cedula + ' - ' + empleado.nombre + ' ' + empleado.apellido + ' (' + empleado.rol + ')' });
    }
    ayudante.llenarSelect('selectEmpleado', opciones);
  }

  // Al elegir un empleado en la lista: busca sus datos y los muestra en el formulario
  elegirEmpleado() {
    const id = document.getElementById('selectEmpleado').value;

    this.empleadoElegido = null;
    for (const empleado of this.listaEmpleados) {
      if (empleado.id == id) {
        this.empleadoElegido = empleado;
      }
    }

    if (this.empleadoElegido == null) {   // eligió "-- Seleccione --"
      ayudante.ocultarFormulario('seccionFormulario');
      return;
    }
    ayudante.mostrarFormulario('seccionFormulario', 'formulario');
    this.mostrarDatos(this.empleadoElegido);
  }

  // Copia los datos del empleado en los campos del formulario (cada campo se llama igual que el dato)
  // La clave NO llega del back (nunca se envía al front), por eso ese campo queda vacío
  mostrarDatos(empleado) {
    const formulario = document.getElementById('formulario');
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        campo.value = empleado[campo.name] || ''; // si el dato no existe, deja el campo vacío
      }
    }
  }

  // HU Modificar empleado: se ejecuta al presionar OK
  async modificarEmpleado() {
    const datos = ayudante.leerFormulario('formulario');

    const errores = new ValidadorEditarEmpleado().validar(datos);
    if (ayudante.mostrarErrores('formulario', errores) == false) {
      return;
    }

    if (confirm('¿Desea guardar los cambios del empleado?') == false) {
      return;
    }

    const respuesta = await conexion.enviar('PUT', '/empleados/' + this.empleadoElegido.id, datos);
    alert(respuesta.mensaje); // "Empleado modificado con éxito" o el error

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarEmpleados();
    }
  }

  // HU Eliminar empleado: se ejecuta al presionar Eliminar
  async eliminarEmpleado() {
    const nombre = this.empleadoElegido.nombre + ' ' + this.empleadoElegido.apellido;
    if (confirm('¿Desea eliminar a ' + nombre + '? Esta acción no se puede deshacer.') == false) {
      return;
    }

    // El back revisa que no sea un veterinario con citas ni la única secretaria
    const respuesta = await conexion.enviar('DELETE', '/empleados/' + this.empleadoElegido.id);
    alert(respuesta.mensaje); // "Empleado eliminado con éxito" o "No se puede eliminar: ..."

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarEmpleados();
    }
  }
}


// ---------- Al abrir la pantalla ----------
const pantalla = new PantallaEditarEmpleados(); // el objeto que usan los botones de editarEmpleados.html
sesion.exigirSesion(['secretaria']);            // regla: solo la secretaria modifica y elimina empleados
ayudante.dibujarEncabezado();
pantalla.cargarEmpleados();                     // llena la lista de empleados
