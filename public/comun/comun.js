/**
 * RESUMEN: Caja de herramientas que usan TODAS las pantallas. Aquí está conexion.enviar(), lo único que manda datos al back.
 *
 * ARCHIVO: public/comun/comun.js
 *
 * QUÉ ES: Código que usan TODAS las pantallas. Son 3 clases, y de cada una se crea UN objeto:
 *   1. ConexionBack → objeto "conexion" → la ÚNICA clase que habla con el back.
 *   2. Sesion       → objeto "sesion"   → recuerda quién inició sesión (nombre y rol).
 *   3. Ayudante     → objeto "ayudante" → leer formularios, mostrar errores, dibujar tablas y listas.
 *
 * Cada página lo carga ANTES de su propio archivo .js
 *
 * Palabras que se repiten:
 *   async / await → la petición al back tarda un poquito; "await" espera la respuesta
 *                   antes de pasar a la siguiente línea. Toda función que usa "await" lleva "async".
 */

const DIRECCION_BACK = '/api'; // el back está en la misma dirección que la página, en /api


// ==================== 1. CONEXIÓN CON EL BACK ====================

class ConexionBack {

  // metodo: 'GET' (consultar), 'POST' (crear), 'PUT' (modificar) o 'DELETE' (eliminar)
  // ruta:   ej '/clientes'
  // datos:  los datos del formulario (solo para POST y PUT)
  // Devuelve lo que responde el back: { ok, mensaje, datos }
  async enviar(metodo, ruta, datos) {
    const opciones = {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',  // avisa que los datos van en formato JSON
        'rol': sesion.leerSesion().rol        // le dice al back quién está usando el sistema
      }
    };
    if (metodo == 'POST' || metodo == 'PUT') {
      opciones.body = JSON.stringify(datos);  // convierte el objeto en texto para enviarlo
    }

    try {
      const respuesta = await fetch(DIRECCION_BACK + ruta, opciones); // envía la petición
      return await respuesta.json();                                   // convierte la respuesta en objeto
    } catch (error) {
      return { ok: false, mensaje: 'Fallo en la conexión con el servidor' }; // el back está apagado
    }
  }
}

const conexion = new ConexionBack(); // todas las pantallas usan este objeto


// ==================== 2. SESIÓN ====================
// Se guarda en "sessionStorage": una memoria del navegador que se borra al cerrar la pestaña.

class Sesion {

  guardarSesion(datos) {
    sessionStorage.setItem('nombre', datos.nombre);
    sessionStorage.setItem('rol', datos.rol);
  }

  leerSesion() {
    return {
      nombre: sessionStorage.getItem('nombre'),
      rol: sessionStorage.getItem('rol')
    };
  }

  // Si nadie inició sesión, o el rol no tiene permiso para esta pantalla, lo devuelve al login
  exigirSesion(rolesPermitidos) {
    const rol = this.leerSesion().rol;
    if (!rolesPermitidos.includes(rol)) {
      location.href = '../inicio/login.html';
    }
  }

  cerrarSesion() {
    if (confirm('¿Desea cerrar sesión?')) {
      sessionStorage.clear();
      location.href = '../inicio/login.html';
    }
  }
}

const sesion = new Sesion(); // todas las pantallas usan este objeto


// ==================== 3. AYUDANTES ====================

class Ayudante {

  // Dibuja la barra de arriba con el logo, el nombre del usuario y "Cerrar sesión"
  dibujarEncabezado() {
    const usuario = sesion.leerSesion();
    document.getElementById('encabezado').innerHTML =
      '<a href="../inicio/menu.html"><img src="../imagenes/logo.jpg" alt="Mascoticas"></a>' +
      '<a href="../inicio/menu.html">Menú principal</a>' +
      '<span>' + usuario.nombre + ' (' + usuario.rol + ')</span>' +
      '<button onclick="sesion.cerrarSesion()">Cerrar sesión</button>';
  }

  // Lee todos los campos de un formulario y los devuelve en un objeto.
  // Ejemplo: { cedula: '123', nombre: 'Ana', ... }   (la clave es el "name" de cada campo)
  leerFormulario(idFormulario) {
    const formulario = document.getElementById(idFormulario);
    const datos = {};
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        datos[campo.name] = campo.value.trim(); // trim() quita espacios sobrantes
      }
    }
    return datos;
  }

  // Recibe la lista de errores del validador.
  // Pinta en rojo los campos con error y muestra el mensaje "Datos inválidos".
  // Devuelve true si NO hubo errores.
  mostrarErrores(idFormulario, errores) {
    const formulario = document.getElementById(idFormulario);

    // Quita el rojo de todos los campos
    for (const campo of formulario.elements) {
      campo.classList.remove('campo-error');
    }

    if (errores.length == 0) {
      return true;
    }

    let mensaje = 'Datos inválidos:';
    for (const error of errores) {
      formulario.elements[error.campo].classList.add('campo-error'); // pinta el campo en rojo
      mensaje = mensaje + '\n- ' + error.mensaje;
    }
    alert(mensaje);
    return false;
  }

  // Dibuja una tabla.
  // filas:    la lista que viene del back
  // columnas: ej [ { titulo: 'Cédula', campo: 'cedula' }, ... ]
  dibujarTabla(idTabla, filas, columnas) {
    let html = '<tr>';
    for (const columna of columnas) {
      html = html + '<th>' + columna.titulo + '</th>';
    }
    html = html + '</tr>';

    if (filas.length == 0) {
      html = html + '<tr><td colspan="' + columnas.length + '">No hay registros</td></tr>';
    }

    for (const fila of filas) {
      html = html + '<tr>';
      for (const columna of columnas) {
        html = html + '<td>' + fila[columna.campo] + '</td>';
      }
      html = html + '</tr>';
    }

    document.getElementById(idTabla).innerHTML = html;
  }

  // Llena una lista desplegable (<select>) con opciones.
  // opciones: ej [ { valor: 1, texto: 'Ana Pérez' }, ... ]
  llenarSelect(idSelect, opciones) {
    let html = '<option value="">-- Seleccione --</option>';
    for (const opcion of opciones) {
      html = html + '<option value="' + opcion.valor + '">' + opcion.texto + '</option>';
    }
    document.getElementById(idSelect).innerHTML = html;
  }

  // BUSCADOR: se ejecuta cada vez que se escribe en la cajita de búsqueda.
  // Deja visibles en la lista solo las opciones que contienen lo escrito.
  filtrarLista(idTexto, idSelect) {
    const texto = document.getElementById(idTexto).value.toLowerCase();
    const opciones = document.getElementById(idSelect).options;
    for (const opcion of opciones) {
      opcion.hidden = !opcion.text.toLowerCase().includes(texto); // hidden = esconder
    }
  }

  // Muestra u oculta el formulario de crear
  mostrarFormulario(idSeccion, idFormulario) {
    document.getElementById(idFormulario).reset(); // limpia los campos
    document.getElementById(idSeccion).hidden = false;
  }

  ocultarFormulario(idSeccion) {
    document.getElementById(idSeccion).hidden = true;
  }

  // Botón Salir: pide confirmación antes de cerrar el formulario
  salir() {
    if (confirm('¿Seguro que desea salir? Los datos no guardados se perderán.')) {
      this.ocultarFormulario('seccionFormulario');
    }
  }

  // Fecha de hoy en el formato de los campos de fecha: "2026-11-10"
  fechaDeHoy() {
    return new Date().toLocaleDateString('en-CA');
  }
}

const ayudante = new Ayudante(); // todas las pantallas usan este objeto
