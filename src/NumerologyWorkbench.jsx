import { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Sparkles,
  Calculator,
  User,
  Users,
  Edit3,
  Save,
  History as HistoryIcon,
  Trash2,
  Share2,
  Mic,
  Plus,
  Check,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Calendar,
  X,
  RotateCcw
} from 'lucide-react';
import { App as CapApp } from '@capacitor/app';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

const NUMBERS = {
  1: {
    short: 'New beginnings, independence, and taking action.',
    meaning: 'The Leader: Fiercely independent, creative, and meant to pioneer new paths.',
    planet: 'Sun',
    sign: 'Leo'
  },
  2: {
    short: 'Balance, partnership, intuition, and diplomacy.',
    meaning: 'The Peacemaker: Highly intuitive, diplomatic, and deeply values harmony.',
    planet: 'Moon',
    sign: 'Cancer'
  },
  3: {
    short: 'Creativity, self-expression, joy, and communication.',
    meaning: 'The Communicator: Expressive, artistic, and brings joy and optimism to those around you.',
    planet: 'Jupiter',
    sign: 'Sagittarius'
  },
  4: {
    short: 'Structure, stability, hard work, and foundations.',
    meaning: 'The Builder: Practical, grounded, and the reliable foundation others depend on.',
    planet: 'Uranus',
    sign: 'Aquarius'
  },
  5: {
    short: 'Change, freedom, adventure, and adaptability.',
    meaning: 'The Free Spirit: Craves adventure, freedom, and is highly adaptable to change.',
    planet: 'Mercury',
    sign: 'Gemini & Virgo'
  },
  6: {
    short: 'Nurturing, family, responsibility, and healing.',
    meaning: 'The Nurturer: A natural caregiver, deeply protective, and values family and home.',
    planet: 'Venus',
    sign: 'Taurus & Libra'
  },
  7: {
    short: 'Spirituality, introspection, analysis, and inner wisdom.',
    meaning: 'The Seeker: Analytical, spiritual, and constantly searching for truth and inner wisdom.',
    planet: 'Neptune',
    sign: 'Pisces'
  },
  8: {
    short: 'Abundance, power, material success, and karma.',
    meaning: 'The Powerhouse: Driven, ambitious, and meant to master the material and financial world.',
    planet: 'Saturn',
    sign: 'Capricorn'
  },
  9: {
    short: 'Completion, humanitarianism, release, and endings.',
    meaning: 'The Humanitarian: Compassionate, deeply empathetic, and meant to serve the greater good.',
    planet: 'Mars',
    sign: 'Aries & Scorpio'
  },
  11: {
    short: 'Spiritual illumination, intense intuition, and visionary ideas.',
    meaning: 'The Illuminator (Master): Highly intuitive, a spiritual messenger, and carries immense inner strength.',
    planet: 'Uranus / Neptune',
    sign: 'Aquarius / Pisces'
  },
  22: {
    short: 'Master building, large-scale projects, and manifesting dreams.',
    meaning: 'The Master Builder (Master): You have the unique ability to turn grand dreams into tangible realities.',
    planet: 'Pluto',
    sign: 'Scorpio'
  },
  33: {
    short: 'Master teaching, profound healing, and universal love.',
    meaning: 'The Master Teacher (Master): An avatar of pure compassion, meant to uplift and heal humanity.',
    planet: 'Venus',
    sign: 'Libra'
  }
};

const ANGEL_MEANINGS = {
  '000': 'Fresh slate, infinite potential, and divine protection.',
  '111': 'Rapid manifestation, alignment, and new doors opening.',
  '222': 'Trust the timing, inner peace, and steady harmony.',
  '333': 'Creative support, encouragement, and spiritual guidance.',
  '444': 'Protection, stability, and confirmation you are on track.',
  '555': 'Major positive shifts, freedom, and breakthroughs ahead.',
  '666': 'Pause, rebalance your focus, and nurture home and heart.',
  '777': 'Deep luck, spiritual alignment, and inner wisdom paying off.',
  '888': 'Abundance, reward for past effort, and financial flow.',
  '999': 'A major chapter closing to clear room for something better.',
  '44': 'Angel 44: Strong foundations, resilience, and steady support.',
  '55': 'Angel 55: Shedding old habits and welcoming positive change.',
  '66': 'Angel 66: Unconditional love, family focus, and calm trust.',
  '77': 'Angel 77: Intuition confirmed—keep trusting your inner voice.',
  '88': 'Angel 88: Momentum, abundance, and karmic balance.',
  '99': 'Angel 99: Compassionate service and letting go with grace.',
  '1111': 'Gateway alignment—set clear intentions and watch for signs.',
  '2222': 'Deep partnership, balance, and quiet reassurance.'
};

const MASTER_SET = new Set([11, 22, 33]);

const LETTER_MAP = {
  a: 1, j: 1, s: 1,
  b: 2, k: 2, t: 2,
  c: 3, l: 3, u: 3,
  d: 4, m: 4, v: 4,
  e: 5, n: 5, w: 5,
  f: 6, o: 6, x: 6,
  g: 7, p: 7, y: 7,
  h: 8, q: 8, z: 8,
  i: 9, r: 9
};

const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr || !dateStr.includes('-')) return dateStr || '';
  const [y, m, d] = dateStr.split('-');
  return `${m}/${d}/${y}`;
};

const safeLoadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const getNumVal = (entry) => {
  if (entry && typeof entry === 'object' && 'value' in entry) return entry.value;
  return entry;
};

const isRepeatingAngel = (n) => {
  const str = String(n);
  if (str.length < 2) return false;
  if (MASTER_SET.has(Number(str))) return false;
  return /^(\d)\1+$/.test(str);
};

const reduceWithTrace = (num) => {
  const start = Number(num);
  if (!start || Number.isNaN(start)) {
    return { value: 0, steps: ['0'], angel: null, isMaster: false };
  }

  let current = start;
  const steps = [];
  let angel = null;

  if (isRepeatingAngel(current)) {
    angel = String(current);
  }

  if (MASTER_SET.has(current)) {
    return {
      value: current,
      steps: [`${current} (Master)`],
      angel: null,
      isMaster: true
    };
  }

  if (current <= 9) {
    return { value: current, steps: [String(current)], angel: null, isMaster: false };
  }

  while (current > 9 && !MASTER_SET.has(current)) {
    if (isRepeatingAngel(current) && !angel) {
      angel = String(current);
    }
    const digits = String(current).split('').map(Number);
    const next = digits.reduce((a, b) => a + b, 0);
    steps.push(`${digits.join('+')} = ${next}`);
    current = next;
  }

  if (MASTER_SET.has(current)) {
    steps[steps.length - 1] += ' (Master)';
  }

  return {
    value: current,
    steps,
    angel,
    isMaster: MASTER_SET.has(current)
  };
};

