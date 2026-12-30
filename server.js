const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const app = express();

const db = new DatabaseSync('site.db');
db.exec('CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, name TEXT, text TEXT)');

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.post('/message', (req, res) => {
  const { name, text } = req.body;
  db.prepare('INSERT INTO messages (name, text) VALUES (?, ?)').run(name, text);
  res.type('text/plain').send('Շնորհակալություն, ստացանք։');
});

function checkAdmin(req, res, next) {
  const password = process.env.ADMIN_PASSWORD;
  const expected = 'Basic ' + Buffer.from('admin:' + password).toString('base64');
  if (password && req.headers.authorization === expected) return next();
  res.set('WWW-Authenticate', 'Basic realm="Admin"').status(401).send('Access denied');
}

// թույլ չի տալիս, որ հաղորդագրության մեջ գրված կոդն աշխատի էջում
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

app.get('/admin', checkAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  const list = rows.map(m => `<li><b>${escapeHtml(m.name)}</b>: ${escapeHtml(m.text)}</li>`).join('');
  res.send(`<meta charset="UTF-8"><h1>Հաղորդագրություններ</h1><ul>${list}</ul>`);
});

const PORT = process.env.PORT || 3000;
const products = [
  { name: 'Բաժակ', price: 2000 },
  { name: 'Շապիկ', price: 5000 },
  { name: 'Գլխարկ', price: 3000 }
];

app.get('/api/products', (req, res) => res.json(products));
app.listen(PORT, () => console.log('Սերվերը աշխատում է, պորտ՝ ' + PORT));