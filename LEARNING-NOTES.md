# Reviews App - What I learned

## The app
A small full-stack app: React (what the user sees), Express (the server), SQLite (the saved data).
It does CRUD on reviews: Create, Read, Update, Delete.

## How to run it (two terminals, both must stay open)
1. Server: `cd C:\dev\reviews-app\server`, then `node server.js` (http://localhost:3000)
2. React: `cd C:\dev\my-react-app`, then `npm run dev` (http://localhost:5173)

## Memory vs database
- An array in the server is in memory. It is wiped when the server restarts.
- A database (`reviews.db`) is a file on the disk. The data stays after a restart.

## SQL and routes
| Route | SQL | Meaning |
| --- | --- | --- |
| GET | SELECT | read rows |
| POST | INSERT | add a row |
| PUT | UPDATE ... WHERE | change one row |
| DELETE | DELETE ... WHERE | remove one row |

- `WHERE id = ?` picks the row. Without WHERE, the command changes all rows.
- The `?` marks are empty places filled in order by `.run(...)`. This is safer than putting text into the SQL.
- The id is made by the database (`AUTOINCREMENT`).
- `result.changes` is how many rows changed. If it is 0, send 404.
- `.all()` returns all rows, `.get()` returns one row, `.run()` runs a command that changes data.

## Validation (server) and error handling (React)
- Validation = the server checks the data and refuses bad data (status 400 and a message). It protects the database.
- The server must never trust its input, because anyone can send a request without React (for example with curl).
- Error handling = React reads the answer, checks `res.ok`, and shows the message to the user.
- `throw new Error(...)` jumps to `.catch(...)`. A server that is off also goes to `.catch(...)`.

## Loading state (React)
- `loading` is a state that starts as `true`. It becomes `false` when the server answers.
- `setLoading(false)` is needed in both places: after success and inside `.catch`. Otherwise "Loading..." can stay forever.
- `{loading && <p>Loading...</p>}` shows the message only while loading is true.

## Count route (I wrote it myself)
- Server: `SELECT COUNT(*) AS total FROM reviews` with `.get()`, then `res.json({ total: row.total })`.
- The name after `AS` is the name after `row.`.
- Route order: Express reads routes from top to bottom and uses the FIRST match. `/reviews/count` must be above `/reviews/:id`. Otherwise "count" is treated as an id and the server sends 404 "Review not found".

## Showing the count in React
- The full round trip: React `fetch` -> Express picks the route -> SQL reads the database -> Express sends JSON -> React calls `setTotal(...)` -> the page redraws.
- `useState(0)` holds the number. `data.total` is the key inside the JSON `{ "total": 2 }`.
- `useEffect(() => { ... }, [])` runs only ONCE when the page opens. So the number got old after add/delete.
- Fix: put the request in a function `loadCount()` and call it (with the parentheses!) when the page opens, and inside the success `.then(...)` of add and delete.
- `loadCount` is only the name. `loadCount()` runs it.
- Call it inside the success block, not outside the function (code outside runs on every redraw).
- Edit (PUT) does not change how many reviews exist, so it does not need `loadCount()`.

## React Router (several pages)
- Router decides which component to show from the address in the browser. `/` shows Home, `/reviews` shows Reviews.
- Install it once: `npm install react-router-dom` (run in the React project folder). It is written in `package.json`.
- `main.jsx`: wrap `<App />` with `<BrowserRouter>`. This is done once.
- `App.jsx` has the menu and the list of pages:
  - `<Link to="/reviews">` changes the address without reloading the page.
  - `<Routes>` holds the pages. `<Route path="/reviews" element={<Reviews />} />` says which address shows which component.
- A file name should match what is inside it (the App component is in `App.jsx`).
- Every opening tag needs its closing tag.

## .env (settings that can change)
- The server address was typed in many places. Now it is written once in `.env`:
  `VITE_API_URL=http://localhost:3000` (no spaces around `=`, no quotes).
- The file must be in the ROOT of the React project, next to `package.json`, not inside `src`. A file has no arrow in the Explorer; a folder has.
- Vite only gives the browser variables that start with `VITE_`.
- In code: `const API = import.meta.env.VITE_API_URL;` and then `fetch(API + "/reviews")`.
- Vite reads `.env` only when it starts, so restart `npm run dev` after changing it.
- `.env` is not pushed to GitHub (it is in `.gitignore`), because later it will hold secrets. `.env.example` is pushed instead, so other people know which variables to create.

## Problems I solved
- Old server still running on port 3000, so new code did not run:
  - `netstat -ano | findstr :3000` (the last number on the LISTENING line is the PID)
  - `taskkill /PID <number> /F` (use the real number from the screen)
- `Cannot GET /` only means there is no route for `/`. Open `/reviews`.
- React and the server are separate programs. Each needs its own terminal.
- A server terminal that gives the prompt back means the server stopped.
- "Site can't be reached" on localhost:5173 means React (`npm run dev`) is not running. A red error inside the page means the Node server is not running.
- Do not use `git add .` when `git status` shows a file you do not know. Add files by name: `git add path/file1 path/file2`.
- Two React programs on different ports (5173 and 5174): the old one still runs and does not know the new `.env`. Stop all with `taskkill /IM node.exe /F`, then start the server and React again.
- If the count shows 0 until I add or delete: the `useEffect` that calls `loadCount()` is missing. A new `useEffect` block must go next to the old one, not replace it.
- When I copy an example with `...` in it, `...` is not code. Do not paste it.
- Stray empty files can be checked with `type <file>` before deleting with `del <file>`.

## Git workflow
- `git clone <url>` downloads a repo.
- `.gitignore` lists files Git must skip (`node_modules`, `reviews.db`).
- `git add .`, `git commit -m "message"`, `git push`.
- `git log --format="%h | %an | %ae"` shows who wrote each commit.
- A README tells other people how to run the project.

## Roadmap (next topics)
1. Login (authentication): register, password hashing, tokens, protected pages
2. Project 2 (to be chosen)
3. Putting the app online (deployment)
4. A Claude API feature (the AI track)