const combineAndReduce = (parts, labelParts) => {
  const raw = parts.reduce((a, b) => a + b, 0);
  const reduced = reduceWithTrace(raw);
  const expr = labelParts ? labelParts.join(' + ') : parts.join(' + ');
  const trace =
    reduced.steps.length === 1 && reduced.value === raw && !reduced.isMaster
      ? `${expr} = ${raw}`
      : `${expr} = ${raw} → ${reduced.steps.join(' → ')}`;

  return {
    value: reduced.value,
    raw,
    angel: reduced.angel,
    isMaster: reduced.isMaster,
    trace
  };
};

const detectAlignments = (uY, uM, uD, pY, pM, pD, targetDateStr) => {
  const alignments = [];
  const seen = new Set();

  const add = (code, source) => {
    if (seen.has(`${code}-${source}`)) return;
    seen.add(`${code}-${source}`);
    alignments.push({
      code,
      source,
      meaning: ANGEL_MEANINGS[code] || `Repeating ${code} energy—pay close attention to this theme.`
    });
  };

  if (uY === uM && uM === uD && uY <= 9) {
    add(`${uY}${uM}${uD}`, 'Universal Year / Month / Day');
  }
  if (pY === pM && pM === pD && pY <= 9) {
    add(`${pY}${pM}${pD}`, 'Personal Year / Month / Day');
  }

  if (targetDateStr && targetDateStr.includes('-')) {
    const [, tm, td] = targetDateStr.split('-').map(Number);
    if (tm === 11 && td === 11) add('1111', 'Date Portal (11/11)');
    else if (tm === td && tm >= 1 && tm <= 9) {
      const pair = `${tm}${td}`;
      if (ANGEL_MEANINGS[pair]) add(pair, `Mirror Date (${tm}/${td})`);
    }
  }

  return alignments;
};

const calculateAll = (bdayStr, fullNameStr = '', targetDateStr = getTodayStr()) => {
  if (!bdayStr || !bdayStr.includes('-')) return null;
  const [by, bm, bd] = bdayStr.split('-').map(Number);
  if (!by || !bm || !bd) return null;

  const activeDate = targetDateStr && targetDateStr.includes('-') ? targetDateStr : getTodayStr();
  const [ty, tm, td] = activeDate.split('-').map(Number);

  const bmR = reduceWithTrace(bm);
  const bdR = reduceWithTrace(bd);
  const byR = reduceWithTrace(by);

  const lifePath = combineAndReduce(
    [bmR.value, bdR.value, byR.value],
    [
      `Month ${bm}${bm !== bmR.value ? `→${bmR.value}` : ''}`,
      `Day ${bd}${bd !== bdR.value ? `→${bdR.value}` : ''}`,
      `Year ${by}→${byR.value}`
    ]
  );

  const birthDayNum = {
    value: bdR.value,
    raw: bd,
    angel: bdR.angel,
    isMaster: bdR.isMaster,
    trace: bd === bdR.value ? `Born on day ${bd}${bdR.isMaster ? ' (Master)' : ''}` : `Day ${bd} → ${bdR.steps.join(' → ')}`
  };

  const attitudeNum = combineAndReduce(
    [bmR.value, bdR.value],
    [
      `Month ${bm}${bm !== bmR.value ? `→${bmR.value}` : ''}`,
      `Day ${bd}${bd !== bdR.value ? `→${bdR.value}` : ''}`
    ]
  );

  const tyR = reduceWithTrace(ty);
  const tmR = reduceWithTrace(tm);
  const tdR = reduceWithTrace(td);

  const universalYear = {
    value: tyR.value,
    raw: ty,
    angel: tyR.angel,
    isMaster: tyR.isMaster,
    trace: `${ty} → ${tyR.steps.join(' → ')}`
  };

  const universalMonth = combineAndReduce(
    [universalYear.value, tmR.value],
    [`Univ Year ${universalYear.value}`, `Month ${tm}${tm !== tmR.value ? `→${tmR.value}` : ''}`]
  );

  const universalDay = combineAndReduce(
    [universalMonth.value, tdR.value],
    [`Univ Month ${universalMonth.value}`, `Day ${td}${td !== tdR.value ? `→${tdR.value}` : ''}`]
  );

  const personalYear = combineAndReduce(
    [bmR.value, bdR.value, universalYear.value],
    [
      `Birth Month ${bm}${bm !== bmR.value ? `→${bmR.value}` : ''}`,
      `Birth Day ${bd}${bd !== bdR.value ? `→${bdR.value}` : ''}`,
      `Year ${ty}→${universalYear.value}`
    ]
  );

  const personalMonth = combineAndReduce(
    [personalYear.value, tmR.value],
    [`Pers Year ${personalYear.value}`, `Month ${tm}${tm !== tmR.value ? `→${tmR.value}` : ''}`]
  );

  const personalDay = combineAndReduce(
    [personalMonth.value, tdR.value],
    [`Pers Month ${personalMonth.value}`, `Day ${td}${td !== tdR.value ? `→${tdR.value}` : ''}`]
  );

  let destinyNum = null;
  let soulUrgeNum = null;
  let personalityNum = null;

  if (fullNameStr && fullNameStr.trim()) {
    const cleanName = fullNameStr.toLowerCase().replace(/[^a-z]/g, '');
    if (cleanName.length > 0) {
      let vowelSum = 0;
      let consonantSum = 0;
      let totalSum = 0;

      for (const ch of cleanName) {
        const val = LETTER_MAP[ch] || 0;
        totalSum += val;
        if ('aeiou'.includes(ch)) vowelSum += val;
        else consonantSum += val;
      }

      const dR = reduceWithTrace(totalSum);
      const sR = reduceWithTrace(vowelSum);
      const pR = reduceWithTrace(consonantSum);

      destinyNum = {
        value: dR.value,
        raw: totalSum,
        angel: dR.angel,
        isMaster: dR.isMaster,
        trace: `All letters = ${totalSum} → ${dR.steps.join(' → ')}`
      };
      soulUrgeNum = {
        value: sR.value,
        raw: vowelSum,
        angel: sR.angel,
        isMaster: sR.isMaster,
        trace: `Vowels = ${vowelSum} → ${sR.steps.join(' → ')}`
      };
      personalityNum = {
        value: pR.value,
        raw: consonantSum,
        angel: pR.angel,
        isMaster: pR.isMaster,
        trace: `Consonants = ${consonantSum} → ${pR.steps.join(' → ')}`
      };
    }
  }

  const alignments = detectAlignments(
    universalYear.value,
    universalMonth.value,
    universalDay.value,
    personalYear.value,
    personalMonth.value,
    personalDay.value,
    activeDate
  );

  return {
    targetDate: activeDate,
    lifePath,
    birthDayNum,
    attitudeNum,
    universalYear,
    universalMonth,
    universalDay,
    personalYear,
    personalMonth,
    personalDay,
    destinyNum,
    soulUrgeNum,
    personalityNum,
    alignments
  };
};

