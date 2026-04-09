const API_URL = 'http://localhost:3000';
let peliculasGlobal = [];

// =========================
// LOGIN
// =========================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const mensaje = document.getElementById('mensaje');

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        mensaje.textContent = 'Inicio de sesión correcto';
        mensaje.className = 'exito';
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 700);
      } else {
        mensaje.textContent = data.mensaje;
        mensaje.className = 'error';
      }
    } catch (error) {
      mensaje.textContent = 'Error al iniciar sesión';
      mensaje.className = 'error';
    }
  });
}

// =========================
// VERIFICAR SESIÓN Y MOSTRAR USUARIO
// =========================
async function verificarSesion() {
  try {
    const response = await fetch(`${API_URL}/perfil`, {
      method: 'GET',
      credentials: 'include'
    });

    if (!response.ok) {
      window.location.href = 'login.html';
      return;
    }

    const usuario = await response.json();
    const bienvenida = document.getElementById('bienvenida');

    if (bienvenida) {
      bienvenida.textContent = `Bienvenido, ${usuario.nombre}`;
    }
  } catch (error) {
    window.location.href = 'login.html';
  }
}

// =========================
// CARGAR PELÍCULAS
// =========================
async function cargarPeliculas() {
  const tabla = document.getElementById('tablaPeliculas');
  const contador = document.getElementById('contador');

  if (!tabla) return;

  try {
    const response = await fetch(`${API_URL}/peliculas`, {
      method: 'GET',
      credentials: 'include'
    });

    const peliculas = await response.json();
    peliculasGlobal = peliculas;

    renderizarPeliculas(peliculasGlobal);

    if (contador) {
      contador.textContent = `Total de películas: ${peliculasGlobal.length}`;
    }
  } catch (error) {
    console.error('Error al cargar películas:', error);
  }
}

// =========================
// RENDERIZAR TABLA
// =========================
function renderizarPeliculas(lista) {
  const tabla = document.getElementById('tablaPeliculas');
  if (!tabla) return;

  tabla.innerHTML = '';

  if (lista.length === 0) {
    tabla.innerHTML = `<tr><td colspan="4">No hay películas registradas</td></tr>`;
    return;
  }

  lista.forEach(pelicula => {
    tabla.innerHTML += `
      <tr>
        <td>${pelicula.id}</td>
        <td>${pelicula.titulo}</td>
        <td>${pelicula.genero}</td>
        <td>
          <div class="acciones">
            <button class="btn-editar" onclick="editarPelicula(${pelicula.id}, '${pelicula.titulo}', '${pelicula.genero}')">Editar</button>
            <button class="btn-eliminar" onclick="eliminarPelicula(${pelicula.id})">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  });
}

// =========================
// GUARDAR O ACTUALIZAR
// =========================
const peliculaForm = document.getElementById('peliculaForm');

if (peliculaForm) {
  verificarSesion();
  cargarPeliculas();

  peliculaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('peliculaId').value;
    const titulo = document.getElementById('titulo').value.trim();
    const genero = document.getElementById('genero').value.trim();
    const mensaje = document.getElementById('mensaje');

    if (titulo.length < 2) {
      mensaje.textContent = 'El título es demasiado corto';
      mensaje.className = 'error';
      return;
    }

    if (genero.length < 2) {
      mensaje.textContent = 'El género es demasiado corto';
      mensaje.className = 'error';
      return;
    }

    const url = id ? `${API_URL}/peliculas/${id}` : `${API_URL}/peliculas`;
    const metodo = id ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ titulo, genero })
      });

      const data = await response.json();
      mensaje.textContent = data.mensaje;
      mensaje.className = 'exito';

      peliculaForm.reset();
      document.getElementById('peliculaId').value = '';
      cargarPeliculas();

      setTimeout(() => {
        mensaje.textContent = '';
        mensaje.className = '';
      }, 2200);
    } catch (error) {
      mensaje.textContent = 'Error al guardar película';
      mensaje.className = 'error';
    }
  });
}

// =========================
// EDITAR
// =========================
function editarPelicula(id, titulo, genero) {
  document.getElementById('peliculaId').value = id;
  document.getElementById('titulo').value = titulo;
  document.getElementById('genero').value = genero;

  const mensaje = document.getElementById('mensaje');
  mensaje.textContent = 'Editando película...';
  mensaje.className = 'exito';
}

// =========================
// ELIMINAR
// =========================
async function eliminarPelicula(id) {
  const confirmar = confirm('¿Seguro que deseas eliminar esta película?');
  if (!confirmar) return;

  try {
    const response = await fetch(`${API_URL}/peliculas/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    const data = await response.json();
    const mensaje = document.getElementById('mensaje');
    mensaje.textContent = data.mensaje;
    mensaje.className = 'exito';

    cargarPeliculas();

    setTimeout(() => {
      mensaje.textContent = '';
      mensaje.className = '';
    }, 2200);
  } catch (error) {
    const mensaje = document.getElementById('mensaje');
    mensaje.textContent = 'Error al eliminar película';
    mensaje.className = 'error';
  }
}

// =========================
// BUSCADOR
// =========================
const busqueda = document.getElementById('busqueda');

if (busqueda) {
  busqueda.addEventListener('input', () => {
    const texto = busqueda.value.toLowerCase();

    const filtradas = peliculasGlobal.filter(pelicula =>
      pelicula.titulo.toLowerCase().includes(texto) ||
      pelicula.genero.toLowerCase().includes(texto)
    );

    renderizarPeliculas(filtradas);
  });
}

// =========================
// LOGOUT
// =========================
async function logout() {
  const confirmar = confirm('¿Seguro que deseas cerrar sesión?');
  if (!confirmar) return;

  try {
    await fetch(`${API_URL}/logout`, {
      method: 'GET',
      credentials: 'include'
    });

    window.location.href = 'login.html';
  } catch (error) {
    console.error('Error al cerrar sesión');
  }
}