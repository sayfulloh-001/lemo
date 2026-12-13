import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  Download,
  Eraser,
  Highlighter,
  Move,
  PenTool,
  Plus,
  Redo2,
  Save,
  StickyNote,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import type { GoogleProfile } from '../types/models'

const BOARD_W = 1200
const BOARD_H = 760

type BoardTool = 'move' | 'pen' | 'marker' | 'text' | 'sticky' | 'eraser'
type BoardSurface = 'white' | 'chalk' | 'dark' | 'grid'

type Point = { x: number; y: number }

type StrokeItem = {
  id: string
  tool: 'pen' | 'marker'
  color: string
  size: number
  points: Point[]
}

type NoteItem = {
  id: string
  kind: 'text' | 'sticky'
  x: number
  y: number
  text: string
  color: string
  bgColor?: string
  fontSize: number
}

type BoardState = {
  strokes: StrokeItem[]
  notes: NoteItem[]
}

type SavedBoard = {
  id: string
  title: string
  surface: BoardSurface
  strokes: StrokeItem[]
  notes: NoteItem[]
  updatedAt: string
}

const PEN_COLORS = ['#1e293b', '#ffffff', '#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#9333ea']
const STICKY_COLORS = ['#fef08a', '#bbf7d0', '#bae6fd', '#fbcfe8']
const BRUSH_SIZES = [3, 6, 12]

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function createEmptyBoard(title: string): SavedBoard {
  return {
    id: makeId('board'),
    title,
    surface: 'white',
    strokes: [],
    notes: [],
    updatedAt: new Date().toISOString(),
  }
}

function loadBoardsFromCache(storageKey: string, defaultTitle: string): SavedBoard[] {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw) as SavedBoard[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // Fallback to fresh board
  }
  return [createEmptyBoard(`${defaultTitle} 1`)]
}

function drawSmoothStroke(ctx: CanvasRenderingContext2D, stroke: StrokeItem) {
  if (stroke.points.length === 0) return
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = stroke.color
  ctx.lineWidth = stroke.tool === 'marker' ? stroke.size * 3.2 : stroke.size
  ctx.globalAlpha = stroke.tool === 'marker' ? 0.34 : 1

  const pts = stroke.points
  ctx.beginPath()
  if (pts.length === 1) {
    ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2)
    ctx.fillStyle = stroke.color
    ctx.fill()
    ctx.restore()
    return
  }

  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length - 1; i += 1) {
    const midX = (pts[i].x + pts[i + 1].x) / 2
    const midY = (pts[i].y + pts[i + 1].y) / 2
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY)
  }
  const last = pts[pts.length - 1]
  ctx.lineTo(last.x, last.y)
  ctx.stroke()
  ctx.restore()
}

function distToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y)
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

function strokeHitsPoint(stroke: StrokeItem, pt: Point, radius: number): boolean {
  const pts = stroke.points
  if (pts.length === 0) return false
  if (pts.length === 1) return Math.hypot(pt.x - pts[0].x, pt.y - pts[0].y) <= radius
  for (let i = 0; i < pts.length - 1; i += 1) {
    if (distToSegment(pt, pts[i], pts[i + 1]) <= radius) return true
  }
  return false
}

