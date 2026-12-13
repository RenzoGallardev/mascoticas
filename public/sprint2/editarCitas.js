/**
 * RESUMEN: El código de la pantalla "Modificar / eliminar cita": muestra los datos de la cita elegida, los valida y los manda al back con comun.js. Lo activan los botones de editarCitas.html.
 *
 * ARCHIVO: public/sprint2/editarCitas.js   (2do SPRINT)
 * HISTORIAS: Modificar cita y Eliminar cita
 *
 * RECORRIDO DE "MODIFICAR CITA":
 *   1. Interfaz ............ editarCitas.html
 *   2. Botón OK ............ PantallaEditarCitas.modificarCita()   (este archivo)
 *   3. Valida campos ....... ValidadorEditarCita.validar()          (este archivo)
 *   4. Front → back ........ conexion.enviar('PUT', '/citas/' + id) (comun.js)
 *   5. Recibe en el back ... app.put('/api/citas/:id')              (server.js)
 *   6. Lógica .............. ControlEditarCitas.modificar()         (horario laboral y cruce de horarios)
 *   7. Guarda .............. ArchivoJsonEditable.modificar()  →  Redis, lista "citas"
 *
 * RECORRIDO DE "ELIMINAR CITA":
 *   1. Interfaz ............ editarCitas.html
 *   2. Botón Eliminar ...... PantallaEditarCitas.eliminarCita()    (pide confirmación)
 *   3. Front → back ........ conexion.enviar('DELETE', '/citas/' + id)
 *   4. Recibe en el back ... app.delete('/api/citas/:id')          (server.js)
 *   5. Lógica .............. ControlEditarCitas.eliminar()
 *   6. Borra ............... ArchivoJsonEditable.eliminar()   →  Redis, lista "citas"
 */

class ValidadorEditarCita {
  validar(datos) {
    const errores = [];
    if (datos.veterinarioId == '') {
      errores.push({ campo: 'veterinarioId', mensaje: 'Seleccione el veterinario' });
    }
    if (datos.tipo == '') {
      errores.push({ campo: 'tipo', mensaje: 'Seleccione el tipo de consulta' });
    }
    if (datos.fecha == '') {
      errores.push({ campo: 'fecha', mensaje: 'Seleccione la fecha' });
    } else if (datos.fecha < ayudante.fechaDeHoy()) {
      errores.push({ campo: 'fecha', mensaje: 'La fecha no puede ser anterior a hoy' });
    }
    if (datos.hora == '') {
      errores.push({ campo: 'hora', mensaje: 'Seleccione la hora' });
    }
    return errores;
  }
}


// Clase de la pantalla: tiene los métodos que llaman los botones de editarCitas.html
class PantallaEditarCitas {

  constructor() {
    this.listaCitas = [];    // las citas del día que se muestran en la lista
    this.citaElegida = null; // la cita que se está modificando o eliminando
  }

  // Llena la lista de veterinarios del formulario (se hace una sola vez, al abrir la pantalla)
  async cargarVeterinarios() {
    const respuesta = await conexion.enviar('GET', '/empleados?rol=veterinario');
    const opciones = [];
    for (const veterinario of respuesta.datos) {
      opciones.push({ valor: veterinario.id, texto: veterinario.nombre + ' ' + veterinario.apellido });
    }
    ayudante.llenarSelect('selectVeterinario', opciones);
  }

  // Pide al back las citas de la fecha elegida y las pone en la lista para elegir
  async cargarCitas() {
    const fecha = document.getElementById('fechaConsulta').value;
    const respuesta = await conexion.enviar('GET', '/citas?fecha=' + fecha);
    this.listaCitas = respuesta.datos;

    const opciones = [];
    for (const cita of this.listaCitas) {
      opciones.push({ valor: cita.id, texto: cita.hora + ' - ' + cita.mascota + ' con ' + cita.veterinario + ' (' + cita.tipo + ')' });
    }
    ayudante.llenarSelect('selectCita', opciones);
    ayudante.ocultarFormulario('seccionFormulario');
  }

  // Al elegir una cita en la lista: busca sus datos y los muestra en el formulario
  elegirCita() {
    const id = document.getElementById('selectCita').value;

    this.citaElegida = null;
    for (const cita of this.listaCitas) {
      if (cita.id == id) {
        this.citaElegida = cita;
      }
    }

    if (this.citaElegida == null) {   // eligió "-- Seleccione --"
      ayudante.ocultarFormulario('seccionFormulario');
      return;
    }
    ayudante.mostrarFormulario('seccionFormulario', 'formulario');
    this.mostrarDatos(this.citaElegida);
  }

  // Copia los datos de la cita en los campos del formulario (cada campo se llama igual que el dato)
  mostrarDatos(cita) {
    const formulario = document.getElementById('formulario');
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        campo.value = cita[campo.name] || ''; // si el dato no existe, deja el campo vacío
      }
    }
    document.getElementById('textoMascota').value = cita.mascota; // la mascota solo se muestra
  }

  // HU Modificar cita: se ejecuta al presionar OK
  async modificarCita() {
    const datos = ayudante.leerFormulario('formulario');

    const errores = new ValidadorEditarCita().validar(datos);
    if (ayudante.mostrarErrores('formulario', errores) == false) {
      return;
    }

    if (confirm('¿Desea guardar los cambios de la cita?') == false) {
      return;
    }

    // El back revisa que el veterinario y la mascota estén libres a esa hora
    const respuesta = await conexion.enviar('PUT', '/citas/' + this.citaElegida.id, datos);
    alert(respuesta.mensaje); // "Cita modificada con éxito" o "Cruce de horarios detectado..."

    if (respuesta.ok) {
      document.getElementById('fechaConsulta').value = datos.fecha; // muestra el día de la cita modificada
      this.cargarCitas();
    }
  }

  // HU Eliminar cita: se ejecuta al presionar Eliminar
  async eliminarCita() {
    if (confirm('¿Desea eliminar la cita de ' + this.citaElegida.mascota + ' a las ' + this.citaElegida.hora + '?') == false) {
      return;
    }

    const respuesta = await conexion.enviar('DELETE', '/citas/' + this.citaElegida.id);
    alert(respuesta.mensaje); // "Cita eliminada con éxito" o el error

    if (respuesta.ok) {
      this.cargarCitas();
    }
  }
}


// ---------- Al abrir la pantalla ----------
const pantalla = new PantallaEditarCitas(); // el objeto que usan los botones de editarCitas.html
sesion.exigirSesion(['secretaria']);        // regla: solo la secretaria modifica y elimina citas
ayudante.dibujarEncabezado();
document.getElementById('fechaConsulta').value = ayudante.fechaDeHoy(); // por defecto: las citas de hoy
pantalla.cargarVeterinarios();
pantalla.cargarCitas();
