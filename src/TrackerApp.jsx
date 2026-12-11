import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, CloudUpload, Database, Dumbbell, Flame, History, Play, Plus, ShieldCheck, Trash2, X } from 'lucide-react'
import { supabase } from './supabase'
import './tracker.css'
import './polish.css'
import './modal.css'
import './history.css'
import './theme.css'
import './qa-fixes.css'
import './motion.css'
import './framer-overrides.css'
import './rest-timer.css'
import './exercise-catalog.css'

const starterRoutines = [
  { id: 'push', name: 'Push', day: 'Monday', exercises: [{ id: 'bench', name: 'Barbell Bench Press', sets: 3, reps: 8, weight: 60 }, { id: 'incline', name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 24 }, { id: 'press', name: 'Shoulder Press', sets: 3, reps: 10, weight: 20 }] },
  { id: 'pull', name: 'Pull', day: 'Wednesday', exercises: [{ id: 'row', name: 'Barbell Row', sets: 3, reps: 8, weight: 50 }, { id: 'pulldown', name: 'Lat Pulldown', sets: 3, reps: 10, weight: 45 }] },
]
const starterExercises = [
  { id: 'bench', name: 'Barbell Bench Press', muscleGroup: 'Chest', custom: false },
  { id: 'incline', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', custom: false },
  { id: 'press', name: 'Shoulder Press', muscleGroup: 'Shoulders', custom: false },
  { id: 'row', name: 'Barbell Row', muscleGroup: 'Back', custom: false },
  { id: 'pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', custom: false },
]
const daysAgo = days => { const date = new Date(); date.setDate(date.getDate() - days); date.setHours(18, 0, 0, 0); return date.toISOString() }
const completedAfter = (days, minutes) => new Date(new Date(daysAgo(days)).getTime() + minutes * 60_000).toISOString()
const demoSessions = [
  { id: 'demo-push-1', routineId: 'push', name: 'Push', startedAt: daysAgo(6), completedAt: completedAfter(6, 52), notes: 'Felt smooth. Kept two reps in reserve on bench.', sets: [
    { id: 'dp11', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 1, weight: 35, reps: 8, done: true }, { id: 'dp12', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 2, weight: 37.5, reps: 8, done: true }, { id: 'dp13', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 3, weight: 40, reps: 6, done: true },
    { id: 'dp14', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 1, weight: 16, reps: 10, done: true }, { id: 'dp15', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 2, weight: 16, reps: 10, done: true }, { id: 'dp16', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 3, weight: 18, reps: 8, done: true },
    { id: 'dp17', exerciseId: 'press', exercise: 'Shoulder Press', set: 1, weight: 14, reps: 10, done: true }, { id: 'dp18', exerciseId: 'press', exercise: 'Shoulder Press', set: 2, weight: 14, reps: 10, done: true }, { id: 'dp19', exerciseId: 'press', exercise: 'Shoulder Press', set: 3, weight: 16, reps: 8, done: true },
  ] },
  { id: 'demo-pull-1', routineId: 'pull', name: 'Pull', startedAt: daysAgo(5), completedAt: completedAfter(5, 46), notes: 'Good tempo on rows.', sets: [
    { id: 'dl11', exerciseId: 'row', exercise: 'Barbell Row', set: 1, weight: 42.5, reps: 8, done: true }, { id: 'dl12', exerciseId: 'row', exercise: 'Barbell Row', set: 2, weight: 45, reps: 8, done: true }, { id: 'dl13', exerciseId: 'row', exercise: 'Barbell Row', set: 3, weight: 45, reps: 8, done: true },
    { id: 'dl14', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 1, weight: 38, reps: 10, done: true }, { id: 'dl15', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 2, weight: 42, reps: 10, done: true }, { id: 'dl16', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 3, weight: 42, reps: 9, done: true },
  ] },
  { id: 'demo-push-2', routineId: 'push', name: 'Push', startedAt: daysAgo(3), completedAt: completedAfter(3, 55), notes: 'Bench moved well. Added weight for the top set.', sets: [
    { id: 'dp21', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 1, weight: 37.5, reps: 8, done: true }, { id: 'dp22', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 2, weight: 40, reps: 8, done: true }, { id: 'dp23', exerciseId: 'bench', exercise: 'Barbell Bench Press', set: 3, weight: 42.5, reps: 5, done: true },
    { id: 'dp24', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 1, weight: 18, reps: 10, done: true }, { id: 'dp25', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 2, weight: 18, reps: 9, done: true }, { id: 'dp26', exerciseId: 'incline', exercise: 'Incline Dumbbell Press', set: 3, weight: 18, reps: 8, done: true },
    { id: 'dp27', exerciseId: 'press', exercise: 'Shoulder Press', set: 1, weight: 16, reps: 10, done: true }, { id: 'dp28', exerciseId: 'press', exercise: 'Shoulder Press', set: 2, weight: 16, reps: 9, done: true }, { id: 'dp29', exerciseId: 'press', exercise: 'Shoulder Press', set: 3, weight: 16, reps: 8, done: true },
  ] },
  { id: 'demo-pull-2', routineId: 'pull', name: 'Pull', startedAt: daysAgo(1), completedAt: completedAfter(1, 49), notes: 'Strong session. Next time aim for 50 kg on rows.', sets: [
    { id: 'dl21', exerciseId: 'row', exercise: 'Barbell Row', set: 1, weight: 45, reps: 8, done: true }, { id: 'dl22', exerciseId: 'row', exercise: 'Barbell Row', set: 2, weight: 47.5, reps: 8, done: true }, { id: 'dl23', exerciseId: 'row', exercise: 'Barbell Row', set: 3, weight: 47.5, reps: 7, done: true },
    { id: 'dl24', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 1, weight: 42, reps: 10, done: true }, { id: 'dl25', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 2, weight: 45, reps: 9, done: true }, { id: 'dl26', exerciseId: 'pulldown', exercise: 'Lat Pulldown', set: 3, weight: 45, reps: 8, done: true },
  ] },
]
const uid = () => crypto.randomUUID()
const normalizedName = value => value.trim().toLowerCase().replace(/\s+/g, ' ')
const exerciseIdFor = (exercise, catalog) => exercise.exerciseId || catalog.find(item => normalizedName(item.name) === normalizedName(exercise.name || exercise.exercise || ''))?.id || exercise.id
const mapRoutineExercises = (routines, catalog) => routines.map(routine => ({ ...routine, exercises: routine.exercises.map(exercise => ({ ...exercise, exerciseId: exerciseIdFor(exercise, catalog) })) }))
const mapSessionExercises = (sessions, catalog) => sessions.map(session => ({ ...session, sets: session.sets.map(set => ({ ...set, exerciseId: exerciseIdFor(set, catalog) })) }))
const fmtDate = date => new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(date))
const volume = session => session?.sets?.filter(s => s.done).reduce((total, s) => total + Number(s.weight || 0) * Number(s.reps || 0), 0) || 0
const e1rm = set => Number(set.weight || 0) * (1 + Number(set.reps || 0) / 30)

