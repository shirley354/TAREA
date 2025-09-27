const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Servir archivos estáticos (HTML, CSS, JS, imágenes)
app.use(express.static(path.join(__dirname, "public")));

// Conexión MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "pedidosdb"
});

// Ruta de prueba
app.get("/api", (req, res) => {
  res.send("🚀 API funcionando en Node.js con XAMPP");
});

// Obtener productos
app.get("/api/productos", (req, res) => {
  db.query("SELECT * FROM productos", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Crear pedido
app.post("/api/pedidos", (req, res) => {
  const { producto_id, cantidad } = req.body;
  db.query("SELECT precio FROM productos WHERE id = ?", [producto_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    if (!rows.length) return res.status(404).json({ error: "Producto no encontrado" });

    const precio = rows[0].precio;
    const total = precio * cantidad;

    db.query("INSERT INTO pedidos (producto_id, cantidad, total) VALUES (?,?,?)",
      [producto_id, cantidad, total], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ message: "Pedido creado", id: result.insertId, total });
      });
  });
});

// Listar pedidos
app.get("/api/pedidos", (req, res) => {
  db.query(`
    SELECT p.id, pr.nombre AS producto, p.cantidad, p.total, p.estado, p.fecha
    FROM pedidos p
    JOIN productos pr ON p.producto_id=pr.id
    ORDER BY p.fecha DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
