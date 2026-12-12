import { useState, useEffect, useMemo } from 'react';
import CryptoJS from 'crypto-js';
import { App as CapApp } from '@capacitor/app';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import {
  Home,
  Lock,
  Plus,
  Search,
  Star,
  Edit3,
  Trash2,
  Share2,
  Copy,
  Check,
  Mic,
  ArrowLeft,
  X,
  Save,
  BookOpen,
  Sparkles,
  KeyRound,
  Delete,
  Calendar
} from 'lucide-react';

const PIN_HASH_KEY = 'sovereign_grimoire_pin_hash';
const DATA_KEY = 'sovereign_grimoire_data';
const PIN_SALT = '::sovereign_grimoire_v1';

const CATEGORIES = [
  'Protection',
  'Healing',
  'Abundance',
  'Cleansing',
  'Love',
  'Divination',
  'Banishing',
  'Blessing',
  'Other'
];

const MOON_PHASES = ['Any', 'New', 'Waxing', 'Full', 'Waning', 'Dark'];
const ELEMENTS = ['Any', 'Earth', 'Air', 'Fire', 'Water', 'Spirit'];

const EMPTY_DRAFT = {
  id: null,
  title: '',
  category: 'Protection',
  favorite: false,
  moonPhase: 'Any',
  element: 'Any',
  timingNotes: '',
  ingredients: [],
  prep: '',
  circle: '',
  steps: '',
  closing: '',
  notes: '',
  castings: []
};

const hashPin = (pin) => CryptoJS.SHA256(String(pin) + PIN_SALT).toString();

const encryptSpells = (spells, pin) =>
  CryptoJS.AES.encrypt(JSON.stringify(spells), String(pin)).toString();

