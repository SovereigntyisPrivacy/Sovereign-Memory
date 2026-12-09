export const NUMBERS = {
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

export const ANGEL_MEANINGS = {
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

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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

export const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const formatDisplayDate = (dateStr) => {
  if (!dateStr || !dateStr.includes('-')) return dateStr || '';
  const [y, m, d] = dateStr.split('-');
  return `${m}/${d}/${y}`;
};

export const addDaysStr = (dateStr, offset) => {
  const [y, m, d] = (dateStr || getTodayStr()).split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
};

const getWeekdayStr = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return WEEKDAYS[new Date(y, m - 1, d).getDay()];
};

export const safeLoadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

export const getNumVal = (entry) => {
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

  if (isRepeatingAngel(current)) angel = String(current);

  if (MASTER_SET.has(current)) {
    return { value: current, steps: [`${current} (Master)`], angel: null, isMaster: true };
  }

  if (current <= 9) {
    return { value: current, steps: [String(current)], angel: null, isMaster: false };
  }

  while (current > 9 && !MASTER_SET.has(current)) {
    if (isRepeatingAngel(current) && !angel) angel = String(current);
    const digits = String(current).split('').map(Number);
    const next = digits.reduce((a, b) => a + b, 0);
    steps.push(`${digits.join('+')} = ${next}`);
    current = next;
  }

  if (MASTER_SET.has(current)) {
    steps[steps.length - 1] += ' (Master)';
  }

  return { value: current, steps, angel, isMaster: MASTER_SET.has(current) };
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

  if (uY === uM && uM === uD && uY <= 9) add(`${uY}${uM}${uD}`, 'Universal Year / Month / Day');
  if (pY === pM && pM === pD && pY <= 9) add(`${pY}${pM}${pD}`, 'Personal Year / Month / Day');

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

export const calculateAll = (bdayStr, fullNameStr = '', targetDateStr = getTodayStr()) => {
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

const tagStr = (item) => {
  if (!item || typeof item !== 'object') return '';
  if (item.isMaster) return ' [Master]';
  if (item.angel) return ` [Angel ${item.angel}]`;
  return '';
};

const formatEntryBlock = (label, item, includePlus, isLifePath = false) => {
  const val = getNumVal(item);
  if (val === null || val === undefined) return '';
  const info = NUMBERS[val] || { short: '', meaning: '', planet: '', sign: '' };
  let out = `${label}: ${val}${tagStr(item)}`;
  if (isLifePath && info.planet) out += ` (${info.planet} / ${info.sign})`;
  out += `\n${isLifePath ? info.meaning : info.short}\n`;
  if (includePlus) {
    if (item?.angel && ANGEL_MEANINGS[item.angel]) {
      out += `  Angel ${item.angel}: ${ANGEL_MEANINGS[item.angel]}\n`;
    }
    if (item?.trace) {
      out += `  Math: ${item.trace}\n`;
    }
  }
  return out + '\n';
};

export const buildExportText = ({
  name,
  bday,
  fullName = '',
  notes = '',
  savedNums = null,
  mode = 'daily',
  includeCore = true,
  includeLife = true,
  includePlus = true,
  includeNotes = true,
  dailyDate = getTodayStr(),
  weekStart = getTodayStr(),
  monthIndex = new Date().getMonth() + 1,
  monthYear = new Date().getFullYear(),
  yearValue = new Date().getFullYear()
}) => {
  const baseNums = calculateAll(bday, fullName, dailyDate) || savedNums;
  if (!baseNums) return 'No numerology data available.';

  const modeLabels = {
    core: 'Core Blueprint',
    daily: `Daily Reading (${formatDisplayDate(dailyDate)})`,
    weekly: `Weekly Forecast (${formatDisplayDate(weekStart)} - ${formatDisplayDate(addDaysStr(weekStart, 6))})`,
    monthly: `Monthly Forecast (${MONTH_NAMES[monthIndex - 1]} ${monthYear})`,
    yearly: `Yearly Forecast (${yearValue})`
  };

  let body = `=== NUMEROLOGY READING ===\n`;
  body += `Name: ${name}\n`;
  if (bday) body += `Birthdate: ${formatDisplayDate(bday)}\n`;
  body += `Type: ${modeLabels[mode] || mode}\n\n`;

  if (includeCore) {
    body += `--- CORE BLUEPRINT (PERMANENT) ---\n`;
    body += formatEntryBlock('Life Path', baseNums.lifePath, includePlus, true);
    body += formatEntryBlock('Birth Day', baseNums.birthDayNum, includePlus);
    body += formatEntryBlock('Attitude', baseNums.attitudeNum, includePlus);

    const dest = baseNums.destinyNum || savedNums?.destinyNum;
    const soul = baseNums.soulUrgeNum || savedNums?.soulUrgeNum;
    const pers = baseNums.personalityNum || savedNums?.personalityNum;
    if (getNumVal(dest)) {
      body += `--- NAME NUMBERS ---\n`;
      body += formatEntryBlock('Destiny', dest, includePlus);
      body += formatEntryBlock('Soul Urge', soul, includePlus);
      body += formatEntryBlock('Personality', pers, includePlus);
    }
  }

  if (includeLife && mode !== 'core') {
    if (mode === 'daily') {
      const dNums = calculateAll(bday, fullName, dailyDate) || savedNums;
      body += `--- LIFE CYCLES: ${getWeekdayStr(dailyDate)} ${formatDisplayDate(dailyDate)} ---\n`;
      body += formatEntryBlock('Personal Year', dNums.personalYear, includePlus);
      body += formatEntryBlock('Personal Month', dNums.personalMonth, includePlus);
      body += formatEntryBlock('Personal Day', dNums.personalDay, includePlus);
      body += formatEntryBlock('Universal Year', dNums.universalYear, includePlus);
      body += formatEntryBlock('Universal Month', dNums.universalMonth, includePlus);
      body += formatEntryBlock('Universal Day', dNums.universalDay, includePlus);

      if (includePlus && dNums.alignments && dNums.alignments.length > 0) {
        body += `--- ANGEL ALIGNMENTS ---\n`;
        dNums.alignments.forEach((a) => {
          body += `${a.code} (${a.source}): ${a.meaning}\n`;
        });
        body += `\n`;
      }
    }

    if (mode === 'weekly') {
      const startNums = calculateAll(bday, fullName, weekStart);
      if (startNums) {
        const endStr = addDaysStr(weekStart, 6);
        body += `--- WEEKLY LIFE CYCLES (${formatDisplayDate(weekStart)} to ${formatDisplayDate(endStr)}) ---\n`;
        body += `Personal Year: ${startNums.personalYear.value}${tagStr(startNums.personalYear)} | Personal Month: ${startNums.personalMonth.value}${tagStr(startNums.personalMonth)}\n`;
        body += `Universal Year: ${startNums.universalYear.value}${tagStr(startNums.universalYear)} | Universal Month: ${startNums.universalMonth.value}${tagStr(startNums.universalMonth)}\n\n`;

        for (let i = 0; i < 7; i++) {
          const dStr = addDaysStr(weekStart, i);
          const dn = calculateAll(bday, fullName, dStr);
          const pdVal = dn.personalDay.value;
          const udVal = dn.universalDay.value;
          body += `${getWeekdayStr(dStr)} ${formatDisplayDate(dStr)}\n`;
          body += `  Personal Day: ${pdVal}${tagStr(dn.personalDay)} — ${NUMBERS[pdVal]?.short || ''}\n`;
          body += `  Universal Day: ${udVal}${tagStr(dn.universalDay)} — ${NUMBERS[udVal]?.short || ''}\n`;
          if (includePlus) {
            body += `  Personal Math: ${dn.personalDay.trace}\n`;
            body += `  Universal Math: ${dn.universalDay.trace}\n`;
            if (dn.alignments.length > 0) {
              dn.alignments.forEach((a) => {
                body += `  * Angel Alignment ${a.code} (${a.source}): ${a.meaning}\n`;
              });
            }
          }
          body += `\n`;
        }
      }
    }

    if (mode === 'monthly') {
      const mPad = String(monthIndex).padStart(2, '0');
      const firstDayStr = `${monthYear}-${mPad}-01`;
      const mNums = calculateAll(bday, fullName, firstDayStr);
      if (mNums) {
        const daysInMonth = new Date(monthYear, monthIndex, 0).getDate();
        body += `--- MONTHLY LIFE CYCLES: ${MONTH_NAMES[monthIndex - 1].toUpperCase()} ${monthYear} ---\n`;
        body += formatEntryBlock('Personal Year', mNums.personalYear, includePlus);
        body += formatEntryBlock('Personal Month', mNums.personalMonth, includePlus);
        body += formatEntryBlock('Universal Year', mNums.universalYear, includePlus);
        body += formatEntryBlock('Universal Month', mNums.universalMonth, includePlus);

        body += `--- DAY-BY-DAY BREAKDOWN ---\n`;
        for (let day = 1; day <= daysInMonth; day++) {
          const dStr = `${monthYear}-${mPad}-${String(day).padStart(2, '0')}`;
          const dn = calculateAll(bday, fullName, dStr);
          const pdVal = dn.personalDay.value;
          const udVal = dn.universalDay.value;
          body += `${MONTH_NAMES[monthIndex - 1].slice(0, 3)} ${day} (${getWeekdayStr(dStr)}): PD ${pdVal}${tagStr(dn.personalDay)} | UD ${udVal}${tagStr(dn.universalDay)} — ${NUMBERS[pdVal]?.short || ''}\n`;
          if (includePlus) {
            body += `  Math (PD): ${dn.personalDay.trace}\n`;
            if (dn.alignments.length > 0) {
              dn.alignments.forEach((a) => {
                body += `  * Angel ${a.code} (${a.source}): ${a.meaning}\n`;
              });
            }
          }
        }
        body += `\n`;
      }
    }

    if (mode === 'yearly') {
      const janStr = `${yearValue}-01-01`;
      const yNums = calculateAll(bday, fullName, janStr);
      if (yNums) {
        body += `--- YEARLY LIFE CYCLES: ${yearValue} ---\n`;
        body += formatEntryBlock('Personal Year', yNums.personalYear, includePlus);
        body += formatEntryBlock('Universal Year', yNums.universalYear, includePlus);

        body += `--- ALL 12 MONTHS OF ${yearValue} ---\n`;
        for (let m = 1; m <= 12; m++) {
          const mStr = `${yearValue}-${String(m).padStart(2, '0')}-01`;
          const mn = calculateAll(bday, fullName, mStr);
          const pmVal = mn.personalMonth.value;
          const umVal = mn.universalMonth.value;
          body += `${MONTH_NAMES[m - 1]}: Personal Month ${pmVal}${tagStr(mn.personalMonth)} | Universal Month ${umVal}${tagStr(mn.universalMonth)}\n`;
          body += `  Theme: ${NUMBERS[pmVal]?.short || ''}\n`;
          if (includePlus) {
            body += `  Personal Math: ${mn.personalMonth.trace}\n`;
            body += `  Universal Math: ${mn.universalMonth.trace}\n`;
          }
          body += `\n`;
        }
      }
    }
  }

  if (includeNotes && notes && notes.trim()) {
    body += `--- NOTES ---\n${notes.trim()}\n`;
  }

  return body.trim();
};
