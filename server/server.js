const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
app.use(cors());
app.use(express.json());

// Open the database file and create the table if needed
const db = new Database("reviews.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL
  )
`);

// Returns an error message if the data is bad, or null if it is fine
function checkReview(author, rating, comment) {
  if (typeof author !== "string" || author.trim() === "") {
    return "Author is required";
  }
  if (typeof comment !== "string" || comment.trim() === "") {
    return "Comment is required";
  }
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return "Rating must be a whole number from 1 to 5";
  }
  return null;
}

app.get("/", (req, res) => {
  res.send("Reviews API is running");
});

// GET all reviews
app.get("/reviews", (req, res) => {
  const rows = db.prepare("SELECT * FROM reviews").all();
  res.json(rows);
});
// GET how many reviews exist
app.get("/reviews/count", (req, res) => {
  const row = db.prepare("SELECT COUNT(*) AS total FROM reviews").get();
  res.json({ total: row.total});

});


// GET one review
app.get("/reviews/:id", (req, res) => {
  const id = Number(req.params.id);
  const review = db.prepare("SELECT * FROM reviews WHERE id = ?").get(id);
  if (!review) {
    return res.status(404).json({ message: "Review not found" });
  }
  res.json(review);
});

// POST a new review
app.post("/reviews", (req, res) => {
  const { author, rating, comment } = req.body;

  const error = checkReview(author, rating, comment);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const result = db
    .prepare("INSERT INTO reviews (author, rating, comment) VALUES (?, ?, ?)")
    .run(author.trim(), Number(rating), comment.trim());

  res.status(201).json({
    id: result.lastInsertRowid,
    author: author.trim(),
    rating: Number(rating),
    comment: comment.trim()
  });
});

// PUT: edit a review
app.put("/reviews/:id", (req, res) => {
  const id = Number(req.params.id);
  const { author, rating, comment } = req.body;

  const error = checkReview(author, rating, comment);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const result = db
    .prepare("UPDATE reviews SET author = ?, rating = ?, comment = ? WHERE id = ?")
    .run(author.trim(), Number(rating), comment.trim(), id);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Review not found" });
  }
  res.json({
    id: id,
    author: author.trim(),
    rating: Number(rating),
    comment: comment.trim()
  });
});

// DELETE a review
app.delete("/reviews/:id", (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare("DELETE FROM reviews WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Review not found" });
  }
  res.json({ message: "Deleted" });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});