export function BoardPage({
  user,
  t,
}: {
  user: GoogleProfile
  t: TranslationKeys
}) {
  const firstName = user.name.split(' ')[0] || 'L'
  const storageKey = `lemo_doska_v1_${user.email.toLowerCase()}`

  const [boards, setBoards] = useState<SavedBoard[]>(() =>
    loadBoardsFromCache(storageKey, t.boardDefaultName),
  )
  const [activeBoardId, setActiveBoardId] = useState<string>(() => {
    const initial = loadBoardsFromCache(storageKey, t.boardDefaultName)
    return initial[0].id
  })

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) || boards[0],
    [boards, activeBoardId],
  )

  const [tool, setTool] = useState<BoardTool>('pen')
  const [color, setColor] = useState<string>('#1e293b')
  const [brushSize, setBrushSize] = useState<number>(4)
  const [stickyColorIdx, setStickyColorIdx] = useState<number>(0)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState<string>('')
  const [historyMap, setHistoryMap] = useState<
    Record<string, { past: BoardState[]; future: BoardState[] }>
  >({})

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const activeStrokeRef = useRef<StrokeItem | null>(null)
  const dragRef = useRef<{
    noteId: string
    offsetX: number
    offsetY: number
    startSnapshot: BoardState
    moved: boolean
  } | null>(null)

  const persistBoards = useCallback(
    (nextBoards: SavedBoard[]) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextBoards))
      } catch {
        // Ignore quota errors
      }
    },
    [storageKey],
  )

  const updateActiveBoard = useCallback(
    (updater: (board: SavedBoard) => SavedBoard, recordHistory = false) => {
      setBoards((prev) => {
        const next = prev.map((b) => {
          if (b.id !== activeBoard.id) return b
          if (recordHistory) {
            const snap: BoardState = { strokes: b.strokes, notes: b.notes }
            setHistoryMap((hPrev) => {
              const curr = hPrev[b.id] || { past: [], future: [] }
              return {
                ...hPrev,
                [b.id]: {
                  past: [...curr.past.slice(-24), snap],
                  future: [],
                },
              }
            })
          }
          return { ...updater(b), updatedAt: new Date().toISOString() }
        })
        persistBoards(next)
        return next
      })
    },
    [activeBoard.id, persistBoards],
  )

  // Redraw strokes onto <canvas>
  const renderCanvas = useCallback(
    (extraStroke?: StrokeItem | null) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, BOARD_W, BOARD_H)
      for (const s of activeBoard.strokes) {
        drawSmoothStroke(ctx, s)
      }
      if (extraStroke) {
        drawSmoothStroke(ctx, extraStroke)
      }
    },
    [activeBoard.strokes],
  )

  useEffect(() => {
    renderCanvas()
  }, [renderCanvas])

  const toBoardPoint = (clientX: number, clientY: number): Point => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 }
    return {
      x: Math.max(0, Math.min(BOARD_W, ((clientX - rect.left) / rect.width) * BOARD_W)),
      y: Math.max(0, Math.min(BOARD_H, ((clientY - rect.top) / rect.height) * BOARD_H)),
    }
  }

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const pt = toBoardPoint(e.clientX, e.clientY)

    if (tool === 'text' || tool === 'sticky') {
      const noteId = makeId('note')
      const isSticky = tool === 'sticky'
      const nextNote: NoteItem = {
        id: noteId,
        kind: isSticky ? 'sticky' : 'text',
        x: Math.min(BOARD_W - 220, Math.max(24, pt.x - 90)),
        y: Math.min(BOARD_H - 120, Math.max(24, pt.y - 24)),
        text: '',
        color: isSticky
          ? '#1e293b'
          : activeBoard.surface === 'chalk' || activeBoard.surface === 'dark'
            ? color === '#1e293b'
              ? '#ffffff'
              : color
            : color === '#ffffff'
              ? '#1e293b'
              : color,
        bgColor: isSticky ? STICKY_COLORS[stickyColorIdx % STICKY_COLORS.length] : undefined,
        fontSize: isSticky ? 16 : 22,
      }
      if (isSticky) setStickyColorIdx((i) => i + 1)
      updateActiveBoard((b) => ({ ...b, notes: [...b.notes, nextNote] }), true)
      setEditingNoteId(noteId)
      setTool('move')
      return
    }

    if (tool === 'eraser') {
      e.currentTarget.setPointerCapture(e.pointerId)
      const hit = activeBoard.strokes.some((s) => strokeHitsPoint(s, pt, 18))
      if (hit) {
        updateActiveBoard(
          (b) => ({ ...b, strokes: b.strokes.filter((s) => !strokeHitsPoint(s, pt, 18)) }),
          true,
        )
      }
      return
    }

    if (tool === 'pen' || tool === 'marker') {
      e.currentTarget.setPointerCapture(e.pointerId)
      setEditingNoteId(null)
      const stroke: StrokeItem = {
        id: makeId('stroke'),
        tool,
        color,
        size: brushSize,
        points: [pt],
      }
      activeStrokeRef.current = stroke
      renderCanvas(stroke)
    }
  }

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toBoardPoint(e.clientX, e.clientY)
    if (tool === 'eraser' && e.buttons > 0) {
      if (activeBoard.strokes.some((s) => strokeHitsPoint(s, pt, 18))) {
        updateActiveBoard(
          (b) => ({ ...b, strokes: b.strokes.filter((s) => !strokeHitsPoint(s, pt, 18)) }),
          false,
        )
      }
      return
    }
    const curr = activeStrokeRef.current
    if (!curr) return
    const last = curr.points[curr.points.length - 1]
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 1.8) return
    curr.points.push(pt)
    renderCanvas(curr)
  }

  const finishStroke = () => {
    const curr = activeStrokeRef.current
    if (!curr) return
    activeStrokeRef.current = null
    updateActiveBoard((b) => ({ ...b, strokes: [...b.strokes, curr] }), true)
  }

  const handleNotePointerDown = (e: React.PointerEvent<HTMLDivElement>, note: NoteItem) => {
    if (editingNoteId === note.id) return
    e.stopPropagation()
    const pt = toBoardPoint(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      noteId: note.id,
      offsetX: pt.x - note.x,
      offsetY: pt.y - note.y,
      startSnapshot: { strokes: activeBoard.strokes, notes: activeBoard.notes },
      moved: false,
    }
  }

  const handleNotePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const pt = toBoardPoint(e.clientX, e.clientY)
    const nextX = Math.max(10, Math.min(BOARD_W - 140, pt.x - drag.offsetX))
    const nextY = Math.max(10, Math.min(BOARD_H - 60, pt.y - drag.offsetY))
    drag.moved = true
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              notes: b.notes.map((n) => (n.id === drag.noteId ? { ...n, x: nextX, y: nextY } : n)),
            }
          : b,
      ),
    )
  }

  const handleNotePointerUp = () => {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null
    if (drag.moved) {
      setHistoryMap((hPrev) => {
        const curr = hPrev[activeBoard.id] || { past: [], future: [] }
        return {
          ...hPrev,
          [activeBoard.id]: {
            past: [...curr.past.slice(-24), drag.startSnapshot],
            future: [],
          },
        }
      })
      persistBoards(boards)
    }
  }

  const handleUndo = () => {
    const hist = historyMap[activeBoard.id]
    if (!hist || hist.past.length === 0) return
    const previous = hist.past[hist.past.length - 1]
    const currentSnap: BoardState = { strokes: activeBoard.strokes, notes: activeBoard.notes }
    setHistoryMap((prev) => ({
      ...prev,
      [activeBoard.id]: {
        past: hist.past.slice(0, -1),
        future: [currentSnap, ...hist.future.slice(0, 24)],
      },
    }))
    updateActiveBoard((b) => ({ ...b, strokes: previous.strokes, notes: previous.notes }), false)
  }

  const handleRedo = () => {
    const hist = historyMap[activeBoard.id]
    if (!hist || hist.future.length === 0) return
    const nextSnap = hist.future[0]
    const currentSnap: BoardState = { strokes: activeBoard.strokes, notes: activeBoard.notes }
    setHistoryMap((prev) => ({
      ...prev,
      [activeBoard.id]: {
        past: [...hist.past, currentSnap],
        future: hist.future.slice(1),
      },
    }))
    updateActiveBoard((b) => ({ ...b, strokes: nextSnap.strokes, notes: nextSnap.notes }), false)
  }

  const handleClearBoard = () => {
    if (activeBoard.strokes.length === 0 && activeBoard.notes.length === 0) return
    if (!window.confirm(t.boardConfirmClear)) return
    setEditingNoteId(null)
    updateActiveBoard((b) => ({ ...b, strokes: [], notes: [] }), true)
  }

  const handleManualSave = () => {
    persistBoards(boards)
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setSavedNotice(`${t.boardSavedNotice} (${time})`)
    window.setTimeout(() => setSavedNotice(''), 2600)
  }

  const handleSwitchSurface = (surface: BoardSurface) => {
    updateActiveBoard((b) => ({ ...b, surface }), false)
    if ((surface === 'chalk' || surface === 'dark') && color === '#1e293b') {
      setColor('#ffffff')
    } else if ((surface === 'white' || surface === 'grid') && color === '#ffffff') {
      setColor('#1e293b')
    }
  }

  const handleAddBoard = () => {
    const created = createEmptyBoard(`${t.boardDefaultName} ${boards.length + 1}`)
    const next = [...boards, created]
    setBoards(next)
    setActiveBoardId(created.id)
    persistBoards(next)
  }

  const handleDeleteBoard = (id: string) => {
    if (boards.length <= 1) return
    const next = boards.filter((b) => b.id !== id)
    setBoards(next)
    if (activeBoardId === id) setActiveBoardId(next[0].id)
    persistBoards(next)
  }

  const handleExportPng = () => {
    const out = document.createElement('canvas')
    out.width = BOARD_W
    out.height = BOARD_H
    const ctx = out.getContext('2d')
    if (!ctx) return

    // Surface background
    const bgMap: Record<BoardSurface, string> = {
      white: '#ffffff',
      chalk: '#1b4332',
      dark: '#15171c',
      grid: '#fffef9',
    }
    ctx.fillStyle = bgMap[activeBoard.surface]
    ctx.fillRect(0, 0, BOARD_W, BOARD_H)

    if (activeBoard.surface === 'grid') {
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      for (let x = 0; x <= BOARD_W; x += 32) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, BOARD_H)
        ctx.stroke()
      }
      for (let y = 0; y <= BOARD_H; y += 32) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(BOARD_W, y)
        ctx.stroke()
      }
    }

    for (const s of activeBoard.strokes) {
      drawSmoothStroke(ctx, s)
    }

    for (const n of activeBoard.notes) {
      if (!n.text.trim()) continue
      ctx.save()
      ctx.font = `700 ${n.fontSize}px "DM Sans", sans-serif`
      const lines = n.text.split(/\r?\n/)
      if (n.kind === 'sticky') {
        const boxW = 220
        const boxH = Math.max(110, lines.length * (n.fontSize * 1.4) + 32)
        ctx.fillStyle = n.bgColor || '#fef08a'
        ctx.beginPath()
        ctx.roundRect(n.x, n.y, boxW, boxH, 16)
        ctx.fill()
      }
      ctx.fillStyle = n.color
      lines.forEach((line, idx) => {
        ctx.fillText(line, n.x + (n.kind === 'sticky' ? 14 : 6), n.y + 26 + idx * (n.fontSize * 1.35))
      })
      ctx.restore()
    }

    const link = document.createElement('a')
    link.download = `${activeBoard.title.toLowerCase().replace(/\s+/g, '-') || 'lemo-doska'}.png`
    link.href = out.toDataURL('image/png')
    link.click()
  }

  const boardHist = historyMap[activeBoard.id] || { past: [], future: [] }

  const tools: Array<{ id: BoardTool; label: string; icon: typeof PenTool }> = [
    { id: 'pen', label: t.boardToolPen, icon: PenTool },
    { id: 'marker', label: t.boardToolMarker, icon: Highlighter },
    { id: 'text', label: t.boardToolText, icon: Type },
    { id: 'sticky', label: t.boardToolSticky, icon: StickyNote },
    { id: 'move', label: t.boardToolMove, icon: Move },
    { id: 'eraser', label: t.boardToolEraser, icon: Eraser },
  ]

  const surfaces: Array<{ id: BoardSurface; label: string }> = [
    { id: 'white', label: t.boardSurfaceWhite },
    { id: 'chalk', label: t.boardSurfaceChalk },
    { id: 'dark', label: t.boardSurfaceDark },
    { id: 'grid', label: t.boardSurfaceGrid },
  ]

  return (
    <div className="page doska-page">
      <header className="topbar">
        <div className="mini-logo">LEMO</div>
        <div className="top-actions">
          {user.picture ? (
            <img className="avatar-image" src={user.picture} alt={firstName} />
          ) : (
            <div className="avatar">{firstName[0]?.toUpperCase()}</div>
          )}
        </div>
      </header>

      <div className="page-heading doska-head-row">
        <div>
          <span className="eyebrow">{t.boardTag}</span>
          <h1>{t.boardTitle}</h1>
          <p className="reading-subtitle">{t.boardSubtitle}</p>
        </div>
        <div className="doska-head-actions">
          <button type="button" className="doska-save-btn" onClick={handleManualSave}>
            <Save size={16} /> {t.boardSaveBtn}
          </button>
          <button type="button" className="doska-export-btn" onClick={handleExportPng}>
            <Download size={16} /> {t.boardDownloadBtn}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="doska-saved-toast">
          <Check size={15} /> {savedNotice}
        </div>
      )}

      {/* Multi-board tabs */}
      <div className="doska-tabs-row">
        <div className="doska-tabs-scroll">
          {boards.map((b) => {
            const isActive = b.id === activeBoard.id
            return (
              <div key={b.id} className={`doska-tab-chip ${isActive ? 'active' : ''}`}>
                {isActive ? (
                  <input
                    className="doska-tab-input"
                    value={b.title}
                    onChange={(e) =>
                      updateActiveBoard((curr) => ({ ...curr, title: e.target.value }), false)
                    }
                    aria-label={b.title}
                  />
                ) : (
                  <button type="button" onClick={() => setActiveBoardId(b.id)}>
                    {b.title}
                  </button>
                )}
                {boards.length > 1 && (
                  <button
                    type="button"
                    className="doska-tab-del"
                    onClick={() => handleDeleteBoard(b.id)}
                    aria-label="Delete board"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )
          })}
          <button type="button" className="doska-tab-add" onClick={handleAddBoard}>
            <Plus size={15} /> {t.boardNewBtn}
          </button>
        </div>
      </div>

      {/* Modern Toolbar */}
      <div className="doska-toolbar">
        <div className="doska-tool-group">
          {tools.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={`doska-tool-btn ${tool === item.id ? 'active' : ''}`}
                onClick={() => setTool(item.id)}
                title={item.label}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="doska-tool-group doska-style-group">
          <div className="doska-colors">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`doska-color-dot ${color === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
                aria-label={c}
              />
            ))}
          </div>

          <div className="doska-sizes">
            {BRUSH_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`doska-size-btn ${brushSize === sz ? 'active' : ''}`}
                onClick={() => setBrushSize(sz)}
                aria-label={`Size ${sz}`}
              >
                <i style={{ width: sz + 4, height: sz + 4 }} />
              </button>
            ))}
          </div>
        </div>

        <div className="doska-tool-group">
          <div className="doska-surface-pills">
            {surfaces.map((s) => (
              <button
                key={s.id}
                type="button"
                className={activeBoard.surface === s.id ? 'active' : ''}
                onClick={() => handleSwitchSurface(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="doska-icon-action"
            disabled={boardHist.past.length === 0}
            onClick={handleUndo}
            title={t.boardUndo}
          >
            <Undo2 size={17} />
          </button>
          <button
            type="button"
            className="doska-icon-action"
            disabled={boardHist.future.length === 0}
            onClick={handleRedo}
            title={t.boardRedo}
          >
            <Redo2 size={17} />
          </button>
          <button
            type="button"
            className="doska-icon-action danger"
            onClick={handleClearBoard}
            title={t.boardClear}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      {/* Real Interactive Board Canvas + Floating Text/Sticky Layer */}
      <div className="doska-stage-scroll">
        <div
          ref={stageRef}
          className={`doska-stage surface-${activeBoard.surface} tool-${tool}`}
        >
        <canvas
          ref={canvasRef}
          width={BOARD_W}
          height={BOARD_H}
          className="doska-canvas"
          onPointerDown={handleBoardPointerDown}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />

        <div className="doska-notes-layer">
          {activeBoard.notes.map((note) => {
            const isEditing = editingNoteId === note.id
            const leftPct = (note.x / BOARD_W) * 100
            const topPct = (note.y / BOARD_H) * 100
            return (
              <div
                key={note.id}
                className={`doska-note ${note.kind} ${isEditing ? 'editing' : ''}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  color: note.color,
                  backgroundColor: note.kind === 'sticky' ? note.bgColor || '#fef08a' : undefined,
                  fontSize: `${note.fontSize}px`,
                }}
                onPointerDown={(e) => handleNotePointerDown(e, note)}
                onPointerMove={handleNotePointerMove}
                onPointerUp={handleNotePointerUp}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  setEditingNoteId(note.id)
                }}
              >
                <div className="doska-note-controls">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingNoteId(isEditing ? null : note.id)
                    }}
                    title="Edit"
                  >
                    <Type size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      updateActiveBoard(
                        (b) => ({ ...b, notes: b.notes.filter((n) => n.id !== note.id) }),
                        true,
                      )
                    }}
                    title="Delete"
                  >
                    <X size={12} />
                  </button>
                </div>

                {isEditing ? (
                  <textarea
                    autoFocus
                    rows={3}
                    value={note.text}
                    placeholder={t.boardTextPlaceholder}
                    style={{ color: note.color, fontSize: `${note.fontSize}px` }}
                    onChange={(e) =>
                      updateActiveBoard(
                        (b) => ({
                          ...b,
                          notes: b.notes.map((n) =>
                            n.id === note.id ? { ...n, text: e.target.value } : n,
                          ),
                        }),
                        false,
                      )
                    }
                    onBlur={() => setEditingNoteId(null)}
                    onPointerDown={(e) => e.stopPropagation()}
                  />
                ) : (
                  <div
                    className="doska-note-text"
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingNoteId(note.id)
                    }}
                  >
                    {note.text || t.boardTextPlaceholder}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        </div>
      </div>

      <p className="doska-cache-hint">{t.boardCacheHint}</p>
    </div>
  )
}
