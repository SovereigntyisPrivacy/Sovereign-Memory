import { useState, useEffect, useRef } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Home, Plus, Save, Trash2, ChevronLeft, List, ListOrdered, Palette } from 'lucide-react';

const DEFAULT_NOTE = {
  id: 1,
  title: 'Cosmic & Numerology Guide',
  updatedAt: Date.now(),
  content: `
    <h2 style="color: #FF9500;">Numerology (1-9)</h2>
    <ul>
      <li><b>1:</b> New beginnings, independence, leadership.</li>
      <li><b>2:</b> Balance, harmony, partnership.</li>
      <li><b>3:</b> Creativity, communication, expression.</li>
      <li><b>4:</b> Stability, foundation, hard work.</li>
      <li><b>5:</b> Change, freedom, adventure.</li>
      <li><b>6:</b> Nurturing, family, responsibility.</li>
      <li><b>7:</b> Spiritual awakening, analysis, inner wisdom.</li>
      <li><b>8:</b> Abundance, power, material success.</li>
      <li><b>9:</b> Completion, humanitarianism, endings.</li>
    </ul>
    <br>
    <h2 style="color: #FF9500;">The Elements</h2>
    <ul>
      <li><span style="color: #FF3B30">🔥 Fire (Aries, Leo, Sagittarius):</span> Action, passion, drive.</li>
      <li><span style="color: #2E7D32">🌍 Earth (Taurus, Virgo, Capricorn):</span> Practicality, grounding, physical reality.</li>
      <li><span style="color: #FFCC00">💨 Air (Gemini, Libra, Aquarius):</span> Intellect, communication, ideas.</li>
      <li><span style="color: #3B82F6">💧 Water (Cancer, Scorpio, Pisces):</span> Emotion, intuition, healing.</li>
    </ul>
    <br>
    <h2 style="color: #FF9500;">Astrological Signs</h2>
    <ol type="a">
      <li><b>♈ Aries:</b> Bold, energetic, pioneer.</li>
      <li><b>♉ Taurus:</b> Reliable, patient, sensual.</li>
      <li><b>♊ Gemini:</b> Adaptable, curious, communicative.</li>
      <li><b>♋ Cancer:</b> Intuitive, protective, sensitive.</li>
      <li><b>♌ Leo:</b> Confident, generous, charismatic.</li>
      <li><b>♍ Virgo:</b> Analytical, practical, helpful.</li>
      <li><b>♎ Libra:</b> Diplomatic, fair, aesthetic.</li>
      <li><b>♏ Scorpio:</b> Intense, transformative, passionate.</li>
      <li><b>♐ Sagittarius:</b> Optimistic, philosophical, adventurous.</li>
      <li><b>♑ Capricorn:</b> Ambitious, disciplined, responsible.</li>
      <li><b>♒ Aquarius:</b> Innovative, eccentric, humanitarian.</li>
      <li><b>♓ Pisces:</b> Empathetic, artistic, mystical.</li>
    </ol>
  `
};

