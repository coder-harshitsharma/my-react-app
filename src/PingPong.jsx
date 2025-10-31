import React, { useRef, useEffect, useState } from 'react'
import './App.css'

export default function PingPong() {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const stateRef = useRef(null)
  const [running, setRunning] = useState(true)
  const [opponent, setOpponent] = useState('human') // 'human' | 'cpu'
  const [difficulty, setDifficulty] = useState('hard') // 'easy' | 'hard'

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    function setupSizes() {
      const container = containerRef.current || canvas.parentElement
      const W = Math.min(900, Math.max(320, container.clientWidth - 20))
      const H = Math.round((W * 9) / 16)

      // scale for crispness on high-DPI
      const dpr = window.devicePixelRatio || 1
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = W + 'px'
      canvas.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      return { W, H }
    }

    let { W, H } = setupSizes()

    const paddle = { w: 12, h: 90, speed: 6 }
    const ballRadius = 8

    const state = {
      left: { x: 20, y: H / 2 - paddle.h / 2, vy: 0, score: 0 },
      right: { x: W - 20 - paddle.w, y: H / 2 - paddle.h / 2, vy: 0, score: 0 },
      ball: { x: W / 2, y: H / 2, vx: 5 * (Math.random() > 0.5 ? 1 : -1), vy: 3 },
      running: true,
      W,
      H,
      paddle,
      ballRadius,
      keys: {},
    }
    stateRef.current = state

    function resetBall(toRight = Math.random() > 0.5) {
      state.ball.x = state.W / 2
      state.ball.y = state.H / 2
      const speed = 6
      state.ball.vx = speed * (toRight ? 1 : -1)
      state.ball.vy = (Math.random() * 4 - 2)
    }

    function resetGame() {
      state.left.score = 0
      state.right.score = 0
      resetBall()
    }

    function draw() {
      ctx.clearRect(0, 0, state.W, state.H)

      // background
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, state.W, state.H)

      // net
      ctx.fillStyle = '#ffffff33'
      const dashH = 12
      for (let y = 10; y < state.H; y += dashH * 2) ctx.fillRect(state.W / 2 - 1, y, 2, dashH)

      // paddles
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(state.left.x, state.left.y, paddle.w, paddle.h)
      ctx.fillRect(state.right.x, state.right.y, paddle.w, paddle.h)

      // ball
      ctx.beginPath()
      ctx.arc(state.ball.x, state.ball.y, ballRadius, 0, Math.PI * 2)
      ctx.fill()

      // scores
      ctx.font = '24px system-ui, Arial'
      ctx.fillStyle = '#fff'
      ctx.fillText(state.left.score, state.W / 2 - 60, 36)
      ctx.fillText(state.right.score, state.W / 2 + 40, 36)

      // instructions
      ctx.font = '12px system-ui, Arial'
      ctx.fillStyle = '#ddd'
      ctx.fillText('W/S for left — ↑/↓ for right — Space to pause. Touch and drag on each side to move.', 12, state.H - 10)
    }

    function step() {
      const s = state

      if (s.keys['w']) s.left.vy = -s.paddle.speed
      else if (s.keys['s']) s.left.vy = s.paddle.speed
      else if (s.left.vy !== 0) s.left.vy = 0

        if (opponent === 'human') {
          if (s.keys['ArrowUp']) s.right.vy = -s.paddle.speed
          else if (s.keys['ArrowDown']) s.right.vy = s.paddle.speed
          else if (s.right.vy !== 0) s.right.vy = 0
        } else {
          // CPU opponent: predict ball Y at paddle x using reflection math
          function reflectY(y) {
            const H = s.H
            const mod = ((y % (2 * H)) + 2 * H) % (2 * H)
            return mod > H ? 2 * H - mod : mod
          }

          // compute time until ball reaches paddle x (if moving towards it)
          const aiSpeedFactor = difficulty === 'hard' ? 2.2 : 1.2
          const aiMaxSpeed = s.paddle.speed * aiSpeedFactor // very fast on hard
          if (s.ball.vx > 0) {
            const targetX = s.right.x - s.ballRadius
            const t = (targetX - s.ball.x) / s.ball.vx
            if (t > 0) {
              const predictedY = reflectY(s.ball.y + s.ball.vy * t)
              const center = s.right.y + s.paddle.h / 2
              const delta = predictedY - center
              if (Math.abs(delta) > 2) {
                // move towards predictedY, clamp by aiMaxSpeed
                const move = Math.sign(delta) * Math.min(Math.abs(delta), aiMaxSpeed)
                s.right.y = Math.max(0, Math.min(s.H - s.paddle.h, s.right.y + move))
              }
            } else {
              // ball moving away briefly; center paddle
              const desired = s.H / 2 - s.paddle.h / 2
              const delta = desired - s.right.y
              if (Math.abs(delta) > 1) {
                const move = Math.sign(delta) * Math.min(Math.abs(delta), aiMaxSpeed * 0.6)
                s.right.y = Math.max(0, Math.min(s.H - s.paddle.h, s.right.y + move))
              }
            }
          } else {
            // ball moving left (away) — hold near center
            const desired = s.H / 2 - s.paddle.h / 2
            const delta = desired - s.right.y
            if (Math.abs(delta) > 1) {
              const move = Math.sign(delta) * Math.min(Math.abs(delta), aiMaxSpeed * 0.6)
              s.right.y = Math.max(0, Math.min(s.H - s.paddle.h, s.right.y + move))
            }
          }
          // ensure vy stays consistent for drawing logic (not strictly used)
          s.right.vy = 0
        }

      // update paddles
      s.left.y += s.left.vy
      s.right.y += s.right.vy

      // clamp
      s.left.y = Math.max(0, Math.min(s.H - s.paddle.h, s.left.y))
      s.right.y = Math.max(0, Math.min(s.H - s.paddle.h, s.right.y))

      // move ball
      s.ball.x += s.ball.vx
      s.ball.y += s.ball.vy

      // top/bottom
      if (s.ball.y - s.ballRadius < 0) {
        s.ball.y = s.ballRadius
        s.ball.vy *= -1
      }
      if (s.ball.y + s.ballRadius > s.H) {
        s.ball.y = s.H - s.ballRadius
        s.ball.vy *= -1
      }

      // paddle collisions
      function checkPaddle(p) {
        if (
          s.ball.x - s.ballRadius < p.x + s.paddle.w &&
          s.ball.x + s.ballRadius > p.x &&
          s.ball.y + s.ballRadius > p.y &&
          s.ball.y - s.ballRadius < p.y + s.paddle.h
        ) {
          // reflect
          s.ball.vx *= -1.05 // increase speed slightly
          const hitPos = (s.ball.y - (p.y + s.paddle.h / 2)) / (s.paddle.h / 2)
          s.ball.vy += hitPos * 2
          if (s.ball.vx > 0) s.ball.x = p.x + s.paddle.w + s.ballRadius
          else s.ball.x = p.x - s.ballRadius
        }
      }

      checkPaddle(s.left)
      checkPaddle(s.right)

      // score
      if (s.ball.x < -50) {
        s.right.score += 1
        resetBall(true)
      }
      if (s.ball.x > s.W + 50) {
        s.left.score += 1
        resetBall(false)
      }

      draw()
      rafRef.current = requestAnimationFrame(step)
    }

    // input
    function keyDown(e) {
      if (e.code === 'Space') {
        state.running = !state.running
        setRunning(state.running)
        if (state.running) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          cancelAnimationFrame(rafRef.current)
        }
        return
      }
      state.keys[e.key] = true
    }
    function keyUp(e) {
      state.keys[e.key] = false
    }

    // touch controls: drag on left/right halves to move paddles
    function onTouchMove(e) {
      const rect = canvas.getBoundingClientRect()
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i]
        const x = t.clientX - rect.left
        const y = t.clientY - rect.top
        if (x < rect.width / 2) {
          // left paddle
          state.left.y = Math.max(0, Math.min(state.H - state.paddle.h, y - state.paddle.h / 2))
        } else {
          state.right.y = Math.max(0, Math.min(state.H - state.paddle.h, y - state.paddle.h / 2))
        }
      }
      e.preventDefault()
    }

    function onResize() {
      const sizes = setupSizes()
      // recalc positions proportionally
      const ratioW = sizes.W / state.W
      const ratioH = sizes.H / state.H
      state.W = sizes.W
      state.H = sizes.H
      state.left.x = 20
      state.right.x = state.W - 20 - state.paddle.w
      state.left.y = Math.max(0, Math.min(state.H - state.paddle.h, state.left.y * ratioH))
      state.right.y = Math.max(0, Math.min(state.H - state.paddle.h, state.right.y * ratioH))
    }

    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    canvas.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('resize', onResize)

    // start loop
    rafRef.current = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      canvas.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('resize', onResize)
    }
  }, [opponent, difficulty])

  // helpers for UI
  function restart() {
    const s = stateRef.current
    if (!s) return
    s.left.score = 0
    s.right.score = 0
    s.ball.x = s.W / 2
    s.ball.y = s.H / 2
    s.ball.vx = 5 * (Math.random() > 0.5 ? 1 : -1)
    s.ball.vy = 3
    setRunning(true)
  }

  function share() {
    const s = stateRef.current
    if (!s) return
    const text = `PingPong scores — Left: ${s.left.score}, Right: ${s.right.score}`
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text)
    alert('Copied: ' + text)
  }

  return (
    <div className="game-container" ref={containerRef}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 8, alignItems: 'center' }}>
        <button className="start-button" onClick={restart}>Restart</button>
        <button className="start-button" onClick={share}>Share</button>
        <button className="start-button" onClick={() => { setRunning((r) => !r); const s = stateRef.current; if (s) { s.running = !s.running } }}>{running ? 'Pause' : 'Resume'}</button>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 8 }}>
          <label style={{ color: '#fff', fontSize: 13 }}>Opponent:</label>
          <select value={opponent} onChange={(e) => setOpponent(e.target.value)}>
            <option value="human">Human</option>
            <option value="cpu">CPU (Hard)</option>
          </select>
          {opponent === 'cpu' && (
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="hard">Hard</option>
              <option value="easy">Easy</option>
            </select>
          )}
        </div>
      </div>
      <canvas ref={canvasRef} role="img" aria-label="Ping Pong game canvas" />
    </div>
  )
}