export default function TrackerApp() {
  const [exercises, setExercises] = useState(() => JSON.parse(localStorage.getItem('rw-exercises') || 'null') || starterExercises)
  const [routines, setRoutines] = useState(() => mapRoutineExercises(JSON.parse(localStorage.getItem('rw-routines') || 'null') || starterRoutines, JSON.parse(localStorage.getItem('rw-exercises') || 'null') || starterExercises))
  const [sessions, setSessions] = useState(() => {
    const stored = localStorage.getItem('rw-sessions')
    const catalog = JSON.parse(localStorage.getItem('rw-exercises') || 'null') || starterExercises
    return mapSessionExercises(stored === null ? demoSessions : JSON.parse(stored), catalog)
  })
  const [tab, setTab] = useState('routines'); const [editor, setEditor] = useState(null); const [backupOpen, setBackupOpen] = useState(false); const [active, setActive] = useState(null); const [draft, setDraft] = useState(() => JSON.parse(localStorage.getItem('rw-active-workout') || 'null')); const [ready, setReady] = useState(false); const [cloudState, setCloudState] = useState({ status: 'checking', message: 'Checking cloud backup…' })
  const applyCloudState = useCallback(saved => {
    const catalog = saved.exercises || []
    setExercises(catalog)
    setRoutines(mapRoutineExercises(saved.routines || [], catalog))
    setSessions(mapSessionExercises(saved.sessions || [], catalog))
    setDraft(saved.active_workout || null)
    if (saved.active_workout) localStorage.setItem('rw-active-workout', JSON.stringify(saved.active_workout)); else localStorage.removeItem('rw-active-workout')
  }, [])
  const getCloudSession = useCallback(async () => {
    if (!supabase) throw new Error('Supabase is not configured in this app yet.')
    const { data: { session: existing } } = await supabase.auth.getSession()
    if (existing) return existing
    const result = await supabase.auth.signInAnonymously()
    if (result.error || !result.data.session) throw new Error('Enable Anonymous sign-ins in Supabase Authentication → Providers, then try again.')
    return result.data.session
  }, [])
  const restoreFromSupabase = useCallback(async () => {
    const session = await getCloudSession()
    const { data: saved, error } = await supabase.from('app_state').select('routines,sessions,exercises,active_workout,updated_at').eq('user_id', session.user.id).maybeSingle()
    if (error) throw error
    if (!saved) throw new Error('No cloud backup exists for this device yet. Back up local data first.')
    applyCloudState(saved)
    setCloudState({ status: 'synced', message: `Loaded from Supabase${saved.updated_at ? ` · ${new Date(saved.updated_at).toLocaleString()}` : ''}` })
    return { routines: saved.routines?.length || 0, workouts: saved.sessions?.length || 0, exercises: saved.exercises?.length || 0 }
  }, [applyCloudState, getCloudSession])
  useEffect(() => {
    if (!supabase) { setCloudState({ status: 'local', message: 'Cloud is not configured' }); setReady(true); return }
    let cancelled = false
    const hydrate = async () => {
      try {
        const session = await getCloudSession()
        const { data: saved, error } = await supabase.from('app_state').select('routines,sessions,exercises,active_workout,updated_at').eq('user_id', session.user.id).maybeSingle()
        if (error) throw error
        if (!cancelled && saved) { applyCloudState(saved); setCloudState({ status: 'synced', message: `Loaded from Supabase${saved.updated_at ? ` · ${new Date(saved.updated_at).toLocaleString()}` : ''}` }) }
        if (!cancelled && !saved) setCloudState({ status: 'local', message: 'No cloud backup yet — showing this device’s local data' })
      } catch (error) { if (!cancelled) setCloudState({ status: 'error', message: error.message || 'Could not reach Supabase' }) } finally { if (!cancelled) setReady(true) }
    }
    hydrate()
    return () => { cancelled = true }
  }, [applyCloudState, getCloudSession])
  useEffect(() => { if (!ready) return; localStorage.setItem('rw-exercises', JSON.stringify(exercises)); localStorage.setItem('rw-routines', JSON.stringify(routines)); localStorage.setItem('rw-sessions', JSON.stringify(sessions)); supabase?.from('app_state').upsert({ exercises, routines, sessions, active_workout: draft, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }) }, [exercises, routines, sessions, draft, ready])
  useEffect(() => { if (!ready || !supabase || !exercises.length) return; supabase.from('exercises').upsert(exercises.map(exercise => ({ id: exercise.id, name: exercise.name, normalized_name: normalizedName(exercise.name), muscle_group: exercise.muscleGroup, is_custom: exercise.custom })), { onConflict: 'user_id,id' }) }, [exercises, ready])
  const saveRoutine = routine => { setRoutines(items => items.some(item => item.id === routine.id) ? items.map(item => item.id === routine.id ? routine : item) : [...items, routine]); setEditor(null) }
  const createCustomExercise = name => { const cleanName = name.trim(); const existing = exercises.find(item => normalizedName(item.name) === normalizedName(cleanName)); if (existing) return existing; const exercise = { id: uid(), name: cleanName, muscleGroup: 'Custom', custom: true }; setExercises(items => [...items, exercise]); return exercise }
  const backupToSupabase = async () => {
    if (!supabase) throw new Error('Supabase is not configured in this app yet.')
    const session = await getCloudSession()
    const state = { user_id: session.user.id, exercises, routines, sessions, active_workout: draft, updated_at: new Date().toISOString() }
    const { error: stateError } = await supabase.from('app_state').upsert(state, { onConflict: 'user_id' })
    if (stateError) throw stateError
    if (exercises.length) {
      const { error: catalogError } = await supabase.from('exercises').upsert(exercises.map(exercise => ({ user_id: session.user.id, id: exercise.id, name: exercise.name, normalized_name: normalizedName(exercise.name), muscle_group: exercise.muscleGroup, is_custom: exercise.custom })), { onConflict: 'user_id,id' })
      if (catalogError) throw catalogError
    }
    setCloudState({ status: 'synced', message: `Backed up to Supabase · ${new Date().toLocaleString()}` })
    return { routines: routines.length, workouts: sessions.length, exercises: exercises.length, hasDraft: Boolean(draft) }
  }
  const persistDraft = useCallback(workout => { setDraft(workout); localStorage.setItem('rw-active-workout', JSON.stringify(workout)) }, [])
  const startWorkout = routine => { const workout = makeSession(routine); persistDraft(workout); setActive(workout) }
  const discardDraft = () => { setDraft(null); setActive(null); localStorage.removeItem('rw-active-workout') }
  const finishWorkout = workout => { setSessions(list => list.some(item => item.id === workout.id) ? list.map(item => item.id === workout.id ? workout : item) : [workout, ...list]); discardDraft() }
  if (editor) return <RoutineEditor initial={editor === 'new' ? null : editor} exercises={exercises} onCreateExercise={createCustomExercise} onSave={saveRoutine} onClose={() => setEditor(null)}/>
  if (backupOpen) return <CloudBackup routines={routines} sessions={sessions} exercises={exercises} draft={draft} cloudState={cloudState} onBack={() => setBackupOpen(false)} onBackup={backupToSupabase} onRestore={restoreFromSupabase}/>
  if (active) return <LiveWorkout session={active} sessions={sessions} onSave={finishWorkout} onDraftChange={persistDraft} onClose={discardDraft}/>
  return <ConfirmGuard><Shell tab={tab} setTab={setTab} onOpenBackup={() => setBackupOpen(true)}>{tab === 'routines' && <Routines routines={routines} sessions={sessions} draft={draft} onResume={() => setActive(draft)} onStart={startWorkout} onEdit={setEditor} onDelete={id => setRoutines(items => items.filter(item => item.id !== id))}/>} {tab === 'history' && <SessionHistory sessions={sessions} onOpen={setActive} onDelete={id => setSessions(items => items.filter(item => item.id !== id))}/>} {tab === 'progress' && <Progress sessions={sessions}/>}</Shell></ConfirmGuard>
}

