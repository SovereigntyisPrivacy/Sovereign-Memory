import { useState, useEffect } from 'react';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import {
  X,
  Share2,
  Copy,
  Check,
  RotateCcw,
  Calendar,
  Minus,
  Plus
} from 'lucide-react';
import {
  MONTH_NAMES,
  getTodayStr,
  formatDisplayDate,
  addDaysStr,
  buildExportText
} from './numerologyEngine';

const MODES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'core', label: 'Core Only' }
];

export default function NumerologyExportModal({ target, onClose }) {
  const baseDate = target?.defaultDate || getTodayStr();
  const [initY, initM] = baseDate.split('-').map(Number);

  const [mode, setMode] = useState('daily');
  const [includeCore, setIncludeCore] = useState(true);
  const [includeLife, setIncludeLife] = useState(true);
  const [includePlus, setIncludePlus] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(Boolean(target?.notes));

  const [dailyDate, setDailyDate] = useState(baseDate);
  const [weekStart, setWeekStart] = useState(baseDate);
  const [monthIndex, setMonthIndex] = useState(initM || new Date().getMonth() + 1);
  const [monthYear, setMonthYear] = useState(initY || new Date().getFullYear());
  const [yearValue, setYearValue] = useState(initY || new Date().getFullYear());

  const [draftText, setDraftText] = useState('');
  const [copied, setCopied] = useState(false);

  const regenerate = () => {
    const text = buildExportText({
      name: target.name,
      bday: target.bday,
      fullName: target.fullName,
      notes: target.notes,
      savedNums: target.savedNums,
      mode,
      includeCore,
      includeLife,
      includePlus,
      includeNotes,
      dailyDate,
      weekStart,
      monthIndex,
      monthYear,
      yearValue
    });
    setDraftText(text);
  };

  useEffect(() => {
    regenerate();
  }, [
    mode,
    includeCore,
    includeLife,
    includePlus,
    includeNotes,
    dailyDate,
    weekStart,
    monthIndex,
    monthYear,
    yearValue
  ]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'core') {
      setIncludeCore(true);
      setIncludeLife(false);
    } else {
      setIncludeLife(true);
    }
  };

  const applyPreset = (preset) => {
    if (preset === 'core') {
      setMode('core');
      setIncludeCore(true);
      setIncludeLife(false);
      setIncludePlus(false);
    } else if (preset === 'core+') {
      setMode('core');
      setIncludeCore(true);
      setIncludeLife(false);
      setIncludePlus(true);
    } else if (preset === 'core+life') {
      if (mode === 'core') setMode('daily');
      setIncludeCore(true);
      setIncludeLife(true);
      setIncludePlus(false);
    } else if (preset === 'core+life+') {
      if (mode === 'core') setMode('daily');
      setIncludeCore(true);
      setIncludeLife(true);
      setIncludePlus(true);
    }
  };

  const handleCopy = async () => {
    try {
      await Clipboard.write({ string: draftText });
    } catch {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(draftText);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const title = `Numerology Reading: ${target.name}`;
    try {
      await Share.share({
        title,
        text: draftText,
        dialogTitle: 'Share Numerology Reading'
      });
    } catch {
      try {
        if (navigator.share) {
          await navigator.share({ title, text: draftText });
        } else {
          await handleCopy();
          alert('Copied to clipboard so you can paste it anywhere.');
        }
      } catch {
        // User canceled share sheet
      }
    }
  };

  const toggleBtnStyle = (active, disabled = false) => ({
    flex: 1,
    minWidth: '44%',
    backgroundColor: active ? '#FF9500' : '#1E1E1E',
    color: active ? '#000' : '#DDD',
    border: active ? '2px solid #FF9500' : '1px solid #444',
    borderRadius: '12px',
    padding: '11px 10px',
    fontSize: '15px',
    fontWeight: 'bold',
    opacity: disabled ? 0.35 : 1
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: '#0D0D0D',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}
      >
        <div>
          <h2 style={{ color: '#FFF', fontSize: '23px', margin: 0 }}>Export & Edit</h2>
          <div style={{ color: '#999', fontSize: '14px' }}>{target.name}</div>
        </div>
        <button
          onClick={onClose}
          style={{
            backgroundColor: '#242424',
            border: '1px solid #444',
            color: '#FFF',
            borderRadius: '12px',
            padding: '10px'
          }}
        >
          <X size={22} />
        </button>
      </div>

      {/* Timeframe Selector */}
      <div style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
        1. TIMEFRAME
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => handleModeChange(m.id)}
            style={{
              flex: '1 1 30%',
              backgroundColor: mode === m.id ? '#FF9500' : '#1E1E1E',
              color: mode === m.id ? '#000' : '#FFF',
              border: mode === m.id ? 'none' : '1px solid #444',
              borderRadius: '12px',
              padding: '11px 8px',
              fontSize: '15px',
              fontWeight: 'bold'
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Date / Week / Month / Year Picker */}
      {mode !== 'core' && (
        <div
          style={{
            backgroundColor: '#161616',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '12px',
            marginBottom: '14px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FF9500', fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
            <Calendar size={16} />
            {mode === 'daily' && 'Choose Date'}
            {mode === 'weekly' && `Week Starting (${formatDisplayDate(weekStart)} – ${formatDisplayDate(addDaysStr(weekStart, 6))})`}
            {mode === 'monthly' && 'Choose Month & Year'}
            {mode === 'yearly' && 'Choose Year'}
          </div>

          {mode === 'daily' && (
            <input
              type="date"
              value={dailyDate}
              onChange={(e) => setDailyDate(e.target.value || getTodayStr())}
              style={{
                width: '100%',
                backgroundColor: '#242424',
                color: '#FFF',
                fontSize: '18px',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #555',
                boxSizing: 'border-box'
              }}
            />
          )}

          {mode === 'weekly' && (
            <input
              type="date"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value || getTodayStr())}
              style={{
                width: '100%',
                backgroundColor: '#242424',
                color: '#FFF',
                fontSize: '18px',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #555',
                boxSizing: 'border-box'
              }}
            />
          )}

          {mode === 'monthly' && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={monthIndex}
                onChange={(e) => setMonthIndex(Number(e.target.value))}
                style={{
                  flex: 2,
                  backgroundColor: '#242424',
                  color: '#FFF',
                  fontSize: '17px',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid #555'
                }}
              >
                {MONTH_NAMES.map((mName, idx) => (
                  <option key={mName} value={idx + 1}>
                    {mName}
                  </option>
                ))}
              </select>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1 }}>
                <button
                  onClick={() => setMonthYear((y) => y - 1)}
                  style={{
                    backgroundColor: '#2A2A2A',
                    color: '#FFF',
                    border: '1px solid #555',
                    borderRadius: '10px',
                    padding: '12px 10px'
                  }}
                >
                  <Minus size={16} />
                </button>
                <div style={{ color: '#FFF', fontSize: '18px', fontWeight: 'bold', minWidth: '52px', textAlign: 'center' }}>
                  {monthYear}
                </div>
                <button
                  onClick={() => setMonthYear((y) => y + 1)}
                  style={{
                    backgroundColor: '#2A2A2A',
                    color: '#FFF',
                    border: '1px solid #555',
                    borderRadius: '10px',
                    padding: '12px 10px'
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}

          {mode === 'yearly' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
              <button
                onClick={() => setYearValue((y) => y - 1)}
                style={{
                  backgroundColor: '#2A2A2A',
                  color: '#FFF',
                  border: '1px solid #555',
                  borderRadius: '12px',
                  padding: '12px 18px'
                }}
              >
                <Minus size={18} />
              </button>
              <div style={{ color: '#FFF', fontSize: '24px', fontWeight: 'bold', minWidth: '80px', textAlign: 'center' }}>
                {yearValue}
              </div>
              <button
                onClick={() => setYearValue((y) => y + 1)}
                style={{
                  backgroundColor: '#2A2A2A',
                  color: '#FFF',
                  border: '1px solid #555',
                  borderRadius: '12px',
                  padding: '12px 18px'
                }}
              >
                <Plus size={18} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quick Presets */}
      <div style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
        2. QUICK PRESETS
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
        {[
          { id: 'core', label: 'Core' },
          { id: 'core+', label: 'Core +' },
          { id: 'core+life', label: 'Core + Life' },
          { id: 'core+life+', label: 'Core + Life +' }
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => applyPreset(p.id)}
            style={{
              flex: '1 1 22%',
              backgroundColor: '#1B1B1B',
              color: '#FFD700',
              border: '1px solid #555',
              borderRadius: '10px',
              padding: '9px 6px',
              fontSize: '13px',
              fontWeight: 'bold'
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Individual Section Toggles */}
      <div style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
        3. SECTIONS INCLUDED
      </div>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <button
          onClick={() => setIncludeCore((prev) => !prev)}
          style={toggleBtnStyle(includeCore)}
        >
          {includeCore ? '✓ ' : ''}Core (Permanent)
        </button>

        <button
          disabled={mode === 'core'}
          onClick={() => setIncludeLife((prev) => !prev)}
          style={toggleBtnStyle(includeLife && mode !== 'core', mode === 'core')}
        >
          {includeLife && mode !== 'core' ? '✓ ' : ''}Life (Cycles)
        </button>

        <button
          onClick={() => setIncludePlus((prev) => !prev)}
          style={toggleBtnStyle(includePlus)}
        >
          {includePlus ? '✓ ' : ''}+ Math & Angels
        </button>

        {target.notes && (
          <button
            onClick={() => setIncludeNotes((prev) => !prev)}
            style={toggleBtnStyle(includeNotes)}
          >
            {includeNotes ? '✓ ' : ''}Notes
          </button>
        )}
      </div>

      {/* Full-Body Editable Preview */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px'
        }}
      >
        <span style={{ color: '#AAA', fontSize: '13px', fontWeight: 'bold' }}>
          4. EDIT FULL READING BEFORE SHARING
        </span>
        <button
          onClick={regenerate}
          style={{
            backgroundColor: 'transparent',
            border: '1px solid #444',
            color: '#CCC',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <RotateCcw size={13} /> Reset Text
        </button>
      </div>

      <textarea
        value={draftText}
        onChange={(e) => setDraftText(e.target.value)}
        style={{
          width: '100%',
          minHeight: '240px',
          flexGrow: 1,
          backgroundColor: '#161616',
          color: '#F3F3F3',
          fontSize: '15px',
          lineHeight: '1.5',
          padding: '14px',
          borderRadius: '14px',
          border: '2px solid #444',
          boxSizing: 'border-box',
          marginBottom: '14px',
          outline: 'none',
          fontFamily: 'inherit'
        }}
      />

      {/* Share & Copy Actions */}
      <div style={{ display: 'flex', gap: '10px', paddingBottom: '12px' }}>
        <button
          onClick={handleShare}
          style={{
            flex: 2,
            backgroundColor: '#2E7D32',
            color: '#FFF',
            border: 'none',
            borderRadius: '14px',
            padding: '16px',
            fontSize: '19px',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Share2 size={22} /> Share via Android
        </button>

        <button
          onClick={handleCopy}
          style={{
            flex: 1,
            backgroundColor: copied ? '#14532D' : '#242424',
            color: copied ? '#86EFAC' : '#FFF',
            border: copied ? '2px solid #22C55E' : '2px solid #555',
            borderRadius: '14px',
            padding: '16px',
            fontSize: '17px',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {copied ? <Check size={20} /> : <Copy size={20} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