export default function Notepad({ goHome }) {
  const [view, setView] = useState('list');
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const editorRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('sovereign_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    } else {
      setNotes([DEFAULT_NOTE]);
      localStorage.setItem('sovereign_notes', JSON.stringify([DEFAULT_NOTE]));
    }

    const listener = CapApp.addListener('backButton', () => {
      if (view === 'list' && typeof goHome === 'function') goHome();
      else setView('list');
    });
    return () => { listener.remove(); };
  }, [view, goHome]);

  const saveNotes = (updated) => {
    setNotes(updated);
    localStorage.setItem('sovereign_notes', JSON.stringify(updated));
  };

  const openNote = (note) => {
    setActiveNote(note);
    setView('edit');
  };

  const createNote = () => {
    const newNote = { id: Date.now(), title: '', content: '', updatedAt: Date.now() };
    setActiveNote(newNote);
    setView('edit');
  };

  const deleteNote = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this note permanently?')) {
      saveNotes(notes.filter(n => n.id !== id));
    }
  };

  const saveCurrentNote = () => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    const title = activeNote.title.trim() || 'Untitled Note';
    
    const updatedNote = { ...activeNote, title, content, updatedAt: Date.now() };
    
    if (notes.find(n => n.id === activeNote.id)) {
      saveNotes(notes.map(n => n.id === activeNote.id ? updatedNote : n));
    } else {
      saveNotes([updatedNote, ...notes]);
    }
    setView('list');
  };

  const format = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    editorRef.current.focus();
  };

  const insertAlphaList = () => {
    document.execCommand('insertOrderedList');
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const node = selection.anchorNode;
      const list = node.nodeType === 3 ? node.parentNode.closest('ol') : node.closest('ol');
      if (list) list.setAttribute('type', 'a');
    }
    editorRef.current.focus();
  };

  const handleColorChange = (e) => {
    format('foreColor', e.target.value);
    // Reset picker so it doesn't get stuck
    e.target.value = "#FFFFFF"; 
  };

  if (view === 'edit') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingTop: '12px', paddingBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <button onClick={() => setView('list')} style={{ backgroundColor: '#333', border: 'none', borderRadius: '16px', padding: '16px 20px', color: '#FFF', display: 'flex', alignItems: 'center' }}>
            <ChevronLeft size={28} />
          </button>
          <input 
            value={activeNote.title} 
            onChange={(e) => setActiveNote({...activeNote, title: e.target.value})} 
            placeholder="Note Title..." 
            style={{ flex: 1, backgroundColor: '#222', border: '2px solid #555', borderRadius: '16px', color: '#FFF', fontSize: '24px', padding: '16px', outline: 'none' }}
          />
          <button onClick={saveCurrentNote} style={{ backgroundColor: '#FF9500', border: 'none', borderRadius: '16px', padding: '16px 24px', color: '#000', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
            <Save size={28} />
          </button>
        </div>

        {/* Toolbar */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: '#222', padding: '12px', borderRadius: '16px 16px 0 0', border: '2px solid #444', borderBottom: 'none' }}>
          <button onClick={() => format('insertUnorderedList')} style={{ flex: 1, backgroundColor: '#333', border: 'none', borderRadius: '8px', padding: '12px', color: '#FFF', display: 'flex', justifyContent: 'center' }}><List size={24} /></button>
          <button onClick={() => format('insertOrderedList')} style={{ flex: 1, backgroundColor: '#333', border: 'none', borderRadius: '8px', padding: '12px', color: '#FFF', fontSize: '18px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}><ListOrdered size={24} /> 123</button>
          <button onClick={insertAlphaList} style={{ flex: 1, backgroundColor: '#333', border: 'none', borderRadius: '8px', padding: '12px', color: '#FFF', fontSize: '18px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}><ListOrdered size={24} /> abc</button>
          
          <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'center', backgroundColor: '#333', borderRadius: '8px', overflow: 'hidden' }}>
            <Palette size={24} color="#FFF" style={{ position: 'absolute', top: '12px', pointerEvents: 'none' }} />
            <input type="color" onChange={handleColorChange} style={{ opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
          </div>
        </div>

        {/* Rich Text Area */}
        <div 
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          style={{ flexGrow: 1, backgroundColor: '#111', border: '2px solid #444', borderRadius: '0 0 16px 16px', color: '#FFF', fontSize: '22px', padding: '20px', outline: 'none', overflowY: 'auto', lineHeight: '1.5' }}
          dangerouslySetInnerHTML={{ __html: activeNote.content }}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingTop: '12px', paddingBottom: '24px' }}>
      <button onClick={goHome} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FF9500', padding: '16px 24px', borderRadius: '16px', color: '#000', fontSize: '22px', fontWeight: 'bold', border: 'none', marginBottom: '24px' }}>
        <Home size={24} /> GO HOME
      </button>

      <button onClick={createNote} style={{ width: '100%', backgroundColor: '#2E7D32', border: 'none', borderRadius: '20px', padding: '24px', color: '#FFF', fontSize: '26px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <Plus size={32} /> Create New Note
      </button>

      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {notes.map(note => (
          <div key={note.id} onClick={() => openNote(note)} style={{ backgroundColor: '#222', border: '2px solid #444', borderRadius: '20px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FFF' }}>{note.title}</div>
              <div style={{ fontSize: '18px', color: '#888' }}>Last edited: {new Date(note.updatedAt).toLocaleDateString()}</div>
            </div>
            <button onClick={(e) => deleteNote(note.id, e)} style={{ backgroundColor: 'transparent', border: 'none', color: '#FF3B30', padding: '12px' }}>
              <Trash2 size={28} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