function ConfirmGuard({ children }) {
  const [pending, setPending] = useState(null)
  const bypass = useRef(false)
  const intercept = event => {
    if (bypass.current) return
    const button = event.target.closest('button')
    if (!button) return
    const isDelete = button.classList.contains('danger')
    const isClose = button.textContent.trim().toLowerCase().includes('close')
    if (!isDelete && !isClose) return
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation()
    setPending({ button, title: isDelete ? 'Delete this workout?' : 'Discard workout?', message: isDelete ? 'This will permanently remove it from your tracker.' : 'Your unfinished workout will not be saved.', confirm: isDelete ? 'Delete' : 'Discard' })
  }
  useEffect(() => {
    document.addEventListener('click', intercept, true)
    return () => document.removeEventListener('click', intercept, true)
  }, [])
  const approve = () => {
    const button = pending.button
    setPending(null)
    bypass.current = true
    button.click()
    bypass.current = false
  }
  return <div>{children}{pending && <div className="modal-scrim" role="presentation"><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><div className="modal-icon"><Trash2 size={22}/></div><h2 id="confirm-title">{pending.title}</h2><p>{pending.message}</p><div><button className="modal-cancel" onClick={() => setPending(null)}>Keep it</button><button className="modal-delete" onClick={approve}>{pending.confirm}</button></div></section></div>}</div>
}

