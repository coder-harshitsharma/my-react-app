import React, { useState } from 'react'
import PingPong from './PingPong'
import TicTacToe from './TicTacToe'
import GunShot from './GunShot'
import Snake from './Snake'
import Memory from './Memory'
import './App.css'

const GAMES = [
  { id: 'PingPong', title: 'Ping Pong', hint: 'Two-player paddle game' },
  { id: 'TicTacToe', title: 'Tic-Tac-Toe', hint: 'Classic X vs O' },
  { id: 'GunShot', title: 'Gun Shot', hint: 'Target shooting (coming soon)' },
  { id: 'Snake', title: 'Snake', hint: 'Grow the snake' },
  { id: 'Memory', title: 'Memory', hint: 'Match pairs' },
]

export default function GameHub() {
  const [started, setStarted] = useState(false)
  const [selected, setSelected] = useState(null)

  function renderSelected() {
    if (!selected) return null
    switch (selected) {
      case 'PingPong':
        return <PingPong />
      case 'TicTacToe':
        return <TicTacToe />
      case 'GunShot':
        return <GunShot />
      case 'Snake':
        return <Snake />
      case 'Memory':
        return <Memory />
      default:
        return <div>Unknown game</div>
    }
  }

  return (
    <div className="hub">
      {!started ? (
        <div className="start-screen">
          <h1>Welcome — Mini Games</h1>
          <p>Click Start to choose a game</p>
          <button className="start-button" onClick={() => setStarted(true)}>
            Start
          </button>
        </div>
      ) : (
        <div className="hub-inner">
          {!selected ? (
            <div>
              <div className="tiles-grid">
                {GAMES.map((g) => (
                  <button
                    key={g.id}
                    className="tile"
                    onClick={() => setSelected(g.id)}
                    aria-label={`Open ${g.title}`}
                  >
                    <h3>{g.title}</h3>
                    <p className="hint">{g.hint}</p>
                  </button>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <button className="start-button" onClick={() => setStarted(false)}>
                  Back to Welcome
                </button>
              </div>
            </div>
          ) : (
            <div className="game-area">
              <div className="game-header">
                <button className="back-button" onClick={() => setSelected(null)}>
                  ← Back
                </button>
                <h2>{selected}</h2>
              </div>
              <div className="game-frame">{renderSelected()}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
