import { useState, useEffect } from 'react';
import { App as CapApp } from '@capacitor/app';
import {
  BookOpen,
  CheckSquare,
  Hash,
  Brain,
  Clock,
  Lock,
  Phone,
  Layers,
  Edit3,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import SpellsGrimoire from './SpellsGrimoire';
import DailyTasks from './DailyTasks';
import NumerologyWorkbench from './NumerologyWorkbench';
import MedicationManager from './MedicationManager';
import SecureJournal from './SecureJournal';
import FamilyDirectory from './FamilyDirectory';
import TarotReader from './TarotReader';
import RuneWorkbench from './RuneWorkbench';
import BrainGames from './BrainGames';
import Notepad from './Notepad';
import { getNextQuote } from './quotesData';

const CATEGORY_COLORS = {
  Uplifting: { bg: '#2B220F', border: '#FFCC00', text: '#FFD700' },
  Intellectual: { bg: '#112236', border: '#38BDF8', text: '#7DD3FC' },
  Inspirational: { bg: '#2B1618', border: '#FF6B6B', text: '#FCA5A5' }
};

const MENU_ITEMS = [
  { id: 'grimoire', label: 'Spells Grimoire', Icon: BookOpen, locked: true },
  { id: 'tasks', label: 'Daily Tasks', Icon: CheckSquare },
  { id: 'numerology', label: 'Numerology', Icon: Hash },
  { id: 'tarot', label: 'Tarot Reader', Icon: Layers },
  { id: 'brain', label: 'Brain Games', Icon: Brain },
  { id: 'meds', label: 'Medications', Icon: Clock },
  { id: 'journal', label: 'Private Journal', Icon: Lock },
  { id: 'family', label: 'Call Family', Icon: Phone },
  { id: 'notepad', label: 'Notepad', Icon: Edit3 }
];

const BTN_STYLE = {
  backgroundColor: '#222',
  border: '1px solid #444',
  borderRadius: '16px',
  padding: '24px',
  color: '#FFF',
  fontSize: '24px',
  fontWeight: 'bold',
  display: 'flex',
  alignItems: 'center',
  gap: '16px'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [quote, setQuote] = useState(() => getNextQuote());

  useEffect(() => {
    let mounted = true;
    let backHandle = null;

    CapApp.addListener('backButton', () => {
      if (activeTab === 'home') CapApp.exitApp();
    }).then((handle) => {
      if (mounted) backHandle = handle;
      else handle.remove();
    });

    return () => {
      mounted = false;
      if (backHandle) backHandle.remove();
    };
  }, [activeTab]);

  useEffect(() => {
    let mounted = true;
    let stateHandle = null;

    CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) setQuote(getNextQuote());
    }).then((handle) => {
      if (mounted) stateHandle = handle;
      else handle.remove();
    });

    return () => {
      mounted = false;
      if (stateHandle) stateHandle.remove();
    };
  }, []);

  const badgeStyle = CATEGORY_COLORS[quote.category] || CATEGORY_COLORS.Uplifting;
  const goHome = () => setActiveTab('home');

  return (
    <div
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--text)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
        boxSizing: 'border-box'
      }}
    >
      {activeTab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flexGrow: 1 }}>
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#FFF',
              textAlign: 'center',
              margin: '0 0 8px 0'
            }}
          >
            Sovereign Memory
          </h1>

          <div
            style={{
              textAlign: 'center',
              marginBottom: '12px',
              border: '3px solid #FFCC00',
              borderRadius: '18px',
              padding: '24px 18px',
              backgroundColor: '#1B1B1B'
            }}
          >
            <div
              style={{
                fontSize: '34px',
                fontWeight: '900',
                color: '#FF3B30',
                textShadow: '2px 2px 0px #FFCC00',
                lineHeight: '1.2',
                marginBottom: '6px'
              }}
            >
              ❤️❤️ I love you mom. ❤️❤️
            </div>

            <div
              style={{
                fontSize: '20px',
                color: '#FFCC00',
                fontStyle: 'italic',
                fontWeight: 'bold',
                marginBottom: '18px'
              }}
            >
              Forever and always. ✨
            </div>

            <div
              style={{
                borderTop: '1px solid #3A3A3A',
                paddingTop: '16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <span
                style={{
                  backgroundColor: badgeStyle.bg,
                  border: `1px solid ${badgeStyle.border}`,
                  color: badgeStyle.text,
                  borderRadius: '999px',
                  padding: '4px 12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}
              >
                <Sparkles size={14} /> {quote.category}
              </span>

              <div
                style={{
                  fontSize: '20px',
                  color: '#F5F5F5',
                  lineHeight: '1.45',
                  fontWeight: '500'
                }}
              >
                "{quote.text}"
              </div>

              <button
                onClick={() => setQuote(getNextQuote())}
                style={{
                  marginTop: '4px',
                  backgroundColor: '#262626',
                  border: '1px solid #444',
                  color: '#FFCC00',
                  borderRadius: '999px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RefreshCw size={15} /> Another Quote
              </button>
            </div>
          </div>

          {MENU_ITEMS.map(({ id, label, Icon, locked }) => (
            <button key={id} onClick={() => setActiveTab(id)} style={BTN_STYLE}>
              <Icon size={32} color="var(--accent)" />
              <span>{label}</span>
              {locked && <Lock size={20} color="#888" style={{ marginLeft: 'auto' }} />}
            </button>
          ))}

          <button onClick={() => setActiveTab('runes')} style={BTN_STYLE}>
            <div
              style={{
                fontSize: '32px',
                color: 'var(--accent)',
                width: '32px',
                textAlign: 'center'
              }}
            >
              R
            </div>
            Elder Runes
          </button>
        </div>
      )}

      {activeTab === 'grimoire' && <SpellsGrimoire goHome={goHome} />}
      {activeTab === 'tasks' && <DailyTasks goHome={goHome} />}
      {activeTab === 'numerology' && <NumerologyWorkbench goHome={goHome} />}
      {activeTab === 'tarot' && <TarotReader goHome={goHome} />}
      {activeTab === 'brain' && <BrainGames goHome={goHome} />}
      {activeTab === 'meds' && <MedicationManager goHome={goHome} />}
      {activeTab === 'journal' && <SecureJournal goHome={goHome} />}
      {activeTab === 'family' && <FamilyDirectory goHome={goHome} />}
      {activeTab === 'notepad' && <Notepad goHome={goHome} />}
      {activeTab === 'runes' && <RuneWorkbench goHome={goHome} />}
    </div>
  );
}