function Shell({ children, tab, setTab, onOpenBackup }) { const items = [['routines', CalendarDays, 'Routines'], ['history', History, 'History'], ['progress', BarChart3, 'Progress']]; return <div className="tracker"><header><div className="logo"><Dumbbell size={18}/> repwise</div><button className="cloud" onClick={onOpenBackup}><CloudUpload size={15}/> Back up</button></header><main><AnimatePresence mode="wait" initial={false}><motion.div className="screen" key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div></AnimatePresence></main><nav>{items.map(([id, Icon, label]) => <button className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}><Icon size={20}/><span>{label}</span></button>)}</nav></div> }

function CloudBackup({ routines, sessions, exercises, draft, cloudState, onBack, onBackup, onRestore }) {
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const runBackup = async () => {
    setStatus('saving'); setError('')
    try { setResult(await onBackup()); setStatus('done') } catch (reason) { setError(reason.message || 'Your backup could not be completed.'); setStatus('error') }
  }
  const reload = async () => { setStatus('restoring'); setError(''); try { setResult(await onRestore()); setStatus('restored') } catch (reason) { setError(reason.message || 'Could not load your cloud backup.'); setStatus('error') } }
  return <div className="backup-page"><button className="back" onClick={onBack}><ChevronLeft/> Back</button><div className="backup-hero"><div className="backup-icon"><CloudUpload size={28}/></div><p>DEVICE BACKUP</p><h1>Copy your local data to Supabase.</h1><span>Your workouts stay on this phone while a cloud copy is created.</span></div><section className={`cloud-status ${cloudState.status}`}><ShieldCheck size={18}/><div><b>{cloudState.status === 'synced' ? 'Supabase connected' : cloudState.status === 'checking' ? 'Checking cloud connection' : 'Using local data'}</b><span>{cloudState.message}</span></div></section><section className="backup-summary"><div><Database size={18}/><span><b>{routines.length}</b> routines</span></div><div><History size={18}/><span><b>{sessions.length}</b> completed workouts</span></div><div><Dumbbell size={18}/><span><b>{exercises.length}</b> exercises</span></div>{draft && <div><Clock3 size={18}/><span><b>1</b> active workout</span></div>}</section>{status === 'done' || status === 'restored' ? <section className="backup-success"><ShieldCheck size={24}/><div><b>{status === 'done' ? 'Backup complete' : 'Loaded from Supabase'}</b><p>{result.workouts} workouts and {result.exercises} exercises {status === 'done' ? 'were copied to Supabase. Your phone data was not removed.' : 'were restored from the cloud record for this device.'}</p></div></section> : <><section className="backup-note"><b>Before you continue</b><p>This copies this device’s local data to your Supabase record and replaces any cloud copy for this anonymous device. Nothing is deleted from your phone.</p><p>Anonymous access is device-specific. For true recovery on another phone or after clearing browser data, the app will need a personal sign-in or recovery-code feature.</p></section><button className="outline reload-cloud" disabled={status === 'restoring'} onClick={reload}><Database size={17}/>{status === 'restoring' ? 'Loading cloud backup…' : 'Reload from Supabase'}</button>{confirming ? <section className="backup-confirm"><b>Ready to create the cloud backup?</b><p>Check that you have run the Supabase migration and enabled Anonymous sign-ins.</p><div><button className="modal-cancel" onClick={() => setConfirming(false)}>Not yet</button><button className="create" disabled={status === 'saving'} onClick={runBackup}>{status === 'saving' ? 'Backing up…' : 'Back up now'}</button></div>{error && <p className="backup-error">{error}</p>}</section> : <button className="create bottom" onClick={() => setConfirming(true)}><CloudUpload size={18}/> Back up local data</button>}{status === 'error' && !confirming && <p className="backup-error">{error}</p>}</>}</div>
}

