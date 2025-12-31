import API_BASE_URL from "./config";
import { useEffect, useState } from "react";
import "./index.css";

const API = `${API_BASE_URL}/api/notes`;

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState(null);
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API).then(r => r.json()).then(setNotes);
  }, []);

  const saveNote = async () => {
    if (!title || !content) return;

    if (editId) {
      await fetch(`${API}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });
      setEditId(null);
    } else {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });
      const data = await res.json();
      setNotes([...notes, data]);
    }

    setTitle("");
    setContent("");
    fetch(API).then(r => r.json()).then(setNotes);
  };

  const deleteNote = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    setNotes(notes.filter(n => n.id !== id));
  };

  const highlight = (text) => {
    if (!search) return text;
    return text.replace(
      new RegExp(`(${search})`, "gi"),
      "<mark>$1</mark>"
    );
  };

  

  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <div className="card">
        <h1>📝 Notes App</h1>

        <button className="toggle" onClick={() => setDark(!dark)}>
          {dark ? "☀ Light" : "🌙 Dark"}
        </button>

        <input
          placeholder="🔍 Search notes"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <input
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Content"
          value={content}
          onChange={e => setContent(e.target.value)}
        />

        <button onClick={saveNote}>
          {editId ? "Update Note" : "Add Note"}
        </button>

        {notes
          .filter(n =>
            n.title.toLowerCase().includes(search.toLowerCase()) ||
            n.content.toLowerCase().includes(search.toLowerCase())
          )
          .map(note => (
            <div className="note" key={note.id}>
              <h3 dangerouslySetInnerHTML={{ __html: highlight(note.title) }} />
              <p dangerouslySetInnerHTML={{ __html: highlight(note.content) }} />

              <div className="actions">
                <button
                  onClick={() => {
                    setEditId(note.id);
                    setTitle(note.title);
                    setContent(note.content);
                  }}
                >✏ Edit</button>

                <button className="danger" onClick={() => deleteNote(note.id)}>
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default App;