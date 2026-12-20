import { useState, useEffect } from "react";
import SessionItem from "./SessionItem.jsx";
import Reviews from "./Reviews.jsx";
import Greeting from "./Practice.jsx";
import Counter from "./Counter.jsx";
import WorldList from "./WorldList.jsx";
import Counter2 from "./Counter2.jsx";
import Drill2 from "./Drill2.jsx";
import Drill3 from "./Drill3.jsx";
import Counter3 from "./Counter3.jsx";
import { Routes, Route, Link } from "react-router-dom";


function Home() {
 const [sessions, setSessions] = useState(
  () => JSON.parse(localStorage.getItem("sessions")) || []
);

useEffect(() => {
  localStorage.setItem("sessions", JSON.stringify(sessions));
}, [sessions]);
  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState("");

  function addSession() {
    if (subject === "" || Number(minutes) <= 0) {
      return;
    }
    setSessions([...sessions, { id: Date.now(), subject: subject, minutes: Number(minutes) }]);
    setSubject("");
    setMinutes("");
  }

  function removeSession(id) {
    setSessions(sessions.filter(s => s.id !== id));
  }
  let total = 0;

  function clearAll() {
  setSessions([]);
}

sessions.forEach(s => {
  total = total + s.minutes;
});

   return (
    <div>
      <h1>Study Tracker</h1>
      <p>Total: {total} min</p>
      <input
        value={subject}
        onChange={e => setSubject(e.target.value)}
        placeholder="Subject"
      />
      <input
        type="number"
        value={minutes}
        onChange={e => setMinutes(e.target.value)}
        placeholder="Minutes"
      />
      <button onClick={addSession}>Add</button>

      <button onClick={clearAll}> Clear all </button>
      <ul>
        {sessions.map(s => (
          <SessionItem key={s.id} session={s} onDelete={removeSession} />
        ))}
      </ul>

      
      <Greeting name = "Layla" />
       <Greeting name = "Omar" />
       <Counter/>
       <WorldList/>
       <Counter2/>
       <Drill2/>
       <Drill3/>
       <Counter3/>
    </div>
  );
}

function App() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/reviews">Reviews</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reviews" element={<Reviews />} />
      </Routes>
    </div>
  );
}


export default App;