function Routines({ routines, sessions, draft, onResume, onStart, onEdit, onDelete }) {
  return <><div className="page-head"><div><p>YOUR PROGRAM</p><h1>Routines</h1><span>Build once. Log whenever.</span></div><button className="round" onClick={() => onEdit('new')}><Plus/></button></div>{draft && <section className="resume-card"><div><small>WORKOUT IN PROGRESS</small><h2>{draft.name}</h2><p>{draft.sets.filter(set => set.done).length}/{draft.sets.length} sets completed · Started {fmtDate(draft.startedAt)}</p></div><button className="resume-button" onClick={onResume}><Play size={17} fill="currentColor"/> Resume workout</button></section>}<button className="create" onClick={() => onEdit('new')}><Plus size={18}/> Create routine</button><div className="stack">{routines.map(routine => <article className="routine-card" key={routine.id}><div className="routine-card__top"><div><small>{routine.day}</small><h2>{routine.name}</h2><p>{routine.exercises.length} exercises · {routine.exercises.reduce((sum, ex) => sum + Number(ex.sets), 0)} working sets</p></div><div className="card-actions"><button onClick={() => onEdit(routine)}>Edit</button><button className="danger" onClick={() => onDelete(routine.id)}><Trash2 size={16}/></button></div></div>{lastRoutineSession(sessions, routine.id) && <div className="last"><Clock3 size={14}/> Last: {fmtDate(lastRoutineSession(sessions, routine.id).completedAt)}</div>}<button className="primary" onClick={() => onStart(routine)}><Play size={17} fill="currentColor"/> Start workout</button></article>)}</div></>
}

function RoutineEditor({ initial, exercises, onCreateExercise, onSave, onClose }) {
  const [routine, setRoutine] = useState(() => initial ? { ...structuredClone(initial), exercises: initial.exercises.map(exercise => ({ ...exercise, exerciseId: exercise.exerciseId || exercise.id })) } : { id: uid(), name: '', day: 'Any day', exercises: [{ id: uid(), exerciseId: '', name: '', sets: 3, reps: 8, weight: 0 }] })
  const update = (index, key, value) => setRoutine(current => ({ ...current, exercises: current.exercises.map((exercise, i) => i === index ? { ...exercise, [key]: ['sets', 'reps', 'weight'].includes(key) ? Number(value) : value } : exercise) }))
  const selectExercise = (index, exercise) => { update(index, 'exerciseId', exercise.id); update(index, 'name', exercise.name) }
  const valid = routine.name && routine.exercises.every(exercise => exercise.exerciseId && exercise.name)
  return <div className="form-page"><button className="back" onClick={onClose}><ChevronLeft/> Routines</button><h1>{initial ? 'Edit routine' : 'Create routine'}</h1><p>Choose from your exercise catalog or add a new custom exercise.</p><label>ROUTINE NAME<input value={routine.name} placeholder="e.g. Upper Body" onChange={event => setRoutine(current => ({ ...current, name: event.target.value }))}/></label><label>DAY<select value={routine.day} onChange={event => setRoutine(current => ({ ...current, day: event.target.value }))}>{['Any day', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => <option key={day}>{day}</option>)}</select></label><h2>Exercises</h2>{routine.exercises.map((exercise, index) => <ExercisePicker key={exercise.id} exercise={exercise} index={index} catalog={exercises} onSelect={selectExercise} onCreate={onCreateExercise} onUpdate={update} onRemove={() => setRoutine(current => ({ ...current, exercises: current.exercises.filter((_, i) => i !== index) }))} canRemove={routine.exercises.length > 1}/>) }<button className="outline" onClick={() => setRoutine(current => ({ ...current, exercises: [...current.exercises, { id: uid(), exerciseId: '', name: '', sets: 3, reps: 8, weight: 0 }] }))}><Plus size={17}/> Add exercise</button><button disabled={!valid} className="create bottom" onClick={() => onSave(routine)}><Check size={18}/> Save routine</button></div>
}

