'use client';
import { useState, useEffect } from 'react';

// URL API
const API_URL = 'http://localhost/app_catatan/notes_api.php';

export default function NoteManager() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk form (Create)
  const [newNote, setNewNote] = useState({ title: '', content: '' });

  // State untuk form (Update) - Menggunakan Modal
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);

  // --- READ ---
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Gagal mengambil catatan');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Handler untuk perubahan input form
  const handleNewChange = (e) => {
    const { name, value } = e.target;
    setNewNote(prev => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setCurrentNote(prev => ({ ...prev, [name]: value }));
  };

  // --- CREATE ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote),
      });
      if (!res.ok) throw new Error('Gagal menambah catatan');
      setNewNote({ title: '', content: '' }); // Reset form
      fetchNotes(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  // --- DELETE ---
  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus catatan ini?')) return;
    
    try {
      const res = await fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Gagal menghapus catatan');
      fetchNotes(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  // --- UPDATE (Langkah 1: Buka Modal) ---
  const openEditModal = (note) => {
    setIsEditing(true);
    setCurrentNote(note);
  };

  // --- UPDATE (Langkah 2: Kirim Perubahan) ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentNote),
      });
      if (!res.ok) throw new Error('Gagal mengupdate catatan');
      setIsEditing(false); // Tutup modal
      setCurrentNote(null);
      fetchNotes(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  // Tampilan Loading dan Error
  if (loading) return <p>Loading catatan...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  return (
    <div>
      <h2>Tambah Catatan Baru</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Judul:</label>
          <input
            type="text"
            name="title"
            value={newNote.title}
            onChange={handleNewChange}
            placeholder="Judul catatan"
            required
          />
        </div>
        <div>
          <label>Isi Catatan:</label>
          <textarea
            name="content"
            value={newNote.content}
            onChange={handleNewChange}
            placeholder="Tuliskan catatan Anda di sini..."
          />
        </div>
        <button type="submit" className="primary">Tambah Catatan</button>
      </form>

      <hr />

      {/* Daftar Catatan */}
      <h2>Daftar Catatan Pribadi</h2>
      <ul>
        {notes.length > 0 ? (
          notes.map((note) => (
            <li key={note.id} className="item-card">
              <h3>{note.title}</h3>
              <p>{note.content}</p>
              <small>Dibuat pada: {new Date(note.created_at).toLocaleString()}</small>
              <div className="item-actions">
                <button className="secondary" onClick={() => openEditModal(note)}>Edit</button>
                <button className="danger" onClick={() => handleDelete(note.id)}>Hapus</button>
              </div>
            </li>
          ))
        ) : (
          <p>Belum ada catatan pribadi.</p>
        )}
      </ul>

      {/* Modal untuk Edit Catatan */}
      {isEditing && (
        <div className="modal-overlay" onClick={() => setIsEditing(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Catatan</h2>
            <form onSubmit={handleUpdate}>
              <div>
                <label>Judul:</label>
                <input
                  type="text"
                  name="title"
                  value={currentNote.title}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div>
                <label>Isi Catatan:</label>
                <textarea
                  name="content"
                  value={currentNote.content}
                  onChange={handleEditChange}
                />
              </div>
              <button type="submit" className="primary">Update</button>
              <button type="button" className="secondary" onClick={() => setIsEditing(false)} style={{marginLeft: '10px'}}>
                Batal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}