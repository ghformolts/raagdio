import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const STATIONS = [
  {
    id: 'indian-classical',
    name: 'Indian Classical',
    subtitle: 'AIR Raagam — Hindustani & Carnatic',
    streamUrl:
      'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio139/hlspbaudio139_Auto.m3u8',
  },
  {
    id: 'western-classical',
    name: 'Western Classical',
    subtitle: 'Radio Swiss Classic',
    streamUrl: 'https://stream.srg-ssr.ch/m/rsc_de/aacp_96',
  },
  {
    id: 'jazz',
    name: 'Jazz',
    subtitle: 'JAZZ RADIO - Pure',
    streamUrl: 'https://jazz-wr04.ice.infomaniak.ch/jazz-wr04-128.mp3',
  },
  {
    id: 'baroque',
    name: 'Baroque',
    subtitle: 'Klassik Radio Barock',
    streamUrl: 'https://stream.klassikradio.de/barock/mp3-128/www.klassikradio.de/',
  },
  {
    id: 'ambient-cinematic',
    name: 'Ambient Classical/Cinematic',
    subtitle: 'SomaFM Drone Zone',
    streamUrl: 'https://ice1.somafm.com/dronezone-128-mp3',
  },
  {
    id: 'piano-neoclassical',
    name: 'Piano/Neoclassical',
    subtitle: 'Nightwave Plaza',
    streamUrl: 'https://radio.plaza.one/mp3',
  },
]

const STORAGE_KEY = 'raagdio-player-state-v1'
const MAX_PLAY_RETRIES = 2

function App() {
  const audioRef = useRef(null)
  const retryTimerRef = useRef(null)
  const retryCountRef = useRef(0)
  const playTokenRef = useRef(0)

  const [stationId, setStationId] = useState(STATIONS[0].id)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [status, setStatus] = useState('Ready')

  const activeStation = useMemo(
    () => STATIONS.find((s) => s.id === stationId) ?? STATIONS[0],
    [stationId],
  )

  const clearRetryTimer = () => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
  }

  const attemptPlay = (label = 'Connecting...') => {
    const audio = audioRef.current
    if (!audio) return

    const token = ++playTokenRef.current
    setStatus(label)

    audio
      .play()
      .then(() => {
        if (playTokenRef.current === token) {
          retryCountRef.current = 0
          setStatus('Playing')
        }
      })
      .catch(() => {
        if (playTokenRef.current === token) {
          setStatus('Tap play to start audio')
          setIsPlaying(false)
        }
      })
  }

  const scheduleRetry = (reason) => {
    if (!isPlaying) return

    if (retryCountRef.current >= MAX_PLAY_RETRIES) {
      setStatus('Stream is unstable. Try another station.')
      return
    }

    retryCountRef.current += 1
    const waitMs = 600 * 2 ** (retryCountRef.current - 1)
    setStatus(`${reason} Retrying... (${retryCountRef.current}/${MAX_PLAY_RETRIES})`)

    clearRetryTimer()
    retryTimerRef.current = setTimeout(() => {
      const audio = audioRef.current
      if (!audio || !isPlaying) return
      audio.load()
      attemptPlay('Reconnecting...')
    }, waitMs)
  }

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      if (parsed.stationId && STATIONS.some((s) => s.id === parsed.stationId)) {
        setStationId(parsed.stationId)
      }
      if (typeof parsed.volume === 'number') setVolume(Math.max(0, Math.min(1, parsed.volume)))
      if (typeof parsed.isMuted === 'boolean') setIsMuted(parsed.isMuted)
    } catch {
      // ignore invalid storage
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ stationId, volume, isMuted }),
    )
  }, [stationId, volume, isMuted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
    audio.muted = isMuted
  }, [volume, isMuted])

  useEffect(() => {
    const origins = [...new Set(STATIONS.map((s) => new URL(s.streamUrl).origin))]
    const links = origins.map((origin) => {
      const link = document.createElement('link')
      link.rel = 'preconnect'
      link.href = origin
      link.crossOrigin = 'anonymous'
      document.head.appendChild(link)
      return link
    })

    return () => {
      links.forEach((link) => link.remove())
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    clearRetryTimer()
    retryCountRef.current = 0
    audio.src = activeStation.streamUrl
    audio.load()

    if (isPlaying) {
      attemptPlay('Switching station...')
    } else {
      setStatus('Ready')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStation])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      attemptPlay('Connecting...')
    } else {
      clearRetryTimer()
      audio.pause()
      setStatus('Paused')
    }

    return () => clearRetryTimer()
  }, [isPlaying])

  return (
    <div className="app-shell">
      <main className="player-card">
        <header>
          <p className="eyebrow">R A A G D I O</p>
          <h1>Global Classical Radio</h1>
          <p className="tagline">Handpicked stations across 6 timeless genres.</p>
        </header>

        <section>
          <label htmlFor="station" className="label">Genre station</label>
          <select
            id="station"
            className="select"
            value={stationId}
            onChange={(e) => setStationId(e.target.value)}
          >
            {STATIONS.map((station) => (
              <option key={station.id} value={station.id}>
                {station.name}
              </option>
            ))}
          </select>
          <p className="station-subtitle">{activeStation.subtitle}</p>
        </section>

        <section className="controls">
          <button className="primary" onClick={() => setIsPlaying((v) => !v)}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button className="secondary" onClick={() => setIsMuted((m) => !m)}>
            {isMuted ? 'Unmute' : 'Mute'}
          </button>
        </section>

        <section>
          <label htmlFor="volume" className="label">Volume: {Math.round(volume * 100)}%</label>
          <input
            id="volume"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="slider"
          />
        </section>

        <p className="status">{status}</p>

        <audio
          ref={audioRef}
          preload="metadata"
          onCanPlay={() => {
            if (isPlaying) setStatus('Playing')
          }}
          onWaiting={() => scheduleRetry('Buffering...')}
          onStalled={() => scheduleRetry('Network stalled.')}
          onError={() => scheduleRetry('Stream unavailable.')}
        />
      </main>
    </div>
  )
}

export default App
