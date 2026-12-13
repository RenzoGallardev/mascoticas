/**
 * RESUMEN: El código de la pantalla "Modificar / eliminar notificación": muestra los datos de la notificación elegida, los valida y los manda al back con comun.js. Lo activan los botones de editarNotificaciones.html.
 *
 * ARCHIVO: public/sprint2/editarNotificaciones.js   (2do SPRINT)
 * HISTORIAS: Modificar notificación y Eliminar notificación
 *
 * RECORRIDO DE "MODIFICAR NOTIFICACIÓN":
 *   1. Interfaz ............ editarNotificaciones.html
 *   2. Botón OK ............ PantallaEditarNotificaciones.modificarNotificacion()   (este archivo)
 *   3. Valida campos ....... ValidadorEditarNotificacion.validar()                   (este archivo)
 *   4. Front → back ........ conexion.enviar('PUT', '/notificaciones/' + id)          (comun.js)
 *   5. Recibe en el back ... app.put('/api/notificaciones/:id')                       (server.js)
 *   6. Lógica .............. ControlEditarNotificaciones.modificar()                  (el cliente debe tener Telegram)
 *   7. Guarda .............. ArchivoJsonEditable.modificar()  →  Redis, lista "notificaciones"
 *
 * RECORRIDO DE "ELIMINAR NOTIFICACIÓN":
 *   1. Interfaz ............ editarNotificaciones.html
 *   2. Botón Eliminar ...... PantallaEditarNotificaciones.eliminarNotificacion()    (pide confirmación)
 *   3. Front → back ........ conexion.enviar('DELETE', '/notificaciones/' + id)
 *   4. Recibe en el back ... app.delete('/api/notificaciones/:id')                  (server.js)
 *   5. Lógica .............. ControlEditarNotificaciones.eliminar()
 *   6. Borra ............... ArchivoJsonEditable.eliminar()   →  Redis, lista "notificaciones"
 */

class ValidadorEditarNotificacion {
  validar(datos) {
    const errores = [];
    if (datos.servicio == '') {
      errores.push({ campo: 'servicio', mensaje: 'Seleccione el tipo de servicio' });
    }
    if (datos.fecha == '') {
      errores.push({ campo: 'fecha', mensaje: 'Seleccione la fecha' });
    }
    if (datos.hora == '') {
      errores.push({ campo: 'hora', mensaje: 'Seleccione la hora' });
    }
    return errores;
  }
}


// Clase de la pantalla: tiene los métodos que llaman los botones de editarNotificaciones.html
class PantallaEditarNotificaciones {

  constructor() {
    this.listaNotificaciones = [];    // las notificaciones que se muestran en la lista
    this.notificacionElegida = null;  // la notificación que se está modificando o eliminando
  }

  // Pide las notificaciones al back y las pone en la lista para elegir
  async cargarNotificaciones() {
    const respuesta = await conexion.enviar('GET', '/notificaciones');
    this.listaNotificaciones = respuesta.datos;

    const opciones = [];
    for (const notificacion of this.listaNotificaciones) {
      opciones.push({ valor: notificacion.id, texto: notificacion.fecha + ' ' + notificacion.hora + ' - ' + notificacion.mensaje });
    }
    ayudante.llenarSelect('selectNotificacion', opciones);
  }

  // Al elegir una notificación en la lista: busca sus datos y los muestra en el formulario
  elegirNotificacion() {
    const id = document.getElementById('selectNotificacion').value;

    this.notificacionElegida = null;
    for (const notificacion of this.listaNotificaciones) {
      if (notificacion.id == id) {
        this.notificacionElegida = notificacion;
      }
    }

    if (this.notificacionElegida == null) {   // eligió "-- Seleccione --"
      ayudante.ocultarFormulario('seccionFormulario');
      return;
    }
    ayudante.mostrarFormulario('seccionFormulario', 'formulario');
    this.mostrarDatos(this.notificacionElegida);
  }

  // Copia los datos de la notificación en los campos del formulario (cada campo se llama igual que el dato)
  mostrarDatos(notificacion) {
    const formulario = document.getElementById('formulario');
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        campo.value = notificacion[campo.name] || ''; // si el dato no existe, deja el campo vacío
      }
    }
    document.getElementById('textoMensaje').value = notificacion.mensaje; // el mensaje solo se muestra
  }

  // HU Modificar notificación: se ejecuta al presionar OK
  async modificarNotificacion() {
    const datos = ayudante.leerFormulario('formulario');

    const errores = new ValidadorEditarNotificacion().validar(datos);
    if (ayudante.mostrarErrores('formulario', errores) == false) {
      return;
    }

    if (confirm('¿Desea guardar los cambios de la notificación?') == false) {
      return;
    }

    // El back revisa que el cliente tenga Telegram y vuelve a armar el mensaje
    const respuesta = await conexion.enviar('PUT', '/notificaciones/' + this.notificacionElegida.id, datos);
    alert(respuesta.mensaje); // "Notificación modificada exitosamente" o el error

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarNotificaciones();
    }
  }

  // HU Eliminar notificación: se ejecuta al presionar Eliminar
  async eliminarNotificacion() {
    if (confirm('¿Desea eliminar esta notificación? Esta acción no se puede deshacer.') == false) {
      return;
    }

    const respuesta = await conexion.enviar('DELETE', '/notificaciones/' + this.notificacionElegida.id);
    alert(respuesta.mensaje); // "Notificación eliminada exitosamente" o el error

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarNotificaciones();
    }
  }
}


// ---------- Al abrir la pantalla ----------
const pantalla = new PantallaEditarNotificaciones(); // el objeto que usan los botones de editarNotificaciones.html
sesion.exigirSesion(['secretaria']);                 // regla: solo la secretaria gestiona notificaciones
ayudante.dibujarEncabezado();
pantalla.cargarNotificaciones();                     // llena la lista de notificaciones