const decryptSpells = (cipherText, pin) => {
  if (!cipherText) return [];
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, String(pin));
    const plain = bytes.toString(CryptoJS.enc.Utf8);
    if (!plain) return [];
    const parsed = JSON.parse(plain);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatNow = () => {
  const d = new Date();
  return `${d.toLocaleDateString()} at ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
};

const formatSpellForExport = (spell) => {
  let out = `=== ${spell.title.toUpperCase()} ===\n`;
  const tags = [spell.category];
  if (spell.moonPhase && spell.moonPhase !== 'Any') tags.push(`Moon: ${spell.moonPhase}`);
  if (spell.element && spell.element !== 'Any') tags.push(`Element: ${spell.element}`);
  out += `${tags.join(' | ')}\n`;
  if (spell.timingNotes) out += `Timing: ${spell.timingNotes}\n`;
  out += `\n`;

  if (spell.ingredients && spell.ingredients.length > 0) {
    out += `--- INGREDIENTS & TOOLS ---\n`;
    spell.ingredients.forEach((item) => {
      out += `• ${item}\n`;
    });
    out += `\n`;
  }
  if (spell.prep) out += `--- PREPARATION ---\n${spell.prep}\n\n`;
  if (spell.circle) out += `--- CIRCLE & BOUNDARIES ---\n${spell.circle}\n\n`;
  if (spell.steps) out += `--- SPELL STEPS & SPOKEN WORDS ---\n${spell.steps}\n\n`;
  if (spell.closing) out += `--- CLOSING & DISPOSAL ---\n${spell.closing}\n\n`;
  if (spell.notes) out += `--- EXTRA NOTES ---\n${spell.notes}\n\n`;

  if (spell.castings && spell.castings.length > 0) {
    out += `--- CASTING LOG ---\n`;
    spell.castings.forEach((c) => {
      out += `• ${c.date}${c.outcome ? ` — ${c.outcome}` : ''}\n`;
    });
    out += `\n`;
  }

  return out.trim();
};

export default function SpellsGrimoire({ goHome }) {
  const [hasPin, setHasPin] = useState(() => Boolean(localStorage.getItem(PIN_HASH_KEY)));
  const [activePin, setActivePin] = useState(null);

  // PIN gate states
  const [pinEntry, setPinEntry] = useState('');
  const [setupFirstPin, setSetupFirstPin] = useState('');
  const [setupStep, setSetupStep] = useState('create');
  const [pinError, setPinError] = useState('');

  // Change PIN modal states
  const [showChangePin, setShowChangePin] = useState(false);
  const [oldPinInput, setOldPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [changePinError, setChangePinError] = useState('');

  // Grimoire content states
  const [spells, setSpells] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [selectedSpellId, setSelectedSpellId] = useState(null);

  // Editor states
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [ingredientInput, setIngredientInput] = useState('');

  // Casting log, dictation & copy states
  const [castingNote, setCastingNote] = useState('');
  const [listeningField, setListeningField] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    let mounted = true;
    let handleRef = null;

    CapApp.addListener('backButton', () => {
      if (showChangePin) {
        setShowChangePin(false);
      } else if (isEditing) {
        setIsEditing(false);
      } else if (selectedSpellId) {
        setSelectedSpellId(null);
      } else if (typeof goHome === 'function') {
        goHome();
      }
    }).then((handle) => {
      if (mounted) handleRef = handle;
      else handle.remove();
    });

    return () => {
      mounted = false;
      if (handleRef) handleRef.remove();
    };
  }, [showChangePin, isEditing, selectedSpellId, goHome]);

  const persistSpells = (updated, pinOverride = null) => {
    const keyPin = pinOverride || activePin;
    if (!keyPin) return;
    localStorage.setItem(DATA_KEY, encryptSpells(updated, keyPin));
    setSpells(updated);
  };

  const lockGrimoire = () => {
    setActivePin(null);
    setSpells([]);
    setSelectedSpellId(null);
    setIsEditing(false);
    setShowChangePin(false);
    setPinEntry('');
    setPinError('');
  };

  const handleDigitTap = (digit) => {
    if (pinEntry.length >= 8) return;
    setPinEntry((prev) => prev + digit);
    if (pinError) setPinError('');
  };

  const handleBackspace = () => {
    setPinEntry((prev) => prev.slice(0, -1));
    if (pinError) setPinError('');
  };

  const handlePinSubmit = () => {
    if (pinEntry.length < 4) {
      setPinError('Enter at least 4 digits.');
      return;
    }

    if (!hasPin) {
      if (setupStep === 'create') {
        setSetupFirstPin(pinEntry);
        setPinEntry('');
        setSetupStep('confirm');
        setPinError('');
        return;
      }
      if (pinEntry !== setupFirstPin) {
        setPinError('PINs did not match. Try again.');
        setPinEntry('');
        setSetupFirstPin('');
        setSetupStep('create');
        return;
      }
      localStorage.setItem(PIN_HASH_KEY, hashPin(pinEntry));
      localStorage.setItem(DATA_KEY, encryptSpells([], pinEntry));
      setHasPin(true);
      setActivePin(pinEntry);
      setSpells([]);
      setPinEntry('');
      setSetupFirstPin('');
      setSetupStep('create');
      return;
    }

    const storedHash = localStorage.getItem(PIN_HASH_KEY);
    if (hashPin(pinEntry) !== storedHash) {
      setPinError('Wrong PIN. Try again.');
      setPinEntry('');
      return;
    }

    const loaded = decryptSpells(localStorage.getItem(DATA_KEY), pinEntry);
    setSpells(loaded);
    setActivePin(pinEntry);
    setPinEntry('');
    setPinError('');
  };

  const handleSaveNewPin = () => {
    const storedHash = localStorage.getItem(PIN_HASH_KEY);
    if (hashPin(oldPinInput) !== storedHash) {
      setChangePinError('Current PIN is wrong.');
      return;
    }
    if (!/^\d{4,8}$/.test(newPinInput)) {
      setChangePinError('New PIN must be 4 to 8 numbers.');
      return;
    }
    if (newPinInput !== confirmPinInput) {
      setChangePinError('New PINs do not match.');
      return;
    }

    localStorage.setItem(PIN_HASH_KEY, hashPin(newPinInput));
    persistSpells(spells, newPinInput);
    setActivePin(newPinInput);
    setShowChangePin(false);
    setOldPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setChangePinError('');
    alert('Grimoire PIN updated!');
  };

  const toggleDictation = async (fieldKey, onAppend) => {
    try {
      const { speechRecognition } = await SpeechRecognition.requestPermissions();
      if (speechRecognition !== 'granted') return alert('Microphone permission needed.');
      setListeningField(fieldKey);
      const result = await SpeechRecognition.start({
        language: 'en-US',
        prompt: 'Speak now...',
        partialResults: false,
        popup: true
      });
      if (result && result.matches && result.matches.length > 0) {
        onAppend(result.matches[0]);
      }
    } catch {
      // Dictation closed
    } finally {
      setListeningField(null);
    }
  };

  const openNewSpell = () => {
    setDraft({ ...EMPTY_DRAFT, ingredients: [], castings: [] });
    setIngredientInput('');
    setIsEditing(true);
  };

  const openEditSpell = (spell) => {
    setDraft({
      ...EMPTY_DRAFT,
      ...spell,
      ingredients: [...(spell.ingredients || [])],
      castings: [...(spell.castings || [])]
    });
    setIngredientInput('');
    setIsEditing(true);
  };

  const addIngredient = () => {
    const clean = ingredientInput.trim();
    if (!clean) return;
    setDraft((prev) => ({ ...prev, ingredients: [...prev.ingredients, clean] }));
    setIngredientInput('');
  };

  const removeIngredient = (idx) => {
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== idx)
    }));
  };

  const saveDraft = () => {
    const cleanTitle = draft.title.trim();
    if (!cleanTitle) return alert('Give your spell a name first.');

    const pendingIng = ingredientInput.trim();
    const finalIngredients = pendingIng
      ? [...draft.ingredients, pendingIng]
      : draft.ingredients;

    const now = formatNow();
    if (draft.id) {
      const updated = spells.map((s) =>
        s.id === draft.id
          ? {
              ...draft,
              title: cleanTitle,
              ingredients: finalIngredients,
              updatedAt: now
            }
          : s
      );
      persistSpells(updated);
      setSelectedSpellId(draft.id);
    } else {
      const created = {
        ...draft,
        id: Date.now(),
        title: cleanTitle,
        ingredients: finalIngredients,
        createdAt: now,
        updatedAt: now
      };
      persistSpells([created, ...spells]);
      setSelectedSpellId(created.id);
    }

    setIngredientInput('');
    setIsEditing(false);
  };

  const deleteSpell = (id) => {
    if (!window.confirm('Delete this spell permanently?')) return;
    persistSpells(spells.filter((s) => s.id !== id));
    if (selectedSpellId === id) setSelectedSpellId(null);
  };

  const toggleFavorite = (id, e) => {
    if (e) e.stopPropagation();
    const updated = spells.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s));
    persistSpells(updated);
  };

  const logCasting = (spellId) => {
    const entry = {
      id: Date.now(),
      date: formatNow(),
      outcome: castingNote.trim()
    };
    const updated = spells.map((s) =>
      s.id === spellId ? { ...s, castings: [entry, ...(s.castings || [])] } : s
    );
    persistSpells(updated);
    setCastingNote('');
  };

  const deleteCasting = (spellId, castingId) => {
    const updated = spells.map((s) =>
      s.id === spellId
        ? { ...s, castings: (s.castings || []).filter((c) => c.id !== castingId) }
        : s
    );
    persistSpells(updated);
  };

  const shareText = async (title, text) => {
    try {
      await Share.share({ title, text, dialogTitle: title });
    } catch {
      try {
        if (navigator.share) {
          await navigator.share({ title, text });
        } else {
          await Clipboard.write({ string: text });
          alert('Copied to clipboard.');
        }
      } catch {
        // Canceled
      }
    }
  };

  const copyText = async (id, text) => {
    try {
      await Clipboard.write({ string: text });
    } catch {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportAllSpells = () => {
    if (spells.length === 0) return alert('No spells to export yet.');
    const fullText = spells.map(formatSpellForExport).join('\n\n------------------------------\n\n');
    shareText('Spells Grimoire Backup', fullText);
  };

  const selectedSpell = useMemo(
    () => spells.find((s) => s.id === selectedSpellId) || null,
    [spells, selectedSpellId]
  );

  const filteredSpells = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return spells.filter((s) => {
      if (filterCat === 'Favorites' && !s.favorite) return false;
      if (filterCat !== 'All' && filterCat !== 'Favorites' && s.category !== filterCat) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        s.title,
        s.category,
        s.moonPhase,
        s.element,
        s.timingNotes,
        ...(s.ingredients || []),
        s.prep,
        s.circle,
        s.steps,
        s.closing,
        s.notes
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [spells, searchQuery, filterCat]);

  // PIN LOCK SCREEN
  if (!activePin) {
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          paddingTop: '12px',
          paddingBottom: '24px'
        }}
      >
        <button
          onClick={goHome}
          style={{
            alignSelf: 'flex-start',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#2A2A2A',
            padding: '12px 18px',
            borderRadius: '14px',
            color: '#FFF',
            fontSize: '18px',
            fontWeight: 'bold',
            border: '1px solid #444',
            marginBottom: '20px'
          }}
        >
          <Home size={22} /> Dashboard
        </button>

        <div
          style={{
            backgroundColor: '#161616',
            border: '2px solid #FF9500',
            borderRadius: '20px',
            padding: '24px 18px',
            textAlign: 'center',
            maxWidth: '420px',
            width: '100%',
            margin: '0 auto',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
            <div
              style={{
                width: '58px',
                height: '58px',
                borderRadius: '50%',
                backgroundColor: '#2B200E',
                border: '2px solid #FF9500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Lock size={28} color="#FF9500" />
            </div>
          </div>

          <h2 style={{ color: '#FFF', fontSize: '24px', margin: '0 0 6px 0' }}>
            {!hasPin
              ? setupStep === 'create'
                ? 'Create Grimoire PIN'
                : 'Confirm Your PIN'
              : 'Spells Grimoire'}
          </h2>

          <div style={{ color: '#AAA', fontSize: '15px', marginBottom: '18px' }}>
            {!hasPin
              ? setupStep === 'create'
                ? 'Pick a 4 to 8 digit PIN to lock and encrypt your spells.'
                : 'Enter the exact same PIN one more time.'
              : 'Enter your PIN to unlock.'}
          </div>

          {/* PIN Dots Display */}
          <div
            style={{
              backgroundColor: '#0E0E0E',
              border: pinError ? '2px solid #EF4444' : '2px solid #3A3A3A',
              borderRadius: '14px',
              padding: '16px',
              minHeight: '30px',
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            {pinEntry.length === 0 ? (
              <span style={{ color: '#666', fontSize: '17px' }}>4–8 digits</span>
            ) : (
              pinEntry.split('').map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    backgroundColor: '#FF9500',
                    display: 'inline-block'
                  }}
                />
              ))
            )}
          </div>

          {pinError && (
            <div style={{ color: '#F87171', fontSize: '15px', fontWeight: 'bold', marginBottom: '12px' }}>
              {pinError}
            </div>
          )}

          {/* Numeric Keypad */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px',
              marginBottom: '14px'
            }}
          >
            {digits.map((d) => (
              <button
                key={d}
                onClick={() => handleDigitTap(d)}
                style={{
                  backgroundColor: '#242424',
                  color: '#FFF',
                  border: '1px solid #444',
                  borderRadius: '14px',
                  padding: '16px 0',
                  fontSize: '26px',
                  fontWeight: 'bold'
                }}
              >
                {d}
              </button>
            ))}

            <button
              onClick={() => {
                setPinEntry('');
                setPinError('');
              }}
              style={{
                backgroundColor: '#1E1E1E',
                color: '#AAA',
                border: '1px solid #3A3A3A',
                borderRadius: '14px',
                padding: '16px 0',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              Clear
            </button>

            <button
              onClick={() => handleDigitTap('0')}
              style={{
                backgroundColor: '#242424',
                color: '#FFF',
                border: '1px solid #444',
                borderRadius: '14px',
                padding: '16px 0',
                fontSize: '26px',
                fontWeight: 'bold'
              }}
            >
              0
            </button>

            <button
              onClick={handleBackspace}
              style={{
                backgroundColor: '#1E1E1E',
                color: '#FFF',
                border: '1px solid #3A3A3A',
                borderRadius: '14px',
                padding: '16px 0',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <Delete size={24} />
            </button>
          </div>

          <button
            onClick={handlePinSubmit}
            style={{
              width: '100%',
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '14px',
              padding: '16px',
              fontSize: '20px',
              fontWeight: 'bold'
            }}
          >
            {!hasPin
              ? setupStep === 'create'
                ? 'Next'
                : 'Save PIN & Open'
              : 'Unlock Grimoire'}
          </button>

          {!hasPin && (
            <div style={{ color: '#888', fontSize: '13px', marginTop: '12px', lineHeight: '1.4' }}>
              Keep your PIN written somewhere safe. Your spells are encrypted offline and cannot be unlocked without it.
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderDictatedArea = (label, fieldKey, placeholder, rows = 3) => (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
        {label}
      </label>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
        <textarea
          rows={rows}
          value={draft[fieldKey] || ''}
          onChange={(e) => setDraft((prev) => ({ ...prev, [fieldKey]: e.target.value }))}
          placeholder={placeholder}
          style={{
            flex: 1,
            backgroundColor: '#1E1E1E',
            color: '#FFF',
            fontSize: '17px',
            lineHeight: '1.45',
            padding: '12px',
            borderRadius: '12px',
            border: '1px solid #444',
            outline: 'none',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />
        <button
          type="button"
          onClick={() =>
            toggleDictation(fieldKey, (spoken) =>
              setDraft((prev) => ({
                ...prev,
                [fieldKey]: prev[fieldKey] ? `${prev[fieldKey]} ${spoken}` : spoken
              }))
            )
          }
          style={{
            width: '54px',
            backgroundColor: listeningField === fieldKey ? '#FF9500' : '#1E1E1E',
            border: '1px solid #FF9500',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexShrink: 0
          }}
        >
          <Mic size={22} color={listeningField === fieldKey ? '#000' : '#FF9500'} />
        </button>
      </div>
    </div>
  );

  // ADD / EDIT SPELL FORM
  if (isEditing) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', paddingTop: '12px', paddingBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <button
            onClick={() => setIsEditing(false)}
            style={{
              backgroundColor: '#242424',
              color: '#FFF',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '17px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <X size={20} /> Cancel
          </button>

          <button
            onClick={saveDraft}
            style={{
              flex: 1,
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '18px',
              fontWeight: 'bold',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Save size={20} /> Save Spell
          </button>
        </div>

        <h2 style={{ color: '#FFF', fontSize: '23px', margin: '0 0 14px 0' }}>
          {draft.id ? 'Edit Spell' : 'New Spell Entry'}
        </h2>

        {/* Spell Name */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Spell Name *
        </label>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. Home Protection Ward"
            style={{
              flex: 1,
              minWidth: 0,
              backgroundColor: '#1E1E1E',
              color: '#FFF',
              fontSize: '19px',
              padding: '13px',
              borderRadius: '12px',
              border: '2px solid #FF9500',
              outline: 'none'
            }}
          />
          <button
            type="button"
            onClick={() =>
              toggleDictation('title', (spoken) =>
                setDraft((prev) => ({ ...prev, title: prev.title ? `${prev.title} ${spoken}` : spoken }))
              )
            }
            style={{
              width: '54px',
              backgroundColor: listeningField === 'title' ? '#FF9500' : '#1E1E1E',
              border: '1px solid #FF9500',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexShrink: 0
            }}
          >
            <Mic size={22} color={listeningField === 'title' ? '#000' : '#FF9500'} />
          </button>
        </div>

        {/* Category */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Intent / Category
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, category: cat }))}
              style={{
                backgroundColor: draft.category === cat ? '#FF9500' : '#1E1E1E',
                color: draft.category === cat ? '#000' : '#DDD',
                border: draft.category === cat ? 'none' : '1px solid #444',
                borderRadius: '10px',
                padding: '9px 12px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Moon Phase */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Moon Phase (Optional)
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {MOON_PHASES.map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, moonPhase: phase }))}
              style={{
                backgroundColor: draft.moonPhase === phase ? '#38BDF8' : '#1E1E1E',
                color: draft.moonPhase === phase ? '#000' : '#DDD',
                border: draft.moonPhase === phase ? 'none' : '1px solid #444',
                borderRadius: '10px',
                padding: '8px 12px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {phase}
            </button>
          ))}
        </div>

        {/* Element */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Element (Optional)
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {ELEMENTS.map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, element: el }))}
              style={{
                backgroundColor: draft.element === el ? '#22C55E' : '#1E1E1E',
                color: draft.element === el ? '#000' : '#DDD',
                border: draft.element === el ? 'none' : '1px solid #444',
                borderRadius: '10px',
                padding: '8px 12px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {el}
            </button>
          ))}
        </div>

        {/* Day / Timing Notes */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Best Day / Time (Optional)
        </label>
        <input
          type="text"
          value={draft.timingNotes}
          onChange={(e) => setDraft((prev) => ({ ...prev, timingNotes: e.target.value }))}
          placeholder="e.g. Friday evening, sunrise, Saturn hour..."
          style={{
            width: '100%',
            backgroundColor: '#1E1E1E',
            color: '#FFF',
            fontSize: '17px',
            padding: '12px',
            borderRadius: '12px',
            border: '1px solid #444',
            outline: 'none',
            boxSizing: 'border-box',
            marginBottom: '18px'
          }}
        />

        {/* Ingredients & Tools List */}
        <label style={{ display: 'block', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '6px' }}>
          Ingredients & Tools (Optional)
        </label>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <input
            type="text"
            value={ingredientInput}
            onChange={(e) => setIngredientInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
            placeholder="Add herb, candle, crystal, oil..."
            style={{
              flex: 1,
              minWidth: 0,
              backgroundColor: '#1E1E1E',
              color: '#FFF',
              fontSize: '17px',
              padding: '12px',
              borderRadius: '12px',
              border: '1px solid #555',
              outline: 'none'
            }}
          />
          <button
            type="button"
            onClick={() =>
              toggleDictation('ingredient', (spoken) =>
                setIngredientInput((prev) => (prev ? `${prev} ${spoken}` : spoken))
              )
            }
            style={{
              width: '50px',
              backgroundColor: listeningField === 'ingredient' ? '#FF9500' : '#1E1E1E',
              border: '1px solid #FF9500',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexShrink: 0
            }}
          >
            <Mic size={20} color={listeningField === 'ingredient' ? '#000' : '#FF9500'} />
          </button>
          <button
            type="button"
            onClick={addIngredient}
            style={{
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '0 14px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Plus size={22} />
          </button>
        </div>

        {draft.ingredients.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '18px' }}>
            {draft.ingredients.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                style={{
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #3A3A3A',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#FFF',
                  fontSize: '16px'
                }}
              >
                <span>• {item}</span>
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#FF6B6B',
                    padding: '4px'
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        {renderDictatedArea('Preparation (Optional)', 'prep', 'Space cleansing, ritual bath, altar setup, charging tools...', 3)}
        {renderDictatedArea('Circle & Boundaries (Optional)', 'circle', 'Casting the circle, calling quarters/elements, protections...', 3)}
        {renderDictatedArea('Spell Steps & Spoken Words (Optional)', 'steps', 'Step-by-step actions, chants, visualizations, or invocations...', 5)}
        {renderDictatedArea('Closing & Disposal (Optional)', 'closing', 'Grounding energy, closing the circle, wax/herb disposal...', 3)}
        {renderDictatedArea('Extra Notes (Optional)', 'notes', 'Substitutions, astrology notes, source book, personal reminders...', 3)}

        <button
          onClick={saveDraft}
          style={{
            width: '100%',
            backgroundColor: '#FF9500',
            color: '#000',
            border: 'none',
            borderRadius: '14px',
            padding: '17px',
            fontSize: '20px',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px'
          }}
        >
          <Save size={22} /> Save Spell to Grimoire
        </button>
      </div>
    );
  }

  // SPELL DETAIL VIEW
  if (selectedSpell) {
    const renderSection = (title, content) => {
      if (!content || !content.trim()) return null;
      return (
        <div
          style={{
            backgroundColor: '#161616',
            border: '1px solid #333',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '14px'
          }}
        >
          <div style={{ color: '#FF9500', fontSize: '15px', fontWeight: 'bold', marginBottom: '8px', textTransform: 'uppercase' }}>
            {title}
          </div>
          <div style={{ color: '#F3F3F3', fontSize: '17px', lineHeight: '1.55', whiteSpace: 'pre-wrap' }}>
            {content}
          </div>
        </div>
      );
    };

    const fullFormatted = formatSpellForExport(selectedSpell);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', paddingTop: '12px', paddingBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button
            onClick={() => {
              setSelectedSpellId(null);
              setCastingNote('');
            }}
            style={{
              backgroundColor: '#2A2A2A',
              color: '#FFF',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '12px 14px',
              fontSize: '17px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={20} /> Back
          </button>

          <button
            onClick={() => openEditSpell(selectedSpell)}
            style={{
              flex: 1,
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '12px',
              fontSize: '17px',
              fontWeight: 'bold',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Edit3 size={18} /> Edit
          </button>

          <button
            onClick={() => shareText(selectedSpell.title, fullFormatted)}
            style={{
              backgroundColor: '#1E1E1E',
              color: '#60A5FA',
              border: '1px solid #3B82F6',
              borderRadius: '12px',
              padding: '12px 14px'
            }}
          >
            <Share2 size={20} />
          </button>

          <button
            onClick={() => copyText(selectedSpell.id, fullFormatted)}
            style={{
              backgroundColor: copiedId === selectedSpell.id ? '#14532D' : '#1E1E1E',
              color: copiedId === selectedSpell.id ? '#86EFAC' : '#DDD',
              border: '1px solid #555',
              borderRadius: '12px',
              padding: '12px 14px'
            }}
          >
            {copiedId === selectedSpell.id ? <Check size={20} /> : <Copy size={20} />}
          </button>
        </div>

        <div
          style={{
            backgroundColor: '#1B1B1B',
            border: '2px solid #FF9500',
            borderRadius: '18px',
            padding: '18px',
            marginBottom: '16px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
            <h2 style={{ color: '#FFF', fontSize: '25px', margin: 0 }}>{selectedSpell.title}</h2>
            <button
              onClick={() => toggleFavorite(selectedSpell.id)}
              style={{ backgroundColor: 'transparent', border: 'none', padding: '4px' }}
            >
              <Star
                size={26}
                color="#FFD700"
                fill={selectedSpell.favorite ? '#FFD700' : 'transparent'}
              />
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
            <span style={{ backgroundColor: '#2B200E', border: '1px solid #FF9500', color: '#FFD700', borderRadius: '8px', padding: '4px 10px', fontSize: '13px', fontWeight: 'bold' }}>
              {selectedSpell.category}
            </span>
            {selectedSpell.moonPhase && selectedSpell.moonPhase !== 'Any' && (
              <span style={{ backgroundColor: '#102136', border: '1px solid #38BDF8', color: '#7DD3FC', borderRadius: '8px', padding: '4px 10px', fontSize: '13px', fontWeight: 'bold' }}>
                Moon: {selectedSpell.moonPhase}
              </span>
            )}
            {selectedSpell.element && selectedSpell.element !== 'Any' && (
              <span style={{ backgroundColor: '#132A1B', border: '1px solid #22C55E', color: '#86EFAC', borderRadius: '8px', padding: '4px 10px', fontSize: '13px', fontWeight: 'bold' }}>
                Element: {selectedSpell.element}
              </span>
            )}
          </div>

          {selectedSpell.timingNotes && (
            <div style={{ color: '#CCC', fontSize: '15px', marginTop: '10px' }}>
              <strong>Timing:</strong> {selectedSpell.timingNotes}
            </div>
          )}
        </div>

        {selectedSpell.ingredients && selectedSpell.ingredients.length > 0 && (
          <div
            style={{
              backgroundColor: '#161616',
              border: '1px solid #333',
              borderRadius: '16px',
              padding: '16px',
              marginBottom: '14px'
            }}
          >
            <div style={{ color: '#FF9500', fontSize: '15px', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase' }}>
              Ingredients & Tools
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {selectedSpell.ingredients.map((item, idx) => (
                <div key={idx} style={{ color: '#F3F3F3', fontSize: '17px' }}>
                  • {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {renderSection('Preparation', selectedSpell.prep)}
        {renderSection('Circle & Boundaries', selectedSpell.circle)}
        {renderSection('Spell Steps & Spoken Words', selectedSpell.steps)}
        {renderSection('Closing & Disposal', selectedSpell.closing)}
        {renderSection('Extra Notes', selectedSpell.notes)}

        {/* Casting Log */}
        <div
          style={{
            backgroundColor: '#161616',
            border: '1px solid #444',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '18px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFD700', fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>
            <Calendar size={18} /> Casting Log ({(selectedSpell.castings || []).length})
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              type="text"
              value={castingNote}
              onChange={(e) => setCastingNote(e.target.value)}
              placeholder="Optional note or outcome..."
              style={{
                flex: 1,
                minWidth: 0,
                backgroundColor: '#242424',
                color: '#FFF',
                fontSize: '16px',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #555',
                outline: 'none'
              }}
            />
            <button
              type="button"
              onClick={() =>
                toggleDictation('casting', (spoken) =>
                  setCastingNote((prev) => (prev ? `${prev} ${spoken}` : spoken))
                )
              }
              style={{
                width: '48px',
                backgroundColor: listeningField === 'casting' ? '#FF9500' : '#242424',
                border: '1px solid #FF9500',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexShrink: 0
              }}
            >
              <Mic size={20} color={listeningField === 'casting' ? '#000' : '#FF9500'} />
            </button>
          </div>

          <button
            onClick={() => logCasting(selectedSpell.id)}
            style={{
              width: '100%',
              backgroundColor: '#2E7D32',
              color: '#FFF',
              border: 'none',
              borderRadius: '12px',
              padding: '13px',
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: (selectedSpell.castings || []).length > 0 ? '14px' : '0'
            }}
          >
            Log Casting Now
          </button>

          {(selectedSpell.castings || []).map((c) => (
            <div
              key={c.id}
              style={{
                backgroundColor: '#111',
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '10px 12px',
                marginTop: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '8px'
              }}
            >
              <div>
                <div style={{ color: '#86EFAC', fontSize: '14px', fontWeight: 'bold' }}>{c.date}</div>
                {c.outcome && <div style={{ color: '#DDD', fontSize: '15px', marginTop: '4px' }}>{c.outcome}</div>}
              </div>
              <button
                onClick={() => deleteCasting(selectedSpell.id, c.id)}
                style={{ backgroundColor: 'transparent', border: 'none', color: '#FF6B6B', padding: '4px' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={() => deleteSpell(selectedSpell.id)}
          style={{
            width: '100%',
            backgroundColor: 'rgba(255,59,48,0.14)',
            border: '2px solid #FF3B30',
            color: '#FF6B6B',
            borderRadius: '14px',
            padding: '14px',
            fontSize: '17px',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Trash2 size={20} /> Delete Spell
        </button>
      </div>
    );
  }

  // MAIN GRIMOIRE LIBRARY
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingTop: '12px', paddingBottom: '24px' }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <button
          onClick={goHome}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#2A2A2A',
            padding: '12px 14px',
            borderRadius: '12px',
            color: '#FFF',
            fontSize: '16px',
            fontWeight: 'bold',
            border: '1px solid #444'
          }}
        >
          <Home size={20} /> Home
        </button>

        <button
          onClick={lockGrimoire}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            backgroundColor: '#1E1E1E',
            padding: '12px 10px',
            borderRadius: '12px',
            color: '#FF9500',
            fontSize: '16px',
            fontWeight: 'bold',
            border: '1px solid #FF9500'
          }}
        >
          <Lock size={18} /> Lock
        </button>

        <button
          onClick={() => {
            setShowChangePin((prev) => !prev);
            setChangePinError('');
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: showChangePin ? '#FF9500' : '#1E1E1E',
            color: showChangePin ? '#000' : '#DDD',
            border: '1px solid #555',
            borderRadius: '12px',
            padding: '12px 14px'
          }}
        >
          <KeyRound size={20} />
        </button>

        <button
          onClick={exportAllSpells}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1E1E1E',
            color: '#60A5FA',
            border: '1px solid #3B82F6',
            borderRadius: '12px',
            padding: '12px 14px'
          }}
        >
          <Share2 size={20} />
        </button>
      </div>

      {/* Change PIN Panel */}
      {showChangePin && (
        <div
          style={{
            backgroundColor: '#181818',
            border: '2px solid #FF9500',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '16px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ color: '#FFF', fontSize: '18px', fontWeight: 'bold' }}>Change Grimoire PIN</span>
            <button
              onClick={() => setShowChangePin(false)}
              style={{ backgroundColor: 'transparent', border: 'none', color: '#AAA' }}
            >
              <X size={20} />
            </button>
          </div>

          <input
            type="password"
            inputMode="numeric"
            value={oldPinInput}
            onChange={(e) => setOldPinInput(e.target.value)}
            placeholder="Current PIN"
            style={{
              width: '100%',
              backgroundColor: '#242424',
              color: '#FFF',
              fontSize: '17px',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #555',
              boxSizing: 'border-box',
              marginBottom: '8px'
            }}
          />
          <input
            type="password"
            inputMode="numeric"
            value={newPinInput}
            onChange={(e) => setNewPinInput(e.target.value)}
            placeholder="New PIN (4–8 digits)"
            style={{
              width: '100%',
              backgroundColor: '#242424',
              color: '#FFF',
              fontSize: '17px',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #555',
              boxSizing: 'border-box',
              marginBottom: '8px'
            }}
          />
          <input
            type="password"
            inputMode="numeric"
            value={confirmPinInput}
            onChange={(e) => setConfirmPinInput(e.target.value)}
            placeholder="Confirm New PIN"
            style={{
              width: '100%',
              backgroundColor: '#242424',
              color: '#FFF',
              fontSize: '17px',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #555',
              boxSizing: 'border-box',
              marginBottom: '10px'
            }}
          />

          {changePinError && (
            <div style={{ color: '#F87171', fontSize: '14px', fontWeight: 'bold', marginBottom: '10px' }}>
              {changePinError}
            </div>
          )}

          <button
            onClick={handleSaveNewPin}
            style={{
              width: '100%',
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '13px',
              fontSize: '17px',
              fontWeight: 'bold'
            }}
          >
            Update PIN
          </button>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <BookOpen size={26} color="#FF9500" />
        <h2 style={{ color: '#FFF', fontSize: '25px', margin: 0 }}>Spells Grimoire</h2>
      </div>

      <button
        onClick={openNewSpell}
        style={{
          width: '100%',
          backgroundColor: '#FF9500',
          color: '#000',
          border: 'none',
          borderRadius: '16px',
          padding: '16px',
          fontSize: '20px',
          fontWeight: 'bold',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '14px'
        }}
      >
        <Plus size={24} /> Add New Spell
      </button>

      {/* Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#1A1A1A',
          border: '1px solid #444',
          borderRadius: '14px',
          padding: '0 12px',
          marginBottom: '12px'
        }}
      >
        <Search size={20} color="#888" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search spells, herbs, candles..."
          style={{
            flex: 1,
            backgroundColor: 'transparent',
            color: '#FFF',
            fontSize: '17px',
            padding: '13px 4px',
            border: 'none',
            outline: 'none'
          }}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            style={{ backgroundColor: 'transparent', border: 'none', color: '#888' }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '12px' }}>
        {['All', 'Favorites', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            style={{
              flexShrink: 0,
              backgroundColor: filterCat === cat ? '#FF9500' : '#1E1E1E',
              color: filterCat === cat ? '#000' : '#DDD',
              border: filterCat === cat ? 'none' : '1px solid #444',
              borderRadius: '10px',
              padding: '8px 13px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Spell List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
        {filteredSpells.length === 0 ? (
          <div
            style={{
              backgroundColor: '#161616',
              border: '1px solid #333',
              borderRadius: '16px',
              padding: '28px 18px',
              textAlign: 'center',
              color: '#999',
              fontSize: '17px',
              lineHeight: '1.5'
            }}
          >
            <Sparkles size={28} color="#FF9500" style={{ marginBottom: '8px' }} />
            <div>
              {spells.length === 0
                ? 'Your private grimoire is empty. Tap "Add New Spell" to record your first ritual.'
                : 'No spells match your search or filter.'}
            </div>
          </div>
        ) : (
          filteredSpells.map((spell) => (
            <div
              key={spell.id}
              onClick={() => setSelectedSpellId(spell.id)}
              style={{
                backgroundColor: '#1B1B1B',
                border: '2px solid #3A3A3A',
                borderRadius: '16px',
                padding: '16px',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ color: '#FFF', fontSize: '21px', fontWeight: 'bold' }}>{spell.title}</div>
                <button
                  onClick={(e) => toggleFavorite(spell.id, e)}
                  style={{ backgroundColor: 'transparent', border: 'none', padding: '4px' }}
                >
                  <Star
                    size={22}
                    color="#FFD700"
                    fill={spell.favorite ? '#FFD700' : 'transparent'}
                  />
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                <span style={{ backgroundColor: '#2B200E', color: '#FFD700', borderRadius: '8px', padding: '3px 8px', fontSize: '13px', fontWeight: 'bold' }}>
                  {spell.category}
                </span>
                {spell.moonPhase && spell.moonPhase !== 'Any' && (
                  <span style={{ backgroundColor: '#102136', color: '#7DD3FC', borderRadius: '8px', padding: '3px 8px', fontSize: '13px', fontWeight: 'bold' }}>
                    {spell.moonPhase} Moon
                  </span>
                )}
                {spell.element && spell.element !== 'Any' && (
                  <span style={{ backgroundColor: '#132A1B', color: '#86EFAC', borderRadius: '8px', padding: '3px 8px', fontSize: '13px', fontWeight: 'bold' }}>
                    {spell.element}
                  </span>
                )}
              </div>

              <div style={{ color: '#999', fontSize: '14px' }}>
                {(spell.ingredients || []).length} ingredients • {(spell.castings || []).length} logged castings
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
