const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');
const db = require('./db');

const app = express();
const PORT = 3000;

// =========================
// MIDDLEWARES
// =========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true
}));

app.use(session({
  secret: 'secreto_proyecto_final',
  resave: false,
  saveUninitialized: false
}));

// =========================
// RUTA DE PRUEBA
// =========================
app.get('/', (req, res) => {
  res.send('Servidor funcionando correctamente');
});

// =========================
// REGISTRO DE USUARIO
// =========================
app.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    db.query(sql, [nombre, email, hashedPassword], (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ mensaje: 'Error al registrar usuario' });
      }

      res.json({ mensaje: 'Usuario registrado correctamente' });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error del servidor' });
  }
});

// =========================
// LOGIN
// =========================
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Faltan datos' });
  }

  const sql = 'SELECT * FROM usuarios WHERE email = ?';

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error del servidor' });
    }

    if (results.length === 0) {
      return res.status(401).json({ mensaje: 'Usuario no encontrado' });
    }

    const usuario = results[0];
    const match = await bcrypt.compare(password, usuario.password);

    if (!match) {
      return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
    }

    req.session.usuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email
    };

    res.json({
      mensaje: 'Login correcto',
      usuario: req.session.usuario
    });
  });
});

// =========================
// PERFIL / SESIÓN ACTIVA
// =========================
app.get('/perfil', (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'No autorizado' });
  }

  res.json(req.session.usuario);
});

// =========================
// LOGOUT
// =========================
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ mensaje: 'No se pudo cerrar sesión' });
    }

    res.json({ mensaje: 'Sesión cerrada' });
  });
});

// =========================
// MIDDLEWARE DE PROTECCIÓN
// =========================
function verificarSesion(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'Acceso no autorizado' });
  }
  next();
}

// =========================
// CRUD DE PELÍCULAS
// =========================

// Obtener películas
app.get('/peliculas', verificarSesion, (req, res) => {
  db.query('SELECT * FROM peliculas', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al obtener películas' });
    }

    res.json(results);
  });
});

// Crear película
app.post('/peliculas', verificarSesion, (req, res) => {
  const { titulo, genero } = req.body;

  if (!titulo || !genero) {
    return res.status(400).json({ mensaje: 'Título y género son obligatorios' });
  }

  const sql = 'INSERT INTO peliculas (titulo, genero) VALUES (?, ?)';
  db.query(sql, [titulo, genero], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al crear película' });
    }

    res.json({ mensaje: 'Película creada correctamente' });
  });
});

// Actualizar película
app.put('/peliculas/:id', verificarSesion, (req, res) => {
  const { id } = req.params;
  const { titulo, genero } = req.body;

  if (!titulo || !genero) {
    return res.status(400).json({ mensaje: 'Título y género son obligatorios' });
  }

  const sql = 'UPDATE peliculas SET titulo = ?, genero = ? WHERE id = ?';
  db.query(sql, [titulo, genero, id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al actualizar película' });
    }

    res.json({ mensaje: 'Película actualizada correctamente' });
  });
});

// Eliminar película
app.delete('/peliculas/:id', verificarSesion, (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM peliculas WHERE id = ?';
  db.query(sql, [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al eliminar película' });
    }

    res.json({ mensaje: 'Película eliminada correctamente' });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});