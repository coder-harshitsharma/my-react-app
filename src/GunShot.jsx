import React, { useState, useEffect, useRef } from 'react'
import './App.css'

export default function GunShot() {
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(20)
  const [running, setRunning] = useState(false)
  const [target, setTarget] = useState({ x: 50, y: 50, size: 40 })
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem('gunshot_best')) || 0 } catch { return 0 }
  })
  const areaRef = useRef(null)

  useEffect(() => {
    let timer
    if (running && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((t) => t - 1), 1000)
    }
    if (timeLeft === 0) setRunning(false)
    return () => clearInterval(timer)
  }, [running, timeLeft])

  function placeTarget() {
    const area = areaRef.current
    if (!area) return
    const rect = area.getBoundingClientRect()
    const size = 30 + Math.floor(Math.random() * 40)
    const x = Math.max(10, Math.random() * (rect.width - size - 20))
    const y = Math.max(10, Math.random() * (rect.height - size - 20))
    setTarget({ x, y, size })
  }

  function start() {
    setScore(0)
    setTimeLeft(20)
    setRunning(true)
    setTimeout(placeTarget, 50)
  }

  function onHit() {
    if (!running) return
    setScore((s) => {
      const next = s + 1
      if (next > best) {
        setBest(next)
        try { localStorage.setItem('gunshot_best', String(next)) } catch {}
      }
      return next
    })
    placeTarget()
  }

  return (
    <div className="gun-root">
      <div className="gun-info">
        <div>Score: {score} (best: {best})</div>
        <div>Time: {timeLeft}s</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="start-button" onClick={start}>Start</button>
          <button className="start-button" onClick={() => { setScore(0); setTimeLeft(20); setRunning(false) }}>Restart</button>
          <button className="start-button" onClick={() => { const txt = `GunShot score: ${score} (best: ${best})`; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); alert('Copied: ' + txt) }}>Share</button>
        </div>
      </div>
      <div className="gun-area" ref={areaRef}>
        {running && (
          <div
            className="target"
            onClick={onHit}
            style={{ left: target.x, top: target.y, width: target.size, height: target.size }}
            aria-label="Target"
          />
        )}
        {!running && timeLeft === 0 && (
            <div className="gun-overlay">Time's up! Score: {score} (best: {best})</div>
          )}
      </div>
      <div style={{ color: '#fff', fontSize: 12, marginTop: 6 }}>Click the target to score points.</div>
    </div>
  )
}