export default function NumerologyWorkbench({ goHome }) {
  const [view, setView] = useState('mine');

  const [myBday, setMyBday] = useState('');
  const [myFullName, setMyFullName] = useState('');
  const [isEditingMine, setIsEditingMine] = useState(false);

  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [showPersonForm, setShowPersonForm] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [formName, setFormName] = useState('');
  const [formBday, setFormBday] = useState('');
  const [formFullName, setFormFullName] = useState('');

  const [targetDate, setTargetDate] = useState(getTodayStr());
  const [autoMath, setAutoMath] = useState(true);
  const [showMath, setShowMath] = useState(true);
  const [selectedCycleKey, setSelectedCycleKey] = useState('personalDay');
  const [selectedCoreKey, setSelectedCoreKey] = useState('lifePath');

  const [guesses, setGuesses] = useState({});
  const [guessStatus, setGuessStatus] = useState({});
  const [revealedKeys, setRevealedKeys] = useState({});

  const [notes, setNotes] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [history, setHistory] = useState([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);

  useEffect(() => {
    const savedBday = localStorage.getItem('sovereign_my_bday');
    const savedName = localStorage.getItem('sovereign_my_fullname');
    if (savedBday) setMyBday(savedBday);
    if (savedName) setMyFullName(savedName);

    setProfiles(safeLoadJSON('sovereign_num_profiles', []));
    setHistory(safeLoadJSON('sovereign_num_history', []));

    let mounted = true;
    let listenerHandle = null;

    CapApp.addListener('backButton', () => {
      if (typeof goHome === 'function') goHome();
    }).then((handle) => {
      if (mounted) listenerHandle = handle;
      else handle.remove();
    });

    return () => {
      mounted = false;
      if (listenerHandle) listenerHandle.remove();
    };
  }, [goHome]);

  const resetPracticeState = () => {
    setGuesses({});
    setGuessStatus({});
    setRevealedKeys({});
  };

  const switchView = (nextView) => {
    setView(nextView);
    setNotes('');
    resetPracticeState();
  };

  const handleDateChange = (nextDate) => {
    setTargetDate(nextDate || getTodayStr());
    resetPracticeState();
  };

  const saveMyInfo = () => {
    if (!myBday) return;
    localStorage.setItem('sovereign_my_bday', myBday);
    localStorage.setItem('sovereign_my_fullname', myFullName.trim());
    setIsEditingMine(false);
    resetPracticeState();
  };

  const persistProfiles = (updated) => {
    setProfiles(updated);
    localStorage.setItem('sovereign_num_profiles', JSON.stringify(updated));
  };

  const openAddPerson = () => {
    setEditingProfileId(null);
    setFormName('');
    setFormBday('');
    setFormFullName('');
    setShowPersonForm(true);
  };

  const openEditPerson = (profile, e) => {
    if (e) e.stopPropagation();
    setEditingProfileId(profile.id);
    setFormName(profile.name);
    setFormBday(profile.bday);
    setFormFullName(profile.fullName || '');
    setShowPersonForm(true);
  };

  const savePerson = () => {
    if (!formBday) return alert('Please select a birthdate.');
    const cleanName = formName.trim() || 'Saved Person';

    if (editingProfileId) {
      const updated = profiles.map((p) =>
        p.id === editingProfileId
          ? { ...p, name: cleanName, bday: formBday, fullName: formFullName.trim() }
          : p
      );
      persistProfiles(updated);
      setSelectedProfileId(editingProfileId);
    } else {
      const newProfile = {
        id: Date.now(),
        name: cleanName,
        bday: formBday,
        fullName: formFullName.trim()
      };
      persistProfiles([newProfile, ...profiles]);
      setSelectedProfileId(newProfile.id);
    }

    setShowPersonForm(false);
    setEditingProfileId(null);
    resetPracticeState();
  };

  const deletePerson = (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Remove this saved person?')) return;
    const updated = profiles.filter((p) => p.id !== id);
    persistProfiles(updated);
    if (selectedProfileId === id) setSelectedProfileId(null);
  };

  const selectPerson = (id) => {
    setSelectedProfileId(id);
    setShowPersonForm(false);
    setNotes('');
    resetPracticeState();
  };

  const toggleDictation = async () => {
    try {
      const { speechRecognition } = await SpeechRecognition.requestPermissions();
      if (speechRecognition !== 'granted') return alert('Microphone permission needed.');
      setIsListening(true);
      const result = await SpeechRecognition.start({
        language: 'en-US',
        prompt: 'Speak your notes...',
        partialResults: false,
        popup: true
      });
      if (result && result.matches && result.matches.length > 0) {
        setNotes((prev) => (prev + ' ' + result.matches[0]).trim());
      }
    } catch {
      // Dictation closed
    } finally {
      setIsListening(false);
    }
  };

  const myNumbers = useMemo(
    () => calculateAll(myBday, myFullName, targetDate),
    [myBday, myFullName, targetDate]
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === selectedProfileId) || null,
    [profiles, selectedProfileId]
  );

  const otherNumbers = useMemo(
    () => (activeProfile ? calculateAll(activeProfile.bday, activeProfile.fullName, targetDate) : null),
    [activeProfile, targetDate]
  );

  const saveReadingToHistory = (type) => {
    const isMine = type === 'mine';
    const nums = isMine ? myNumbers : otherNumbers;
    const name = isMine ? 'My Path' : activeProfile?.name || 'Saved Person';
    const date = isMine ? myBday : activeProfile?.bday || '';
    if (!nums) return;

    const newEntry = {
      id: Date.now(),
      type,
      name,
      birthdate: date,
      targetDate: nums.targetDate,
      numbers: nums,
      notes: notes.trim(),
      savedAt: new Date().toLocaleDateString()
    };

    const updated = [newEntry, ...history];
    setHistory(updated);
    localStorage.setItem('sovereign_num_history', JSON.stringify(updated));
    setNotes('');
    alert('Reading saved to History!');
  };

  const deleteReading = (id) => {
    if (!window.confirm('Delete this reading permanently?')) return;
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    localStorage.setItem('sovereign_num_history', JSON.stringify(updated));
  };

  const exportReading = (name, bday, nums, userNotes, readingDate) => {
    const lpVal = getNumVal(nums.lifePath);
    const bdVal = getNumVal(nums.birthDayNum);
    const attVal = getNumVal(nums.attitudeNum);
    const destVal = getNumVal(nums.destinyNum);
    const soulVal = getNumVal(nums.soulUrgeNum);
    const persVal = getNumVal(nums.personalityNum);
    const uY = getNumVal(nums.universalYear);
    const uM = getNumVal(nums.universalMonth);
    const uD = getNumVal(nums.universalDay);
    const pY = getNumVal(nums.personalYear);
    const pM = getNumVal(nums.personalMonth);
    const pD = getNumVal(nums.personalDay);

    const lpInfo = NUMBERS[lpVal] || { meaning: 'A unique path.', planet: '?', sign: '?' };
    const lineFor = (label, item, val) => {
      const short = NUMBERS[val]?.short || '';
      const angelNote = item?.angel ? ` [Angel ${item.angel}]` : '';
      const traceNote = item?.trace ? `\n  Math: ${item.trace}` : '';
      return `${label}: ${val}${angelNote}\n${short}${traceNote}\n\n`;
    };

    let body = `Numerology Chart: ${name}\nBirthdate: ${formatDisplayDate(bday)}\n`;
    if (readingDate || nums.targetDate) {
      body += `Reading Date: ${formatDisplayDate(readingDate || nums.targetDate)}\n`;
    }
    body += `\n--- CORE PROFILE ---\n`;
    body += `Life Path: ${lpVal}${nums.lifePath?.angel ? ` [Angel ${nums.lifePath.angel}]` : ''} (${lpInfo.planet} / ${lpInfo.sign})\n${lpInfo.meaning}\n`;
    if (nums.lifePath?.trace) body += `  Math: ${nums.lifePath.trace}\n`;
    body += `\n`;
    body += lineFor('Birth Day', nums.birthDayNum, bdVal);
    body += lineFor('Attitude', nums.attitudeNum, attVal);

    if (destVal) {
      body += `--- NAME NUMBERS ---\n`;
      body += lineFor('Destiny', nums.destinyNum, destVal);
      body += lineFor('Soul Urge', nums.soulUrgeNum, soulVal);
      body += lineFor('Personality', nums.personalityNum, persVal);
    }

    body += `--- DATE CYCLES ---\n`;
    body += lineFor('Universal Year', nums.universalYear, uY);
    body += lineFor('Universal Month', nums.universalMonth, uM);
    body += lineFor('Universal Day', nums.universalDay, uD);
    body += lineFor('Personal Year', nums.personalYear, pY);
    body += lineFor('Personal Month', nums.personalMonth, pM);
    body += lineFor('Personal Day', nums.personalDay, pD);

    if (nums.alignments && nums.alignments.length > 0) {
      body += `--- ANGEL ALIGNMENTS ---\n`;
      nums.alignments.forEach((a) => {
        body += `${a.code} (${a.source}): ${a.meaning}\n`;
      });
      body += `\n`;
    }

    if (userNotes) body += `--- NOTES ---\n${userNotes}\n`;

    window.location.href = `mailto:?subject=${encodeURIComponent(
      `Numerology Reading: ${name}`
    )}&body=${encodeURIComponent(body)}`;
  };

  const checkGuess = (key, item) => {
    const raw = (guesses[key] || '').trim();
    if (!raw) return;
    const guessedNum = Number(raw);
    const isCorrect =
      guessedNum === item.value || (item.angel && String(guessedNum) === String(item.angel));

    if (isCorrect) {
      setGuessStatus((prev) => ({ ...prev, [key]: 'correct' }));
      setRevealedKeys((prev) => ({ ...prev, [key]: true }));
    } else {
      setGuessStatus((prev) => ({ ...prev, [key]: 'wrong' }));
    }
  };

  const revealSingle = (key) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: true }));
  };

  const revealAllFields = () => {
    setRevealedKeys({
      lifePath: true,
      birthDayNum: true,
      attitudeNum: true,
      destinyNum: true,
      soulUrgeNum: true,
      personalityNum: true,
      universalYear: true,
      universalMonth: true,
      universalDay: true,
      personalYear: true,
      personalMonth: true,
      personalDay: true
    });
  };

  const isFieldVisible = (key) => autoMath || Boolean(revealedKeys[key]);

  const renderBadge = (item) => {
    if (!item) return null;
    if (item.isMaster) {
      return (
        <span
          style={{
            backgroundColor: '#3B2800',
            color: '#FFD700',
            border: '1px solid #FFD700',
            borderRadius: '8px',
            padding: '2px 8px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          MASTER
        </span>
      );
    }
    if (item.angel) {
      return (
        <span
          style={{
            backgroundColor: '#1B2E4B',
            color: '#7DD3FC',
            border: '1px solid #38BDF8',
            borderRadius: '8px',
            padding: '2px 8px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          ANGEL {item.angel}
        </span>
      );
    }
    return null;
  };

  const renderPracticeBox = (key, label, item, hintText) => {
    const status = guessStatus[key];
    return (
      <div
        style={{
          backgroundColor: '#181818',
          border: '1px solid #444',
          borderRadius: '14px',
          padding: '14px',
          marginTop: '12px'
        }}
      >
        <div style={{ color: '#DDD', fontSize: '15px', marginBottom: '6px', fontWeight: 'bold' }}>
          Practice: Calculate {label}
        </div>
        {hintText && (
          <div style={{ color: '#999', fontSize: '14px', marginBottom: '10px' }}>{hintText}</div>
        )}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="number"
            inputMode="numeric"
            value={guesses[key] || ''}
            onChange={(e) => {
              setGuesses((prev) => ({ ...prev, [key]: e.target.value }));
              if (status) setGuessStatus((prev) => ({ ...prev, [key]: null }));
            }}
            placeholder="Your answer"
            style={{
              flex: 1,
              backgroundColor: '#262626',
              color: '#FFF',
              fontSize: '18px',
              padding: '12px',
              borderRadius: '10px',
              border: status === 'wrong' ? '2px solid #EF4444' : '2px solid #555',
              outline: 'none'
            }}
          />
          <button
            onClick={() => checkGuess(key, item)}
            style={{
              backgroundColor: '#FF9500',
              color: '#000',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Check
          </button>
          <button
            onClick={() => revealSingle(key)}
            style={{
              backgroundColor: '#333',
              color: '#FFF',
              border: '1px solid #555',
              borderRadius: '10px',
              padding: '12px 14px',
              fontSize: '15px',
              fontWeight: 'bold'
            }}
          >
            Reveal
          </button>
        </div>
        {status === 'wrong' && (
          <div style={{ color: '#F87171', fontSize: '14px', marginTop: '8px', fontWeight: 'bold' }}>
            Not quite—try adding the reduced digits again, or tap Reveal to see the steps.
          </div>
        )}
      </div>
    );
  };

  const renderTile = (key, shortLabel, item, isSelected, onSelect) => {
    const visible = isFieldVisible(key);
    const solved = guessStatus[key] === 'correct';
    return (
      <button
        key={key}
        onClick={onSelect}
        style={{
          flex: 1,
          backgroundColor: isSelected ? '#2B2214' : '#1D1D1D',
          border: isSelected
            ? '2px solid #FF9500'
            : solved
            ? '2px solid #22C55E'
            : '1px solid #3A3A3A',
          borderRadius: '14px',
          padding: '12px 6px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          cursor: 'pointer'
        }}
      >
        <span style={{ color: '#BBB', fontSize: '13px', fontWeight: 'bold' }}>{shortLabel}</span>
        <span
          style={{
            color: visible ? '#FF9500' : '#777',
            fontSize: '30px',
            fontWeight: 'bold',
            lineHeight: '1.1'
          }}
        >
          {visible ? item.value : '?'}
        </span>
        {visible && (item.isMaster || item.angel) && (
          <span
            style={{
              color: item.isMaster ? '#FFD700' : '#7DD3FC',
              fontSize: '11px',
              fontWeight: 'bold'
            }}
          >
            {item.isMaster ? 'MASTER' : `A-${item.angel}`}
          </span>
        )}
      </button>
    );
  };

  const renderDetailPanel = (key, label, item, isLifePath, hintText) => {
    if (!item) return null;
    const visible = isFieldVisible(key);
    const info = NUMBERS[item.value] || {
      short: 'A unique energetic path.',
      meaning: 'A unique energetic path.',
      planet: 'Unknown',
      sign: 'Unknown'
    };

    if (!visible) {
      return renderPracticeBox(key, label, item, hintText);
    }

    return (
      <div
        style={{
          backgroundColor: '#1B1B1B',
          border: isLifePath ? '2px solid #FFD700' : '1px solid #3D3D3D',
          borderRadius: '14px',
          padding: '16px',
          marginTop: '12px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: isLifePath ? '#FFD700' : '#FF9500', fontSize: '26px', fontWeight: 'bold' }}>
              {item.value}
            </span>
            <span style={{ color: '#FFF', fontSize: '18px', fontWeight: 'bold' }}>{label}</span>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {guessStatus[key] === 'correct' && (
              <span
                style={{
                  backgroundColor: '#14532D',
                  color: '#86EFAC',
                  borderRadius: '8px',
                  padding: '2px 8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Check size={12} /> NAILED IT
              </span>
            )}
            {renderBadge(item)}
          </div>
        </div>

        <div style={{ color: '#F3F3F3', fontSize: '17px', lineHeight: '1.45' }}>
          {isLifePath ? info.meaning : info.short}
        </div>

        {isLifePath && (
          <div style={{ color: '#AAA', fontSize: '14px', fontStyle: 'italic', marginTop: '8px' }}>
            Planet: {info.planet} | Sign: {info.sign}
          </div>
        )}

        {item.angel && (
          <div
            style={{
              marginTop: '10px',
              padding: '10px',
              borderRadius: '10px',
              backgroundColor: '#102136',
              border: '1px solid #38BDF8',
              color: '#BAE6FD',
              fontSize: '14px',
              lineHeight: '1.4'
            }}
          >
            <strong>Angel {item.angel}:</strong>{' '}
            {ANGEL_MEANINGS[item.angel] || 'Repeating angel energy carried inside this calculation.'}
          </div>
        )}

        {(showMath || !autoMath) && item.trace && (
          <div
            style={{
              marginTop: '10px',
              padding: '8px 12px',
              borderRadius: '10px',
              backgroundColor: '#111',
              border: '1px solid #333',
              color: '#A3A3A3',
              fontSize: '14px',
              fontFamily: 'monospace'
            }}
          >
            Math: {item.trace}
          </div>
        )}
      </div>
    );
  };

  const renderReadingCard = (nums, name, bday, onSave, headerAction) => {
    if (!nums) return null;
    const todayStr = getTodayStr();
    const isToday = targetDate === todayStr;

    const cycleMeta = {
      universalYear: { label: 'Universal Year', item: nums.universalYear, hint: `Reduce year ${targetDate.slice(0, 4)}` },
      universalMonth: { label: 'Universal Month', item: nums.universalMonth, hint: 'Universal Year + reduced calendar month' },
      universalDay: { label: 'Universal Day', item: nums.universalDay, hint: 'Universal Month + reduced calendar day' },
      personalYear: { label: 'Personal Year', item: nums.personalYear, hint: 'Reduced birth month + birth day + Universal Year' },
      personalMonth: { label: 'Personal Month', item: nums.personalMonth, hint: 'Personal Year + reduced calendar month' },
      personalDay: { label: 'Personal Day', item: nums.personalDay, hint: 'Personal Month + reduced calendar day' }
    };

    const coreMeta = {
      lifePath: { label: 'Life Path Number', item: nums.lifePath, isLifePath: true, hint: 'Reduce birth month, day, and year separately, then add' },
      birthDayNum: { label: 'Birth Day Number', item: nums.birthDayNum, isLifePath: false, hint: 'Reduce day of birth (keep 11 or 22)' },
      attitudeNum: { label: 'Attitude Number', item: nums.attitudeNum, isLifePath: false, hint: 'Reduced birth month + reduced birth day' }
    };

    if (nums.destinyNum) {
      coreMeta.destinyNum = { label: 'Destiny Number', item: nums.destinyNum, isLifePath: false, hint: 'Sum all letters in full birth name' };
      coreMeta.soulUrgeNum = { label: 'Soul Urge Number', item: nums.soulUrgeNum, isLifePath: false, hint: 'Sum vowels (A, E, I, O, U) in full birth name' };
      coreMeta.personalityNum = { label: 'Personality Number', item: nums.personalityNum, isLifePath: false, hint: 'Sum consonants in full birth name' };
    }

    const activeCycleKey = cycleMeta[selectedCycleKey] ? selectedCycleKey : 'personalDay';
    const activeCoreKey = coreMeta[selectedCoreKey] ? selectedCoreKey : 'lifePath';

    return (
      <div style={{ paddingBottom: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '14px'
          }}
        >
          <div>
            <h2 style={{ color: '#FFF', fontSize: '24px', margin: 0 }}>{name}</h2>
            <div style={{ color: '#999', fontSize: '15px', marginTop: '2px' }}>
              Born {formatDisplayDate(bday)}
            </div>
          </div>
          {headerAction}
        </div>

        <div
          style={{
            backgroundColor: '#161616',
            border: '1px solid #333',
            borderRadius: '18px',
            padding: '14px',
            marginBottom: '18px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Calendar size={18} color="#FF9500" />
            <span style={{ color: '#DDD', fontSize: '15px', fontWeight: 'bold' }}>
              Reading Date {isToday ? '(Today)' : ''}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => handleDateChange(e.target.value)}
              style={{
                flex: 1,
                backgroundColor: '#242424',
                color: '#FFF',
                fontSize: '18px',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid #555',
                outline: 'none'
              }}
            />
            {!isToday && (
              <button
                onClick={() => handleDateChange(todayStr)}
                style={{
                  backgroundColor: '#333',
                  color: '#FF9500',
                  border: '1px solid #FF9500',
                  borderRadius: '12px',
                  padding: '0 14px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RotateCcw size={16} /> Today
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setAutoMath((prev) => !prev);
                resetPracticeState();
              }}
              style={{
                flex: 1,
                backgroundColor: autoMath ? '#FF9500' : '#242424',
                color: autoMath ? '#000' : '#FFF',
                border: autoMath ? 'none' : '1px solid #FF9500',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '15px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Calculator size={18} />
              {autoMath ? 'Auto-Math: ON' : 'Practice Mode'}
            </button>

            {autoMath ? (
              <button
                onClick={() => setShowMath((prev) => !prev)}
                style={{
                  backgroundColor: '#242424',
                  color: showMath ? '#FFD700' : '#BBB',
                  border: '1px solid #444',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {showMath ? <Eye size={18} /> : <EyeOff size={18} />}
                Math
              </button>
            ) : (
              <button
                onClick={revealAllFields}
                style={{
                  backgroundColor: '#242424',
                  color: '#FFD700',
                  border: '1px solid #555',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  fontSize: '15px',
                  fontWeight: 'bold'
                }}
              >
                Reveal All
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            border: '2px solid #FF9500',
            borderRadius: '20px',
            padding: '16px',
            backgroundColor: '#111',
            marginBottom: '18px'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}
          >
            <h3 style={{ color: '#FFF', fontSize: '20px', margin: 0 }}>
              Cycles for {formatDisplayDate(nums.targetDate)}
            </h3>
            <span style={{ color: '#999', fontSize: '13px' }}>Tap any number</span>
          </div>

          {autoMath && nums.alignments && nums.alignments.length > 0 && (
            <div
              style={{
                backgroundColor: '#102136',
                border: '1px solid #38BDF8',
                borderRadius: '14px',
                padding: '12px',
                marginBottom: '14px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#7DD3FC',
                  fontWeight: 'bold',
                  fontSize: '15px',
                  marginBottom: '4px'
                }}
              >
                <Sparkles size={16} /> Angel Alignment Detected
              </div>
              {nums.alignments.map((a, idx) => (
                <div key={idx} style={{ color: '#E0F2FE', fontSize: '14px', marginTop: '4px' }}>
                  <strong>{a.code}</strong> ({a.source}): {a.meaning}
                </div>
              ))}
            </div>
          )}

          <div style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
            PERSONAL CYCLES
          </div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {renderTile('personalYear', 'Year', nums.personalYear, activeCycleKey === 'personalYear', () =>
              setSelectedCycleKey('personalYear')
            )}
            {renderTile('personalMonth', 'Month', nums.personalMonth, activeCycleKey === 'personalMonth', () =>
              setSelectedCycleKey('personalMonth')
            )}
            {renderTile('personalDay', 'Day', nums.personalDay, activeCycleKey === 'personalDay', () =>
              setSelectedCycleKey('personalDay')
            )}
          </div>

          <div style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
            UNIVERSAL CYCLES
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {renderTile('universalYear', 'Year', nums.universalYear, activeCycleKey === 'universalYear', () =>
              setSelectedCycleKey('universalYear')
            )}
            {renderTile('universalMonth', 'Month', nums.universalMonth, activeCycleKey === 'universalMonth', () =>
              setSelectedCycleKey('universalMonth')
            )}
            {renderTile('universalDay', 'Day', nums.universalDay, activeCycleKey === 'universalDay', () =>
              setSelectedCycleKey('universalDay')
            )}
          </div>

          {renderDetailPanel(
            activeCycleKey,
            cycleMeta[activeCycleKey].label,
            cycleMeta[activeCycleKey].item,
            false,
            cycleMeta[activeCycleKey].hint
          )}
        </div>

        <div
          style={{
            border: '1px solid #444',
            borderRadius: '20px',
            padding: '16px',
            backgroundColor: '#111',
            marginBottom: '18px'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}
          >
            <h3 style={{ color: '#FFF', fontSize: '20px', margin: 0 }}>Core Blueprint</h3>
            <span style={{ color: '#999', fontSize: '13px' }}>Permanent numbers</span>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: nums.destinyNum ? '10px' : '0' }}>
            {renderTile('lifePath', 'Life Path', nums.lifePath, activeCoreKey === 'lifePath', () =>
              setSelectedCoreKey('lifePath')
            )}
            {renderTile('birthDayNum', 'Birth Day', nums.birthDayNum, activeCoreKey === 'birthDayNum', () =>
              setSelectedCoreKey('birthDayNum')
            )}
            {renderTile('attitudeNum', 'Attitude', nums.attitudeNum, activeCoreKey === 'attitudeNum', () =>
              setSelectedCoreKey('attitudeNum')
            )}
          </div>

          {nums.destinyNum && (
            <div style={{ display: 'flex', gap: '8px' }}>
              {renderTile('destinyNum', 'Destiny', nums.destinyNum, activeCoreKey === 'destinyNum', () =>
                setSelectedCoreKey('destinyNum')
              )}
              {renderTile('soulUrgeNum', 'Soul Urge', nums.soulUrgeNum, activeCoreKey === 'soulUrgeNum', () =>
                setSelectedCoreKey('soulUrgeNum')
              )}
              {renderTile('personalityNum', 'Personality', nums.personalityNum, activeCoreKey === 'personalityNum', () =>
                setSelectedCoreKey('personalityNum')
              )}
            </div>
          )}

          {renderDetailPanel(
            activeCoreKey,
            coreMeta[activeCoreKey].label,
            coreMeta[activeCoreKey].item,
            coreMeta[activeCoreKey].isLifePath,
            coreMeta[activeCoreKey].hint
          )}
        </div>

        <h3 style={{ margin: '18px 0 10px 0', fontSize: '20px', color: '#FFF' }}>Notes on this reading:</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tap here to write down your thoughts..."
            style={{
              flexGrow: 1,
              minHeight: '100px',
              backgroundColor: '#1E1E1E',
              color: '#FFF',
              fontSize: '18px',
              padding: '14px',
              borderRadius: '14px',
              border: '2px solid #444',
              resize: 'none',
              outline: 'none'
            }}
          />
          <button
            onClick={toggleDictation}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isListening ? '#FF9500' : '#1E1E1E',
              border: '2px solid #FF9500',
              borderRadius: '14px',
              width: '72px',
              color: isListening ? '#000' : '#FFF'
            }}
          >
            <Mic size={26} color={isListening ? '#000' : '#FF9500'} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button
            onClick={() => exportReading(name, bday, nums, notes, nums.targetDate)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              backgroundColor: '#2E7D32',
              border: 'none',
              borderRadius: '14px',
              padding: '18px',
              color: '#FFF',
              fontSize: '20px',
              fontWeight: 'bold'
            }}
          >
            <Share2 size={24} /> Export Full Reading
          </button>

          <button
            onClick={onSave}
            style={{
              width: '100%',
              backgroundColor: '#222',
              color: '#FFF',
              fontSize: '20px',
              fontWeight: 'bold',
              border: '2px solid #555',
              borderRadius: '14px',
              padding: '18px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <Save size={22} /> Save to History
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        paddingTop: '12px',
        paddingBottom: '24px',
        overflowY: 'auto'
      }}
    >
      <button
        onClick={goHome}
        style={{
          alignSelf: 'flex-start',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#FF9500',
          padding: '14px 20px',
          borderRadius: '14px',
          color: '#000',
          fontSize: '19px',
          fontWeight: 'bold',
          border: 'none',
          marginBottom: '18px'
        }}
      >
        <Home size={22} /> GO HOME
      </button>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
        <button
          onClick={() => switchView('mine')}
          style={{
            flex: 1,
            backgroundColor: view === 'mine' ? '#FF9500' : '#222',
            color: view === 'mine' ? '#000' : '#FFF',
            padding: '14px 8px',
            borderRadius: '14px',
            fontSize: '17px',
            fontWeight: 'bold',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <User size={22} /> My Numbers
        </button>

        <button
          onClick={() => switchView('people')}
          style={{
            flex: 1,
            backgroundColor: view === 'people' ? '#FF9500' : '#222',
            color: view === 'people' ? '#000' : '#FFF',
            padding: '14px 8px',
            borderRadius: '14px',
            fontSize: '17px',
            fontWeight: 'bold',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Users size={22} /> People ({profiles.length})
        </button>

        <button
          onClick={() => switchView('history')}
          style={{
            flex: 1,
            backgroundColor: view === 'history' ? '#FF9500' : '#222',
            color: view === 'history' ? '#000' : '#FFF',
            padding: '14px 8px',
            borderRadius: '14px',
            fontSize: '17px',
            fontWeight: 'bold',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <HistoryIcon size={22} /> History
        </button>
      </div>

      {view === 'mine' && (
        <>
          {!myBday || isEditingMine ? (
            <div
              style={{
                backgroundColor: '#111',
                padding: '20px',
                borderRadius: '18px',
                border: '2px solid #444'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px'
                }}
              >
                <h2 style={{ color: '#FFF', margin: 0, fontSize: '22px' }}>My Birth Info</h2>
                {myBday && (
                  <button
                    onClick={() => setIsEditingMine(false)}
                    style={{
                      backgroundColor: '#222',
                      color: '#CCC',
                      border: '1px solid #444',
                      borderRadius: '10px',
                      padding: '8px'
                    }}
                  >
                    <X size={20} />
                  </button>
                )}
              </div>

              <label style={{ display: 'block', color: '#DDD', fontSize: '18px', marginBottom: '8px' }}>
                Birthdate:
              </label>
              <input
                type="date"
                value={myBday}
                onChange={(e) => setMyBday(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#222',
                  color: '#FFF',
                  fontSize: '22px',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '2px solid #FF9500',
                  outline: 'none',
                  marginBottom: '18px',
                  boxSizing: 'border-box'
                }}
              />

              <label style={{ display: 'block', color: '#DDD', fontSize: '18px', marginBottom: '8px' }}>
                Full Birth Name (Optional):
              </label>
              <input
                type="text"
                value={myFullName}
                onChange={(e) => setMyFullName(e.target.value)}
                placeholder="For Destiny, Soul Urge & Personality..."
                style={{
                  width: '100%',
                  backgroundColor: '#222',
                  color: '#FFF',
                  fontSize: '20px',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '2px solid #555',
                  outline: 'none',
                  marginBottom: '20px',
                  boxSizing: 'border-box'
                }}
              />

              <button
                onClick={saveMyInfo}
                style={{
                  width: '100%',
                  backgroundColor: '#FF9500',
                  color: '#000',
                  fontSize: '21px',
                  fontWeight: 'bold',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '18px'
                }}
              >
                Lock in My Blueprint
              </button>
            </div>
          ) : (
            renderReadingCard(
              myNumbers,
              'Your Numbers',
              myBday,
              () => saveReadingToHistory('mine'),
              <button
                onClick={() => setIsEditingMine(true)}
                style={{
                  backgroundColor: '#2A2A2A',
                  border: '1px solid #555',
                  color: '#FFF',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Edit3 size={18} /> Edit
              </button>
            )
          )}
        </>
      )}

      {view === 'people' && (
        <>
          {showPersonForm ? (
            <div
              style={{
                backgroundColor: '#111',
                padding: '20px',
                borderRadius: '18px',
                border: '2px solid #444',
                marginBottom: '20px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px'
                }}
              >
                <h2 style={{ color: '#FFF', margin: 0, fontSize: '22px' }}>
                  {editingProfileId ? 'Edit Saved Person' : 'Add Saved Person'}
                </h2>
                <button
                  onClick={() => setShowPersonForm(false)}
                  style={{
                    backgroundColor: '#222',
                    color: '#CCC',
                    border: '1px solid #444',
                    borderRadius: '10px',
                    padding: '8px'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <label style={{ display: 'block', color: '#DDD', fontSize: '18px', marginBottom: '8px' }}>
                Name:
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Will"
                style={{
                  width: '100%',
                  backgroundColor: '#222',
                  color: '#FFF',
                  fontSize: '20px',
                  padding: '14px',
                  borderRadius: '12px',
                  border: '2px solid #555',
                  outline: 'none',
                  marginBottom: '16px',
                  boxSizing: 'border-box'
                }}
              />

              <label style={{ display: 'block', color: '#DDD', fontSize: '18px', marginBottom: '8px' }}>
                Birthdate:
              </label>
              <input
                type="date"
                value={formBday}
                onChange={(e) => setFormBday(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#222',
                  color: '#FFF',
                  fontSize: '20px',
                  padding: '14px',
                  borderRadius: '12px',
                  border: '2px solid #FF9500',
                  outline: 'none',
                  marginBottom: '16px',
                  boxSizing: 'border-box'
                }}
              />

              <label style={{ display: 'block', color: '#DDD', fontSize: '18px', marginBottom: '8px' }}>
                Full Birth Name (Optional):
              </label>
              <input
                type="text"
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
                placeholder="For Destiny, Soul Urge & Personality..."
                style={{
                  width: '100%',
                  backgroundColor: '#222',
                  color: '#FFF',
                  fontSize: '20px',
                  padding: '14px',
                  borderRadius: '12px',
                  border: '2px solid #555',
                  outline: 'none',
                  marginBottom: '20px',
                  boxSizing: 'border-box'
                }}
              />

              <button
                onClick={savePerson}
                style={{
                  width: '100%',
                  backgroundColor: '#FF9500',
                  color: '#000',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >
                <Save size={22} /> {editingProfileId ? 'Update Person' : 'Save & Calculate'}
              </button>
            </div>
          ) : activeProfile ? (
            <>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '16px', paddingBottom: '4px' }}>
                <button
                  onClick={() => setSelectedProfileId(null)}
                  style={{
                    flexShrink: 0,
                    backgroundColor: '#222',
                    color: '#DDD',
                    border: '1px solid #555',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    fontSize: '15px',
                    fontWeight: 'bold'
                  }}
                >
                  All People
                </button>
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectPerson(p.id)}
                    style={{
                      flexShrink: 0,
                      backgroundColor: p.id === activeProfile.id ? '#FF9500' : '#1E1E1E',
                      color: p.id === activeProfile.id ? '#000' : '#FFF',
                      border: p.id === activeProfile.id ? 'none' : '1px solid #444',
                      borderRadius: '12px',
                      padding: '10px 14px',
                      fontSize: '15px',
                      fontWeight: 'bold'
                    }}
                  >
                    {p.name}
                  </button>
                ))}
                <button
                  onClick={openAddPerson}
                  style={{
                    flexShrink: 0,
                    backgroundColor: '#1E1E1E',
                    color: '#FF9500',
                    border: '1px solid #FF9500',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>

              {renderReadingCard(
                otherNumbers,
                activeProfile.name,
                activeProfile.bday,
                () => saveReadingToHistory('other'),
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={(e) => openEditPerson(activeProfile, e)}
                    style={{
                      backgroundColor: '#2A2A2A',
                      border: '1px solid #555',
                      color: '#FFF',
                      padding: '10px 12px',
                      borderRadius: '12px'
                    }}
                  >
                    <Edit3 size={18} />
                  </button>
                  <button
                    onClick={(e) => deletePerson(activeProfile.id, e)}
                    style={{
                      backgroundColor: 'transparent',
                      border: '1px solid #FF3B30',
                      color: '#FF3B30',
                      padding: '10px 12px',
                      borderRadius: '12px'
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <button
                onClick={openAddPerson}
                style={{
                  width: '100%',
                  backgroundColor: '#FF9500',
                  color: '#000',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '18px',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}
              >
                <Plus size={24} /> Add Person
              </button>

              {profiles.length === 0 ? (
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
                  No saved people yet. Add family or friends once and their daily, monthly, and yearly numbers will update automatically.
                </div>
              ) : (
                profiles.map((person) => {
                  const preview = calculateAll(person.bday, person.fullName, targetDate);
                  return (
                    <div
                      key={person.id}
                      onClick={() => selectPerson(person.id)}
                      style={{
                        backgroundColor: '#1B1B1B',
                        border: '2px solid #3A3A3A',
                        borderRadius: '16px',
                        padding: '16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ color: '#FFF', fontSize: '21px', fontWeight: 'bold' }}>
                          {person.name}
                        </div>
                        <div style={{ color: '#999', fontSize: '15px', marginTop: '2px' }}>
                          {formatDisplayDate(person.bday)}
                        </div>
                        {preview && (
                          <div style={{ color: '#FF9500', fontSize: '14px', marginTop: '6px', fontWeight: 'bold' }}>
                            LP {preview.lifePath.value} • PY {preview.personalYear.value} • PM {preview.personalMonth.value} • PD {preview.personalDay.value}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={(e) => openEditPerson(person, e)}
                          style={{
                            backgroundColor: '#2A2A2A',
                            border: '1px solid #555',
                            color: '#FFF',
                            padding: '10px',
                            borderRadius: '12px'
                          }}
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={(e) => deletePerson(person.id, e)}
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid #FF3B30',
                            color: '#FF3B30',
                            padding: '10px',
                            borderRadius: '12px'
                          }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </>
      )}

      {view === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {history.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', fontSize: '19px' }}>No saved readings.</p>
          ) : (
            history.map((entry) => {
              const isExpanded = expandedHistoryId === entry.id;
              const lpVal = getNumVal(entry.numbers?.lifePath);
              const pyVal = getNumVal(entry.numbers?.personalYear);
              const pmVal = getNumVal(entry.numbers?.personalMonth);
              const pdVal = getNumVal(entry.numbers?.personalDay);
              const uyVal = getNumVal(entry.numbers?.universalYear);
              const umVal = getNumVal(entry.numbers?.universalMonth);
              const udVal = getNumVal(entry.numbers?.universalDay);
              const destVal = getNumVal(entry.numbers?.destinyNum);

              return (
                <div
                  key={entry.id}
                  style={{
                    backgroundColor: '#1B1B1B',
                    border: '2px solid #3A3A3A',
                    borderRadius: '16px',
                    padding: '16px'
                  }}
                >
                  <div
                    onClick={() => setExpandedHistoryId(isExpanded ? null : entry.id)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      marginBottom: '12px'
                    }}
                  >
                    <div>
                      <div style={{ color: '#FFF', fontSize: '21px', fontWeight: 'bold' }}>
                        {entry.name}
                      </div>
                      <div style={{ color: '#999', fontSize: '15px' }}>
                        {entry.targetDate
                          ? `Reading for ${formatDisplayDate(entry.targetDate)}`
                          : `Saved ${entry.savedAt}`}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          backgroundColor: '#FF9500',
                          color: '#000',
                          fontSize: '22px',
                          fontWeight: 'bold',
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}
                      >
                        {lpVal}
                      </div>
                      {isExpanded ? <ChevronUp size={22} color="#AAA" /> : <ChevronDown size={22} color="#AAA" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        backgroundColor: '#111',
                        borderRadius: '12px',
                        padding: '12px',
                        marginBottom: '12px',
                        color: '#DDD',
                        fontSize: '15px',
                        lineHeight: '1.6'
                      }}
                    >
                      <div>
                        <strong>Core:</strong> Life Path {lpVal} • Birth Day {getNumVal(entry.numbers?.birthDayNum)} • Attitude {getNumVal(entry.numbers?.attitudeNum)}
                      </div>
                      {destVal && (
                        <div>
                          <strong>Name:</strong> Destiny {destVal} • Soul Urge {getNumVal(entry.numbers?.soulUrgeNum)} • Personality {getNumVal(entry.numbers?.personalityNum)}
                        </div>
                      )}
                      <div>
                        <strong>Personal:</strong> Year {pyVal} • Month {pmVal} • Day {pdVal}
                      </div>
                      <div>
                        <strong>Universal:</strong> Year {uyVal} • Month {umVal} • Day {udVal}
                      </div>
                    </div>
                  )}

                  {entry.notes && (
                    <div
                      style={{
                        backgroundColor: '#111',
                        padding: '12px',
                        borderRadius: '12px',
                        marginBottom: '14px',
                        borderLeft: '4px solid #3B82F6'
                      }}
                    >
                      <div style={{ fontSize: '16px', color: '#CCC', fontStyle: 'italic' }}>
                        "{entry.notes}"
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() =>
                        exportReading(
                          entry.name,
                          entry.birthdate,
                          entry.numbers,
                          entry.notes,
                          entry.targetDate
                        )
                      }
                      style={{
                        flex: 1,
                        backgroundColor: '#112244',
                        border: '2px solid #3B82F6',
                        color: '#60A5FA',
                        padding: '12px',
                        borderRadius: '12px',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <Share2 size={18} /> Export
                    </button>

                    <button
                      onClick={() => deleteReading(entry.id)}
                      style={{
                        backgroundColor: 'transparent',
                        border: '2px solid #FF3B30',
                        color: '#FF3B30',
                        padding: '12px 18px',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