function ExercisePicker({ exercise, index, catalog, onSelect, onCreate, onUpdate, onRemove, canRemove }) {
  const [customName, setCustomName] = useState('')
  const addCustom = () => { if (!customName.trim()) return; const created = onCreate(customName); onSelect(index, created); setCustomName('') }
  return <section className="exercise-form"><div><b>Exercise {index + 1}</b>{canRemove && <button className="danger plain" onClick={onRemove}><Trash2 size={17}/></button>}</div><label className="exercise-label">EXERCISE<select value={exercise.exerciseId || ''} onChange={event => { const selected = catalog.find(item => item.id === event.target.value); if (selected) onSelect(index, selected) }}><option value="">Select an exercise</option>{catalog.map(item => <option value={item.id} key={item.id}>{item.name}{item.custom ? ' · custom' : ''}</option>)}</select></label><div className="custom-exercise"><input value={customName} placeholder="New custom exercise" onChange={event => setCustomName(event.target.value)}/><button type="button" onClick={addCustom} disabled={!customName.trim()}>Add</button></div><div className="fields"><label>SETS<input type="number" value={exercise.sets} onChange={event => onUpdate(index, 'sets', event.target.value)}/></label><label>REPS<input type="number" value={exercise.reps} onChange={event => onUpdate(index, 'reps', event.target.value)}/></label><label>KG<input type="number" value={exercise.weight} onChange={event => onUpdate(index, 'weight', event.target.value)}/></label></div></section>
}

function makeSession(routine) { return { id: uid(), routineId: routine.id, name: routine.name, startedAt: new Date().toISOString(), completedAt: null, notes: '', sets: routine.exercises.flatMap(exercise => Array.from({ length: exercise.sets }, (_, index) => ({ id: uid(), exerciseId: exercise.exerciseId || exercise.id, exercise: exercise.name, set: index + 1, weight: exercise.weight, reps: exercise.reps, done: false }))) } }

function LiveWorkout({ session: initial, sessions, onSave, onDraftChange, onClose }) {
  const [session, setSession] = useState(initial)
  const [now, setNow] = useState(Date.now())
  const [restEndsAt, setRestEndsAt] = useState(initial.restEndsAt || null)
  const audioContext = useRef(null)
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(timer) }, [])
  useEffect(() => { onDraftChange({ ...session, restEndsAt }) }, [session, restEndsAt, onDraftChange])
  useEffect(() => {
    if (!restEndsAt || now < restEndsAt) return
    setRestEndsAt(null)
    navigator.vibrate?.([180, 80, 180])
    const context = audioContext.current
    if (context) { const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.frequency.setValueAtTime(880, context.currentTime); gain.gain.setValueAtTime(0.06, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.55); oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.55) }
  }, [now, restEndsAt])
  const elapsed = Math.max(0, Math.round((now - new Date(session.startedAt).getTime()) / 1000))
  const restRemaining = restEndsAt ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : 0
  const prepareSound = () => { const AudioContext = window.AudioContext || window.webkitAudioContext; if (!AudioContext) return; audioContext.current ??= new AudioContext(); audioContext.current.resume?.() }
  const updateSet = (id, field, value) => setSession(current => ({ ...current, sets: current.sets.map(set => set.id === id ? { ...set, [field]: field === 'done' ? !set.done : Number(value) } : set) }))
  const complete = id => { prepareSound(); updateSet(id, 'done'); setRestEndsAt(Date.now() + 90_000) }
  const grouped = [...new Map(session.sets.map(item => [item.exerciseId, item])).values()]
  const done = session.sets.filter(set => set.done).length
  return <div className="live"><div className="live-head"><CloseWorkout onDiscard={onClose}/><div><small>WORKOUT IN PROGRESS</small><h1>{session.name}</h1><p>{fmtTime(elapsed)} · {done}/{session.sets.length} sets</p></div></div>{restRemaining > 0 && <FloatingRestTimer seconds={restRemaining} onSkip={() => setRestEndsAt(null)} onAdd={() => setRestEndsAt(current => Math.max(current || Date.now(), Date.now()) + 30_000)}/>} {grouped.map(exercise => <ExerciseLogger key={exercise.exerciseId} exercise={exercise} session={session} history={sessions} update={updateSet} complete={complete} setSession={setSession}/>) }<label className="notes">SESSION NOTES<textarea value={session.notes} placeholder="How did it feel?" onChange={event => setSession(current => ({ ...current, notes: event.target.value }))}/></label><button className="create bottom" onClick={() => onSave({ ...session, restEndsAt: null, completedAt: new Date().toISOString() })}><Check size={18}/> Finish & save workout</button></div>
}

