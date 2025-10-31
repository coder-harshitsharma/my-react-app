import React, { useState, useMemo } from 'react'
import './App.css'

function shuffle(array) {
  const a = array.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const EMOJIS = ['🍎', '🍌', '🍇', '🍒', '🍉', '🍓', '🍋', '🥝']

export default function Memory() {
  const [cards, setCards] = useState(() => {
    const pairs = EMOJIS.concat(EMOJIS)
    return shuffle(pairs).map((v, i) => ({ id: i, val: v, flipped: false, matched: false }))
  })
  const [first, setFirst] = useState(null)
  const [second, setSecond] = useState(null)
  const [lock, setLock] = useState(false)

  function reset() {
    const pairs = EMOJIS.concat(EMOJIS)
    setCards(shuffle(pairs).map((v, i) => ({ id: i, val: v, flipped: false, matched: false })))
    setFirst(null)
    setSecond(null)
    setLock(false)
  }

  function flip(card) {
    if (lock || card.flipped || card.matched) return
    const next = cards.map((c) => (c.id === card.id ? { ...c, flipped: true } : c))
    setCards(next)
    if (!first) {
      setFirst(card)
    } else if (!second) {
      setSecond(card)
      setLock(true)
      const firstCard = first
      setTimeout(() => {
        const curFirst = firstCard
        const curSecond = card
        if (curFirst.val === curSecond.val) {
          setCards((c) => c.map((x) => (x.val === curFirst.val ? { ...x, matched: true } : x)))
        } else {
          setCards((c) => c.map((x) => (x.id === curFirst.id || x.id === curSecond.id ? { ...x, flipped: false } : x)))
        }
        setFirst(null)
        setSecond(null)
        setLock(false)
      }, 800)
    }
  }

  const matchedCount = useMemo(() => cards.filter((c) => c.matched).length, [cards])

  return (
    <div className="memory-root">
      <div className="memory-info">
        <div>Matches: {matchedCount / 2} / {EMOJIS.length}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="start-button" onClick={reset}>Reset</button>
          <button className="start-button" onClick={() => { const txt = `Memory matches: ${matchedCount/2}/${EMOJIS.length}`; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); alert('Copied: ' + txt) }}>Share</button>
        </div>
      </div>
      <div className="memory-grid">
        {cards.map((c) => (
          <button
            key={c.id}
            className={`card ${c.flipped || c.matched ? 'flipped' : ''}`}
            onClick={() => flip(c)}
            aria-label={`Card ${c.id}`}
          >
            <div className="card-inner">
              <div className="card-front">?</div>
              <div className="card-back">{c.val}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
