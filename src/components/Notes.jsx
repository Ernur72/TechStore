import { useEffect, useState } from "react";

function Notes() {
  const [notes, setNotes] = useState(() => {
    try {
      const savedNotes = localStorage.getItem("techstore_midterm_notes");
      const parsedNotes = savedNotes ? JSON.parse(savedNotes) : [];
      return Array.isArray(parsedNotes) ? parsedNotes : [];
    } catch (error) {
      console.error("Could not load notes:", error);
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Midterm Task 1: save notes whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem("techstore_midterm_notes", JSON.stringify(notes));
    } catch (error) {
      console.error("Could not save notes:", error);
    }
  }, [notes]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    const newNote = {
      id: `${Date.now()}-${Math.random()}`,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setNotes((previousNotes) => [newNote, ...previousNotes]);
    setTitle("");
    setContent("");
  }

  function handleDelete(noteId) {
    setNotes((previousNotes) =>
      previousNotes.filter((note) => note.id !== noteId),
    );
  }

  return (
    <section className="notes-section" id="midterm-notes">
      <div className="notes-heading">
        <p className="notes-eyebrow">MIDTERM · TASK 1</p>
        <h2>Мои заметки</h2>
        <p>Добавляй заметки — они автоматически сохраняются в браузере.</p>
      </div>

      <form className="notes-form" onSubmit={handleSubmit}>
        <label htmlFor="note-title">Название заметки</label>
        <input
          id="note-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Например, список покупок"
          required
        />

        <label htmlFor="note-content">Текст заметки</label>
        <textarea
          id="note-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Напиши что-нибудь..."
          rows={4}
          required
        />

        <button type="submit" className="notes-submit">
          Добавить заметку
        </button>
      </form>

      <div className="notes-list">
        {notes.length === 0 ? (
          <p className="notes-empty">Пока нет заметок. Добавь первую!</p>
        ) : (
          notes.map((note) => (
            <article className="note-card" key={note.id}>
              <div className="note-card-heading">
                <h3>{note.title}</h3>
                <button
                  type="button"
                  className="note-delete"
                  onClick={() => handleDelete(note.id)}
                  aria-label={`Удалить заметку ${note.title}`}
                >
                  Удалить
                </button>
              </div>

              <p>{note.content}</p>
              <time dateTime={note.createdAt}>
                {new Date(note.createdAt).toLocaleString("ru-RU")}
              </time>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Notes;
