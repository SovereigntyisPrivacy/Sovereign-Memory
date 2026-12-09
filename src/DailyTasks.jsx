import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Home,
  Plus,
  Mic,
  Trash2,
  Archive,
  RotateCcw,
  AlertTriangle,
  Share2,
  ChevronDown,
  ChevronUp,
  Check,
  Edit3,
  X,
  Circle,
  CheckCircle2,
  Save
} from 'lucide-react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { App as CapApp } from '@capacitor/app';

const COLORS = ['#222222', '#7A2828', '#1C3B5E', '#2E5A2C', '#8B4513'];

const safeLoadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const formatTimestamp = (date = new Date()) => {
  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = date.toLocaleDateString();
  return `${dateStr} at ${timeStr}`;
};

const recalcListCompletion = (tasks, prevCompletedAllAt, stamp = formatTimestamp()) => {
  if (!tasks || tasks.length === 0) return null;
  const allDone = tasks.every((t) => t.completed);
  return allDone ? prevCompletedAllAt || stamp : null;
};

export default function DailyTasks({ goHome }) {
  const [lists, setLists] = useState([]);
  const [view, setView] = useState('active');
  const [activeListId, setActiveListId] = useState(null);

  const [newListTitle, setNewListTitle] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [listeningTarget, setListeningTarget] = useState(null);

  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [editingTaskText, setEditingTaskText] = useState('');

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [showResetMenu, setShowResetMenu] = useState(false);

  const [expandedHistory, setExpandedHistory] = useState({});

  useEffect(() => {
    setLists(safeLoadJSON('sovereign_tasks', []));
  }, []);

  useEffect(() => {
    let mounted = true;
    let listenerHandle = null;

    CapApp.addListener('backButton', () => {
      if (activeListId) {
        setActiveListId(null);
        setShowResetMenu(false);
        setIsEditingTitle(false);
        setExpandedTaskId(null);
      } else if (typeof goHome === 'function') {
        goHome();
      }
    }).then((handle) => {
      if (mounted) listenerHandle = handle;
      else handle.remove();
    });

    return () => {
      mounted = false;
      if (listenerHandle) listenerHandle.remove();
    };
  }, [activeListId, goHome]);

  const activeList = useMemo(
    () => (activeListId ? lists.find((l) => l.id === activeListId) || null : null),
    [lists, activeListId]
  );

  useEffect(() => {
    if (activeListId && !activeList) {
      setActiveListId(null);
    }
  }, [activeListId, activeList]);

  const saveLists = (updated) => {
    localStorage.setItem('sovereign_tasks', JSON.stringify(updated));
    setLists(updated);
  };

  const toggleDictation = async (targetName, setter) => {
    try {
      const { speechRecognition } = await SpeechRecognition.requestPermissions();
      if (speechRecognition !== 'granted') return alert('Microphone permission needed.');
      setListeningTarget(targetName);
      const result = await SpeechRecognition.start({
        language: 'en-US',
        prompt: 'Speak now...',
        partialResults: false,
        popup: true
      });
      if (result && result.matches && result.matches.length > 0) {
        setter((prev) => (prev + ' ' + result.matches[0]).trim());
      }
    } catch {
      // Dictation closed
    } finally {
      setListeningTarget(null);
    }
  };

  const openList = (id) => {
    setActiveListId(id);
    setShowResetMenu(false);
    setIsEditingTitle(false);
    setExpandedTaskId(null);
    setNewTaskText('');
  };

  const createList = () => {
    const cleanTitle = newListTitle.trim();
    if (!cleanTitle) return;
    const newList = {
      id: Date.now(),
      title: cleanTitle,
      tasks: [],
      completedAllAt: null,
      archivedAt: null
    };
    saveLists([newList, ...lists]);
    setNewListTitle('');
    openList(newList.id);
  };

  const startEditTitle = (list) => {
    setTitleDraft(list.title);
    setIsEditingTitle(true);
  };

  const saveListTitle = (listId) => {
    const clean = titleDraft.trim();
    if (!clean) return;
    const updated = lists.map((l) => (l.id === listId ? { ...l, title: clean } : l));
    saveLists(updated);
    setIsEditingTitle(false);
  };

  const archiveList = (id) => {
    const updated = lists.map((l) =>
      l.id === id ? { ...l, archivedAt: formatTimestamp() } : l
    );
    saveLists(updated);
    setActiveListId(null);
    setShowResetMenu(false);
    setExpandedTaskId(null);
  };

  const restoreList = (id) => {
    const updated = lists.map((l) => (l.id === id ? { ...l, archivedAt: null } : l));
    saveLists(updated);
  };

  const purgeList = (id) => {
    if (window.confirm('Permanently delete this list?')) {
      saveLists(lists.filter((l) => l.id !== id));
    }
  };

  const addTask = (listId) => {
    const cleanText = newTaskText.trim();
    if (!cleanText) return;
    const task = {
      id: Date.now(),
      text: cleanText,
      completed: false,
      completedAt: null,
      urgent: false,
      color: '#222222'
    };
    const updated = lists.map((l) =>
      l.id === listId
        ? { ...l, tasks: [...l.tasks, task], completedAllAt: null }
        : l
    );
    saveLists(updated);
    setNewTaskText('');
  };

  const toggleTaskCompletion = (listId, taskId) => {
    const nowStamp = formatTimestamp();
    const updated = lists.map((l) => {
      if (l.id !== listId) return l;
      const newTasks = l.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const isDone = !t.completed;
        return {
          ...t,
          completed: isDone,
          completedAt: isDone ? nowStamp : null
        };
      });
      return {
        ...l,
        tasks: newTasks,
        completedAllAt: recalcListCompletion(newTasks, l.completedAllAt, nowStamp)
      };
    });
    saveLists(updated);
  };

  const toggleUrgent = (listId, taskId) => {
    const updated = lists.map((l) =>
      l.id === listId
        ? {
            ...l,
            tasks: l.tasks.map((t) =>
              t.id === taskId ? { ...t, urgent: !t.urgent } : t
            )
          }
        : l
    );
    saveLists(updated);
  };

  const updateTaskColor = (listId, taskId, color) => {
    const updated = lists.map((l) =>
      l.id === listId
        ? {
            ...l,
            tasks: l.tasks.map((t) => (t.id === taskId ? { ...t, color } : t))
          }
        : l
    );
    saveLists(updated);
  };

  const toggleExpandTask = (task) => {
    if (expandedTaskId === task.id) {
      setExpandedTaskId(null);
      setEditingTaskText('');
    } else {
      setExpandedTaskId(task.id);
      setEditingTaskText(task.text);
    }
  };

  const saveTaskText = (listId, taskId) => {
    const clean = editingTaskText.trim();
    if (!clean) return;
    const updated = lists.map((l) =>
      l.id === listId
        ? {
            ...l,
            tasks: l.tasks.map((t) => (t.id === taskId ? { ...t, text: clean } : t))
          }
        : l
    );
    saveLists(updated);
    setExpandedTaskId(null);
  };

  const deleteTask = (listId, taskId) => {
    const updated = lists.map((l) => {
      if (l.id !== listId) return l;
      const newTasks = l.tasks.filter((t) => t.id !== taskId);
      return {
        ...l,
        tasks: newTasks,
        completedAllAt: recalcListCompletion(newTasks, l.completedAllAt)
      };
    });
    saveLists(updated);
    if (expandedTaskId === taskId) setExpandedTaskId(null);
  };

  const resetList = (listId, saveToHistory) => {
    const target = lists.find((l) => l.id === listId);
    if (!target) return;

    const resetTasks = target.tasks.map((t) => ({
      ...t,
      completed: false,
      completedAt: null
    }));

    let updated = lists.map((l) =>
      l.id === listId ? { ...l, tasks: resetTasks, completedAllAt: null } : l
    );

    if (saveToHistory) {
      const snapshot = {
        id: Date.now(),
        title: target.title,
        tasks: target.tasks.map((t) => ({ ...t })),
        completedAllAt: target.completedAllAt || null,
        archivedAt: formatTimestamp()
      };
      updated = [snapshot, ...updated];
    }

    saveLists(updated);
    setShowResetMenu(false);
    setExpandedTaskId(null);
  };

  const exportList = (list) => {
    let body = `Checklist: ${list.title}\n`;
    if (list.completedAllAt) body += `All Completed: ${list.completedAllAt}\n`;
    if (list.archivedAt) body += `Archived: ${list.archivedAt}\n`;
    body += `\n`;

    list.tasks.forEach((t) => {
      body += `[${t.completed ? 'X' : ' '}] ${t.text}\n`;
      if (t.completed && t.completedAt) body += `    Completed: ${t.completedAt}\n`;
      if (t.urgent && !t.completed) body += `    *Marked Urgent*\n`;
    });

    window.location.href = `mailto:?subject=${encodeURIComponent(
      `Checklist: ${list.title}`
    )}&body=${encodeURIComponent(body)}`;
  };

  if (activeList) {
    const totalCount = activeList.tasks.length;
    const completedCount = activeList.tasks.filter((t) => t.completed).length;
    const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const sortedTasks = [...activeList.tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (!a.completed && a.urgent !== b.urgent) return a.urgent ? -1 : 1;
      return 0;
    });

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          paddingTop: '12px',
          paddingBottom: '20px'
        }}
      >
        {/* Top Action Bar */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button
            onClick={() => {
              setActiveListId(null);
              setShowResetMenu(false);
              setIsEditingTitle(false);
              setExpandedTaskId(null);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              backgroundColor: '#2A2A2A',
              padding: '12px 14px',
              borderRadius: '14px',
              color: '#FFF',
              fontSize: '17px',
              fontWeight: 'bold',
              border: '1px solid #444'
            }}
          >
            <ArrowLeft size={20} /> Back
          </button>

          <button
            onClick={() => setShowResetMenu((prev) => !prev)}
            disabled={completedCount === 0}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              backgroundColor: showResetMenu ? '#FF9500' : '#1E1E1E',
              border: '1px solid #FF9500',
              padding: '12px 10px',
              borderRadius: '14px',
              color: showResetMenu ? '#000' : '#FF9500',
              fontSize: '16px',
              fontWeight: 'bold',
              opacity: completedCount === 0 ? 0.4 : 1
            }}
          >
            <RotateCcw size={18} /> Reset
          </button>

          <button
            onClick={() => exportList(activeList)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1E1E1E',
              border: '1px solid #3B82F6',
              padding: '12px 14px',
              borderRadius: '14px',
              color: '#60A5FA'
            }}
          >
            <Share2 size={20} />
          </button>

          <button
            onClick={() => archiveList(activeList.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1E1E1E',
              border: '1px solid #555',
              padding: '12px 14px',
              borderRadius: '14px',
              color: '#DDD'
            }}
          >
            <Archive size={20} />
          </button>
        </div>

        {/* Reset Options Drawer */}
        {showResetMenu && (
          <div
            style={{
              backgroundColor: '#1A1610',
              border: '2px solid #FF9500',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '14px'
            }}
          >
            <div style={{ color: '#FFF', fontSize: '17px', fontWeight: 'bold', marginBottom: '6px' }}>
              Reset Checklist
            </div>
            <div style={{ color: '#BBB', fontSize: '14px', marginBottom: '12px' }}>
              Uncheck every item to reuse this list. Want to save today's completion times to History first?
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                onClick={() => resetList(activeList.id, true)}
                style={{
                  width: '100%',
                  backgroundColor: '#FF9500',
                  color: '#000',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '13px',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                Save Copy to History & Reset
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => resetList(activeList.id, false)}
                  style={{
                    flex: 1,
                    backgroundColor: '#2A2A2A',
                    color: '#FFF',
                    border: '1px solid #555',
                    borderRadius: '12px',
                    padding: '12px',
                    fontSize: '15px',
                    fontWeight: 'bold'
                  }}
                >
                  Reset Only
                </button>
                <button
                  onClick={() => setShowResetMenu(false)}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#AAA',
                    border: '1px solid #444',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    fontSize: '15px',
                    fontWeight: 'bold'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* List Title & Rename */}
        {isEditingTitle ? (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveListTitle(activeList.id)}
              style={{
                flex: 1,
                backgroundColor: '#222',
                color: '#FFF',
                fontSize: '20px',
                padding: '12px',
                borderRadius: '12px',
                border: '2px solid #FF9500',
                outline: 'none'
              }}
            />
            <button
              onClick={() => saveListTitle(activeList.id)}
              style={{
                backgroundColor: '#FF9500',
                color: '#000',
                border: 'none',
                borderRadius: '12px',
                padding: '0 14px',
                fontWeight: 'bold'
              }}
            >
              <Save size={20} />
            </button>
            <button
              onClick={() => setIsEditingTitle(false)}
              style={{
                backgroundColor: '#2A2A2A',
                color: '#CCC',
                border: '1px solid #444',
                borderRadius: '12px',
                padding: '0 12px'
              }}
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '10px'
            }}
          >
            <h2 style={{ color: '#FF9500', fontSize: '26px', margin: 0 }}>{activeList.title}</h2>
            <button
              onClick={() => startEditTitle(activeList)}
              style={{
                backgroundColor: '#222',
                border: '1px solid #444',
                color: '#CCC',
                borderRadius: '10px',
                padding: '8px 10px'
              }}
            >
              <Edit3 size={18} />
            </button>
          </div>
        )}

        {/* Progress Bar & Full Completion Banner */}
        <div style={{ marginBottom: '14px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: '#AAA',
              fontSize: '14px',
              marginBottom: '6px'
            }}
          >
            <span>
              {completedCount} of {totalCount} completed
            </span>
            <span>{pct}%</span>
          </div>
          <div
            style={{
              height: '8px',
              backgroundColor: '#242424',
              borderRadius: '999px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                backgroundColor: pct === 100 && totalCount > 0 ? '#22C55E' : '#FF9500',
                transition: 'width 0.2s ease'
              }}
            />
          </div>
          {activeList.completedAllAt && (
            <div
              style={{
                marginTop: '10px',
                backgroundColor: '#143320',
                border: '1px solid #22C55E',
                borderRadius: '12px',
                padding: '10px 12px',
                color: '#86EFAC',
                fontSize: '15px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle2 size={18} />
              All done: {activeList.completedAllAt}
            </div>
          )}
        </div>

        {/* Scrollable Task Items */}
        <div
          style={{
            flexGrow: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            marginBottom: '14px'
          }}
        >
          {sortedTasks.length === 0 ? (
            <p style={{ color: '#888', fontSize: '18px', textAlign: 'center', marginTop: '24px' }}>
              No tasks yet. Add one below.
            </p>
          ) : (
            sortedTasks.map((t) => {
              const isExpanded = expandedTaskId === t.id;
              const bgColor = t.completed
                ? '#1A3A24'
                : t.urgent
                ? '#5C1414'
                : t.color || '#222222';

              return (
                <div
                  key={t.id}
                  style={{
                    backgroundColor: bgColor,
                    borderRadius: '14px',
                    padding: '14px',
                    border: t.completed
                      ? '1px solid #2E7D32'
                      : t.urgent
                      ? '2px solid #FF3B30'
                      : '1px solid #3A3A3A'
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button
                      onClick={() => toggleTaskCompletion(activeList.id, t.id)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        border: t.completed ? '2px solid #22C55E' : '2px solid #DDD',
                        backgroundColor: t.completed ? '#22C55E' : 'transparent',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexShrink: 0
                      }}
                    >
                      {t.completed && <Check size={24} color="#000" />}
                    </button>

                    <div
                      onClick={() => toggleTaskCompletion(activeList.id, t.id)}
                      style={{ flexGrow: 1, cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {t.urgent && !t.completed && <AlertTriangle size={18} color="#FF6B6B" />}
                        <span
                          style={{
                            fontSize: '20px',
                            color: t.completed ? '#D1FAE5' : '#FFF',
                            textDecoration: t.completed ? 'line-through' : 'none',
                            lineHeight: '1.3'
                          }}
                        >
                          {t.text}
                        </span>
                      </div>
                      {t.completed && t.completedAt && (
                        <div style={{ fontSize: '13px', color: '#A7F3D0', marginTop: '4px' }}>
                          Done: {t.completedAt}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => toggleExpandTask(t)}
                      style={{
                        backgroundColor: isExpanded ? '#FF9500' : 'rgba(0,0,0,0.35)',
                        color: isExpanded ? '#000' : '#DDD',
                        border: 'none',
                        borderRadius: '10px',
                        width: '38px',
                        height: '38px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexShrink: 0
                      }}
                    >
                      {isExpanded ? <X size={18} /> : <Edit3 size={18} />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      {/* Inline Task Rename */}
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                        <input
                          value={editingTaskText}
                          onChange={(e) => setEditingTaskText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveTaskText(activeList.id, t.id)}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            backgroundColor: '#111',
                            color: '#FFF',
                            fontSize: '17px',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            border: '1px solid #555',
                            outline: 'none'
                          }}
                        />
                        <button
                          onClick={() => saveTaskText(activeList.id, t.id)}
                          style={{
                            backgroundColor: '#FF9500',
                            color: '#000',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '0 14px',
                            fontWeight: 'bold',
                            fontSize: '15px'
                          }}
                        >
                          Save
                        </button>
                      </div>

                      {/* Color Swatches */}
                      {!t.completed && (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                          <span style={{ fontSize: '14px', color: '#CCC', marginRight: '4px' }}>Color:</span>
                          {COLORS.map((c) => (
                            <button
                              key={c}
                              onClick={() => updateTaskColor(activeList.id, t.id, c)}
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '8px',
                                backgroundColor: c,
                                border: t.color === c ? '2px solid #FFF' : '1px solid #666'
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {/* Urgent & Delete */}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {!t.completed && (
                          <button
                            onClick={() => toggleUrgent(activeList.id, t.id)}
                            style={{
                              flex: 1,
                              backgroundColor: t.urgent ? '#FF6B6B' : 'rgba(255,59,48,0.2)',
                              color: t.urgent ? '#000' : '#FF8A80',
                              padding: '11px',
                              borderRadius: '10px',
                              fontSize: '16px',
                              fontWeight: 'bold',
                              border: 'none',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <AlertTriangle size={18} />
                            {t.urgent ? 'Unmark Urgent' : 'Mark Urgent'}
                          </button>
                        )}
                        <button
                          onClick={() => deleteTask(activeList.id, t.id)}
                          style={{
                            flex: t.completed ? 1 : 'none',
                            backgroundColor: 'rgba(255,59,48,0.15)',
                            border: '1px solid #FF3B30',
                            color: '#FF6B6B',
                            padding: '11px 16px',
                            borderRadius: '10px',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Trash2 size={18} /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Add Task Box */}
        <div
          style={{
            backgroundColor: '#1A1A1A',
            padding: '12px',
            borderRadius: '16px',
            border: '2px solid #3A3A3A'
          }}
        >
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask(activeList.id)}
              placeholder="Add a task..."
              style={{
                flex: 1,
                minWidth: 0,
                backgroundColor: '#262626',
                color: '#FFF',
                fontSize: '19px',
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid #444',
                outline: 'none'
              }}
            />
            <button
              onClick={() => toggleDictation('newTask', setNewTaskText)}
              style={{
                width: '56px',
                height: '56px',
                backgroundColor: listeningTarget === 'newTask' ? '#FF9500' : '#262626',
                borderRadius: '12px',
                border: '1px solid #FF9500',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexShrink: 0
              }}
            >
              <Mic size={24} color={listeningTarget === 'newTask' ? '#000' : '#FF9500'} />
            </button>
          </div>
          <button
            onClick={() => addTask(activeList.id)}
            style={{
              width: '100%',
              backgroundColor: '#FF9500',
              color: '#000',
              padding: '14px',
              borderRadius: '12px',
              fontSize: '19px',
              fontWeight: 'bold',
              border: 'none',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Plus size={22} /> Add Task
          </button>
        </div>
      </div>
    );
  }

  const activeLists = lists.filter((l) => !l.archivedAt);
  const archivedLists = lists.filter((l) => l.archivedAt);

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
          marginBottom: '16px'
        }}
      >
        <Home size={22} /> Dashboard
      </button>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
        <button
          onClick={() => setView('active')}
          style={{
            flex: 1,
            backgroundColor: view === 'active' ? '#FF9500' : '#222',
            color: view === 'active' ? '#000' : '#FFF',
            padding: '15px',
            borderRadius: '14px',
            fontSize: '19px',
            fontWeight: 'bold',
            border: 'none'
          }}
        >
          Active ({activeLists.length})
        </button>
        <button
          onClick={() => setView('history')}
          style={{
            flex: 1,
            backgroundColor: view === 'history' ? '#FF9500' : '#222',
            color: view === 'history' ? '#000' : '#FFF',
            padding: '15px',
            borderRadius: '14px',
            fontSize: '19px',
            fontWeight: 'bold',
            border: 'none'
          }}
        >
          History ({archivedLists.length})
        </button>
      </div>

      {/* ACTIVE VIEW */}
      {view === 'active' && (
        <>
          <div
            style={{
              backgroundColor: '#161616',
              border: '2px solid #FF9500',
              borderRadius: '18px',
              padding: '16px',
              marginBottom: '18px'
            }}
          >
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && createList()}
                placeholder="New checklist name..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  backgroundColor: '#262626',
                  color: '#FFF',
                  fontSize: '20px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #555',
                  outline: 'none'
                }}
              />
              <button
                onClick={() => toggleDictation('listTitle', setNewListTitle)}
                style={{
                  width: '58px',
                  height: '58px',
                  backgroundColor: listeningTarget === 'listTitle' ? '#FF9500' : '#262626',
                  borderRadius: '12px',
                  border: '1px solid #FF9500',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexShrink: 0
                }}
              >
                <Mic size={24} color={listeningTarget === 'listTitle' ? '#000' : '#FF9500'} />
              </button>
            </div>
            <button
              onClick={createList}
              style={{
                width: '100%',
                backgroundColor: '#FF9500',
                color: '#000',
                padding: '15px',
                borderRadius: '12px',
                fontSize: '20px',
                fontWeight: 'bold',
                border: 'none',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Plus size={24} /> Create New Checklist
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
            {activeLists.length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center', fontSize: '18px', marginTop: '12px' }}>
                No active lists.
              </p>
            ) : (
              activeLists.map((list) => {
                const total = list.tasks.length;
                const completed = list.tasks.filter((t) => t.completed).length;
                const urgentOpen = list.tasks.filter((t) => t.urgent && !t.completed).length;
                const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

                return (
                  <button
                    key={list.id}
                    onClick={() => openList(list.id)}
                    style={{
                      backgroundColor: '#1B1B1B',
                      border: list.completedAllAt ? '2px solid #22C55E' : '2px solid #3A3A3A',
                      borderRadius: '16px',
                      padding: '18px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%'
                      }}
                    >
                      <span style={{ color: '#FFF', fontSize: '22px', fontWeight: 'bold' }}>
                        {list.title}
                      </span>
                      <ArrowLeft size={24} color="#FF9500" style={{ transform: 'rotate(180deg)' }} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                        fontSize: '15px',
                        color: '#BBB'
                      }}
                    >
                      <span>
                        {completed} / {total} completed
                      </span>
                      {urgentOpen > 0 && (
                        <span
                          style={{
                            backgroundColor: 'rgba(255,59,48,0.2)',
                            color: '#FF6B6B',
                            padding: '2px 8px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: 'bold'
                          }}
                        >
                          {urgentOpen} Urgent
                        </span>
                      )}
                    </div>

                    {total > 0 && (
                      <div
                        style={{
                          width: '100%',
                          height: '6px',
                          backgroundColor: '#2C2C2C',
                          borderRadius: '999px',
                          overflow: 'hidden'
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            backgroundColor: pct === 100 ? '#22C55E' : '#FF9500'
                          }}
                        />
                      </div>
                    )}

                    {list.completedAllAt && (
                      <div style={{ color: '#86EFAC', fontSize: '13px', fontWeight: 'bold' }}>
                        All done: {list.completedAllAt}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </>
      )}

      {/* HISTORY VIEW */}
      {view === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
          {archivedLists.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', fontSize: '18px' }}>No archived lists.</p>
          ) : (
            archivedLists.map((list) => {
              const isExpanded = Boolean(expandedHistory[list.id]);
              const doneCount = list.tasks.filter((t) => t.completed).length;

              return (
                <div
                  key={list.id}
                  style={{
                    backgroundColor: '#1B1B1B',
                    border: '2px solid #3A3A3A',
                    borderRadius: '16px',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    onClick={() =>
                      setExpandedHistory((prev) => ({ ...prev, [list.id]: !prev[list.id] }))
                    }
                    style={{
                      padding: '18px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <div>
                      <div style={{ color: '#FFF', fontSize: '21px', fontWeight: 'bold', marginBottom: '4px' }}>
                        {list.title}
                      </div>
                      <div style={{ color: '#999', fontSize: '14px' }}>
                        Saved: {list.archivedAt} • {doneCount}/{list.tasks.length} done
                      </div>
                      {list.completedAllAt && (
                        <div style={{ color: '#86EFAC', fontSize: '14px', marginTop: '4px', fontWeight: 'bold' }}>
                          All done: {list.completedAllAt}
                        </div>
                      )}
                    </div>
                    {isExpanded ? <ChevronUp size={26} color="#FFF" /> : <ChevronDown size={26} color="#FFF" />}
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        padding: '16px',
                        borderTop: '1px solid #333',
                        backgroundColor: '#131313'
                      }}
                    >
                      <div
                        style={{
                          marginBottom: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        {list.tasks.length === 0 ? (
                          <div style={{ color: '#777', fontSize: '15px' }}>Empty list.</div>
                        ) : (
                          list.tasks.map((t) => (
                            <div
                              key={t.id}
                              style={{
                                display: 'flex',
                                gap: '10px',
                                alignItems: 'flex-start',
                                fontSize: '17px'
                              }}
                            >
                              <div style={{ marginTop: '3px', flexShrink: 0 }}>
                                {t.completed ? (
                                  <Check size={18} color="#22C55E" />
                                ) : t.urgent ? (
                                  <AlertTriangle size={18} color="#FF3B30" />
                                ) : (
                                  <Circle size={18} color="#666" />
                                )}
                              </div>
                              <div>
                                <div
                                  style={{
                                    textDecoration: t.completed ? 'line-through' : 'none',
                                    color: t.completed ? '#AAA' : '#FFF'
                                  }}
                                >
                                  {t.text}
                                </div>
                                {t.completed && t.completedAt && (
                                  <div style={{ fontSize: '13px', color: '#86EFAC', marginTop: '2px' }}>
                                    Done: {t.completedAt}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => restoreList(list.id)}
                          style={{
                            flex: 1,
                            backgroundColor: 'transparent',
                            border: '2px solid #FF9500',
                            color: '#FF9500',
                            padding: '12px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <RotateCcw size={18} /> Restore
                        </button>
                        <button
                          onClick={() => purgeList(list.id)}
                          style={{
                            flex: 1,
                            backgroundColor: 'rgba(255,59,48,0.18)',
                            border: '2px solid #FF3B30',
                            color: '#FF6B6B',
                            padding: '12px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Trash2 size={18} /> Purge
                        </button>
                      </div>

                      <button
                        onClick={() => exportList(list)}
                        style={{
                          width: '100%',
                          marginTop: '10px',
                          backgroundColor: '#1E3A8A',
                          color: '#FFF',
                          padding: '13px',
                          borderRadius: '12px',
                          fontSize: '17px',
                          fontWeight: 'bold',
                          border: 'none',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <Share2 size={20} /> Export List
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
