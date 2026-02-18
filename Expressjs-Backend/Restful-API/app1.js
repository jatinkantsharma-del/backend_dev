console.log("🔥 THIS EXACT app.js FILE IS RUNNING 🔥");
const express = require("express");
const app = express();

app.use(express.json());

/* =========================
   In-memory Data
========================= */

let books = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", year: 2008 },
  { id: 2, title: "The Pragmatic Programmer", author: "Andrew Hunt", year: 1999 },
  { id: 3, title: "You Don't Know JS", author: "Kyle Simpson", year: 2015 },
  { id: 4, title: "Refactoring", author: "Martin Fowler", year: 1999 }
];

let authors = [
  { id: 1, name: "Robert C. Martin" },
  { id: 2, name: "Kyle Simpson" }
];

/* =========================
   Middleware (Exercise 2)
========================= */

function validateYear(req, res, next) {
  const { year } = req.query;

  if (year) {
    const yearNum = Number(year);
    const currentYear = new Date().getFullYear();

    if (isNaN(yearNum) || yearNum < 1500 || yearNum > currentYear) {
      return res.status(400).json({
        error: "Year must be a number between 1500 and the current year"
      });
    }
  }
  next();
}

/* =========================
   Books Routes
========================= */

/**
 * GET /books
 * Exercises 1, 2, 3
 * Filtering + Validation + Pagination
 */
app.get("/books", validateYear, (req, res) => {
  let result = books;
  const { author, year, page = 1, limit = 10 } = req.query;

  if (author) {
    result = result.filter(book =>
      book.author.toLowerCase().includes(author.toLowerCase())
    );
  }

  if (year) {
    result = result.filter(book => book.year === Number(year));
  }

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + Number(limit);

  res.json({
    total: result.length,
    page: Number(page),
    limit: Number(limit),
    data: result.slice(startIndex, endIndex)
  });
});

/**
 * GET /books/search
 * Exercise 5
 */
app.get("/books/search", (req, res) => {
  const { title } = req.query;

  if (!title) {
    return res.status(400).json({ error: "Title query parameter is required" });
  }

  const result = books.filter(book =>
    book.title.toLowerCase().includes(title.toLowerCase())
  );

  res.json(result);
});

/* =========================
   Authors Routes (Exercise 4)
========================= */

/**
 * Create Author
 */
app.post("/authors", (req, res) => {
  const author = {
    id: authors.length + 1,
    name: req.body.name
  };

  authors.push(author);
  res.status(201).json(author);
});

/**
 * Get All Authors
 */
app.get("/authors", (req, res) => {
  res.json(authors);
});

/**
 * Get Author by ID
 */
app.get("/authors/:id", (req, res) => {
  const author = authors.find(a => a.id === Number(req.params.id));

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  res.json(author);
});

/**
 * Update Author
 */
app.put("/authors/:id", (req, res) => {
  const author = authors.find(a => a.id === Number(req.params.id));

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  author.name = req.body.name;
  res.json(author);
});

/**
 * Delete Author
 */
app.delete("/authors/:id", (req, res) => {
  authors = authors.filter(a => a.id !== Number(req.params.id));
  res.json({ message: "Author deleted successfully" });
});

/* =========================
   Server
========================= */
app.get("/", (req, res) => {
  res.send("📚 Book API is running");
});

app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});