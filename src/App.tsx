import { useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:3000'

type Player = {
  id: string
  username: string
  mmr: number
}

type MatchResult = {
  players: Player[]
}

type AppState = 'form' | 'searching' | 'found' | 'not_found'

function App() {
  const [username, setUsername] = useState('')
  const [mmr, setMmr] = useState('')
  const [state, setState] = useState<AppState>('form')
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const mmrValue = Number(mmr)
    if (!username.trim() || isNaN(mmrValue) || mmrValue < 0) {
      setError('Preencha o username e um MMR valido (>= 0).')
      return
    }

    try {
      const res = await fetch(`${API_URL}/player`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), mmr: mmrValue }),
      })

      if (!res.ok) {
        throw new Error('Erro ao entrar na fila.')
      }

      const { id: playerId } = await res.json()
      setState('searching')

      const eventSource = new EventSource(`${API_URL}/notification/stream/${playerId}`)

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data)

        if (data.players) {
          setMatchResult({ players: data.players })
          setState('found')
        } else if (data.message) {
          setState('not_found')
        }

        eventSource.close()
      }

      eventSource.onerror = () => {
        eventSource.close()
        setError('Conexao com o servidor perdida.')
        setState('form')
      }
    } catch {
      setError('Erro ao conectar com a API.')
      setState('form')
    }
  }

  const handleReset = () => {
    setState('form')
    setMatchResult(null)
    setError('')
    setUsername('')
    setMmr('')
  }

  const getRankLabel = (mmr: number) => {
    if (mmr < 1000) return 'Bronze'
    if (mmr < 2000) return 'Silver'
    if (mmr < 3000) return 'Gold'
    return 'Diamond'
  }

  const getRankClass = (mmr: number) => {
    if (mmr < 1000) return 'rank-bronze'
    if (mmr < 2000) return 'rank-silver'
    if (mmr < 3000) return 'rank-gold'
    return 'rank-diamond'
  }

  return (
    <div className="container">
      <h1>Matchmaking</h1>

      {state === 'form' && (
        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Digite seu username"
            />
          </div>
          <div className="field">
            <label htmlFor="mmr">MMR</label>
            <input
              id="mmr"
              type="number"
              value={mmr}
              onChange={(e) => setMmr(e.target.value)}
              placeholder="Ex: 1500"
              min="0"
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit">Buscar Partida</button>
        </form>
      )}

      {state === 'searching' && (
        <div className="searching">
          <div className="spinner" />
          <p>Buscando partida para <strong>{username}</strong>...</p>
          <p className="hint">Aguarde enquanto encontramos jogadores compativeis.</p>
        </div>
      )}

      {state === 'found' && matchResult && (
        <div className="match-found">
          <h2>Partida Encontrada!</h2>
          <div className="players-list">
            {matchResult.players.map((player) => (
              <div key={player.id} className={`player-card ${getRankClass(player.mmr)}`}>
                <span className="player-name">{player.username}</span>
                <span className="player-rank">{getRankLabel(player.mmr)}</span>
                <span className="player-mmr">{player.mmr} MMR</span>
              </div>
            ))}
          </div>
          <button onClick={handleReset}>Buscar Nova Partida</button>
        </div>
      )}

      {state === 'not_found' && (
        <div className="not-found">
          <h2>Partida nao encontrada</h2>
          <p>Nao foi possivel encontrar jogadores compativeis no momento.</p>
          <button onClick={handleReset}>Tentar Novamente</button>
        </div>
      )}
    </div>
  )
}

export default App