function FloatingRestTimer({ seconds, onSkip, onAdd }) {
  return <motion.aside className="floating-rest" initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.96 }}><div><small>REST TIMER</small><b>{fmtTime(seconds)}</b></div><button className="rest-add" onClick={onAdd}>+30s</button><button className="rest-skip" onClick={onSkip}>Skip</button></motion.aside>
}

function CloseWorkout({ onDiscard }) {
  const [open, setOpen] = useState(false)
  const dismiss = () => setOpen(false)
  return <><button className="back exit-workout" onClick={() => setOpen(true)}><X/> Exit</button>{createPortal(<AnimatePresence>{open && <motion.div className="modal-scrim" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}><motion.section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="discard-title" initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ type: 'spring', stiffness: 360, damping: 28 }}><div className="modal-icon"><X size={22}/></div><h2 id="discard-title">Discard workout?</h2><p>Your unfinished workout and any changes made in it will not be saved.</p><div><button className="modal-cancel" onClick={dismiss}>Keep working</button><button className="modal-delete" onClick={onDiscard}>Discard</button></div></motion.section></motion.div>}</AnimatePresence>, document.body)}</>
}

function ExerciseLogger({ exercise, session, history, update, complete, setSession }) { const sets = session.sets.filter(item => item.exerciseId === exercise.exerciseId); const previous = previousFor(history, exercise.exerciseId); return <section className="logger"><h2>{exercise.exercise}</h2>{previous && <p className="previous">Previous: <b>{previous.weight} kg × {previous.reps}</b></p>}<div className="set-grid headings"><span>SET</span><span>KG</span><span>REPS</span><span/></div>{sets.map(set => <div className={`set-grid ${set.done ? 'complete' : ''}`} key={set.id}><span>{set.set}</span><input type="number" value={set.weight} onChange={e => update(set.id, 'weight', e.target.value)}/><input type="number" value={set.reps} onChange={e => update(set.id, 'reps', e.target.value)}/><button onClick={() => complete(set.id)}>{set.done && <Check size={18}/>}</button></div>)}<div className="logger-actions"><button onClick={() => setSession(s => ({ ...s, sets: [...s.sets, { ...sets.at(-1), id: uid(), set: sets.length + 1, done: false }] }))}><Plus size={15}/> Add set</button><button className="danger" onClick={() => sets.length > 1 && setSession(s => ({ ...s, sets: s.sets.filter(item => item.id !== sets.at(-1).id) }))}><Trash2 size={15}/> Remove last</button></div></section> }

function SessionHistory({ sessions, onDelete }) {
  const [viewing, setViewing] = useState(null)
  if (viewing) return <HistoryDetail session={viewing} onBack={() => setViewing(null)} />
  return <><div className="page-head"><div><p>PAST TRAINING</p><h1>History</h1><span>{sessions.length} completed workout{sessions.length === 1 ? '' : 's'}</span></div></div>{sessions.length === 0 ? <Empty icon={<History/>} title="No workouts yet" text="Finish your first workout and it will appear here."/> : <div className="stack">{sessions.map(session => <article className="history-card" key={session.id}><button className="history-open" onClick={() => setViewing(session)}><small>{fmtDate(session.completedAt || session.startedAt)}</small><h2>{session.name}</h2><p>{session.sets.filter(set => set.done).length} sets · {Math.round(volume(session)).toLocaleString()} kg volume</p><ChevronRight size={21}/></button><HistoryDelete session={session} onDelete={onDelete}/></article>)}</div>}</>
}

function HistoryDelete({ session, onDelete }) {
  const [open, setOpen] = useState(false)
  const remove = () => { setOpen(false); onDelete(session.id) }
  return <><button aria-label={`Delete ${session.name}`} className="history-delete plain" onClick={() => setOpen(true)}><Trash2 size={18}/></button>{createPortal(<AnimatePresence>{open && <motion.div className="modal-scrim" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}><motion.section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby={`delete-${session.id}`} initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ type: 'spring', stiffness: 360, damping: 28 }}><div className="modal-icon"><Trash2 size={22}/></div><h2 id={`delete-${session.id}`}>Delete workout?</h2><p>This will permanently remove {session.name} from your history.</p><div><button className="modal-cancel" onClick={() => setOpen(false)}>Keep workout</button><button className="modal-delete" onClick={remove}>Delete workout</button></div></motion.section></motion.div>}</AnimatePresence>, document.body)}</>
}

