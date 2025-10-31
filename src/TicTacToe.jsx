import React, { useState, useMemo, useEffect } from 'react'
import './App.css'

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i]
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] }
    }
  }
  return null
}

export default function TicTacToe() {
  const [squares, setSquares] = useState(Array(9).fill(null))
  const [xIsNext, setXIsNext] = useState(true)
  const [mode, setMode] = useState('local') // 'local' | 'cpu'
  const [difficulty, setDifficulty] = useState('easy') // easy | hard

  // stats in localStorage
  const [stats, setStats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ttt_stats')) || { player: 0, cpu: 0, draw: 0 }
    } catch {
      return { player: 0, cpu: 0, draw: 0 }
    }
  })

  useEffect(() => {
    localStorage.setItem('ttt_stats', JSON.stringify(stats))
  }, [stats])

  const result = useMemo(() => calculateWinner(squares), [squares])
  const winner = result ? result.winner : null
  const isDraw = !winner && squares.every(Boolean)

  useEffect(() => {
    // If mode is cpu and it's O's turn (CPU plays O), make a move
    if (mode === 'cpu' && !xIsNext && !winner && !isDraw) {
      const timer = setTimeout(() => cpuMove(), difficulty === 'easy' ? 350 : 180)
      return () => clearTimeout(timer)
    }
  }, [mode, xIsNext, difficulty, winner, isDraw, squares])

  useEffect(() => {
    if (winner) {
      // winner is 'X' or 'O'; if mode is cpu and CPU is O, update stats accordingly
      if (mode === 'cpu') {
        if (winner === 'X') setStats((s) => ({ ...s, player: s.player + 1 }))
        else setStats((s) => ({ ...s, cpu: s.cpu + 1 }))
      }
    } else if (isDraw && mode === 'cpu') {
      setStats((s) => ({ ...s, draw: s.draw + 1 }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner, isDraw])

  function availableMoves(board) {
    return board.map((v, i) => (v ? null : i)).filter((v) => v !== null)
  }

  function cpuMove() {
    const board = squares.slice()
    const moves = availableMoves(board)
    if (!moves.length) return
    let move
    if (difficulty === 'easy') {
      // random
      move = moves[Math.floor(Math.random() * moves.length)]
    } else {
      // minimax: CPU is 'O', player is 'X'
      const best = minimax(board, false)
      move = best.index
    }
    if (move != null) playMove(move)
  }

  function minimax(board, isMaximizing) {
    const res = calculateWinner(board)
    if (res) {
      if (res.winner === 'O') return { score: 10 }
      if (res.winner === 'X') return { score: -10 }
    }
    if (board.every(Boolean)) return { score: 0 }

    const avail = availableMoves(board)
    const moves = []
    for (let i = 0; i < avail.length; i++) {
      const idx = avail[i]
      const newBoard = board.slice()
      newBoard[idx] = isMaximizing ? 'O' : 'X'
      const result = minimax(newBoard, !isMaximizing)
      moves.push({ index: idx, score: result.score })
    }

    if (isMaximizing) {
      let bestScore = -Infinity
      let bestMove = null
      for (const m of moves) {
        if (m.score > bestScore) {
          bestScore = m.score
          bestMove = m
        }
      }
      return bestMove
    } else {
      let bestScore = Infinity
      let bestMove = null
      for (const m of moves) {
        if (m.score < bestScore) {
          bestScore = m.score
          bestMove = m
        }
      }
      return bestMove
    }
  }

  function playMove(i) {
    if (squares[i] || winner) return
    const next = squares.slice()
    next[i] = xIsNext ? 'X' : 'O'
    setSquares(next)
    setXIsNext(!xIsNext)
  }

  function handleClick(i) {
    if (mode === 'cpu' && !xIsNext) return // prevent clicking when CPU turn
    if (mode === 'cpu' && xIsNext) {
      playMove(i)
    } else {
      playMove(i)
    }
  }

  function reset() {
    setSquares(Array(9).fill(null))
    setXIsNext(true)
  }

  function shareResult() {
    const text = winner ? `I won as ${winner} in Tic-Tac-Toe!` : isDraw ? "It's a draw in Tic-Tac-Toe!" : `I'm playing Tic-Tac-Toe!`
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
    } else {
      try { window.clipboardData.setData('Text', text) } catch {}
    }
    alert('Result copied to clipboard: ' + text)
  }

  function renderSquare(i) {
    const isActive = result && result.line.includes(i)
    return (
      <button
        key={i}
        className={`ttt-square ${isActive ? 'active' : ''}`}
        onClick={() => handleClick(i)}
        aria-label={`Cell ${i + 1}`}
      >
        {squares[i]}
      </button>
    )
  }

  return (
    <div className="ttt-root">
      <div className="ttt-info">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 13 }}>Mode:</label>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="local">Local (2 players)</option>
            <option value="cpu">Play vs CPU</option>
          </select>
          {mode === 'cpu' && (
            <>
              <label style={{ fontSize: 13 }}>Difficulty:</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="easy">Easy</option>
                <option value="hard">Hard</option>
              </select>
            </>
          )}
        </div>

        {!winner && !isDraw && <div>Next: <strong>{xIsNext ? 'X' : 'O'}</strong></div>}
        {winner && <div>Winner: <strong>{winner}</strong></div>}
        {isDraw && <div>Draw</div>}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="start-button" onClick={reset}>Reset</button>
          <button className="start-button" onClick={shareResult}>Share</button>
        </div>
      </div>

      <div className="ttt-board" role="grid" aria-label="Tic Tac Toe board">
        {Array.from({ length: 9 }).map((_, i) => renderSquare(i))}
      </div>

      <div style={{ marginTop: 10, color: '#fff' }}>
        <strong>Stats</strong>: Player {stats.player} — CPU {stats.cpu} — Draws {stats.draw}
      </div>
    </div>
  )
}
