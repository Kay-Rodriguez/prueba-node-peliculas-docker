const express = require("express");
const mysql = require("mysql2");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "cine",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4"
});

function getPoster(pelicula) {
  if (pelicula.imagen) {
    return pelicula.imagen;
  }

  const posters = {
    "Inception": "https://m.media-amazon.com/images/I/81p+xe8cbnL._AC_SY679_.jpg",
    "Parasite": "https://m.media-amazon.com/images/I/91KArYP03YL._AC_SY679_.jpg",
    "Interstellar": "https://m.media-amazon.com/images/I/91kFYg4fX3L._AC_SY679_.jpg",
    "The Godfather": "https://m.media-amazon.com/images/I/81rwj8wK2FL._AC_SY679_.jpg",
    "Spirited Away": "https://m.media-amazon.com/images/I/81m1s4wIPML._AC_SY679_.jpg",
    "The Dark Knight": "https://m.media-amazon.com/images/I/91KkWf50SoL._AC_SY679_.jpg",
    "Pulp Fiction": "https://m.media-amazon.com/images/I/71c05lTE03L._AC_SY679_.jpg",
    "The Shawshank Redemption": "https://m.media-amazon.com/images/I/51NiGlapXlL._AC_.jpg",
    "Fight Club": "https://m.media-amazon.com/images/I/51v5ZpFyaFL._AC_.jpg",
    "Forrest Gump": "https://m.media-amazon.com/images/I/61+0x9YcLKL._AC_SY679_.jpg",
    "The Matrix": "https://m.media-amazon.com/images/I/51EG732BV3L._AC_.jpg",
    "City of God": "https://m.media-amazon.com/images/I/71xBLRBYOiL._AC_SY679_.jpg",
    "La La Land": "https://m.media-amazon.com/images/I/81DX8gmQKHL._AC_SY679_.jpg",
    "Gladiator": "https://m.media-amazon.com/images/I/51A9N3t6SUL._AC_.jpg",
    "Titanic": "https://m.media-amazon.com/images/I/71rNJQ2g-EL._AC_SY679_.jpg"
  };

  return posters[pelicula.titulo] || "https://via.placeholder.com/300x450/111827/ffffff?text=Pelicula";
}

