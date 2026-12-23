import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL;

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Reads the server answer. If it is an error (400, 404...), it throws the server message.
  function readAnswer(res) {
    return res.json().then(data => {
      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }
      return data;
    });
  }

  // Shows the message on the page
  function showError(err) {
    if (err.message === "Failed to fetch") {
      setError("Cannot reach the server. Is it running?");
    } else {
      setError(err.message);
    }
  }

  function startEdit(r) {
    setAuthor(r.author);
    setComment(r.comment);
    setRating(r.rating);
    setEditingId(r.id);
    setError("");
  }

  function loadCount() {
    fetch(API + "/reviews/count")
      .then(readAnswer)
      .then(data => setTotal(data.total))
      .catch(showError);
  }

  useEffect(() => {
    fetch(API + "/reviews")
      .then(readAnswer)
      .then(data => { setReviews(data); setLoading(false); })
      .catch(err => { showError(err); setLoading(false); });
  }, []);

  useEffect(() => {
    loadCount();
  }, []);

  function deleteReview(id) {
    setError("");
    fetch(API + "/reviews/" + id, { method: "DELETE" })
      .then(readAnswer)
      .then(() => {
        setReviews(reviews.filter(item => item.id !== id));
        loadCount();
      })
      .catch(showError);
  }

  function addReview() {
    if (author === "" || comment === "" || rating === "") {
      return;
    }
    setError("");

    if (editingId !== null) {
      fetch(API + "/reviews/" + editingId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: author, comment: comment, rating: Number(rating) })
      })
        .then(readAnswer)
        .then(updated => {
          setReviews(reviews.map(r => (r.id === updated.id ? updated : r)));
          setAuthor("");
          setComment("");
          setRating("");
          setEditingId(null);
        })
        .catch(showError);
      return;
    }

    fetch(API + "/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: author, comment: comment, rating: Number(rating) })
    })
      .then(readAnswer)
      .then(newReview => {
        setReviews([...reviews, newReview]);
        loadCount();
        setAuthor("");
        setComment("");
        setRating("");
      })
      .catch(showError);
  }

  return (
    <div>
      <h2>Reviews</h2>

      <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" />
      <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comment" />
      <input value={rating} onChange={(e) => setRating(e.target.value)} placeholder="Rating (1-5)" />
      <button onClick={addReview}>{editingId !== null ? "Save" : "Add"}</button>

      <p>Total reviews: {total}</p>

      {error !== "" && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <ul>
        {reviews.map(r => (
          <li key={r.id}>
            {r.author}: {r.comment} ({r.rating}/5)
            <button onClick={() => startEdit(r)}>Edit</button>
            <button onClick={() => deleteReview(r.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Reviews;