function HistoryDetail({ session, onBack }) {
  const exercises = [...new Map(session.sets.map(set => [set.exerciseId, set.exercise])).entries()]
  return <div className="history-detail"><button className="back" onClick={onBack}><ChevronLeft/> History</button><p>COMPLETED {fmtDate(session.completedAt || session.startedAt).toUpperCase()}</p><h1>{session.name}</h1><span>{fmtTime(Math.max(0, Math.round((new Date(session.completedAt || session.startedAt) - new Date(session.startedAt)) / 1000)))} · {Math.round(volume(session)).toLocaleString()} kg volume</span>{exercises.map(([exerciseId, exercise]) => <section className="history-exercise" key={exerciseId}><h2>{exercise}</h2><div className="history-set-head"><span>SET</span><span>KG</span><span>REPS</span><span>STATUS</span></div>{session.sets.filter(set => set.exerciseId === exerciseId).map(set => <div className="history-set" key={set.id}><span>{set.set}</span><span>{set.weight}</span><span>{set.reps}</span><span className={set.done ? 'logged' : 'skipped'}>{set.done ? 'Done' : 'Skipped'}</span></div>)}</section>)}{session.notes && <section className="history-note"><small>SESSION NOTES</small><p>{session.notes}</p></section>}</div>
}

function Progress({ sessions }) {
  const complete = sessions.filter(session => session.completedAt)
  const allSets = complete.flatMap(session => session.sets.filter(set => set.done))
  const records = Object.values(allSets.reduce((acc, set) => (!acc[set.exercise] || e1rm(set) > e1rm(acc[set.exercise]) ? { ...acc, [set.exercise]: set } : acc), {}))
  const weekly = lastSevenDays(complete)
  const weekKeys = new Set(weekly.map(day => day.key))
  const weekWorkouts = complete.filter(session => weekKeys.has(new Date(session.completedAt).toDateString())).length
  const weekVolume = weekly.reduce((sum, day) => sum + day.volume, 0)
  const max = Math.max(...weekly.map(day => day.volume), 1)
  return <><div className="page-head"><div><p>YOUR PROGRESS</p><h1>Keep building.</h1><span>Clear numbers for your current training week.</span></div></div><div className="stats"><Stat title="WORKOUTS THIS WEEK" value={weekWorkouts}/><Stat title="VOLUME THIS WEEK" value={formatVolume(weekVolume)}/><Stat title="CURRENT STREAK" value={`${streak(complete)} days`} icon={<Flame size={18}/>}/></div><section className="chart"><h2>Training volume</h2><p>Completed weight lifted in the last 7 days (kg)</p><div className="bars">{weekly.map(day => <div key={day.key}><span style={{ height: `${Math.max(5, day.volume / max * 100)}%` }}/><small>{day.label}</small></div>)}</div></section><section className="progress-section"><h2>Personal records</h2>{records.length === 0 ? <Empty icon={<Dumbbell/>} title="Your PRs will show here" text="Log completed sets to begin tracking."/> : records.map(record => <div className="record" key={record.exercise}><span>{record.exercise}</span><b>{record.weight} kg × {record.reps}</b><small>Estimated 1RM: {Math.round(e1rm(record))} kg</small></div>)}</section><section className="progress-section"><h2>Exercise history</h2>{records.map(record => <div className="record" key={`${record.exercise}-history`}><span>{record.exercise}</span><small>{allSets.filter(set => set.exercise === record.exercise).length} completed sets logged</small></div>)}</section></>
}

function Stat({ title, value, icon }) { return <article className="stat-card">{icon}<small>{title}</small><b>{value}</b></article> }
function Empty({ icon, title, text }) { return <div className="empty">{icon}<h2>{title}</h2><p>{text}</p></div> }
function lastRoutineSession(sessions, routineId) { return sessions.find(session => session.routineId === routineId && session.completedAt) }
function previousFor(sessions, exerciseId) {
  const matchingSets = sessions
    .filter(session => session.completedAt)
    .flatMap(session => session.sets.filter(set => set.exerciseId === exerciseId && set.done))
  if (!matchingSets.length) return null
  return matchingSets.reduce((best, set) => Number(set.weight) > Number(best.weight) || (Number(set.weight) === Number(best.weight) && Number(set.reps) > Number(best.reps)) ? set : best)
}
function fmtTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}` }
function formatVolume(kg) { return kg >= 1000 ? `${(kg / 1000).toFixed(1)}k kg` : `${Math.round(kg).toLocaleString()} kg` }
function streak(sessions) { const days = new Set(sessions.filter(s => s.completedAt).map(s => new Date(s.completedAt).toDateString())); let count = 0; const date = new Date(); while (days.has(date.toDateString())) { count += 1; date.setDate(date.getDate() - 1) } return count }
function lastSevenDays(sessions) { return Array.from({ length: 7 }, (_, i) => { const date = new Date(); date.setDate(date.getDate() - (6 - i)); return { key: date.toDateString(), label: date.toLocaleDateString(undefined, { weekday: 'narrow' }), volume: sessions.filter(s => new Date(s.completedAt).toDateString() === date.toDateString()).reduce((sum, s) => sum + volume(s), 0) } }) }