function layout(content) {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>App Cinema ESFOT</title>

      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: Arial, Helvetica, sans-serif;
        }

        body {
          min-height: 100vh;
          background: radial-gradient(circle at top, #1e3a8a, #020617 60%);
          color: #ffffff;
          padding: 35px;
        }

        .app {
          max-width: 1250px;
          margin: auto;
          background: rgba(15, 23, 42, 0.96);
          border: 1px solid rgba(96, 165, 250, 0.35);
          border-radius: 16px;
          box-shadow: 0 0 35px rgba(37, 99, 235, 0.35);
          overflow: hidden;
        }

        .topbar {
          background: linear-gradient(90deg, #020617, #111827, #020617);
          padding: 22px 28px;
          border-bottom: 2px solid #2563eb;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .title-box h1 {
          font-size: 34px;
          color: #38bdf8;
          text-shadow: 0 0 12px rgba(56, 189, 248, 0.8);
          letter-spacing: 1px;
        }

        .title-box p {
          color: #cbd5e1;
          margin-top: 6px;
        }

        .btn {
          display: inline-block;
          text-decoration: none;
          border: none;
          cursor: pointer;
          padding: 11px 16px;
          border-radius: 8px;
          font-weight: bold;
          transition: 0.2s;
          font-size: 14px;
        }

        .btn-primary {
          background: #10b981;
          color: #ffffff;
        }

        .btn-primary:hover {
          background: #059669;
        }

        .btn-warning {
          background: #f59e0b;
          color: white;
        }

        .btn-warning:hover {
          background: #d97706;
        }

        .btn-danger {
          background: #dc2626;
          color: white;
        }

        .btn-danger:hover {
          background: #b91c1c;
        }

        .btn-secondary {
          background: #475569;
          color: white;
        }

        .btn-secondary:hover {
          background: #334155;
        }

        .content {
          padding: 28px;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 22px;
        }

        .movie-card {
          background: #111827;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #1f2937;
          box-shadow: 0 12px 25px rgba(0, 0, 0, 0.45);
          transition: 0.25s;
          min-height: 420px;
          display: flex;
          flex-direction: column;
        }

        .movie-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 0 25px rgba(56, 189, 248, 0.45);
          border-color: #38bdf8;
        }

        .poster {
          width: 100%;
          height: 260px;
          object-fit: cover;
          object-position: center;
          background: #020617;
          display: block;
        }

        .movie-info {
          padding: 14px;
          text-align: center;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .movie-info h3 {
          font-size: 15px;
          margin-bottom: 8px;
          color: #ffffff;
          line-height: 1.25;
          min-height: 38px;
        }

        .movie-info p {
          color: #cbd5e1;
          font-size: 14px;
          margin-bottom: 5px;
          line-height: 1.3;
        }

        .year {
          color: #38bdf8;
          font-weight: bold;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 12px;
          flex-wrap: wrap;
        }

        .actions .btn {
          padding: 8px 10px;
          font-size: 12px;
        }

        .form-card {
          max-width: 600px;
          margin: auto;
          background: #111827;
          padding: 28px;
          border-radius: 14px;
          border: 1px solid #334155;
          box-shadow: 0 0 25px rgba(37, 99, 235, 0.25);
        }

        .form-card h2 {
          margin-bottom: 20px;
          color: #38bdf8;
        }

        .form-group {
          margin-bottom: 18px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          color: #e5e7eb;
          font-weight: bold;
        }

        input {
          width: 100%;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #334155;
          background: #020617;
          color: white;
          font-size: 15px;
        }

        input[type="file"] {
          padding: 10px;
          background: #0f172a;
        }

        input:focus {
          outline: none;
          border-color: #38bdf8;
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
        }

        .preview {
          width: 150px;
          height: 210px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid #334155;
          margin-top: 10px;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .error-box {
          background: white;
          color: #111827;
          max-width: 650px;
          margin: 70px auto;
          padding: 30px;
          border-radius: 16px;
        }

        .error-box h1 {
          margin-bottom: 8px;
        }
      </style>
    </head>
    <body>
      <div class="app">
        ${content}
      </div>
    </body>
    </html>
  `;
}

function errorPage(title, message) {
  return layout(`
    <div class="error-box">
      <h1>${title}</h1>
      <p>${message}</p>
      <br>
      <a class="btn btn-secondary" href="/">Volver</a>
    </div>
  `);
}

app.get("/", (req, res) => {
  db.query("SELECT * FROM peliculas", (err, results) => {
    if (err) {
      return res.status(500).send(errorPage("Error al obtener películas", err.message));
    }

    let cards = "";

    results.forEach((pelicula) => {
      const poster = getPoster(pelicula);

      cards += `
        <div class="movie-card">
          <img class="poster" src="${poster}" alt="${pelicula.titulo}">
          <div class="movie-info">
            <div>
              <h3>${pelicula.titulo}</h3>
              <p>${pelicula.genero}</p>
              <p class="year">${pelicula.anio}</p>
            </div>

            <div class="actions">
              <a class="btn btn-warning" href="/editar/${pelicula.id}">Editar</a>
              <a class="btn btn-danger" href="/eliminar/${pelicula.id}" onclick="return confirm('¿Seguro que deseas eliminar esta película?')">Eliminar</a>
            </div>
          </div>
        </div>
      `;
    });

    const content = `
      <div class="topbar">
        <div class="title-box">
          <h1>APP CINEMA ESFOT</h1>
          <p>Aplicación CRUD con Node.js, MySQL y Docker</p>
        </div>

        <a class="btn btn-primary" href="/crear">+ Agregar Película</a>
      </div>

      <div class="content">
        <div class="grid">
          ${cards}
        </div>
      </div>
    `;

    res.send(layout(content));
  });
});

app.get("/crear", (req, res) => {
  const content = `
    <div class="topbar">
      <div class="title-box">
        <h1>Agregar Película</h1>
        <p>Registra una nueva película con imagen.</p>
      </div>
    </div>

    <div class="content">
      <div class="form-card">
        <h2>Nueva película</h2>

        <form action="/crear" method="POST" enctype="multipart/form-data">
          <div class="form-group">
            <label>Título</label>
            <input type="text" name="titulo" placeholder="Ejemplo: Inception" required>
          </div>

          <div class="form-group">
            <label>Género</label>
            <input type="text" name="genero" placeholder="Ejemplo: Ciencia ficción" required>
          </div>

          <div class="form-group">
            <label>Año</label>
            <input type="number" name="anio" placeholder="Ejemplo: 2010" required>
          </div>

          <div class="form-group">
            <label>Imagen de la película</label>
            <input type="file" name="imagen" accept="image/*">
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Guardar</button>
            <a class="btn btn-secondary" href="/">Cancelar</a>
          </div>
        </form>
      </div>
    </div>
  `;

  res.send(layout(content));
});

app.post("/crear", upload.single("imagen"), (req, res) => {
  const { titulo, genero, anio } = req.body;
  const imagen = req.file ? "/uploads/" + req.file.filename : null;

  db.query(
    "INSERT INTO peliculas (titulo, genero, anio, imagen) VALUES (?, ?, ?, ?)",
    [titulo, genero, anio, imagen],
    (err) => {
      if (err) {
        return res.status(500).send(errorPage("Error al crear película", err.message));
      }

      res.redirect("/");
    }
  );
});

app.get("/editar/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM peliculas WHERE id = ?", [id], (err, results) => {
    if (err) {
      return res.status(500).send(errorPage("Error al buscar película", err.message));
    }

    if (results.length === 0) {
      return res.send(errorPage("Película no encontrada", "No existe una película con el ID solicitado."));
    }

    const pelicula = results[0];
    const poster = getPoster(pelicula);

    const content = `
      <div class="topbar">
        <div class="title-box">
          <h1>Editar Película</h1>
          <p>Actualiza la información y la imagen de la película.</p>
        </div>
      </div>

      <div class="content">
        <div class="form-card">
          <h2>Editar datos</h2>

          <form action="/editar/${pelicula.id}" method="POST" enctype="multipart/form-data">
            <div class="form-group">
              <label>Título</label>
              <input type="text" name="titulo" value="${pelicula.titulo}" required>
            </div>

            <div class="form-group">
              <label>Género</label>
              <input type="text" name="genero" value="${pelicula.genero}" required>
            </div>

            <div class="form-group">
              <label>Año</label>
              <input type="number" name="anio" value="${pelicula.anio}" required>
            </div>

            <div class="form-group">
              <label>Imagen actual</label>
              <br>
              <img class="preview" src="${poster}" alt="${pelicula.titulo}">
            </div>

            <div class="form-group">
              <label>Cambiar imagen</label>
              <input type="file" name="imagen" accept="image/*">
            </div>

            <div class="form-actions">
              <button class="btn btn-primary" type="submit">Actualizar</button>
              <a class="btn btn-secondary" href="/">Cancelar</a>
            </div>
          </form>
        </div>
      </div>
    `;

    res.send(layout(content));
  });
});

app.post("/editar/:id", upload.single("imagen"), (req, res) => {
  const { id } = req.params;
  const { titulo, genero, anio } = req.body;

  if (req.file) {
    const imagen = "/uploads/" + req.file.filename;

    db.query(
      "UPDATE peliculas SET titulo = ?, genero = ?, anio = ?, imagen = ? WHERE id = ?",
      [titulo, genero, anio, imagen, id],
      (err) => {
        if (err) {
          return res.status(500).send(errorPage("Error al actualizar película", err.message));
        }

        res.redirect("/");
      }
    );
  } else {
    db.query(
      "UPDATE peliculas SET titulo = ?, genero = ?, anio = ? WHERE id = ?",
      [titulo, genero, anio, id],
      (err) => {
        if (err) {
          return res.status(500).send(errorPage("Error al actualizar película", err.message));
        }

        res.redirect("/");
      }
    );
  }
});

app.get("/eliminar/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM peliculas WHERE id = ?", [id], (err) => {
    if (err) {
      return res.status(500).send(errorPage("Error al eliminar película", err.message));
    }

    res.redirect("/");
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});