import React, { useRef, useEffect, useState } from 'react'
import './App.css'

export default function Snake() {
  const canvasRef = useRef(null)
  const [score, setScore] = useState(0)
  const [running, setRunning] = useState(true)
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem('snake_best')) || 0 } catch { return 0 }
  })
  const [resetKey, setResetKey] = useState(0)
  const dirRef = useRef({ x: 1, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const size = 400
    canvas.width = size
    canvas.height = size

    const grid = 20
    let snake = [{ x: 8, y: 8 }]
    dirRef.current = { x: 1, y: 0 }
    let food = { x: 12, y: 8 }

    function randPos() {
      return {
        x: Math.floor(Math.random() * (size / grid)),
        y: Math.floor(Math.random() * (size / grid)),
      }
    }

    function draw() {
      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, size, size)

      // draw food
      ctx.fillStyle = '#fb923c'
      ctx.fillRect(food.x * grid, food.y * grid, grid, grid)

      // draw snake
      ctx.fillStyle = '#fff'
      snake.forEach((s, i) => {
        ctx.fillRect(s.x * grid + 1, s.y * grid + 1, grid - 2, grid - 2)
      })
    }

    function step() {
      const dir = dirRef.current
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }

      // wrap around
      head.x = (head.x + size / grid) % (size / grid)
      head.y = (head.y + size / grid) % (size / grid)

      // check collision with self
      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        setRunning(false)
        return
      }

      snake.unshift(head)

      // eat food
      if (head.x === food.x && head.y === food.y) {
        setScore((s) => {
          const next = s + 1
          if (next > best) {
            setBest(next)
            try { localStorage.setItem('snake_best', String(next)) } catch {}
          }
          return next
        })
        food = randPos()
      } else {
        snake.pop()
      }

      draw()
    }

    let last = 0
    const speed = 110 // ms per step
    let id

    function loop(ts) {
      if (!last) last = ts
      if (ts - last > speed) {
        if (running) step()
        last = ts
      }
      id = requestAnimationFrame(loop)
    }

    function onKey(e) {
      const cur = dirRef.current
      if (e.key === 'ArrowUp' && cur.y === 0) dirRef.current = { x: 0, y: -1 }
      if (e.key === 'ArrowDown' && cur.y === 0) dirRef.current = { x: 0, y: 1 }
      if (e.key === 'ArrowLeft' && cur.x === 0) dirRef.current = { x: -1, y: 0 }
      if (e.key === 'ArrowRight' && cur.x === 0) dirRef.current = { x: 1, y: 0 }
      if (e.key === ' ') setRunning((r) => !r)
    }

    window.addEventListener('keydown', onKey)
    id = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [running, resetKey])

  function restart() {
    setScore(0)
    setRunning(true)
    setResetKey((k) => k + 1)
  }

  function share() {
    const text = `Snake score: ${score} (best: ${best})`
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text)
    alert('Copied: ' + text)
  }

  // on-screen controls for mobile
  function moveUp() { const cur = dirRef.current; if (cur.y === 0) dirRef.current = { x: 0, y: -1 } }
  function moveDown() { const cur = dirRef.current; if (cur.y === 0) dirRef.current = { x: 0, y: 1 } }
  function moveLeft() { const cur = dirRef.current; if (cur.x === 0) dirRef.current = { x: -1, y: 0 } }
  function moveRight() { const cur = dirRef.current; if (cur.x === 0) dirRef.current = { x: 1, y: 0 } }

  return (
    <div className="snake-root">
      <div className="snake-info">
        <div>Score: {score} (best: {best})</div>
        <div>
          <button className="start-button" onClick={() => setRunning((r) => !r)}>
            {running ? 'Pause' : 'Resume'}
          </button>
          <button className="start-button" onClick={restart} style={{ marginLeft: 8 }}>
            Restart
          </button>
          <button className="start-button" onClick={share} style={{ marginLeft: 8 }}>
            Share
          </button>
        </div>
      </div>
      <div className="snake-canvas">
        <canvas ref={canvasRef} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button className="start-button" onClick={moveUp}>↑</button>
        <button className="start-button" onClick={moveLeft}>←</button>
        <button className="start-button" onClick={moveRight}>→</button>
        <button className="start-button" onClick={moveDown}>↓</button>
      </div>
      <div style={{ color: '#fff', fontSize: 12, marginTop: 6 }}>Use arrow keys or on-screen buttons. Space to pause.</div>
    </div>
  )
}
