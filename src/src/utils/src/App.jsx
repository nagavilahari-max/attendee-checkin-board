import { useEffect, useMemo, useState } from "react";
import { filterAttendees, normalizeEmail } from "./utils/filterAttendees";
import "./styles.css";

const STORAGE_KEY = "checkin_board_rows_v1";

const SEED_ROWS = [
  { id: "1", name: "Ananya Reddy", email: "ananya@example.com", track: "Platform", status: "checked-in" },
  { id: "2", name: "Karthik V", email: "karthik@example.com", track: "Networking", status: "pending" },
  { id: "3", name: "Divya S", email: "divya@example.com", track: "Security", status: "pending" },
];

function loadRows() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_ROWS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_ROWS;
  } catch {
    return SEED_ROWS;
  }
}

export default function App() {
  const [rows, setRows] = useState(loadRows);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [track, setTrack] = useState("Platform");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [rows]);

  const visibleRows = useMemo(
    () => filterAttendees(rows, { query, status: statusFilter }),
    [rows, query, statusFilter]
  );

  const checkedInCount = rows.filter((r) => r.status === "checked-in").length;

  function handleAdd(e) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);

    if (!cleanName || !cleanEmail.includes("@")) {
      setError("Enter a name and a valid email address.");
      return;
    }

    const next = {
      id: String(Date.now()),
      name: cleanName,
      email: cleanEmail,
      track: track.trim() || "General",
      status: "pending",
    };

    setRows((prev) => [next, ...prev]);
    setName("");
    setEmail("");
    setError("");
  }

  function toggleStatus(id) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "checked-in" ? "pending" : "checked-in" }
          : r
      )
    );
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <h1>Attendee Check-In</h1>
          <p className="meta">
            {checkedInCount} of {rows.length} checked in
          </p>
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            setRows(SEED_ROWS);
          }}
        >
          Reset demo data
        </button>
      </header>

      <form className="add-form" onSubmit={handleAdd} noValidate>
        <input
          type="text"
          placeholder="Attendee name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Attendee name"
        />
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address"
        />
        <select value={track} onChange={(e) => setTrack(e.target.value)} aria-label="Track">
          <option value="Platform">Platform</option>
          <option value="Networking">Networking</option>
          <option value="Security">Security</option>
        </select>
        <button type="submit">Add</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <section className="toolbar" aria-label="Filters">
        <input
          type="search"
          placeholder="Search name, email, or track..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="checked-in">Checked in</option>
        </select>
      </section>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Track</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty">No matching attendees.</td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.track}</td>
                  <td>
                    <span className={`badge ${row.status}`}>{row.status}</span>
                  </td>
                  <td>
                    <button type="button" onClick={() => toggleStatus(row.id)}>
                      {row.status === "checked-in" ? "Undo" : "Check in"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
