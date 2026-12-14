import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const WIDTH = 300
const HEIGHT = 400
const LANES = [55, 150, 245]
const SENSOR_RANGE = 250
const EVADE_THRESHOLD = 155
const button = 'border p-4  bg-neutral-700 text-white hover:bg-neutral-800 transition-all duration-300 border-neutral-300 rounded-md'

type Enemy = { lane: number; x: number; y: number; w: number; h: number; color: string }
type RadarState = {
  playerLane: number; playerX: number; enemies: Enemy[]; roadOffset: number
  distance: number; crashed: boolean; paused: boolean; spawnTimer: number; cooldown: number
}
type Ray = { distance: number; enemy: Enemy | null }
type Telemetry = {
  playerX: number; playerY: number; targetX: number | null; targetY: number | null
  dx: number; dy: number; left: number; center: number; right: number
}

const initialState = (): RadarState => ({
  playerLane: 1, playerX: LANES[1], enemies: [], roadOffset: 0, distance: 0,
  crashed: false, paused: false, spawnTimer: 180, cooldown: 0,
})
const emptyTelemetry: Telemetry = {
  playerX: 150, playerY: 340, targetX: null, targetY: null, dx: 0, dy: -SENSOR_RANGE,
  left: SENSOR_RANGE, center: SENSOR_RANGE, right: SENSOR_RANGE,
}

function drawCar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, player = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(-w / 2, -h / 2, w, h, 6)
  ctx.fill()
  ctx.fillStyle = '#0f172a'
  ctx.beginPath()
  ctx.roundRect(-w / 2 + 4, player ? -h / 2 + 10 : h / 2 - 20, w - 8, 12, 2)
  ctx.fill()
  ctx.fillStyle = player ? '#fef08a' : '#ef4444'
  const lightY = player ? -h / 2 : h / 2 - 3
  ctx.fillRect(-w / 2 + 4, lightY, 6, 3)
  ctx.fillRect(w / 2 - 10, lightY, 6, 3)
  ctx.restore()
}

export function RadarSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<RadarState>(initialState())
  const speedRef = useRef(4)
  const autoRef = useRef(true)
  const [speed, setSpeed] = useState(4)
  const [autoEvade, setAutoEvade] = useState(true)
  const [crashMessage, setCrashMessage] = useState('')
  const [telemetry, setTelemetry] = useState(emptyTelemetry)
  const [frameState, setFrameState] = useState({ paused: false, crashed: false })

  const movePlayer = (direction: number) => {
    const game = gameRef.current
    const next = game.playerLane + direction
    if (!game.crashed && !game.paused && next >= 0 && next < LANES.length) game.playerLane = next
  }
  const togglePause = () => {
    const game = gameRef.current
    if (!game.crashed) {
      game.paused = !game.paused
      setFrameState({ paused: game.paused, crashed: game.crashed })
    }
  }
  const reset = () => {
    gameRef.current = initialState()
    setCrashMessage('')
    setFrameState({ paused: false, crashed: false })
  }

  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { autoRef.current = autoEvade }, [autoEvade])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    canvas.width = WIDTH
    canvas.height = HEIGHT
    let raf = 0
    let frame = 0

    const castRay = (game: RadarState, laneX: number, noseY: number): Ray => {
      let distance = SENSOR_RANGE
      let hit: Enemy | null = null
      for (const enemy of game.enemies) {
        const dx = enemy.x - laneX
        const forward = -(enemy.y + enemy.h / 2 - noseY)
        if (Math.abs(dx) < 26 && forward > -20 && forward < distance) {
          distance = Math.max(0, Math.round(forward))
          hit = enemy
        }
      }
      return { distance, enemy: hit }
    }
    const laneSafe = (game: RadarState, lane: number) =>
      lane >= 0 && lane < LANES.length && game.enemies.every(enemy =>
        Math.abs(enemy.x - LANES[lane]) >= 25 || Math.abs(enemy.y - 340) >= 115)
    const spawn = (game: RadarState) => {
      const lanes = [0, 1, 2]
      const first = lanes.splice(Math.floor(Math.random() * lanes.length), 1)[0]
      const colors = ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981']
      const add = (lane: number) => game.enemies.push({
        lane, x: LANES[lane], y: -60, w: 34, h: 54,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
      add(first)
    }
    const draw = () => {
      const game = gameRef.current
      const currentSpeed = speedRef.current
      if (!game.crashed && !game.paused) {
        game.roadOffset = (game.roadOffset + currentSpeed) % 40
        game.distance += currentSpeed
        game.playerX += (LANES[game.playerLane] - game.playerX) * 0.25
        game.spawnTimer += currentSpeed
        if (game.spawnTimer >= 230) { spawn(game); game.spawnTimer = 0 }
        for (let i = game.enemies.length - 1; i >= 0; i--) {
          const enemy = game.enemies[i]
          enemy.y += currentSpeed * 0.85
          if (Math.abs(game.playerX - enemy.x) < (34 + enemy.w) * 0.42 &&
            Math.abs(340 - enemy.y) < (54 + enemy.h) * 0.44) {
            game.crashed = true
            setCrashMessage(`D = [${Math.round(enemy.x - game.playerX)}, ${Math.round(enemy.y - 340)}] | ||D|| < Batas Aman`)
            setFrameState({ paused: game.paused, crashed: true })
          }
          if (enemy.y > HEIGHT + 80) game.enemies.splice(i, 1)
        }
      }

      ctx.fillStyle = '#090d16'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(12, 0, 4, HEIGHT)
      ctx.fillRect(WIDTH - 16, 0, 4, HEIGHT)
      ctx.strokeStyle = '#334155'
      ctx.lineWidth = 2
      ctx.setLineDash([20, 20])
      ctx.lineDashOffset = -game.roadOffset
      for (const x of [102, 198]) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke()
      }
      ctx.setLineDash([])

      const noseY = 340 - 27
      const center = castRay(game, LANES[game.playerLane], noseY)
      const left = game.playerLane > 0 ? castRay(game, LANES[game.playerLane - 1], noseY) : { distance: 0, enemy: null }
      const right = game.playerLane < 2 ? castRay(game, LANES[game.playerLane + 1], noseY) : { distance: 0, enemy: null }
      if (!game.crashed && !game.paused && autoRef.current) {
        if (game.cooldown > 0) game.cooldown--
        if (center.distance < EVADE_THRESHOLD && game.cooldown === 0) {
          const previousLane = game.playerLane
          const safeLeft = laneSafe(game, game.playerLane - 1)
          const safeRight = laneSafe(game, game.playerLane + 1)
          if (safeLeft && left.distance > center.distance && (!safeRight || left.distance >= right.distance)) game.playerLane--
          else if (safeRight && right.distance > center.distance) game.playerLane++
          if (game.playerLane !== previousLane) game.cooldown = 12
        }
      }
      const ray = (x: number, distance: number, primary: boolean) => {
        const color = distance < EVADE_THRESHOLD ? '#ef4444' : distance < SENSOR_RANGE ? '#f59e0b' : '#10b981'
        ctx.save()
        ctx.strokeStyle = color
        ctx.lineWidth = primary ? 2.5 : 1.5
        ctx.globalAlpha = primary ? 0.85 : 0.45
        ctx.beginPath(); ctx.moveTo(game.playerX, noseY); ctx.lineTo(x, noseY - distance); ctx.stroke()
        if (distance < SENSOR_RANGE) {
          ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, noseY - distance, primary ? 4.5 : 3, 0, Math.PI * 2); ctx.fill()
        }
        ctx.restore()
      }

      if (autoRef.current) {
        if (game.playerLane > 0) ray(LANES[game.playerLane - 1], left.distance, false)
        if (game.playerLane < 2) ray(LANES[game.playerLane + 1], right.distance, false)
        ray(LANES[game.playerLane], center.distance, true)
      }

      game.enemies.forEach(enemy => drawCar(ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.color))
      drawCar(ctx, game.playerX, 340, 34, 54, '#38bdf8', true)
      frame++
      if (frame % 6 === 0) {
        const target = center.enemy
        const px = Math.round(game.playerX)
        setTelemetry({
          playerX: px, playerY: 340, targetX: target ? Math.round(target.x) : null,
          targetY: target ? Math.round(target.y) : null, dx: target ? Math.round(target.x) - px : 0,
          dy: target ? Math.round(target.y) - 340 : -SENSOR_RANGE,
          left: left.distance, center: center.distance, right: right.distance,
        })
      }
      raf = requestAnimationFrame(draw)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') movePlayer(-1)
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') movePlayer(1)
      if (event.code === 'Space') { event.preventDefault(); togglePause() }
    }
    window.addEventListener('keydown', onKeyDown)
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKeyDown) }
  }, [])

  const rayClass = (distance: number) => distance < EVADE_THRESHOLD ? 'text-rose-400' : distance < SENSOR_RANGE ? 'text-amber-600' : 'text-emerald-400'
  const status = telemetry.center < EVADE_THRESHOLD
    ? ['MENGHINDAR', 'bg-rose-500/20 text-rose-500 border-rose-500/30']
    : telemetry.center < SENSOR_RANGE
      ? ['BERSIAP MENGHINDAR', 'bg-amber-600/20 text-amber-600 border-amber-600/30']
      : ['AMAN', 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30']

  return (
    <section className='min-h-dvh max-w-5xl mx-auto'>
      <div className="flex w-full">
        <div className='w-1/2 relative flex flex-col'>
          <div className="grid grid-cols-3 gap-3 text-center mb-4 font-mono">
            {(['left', 'center', 'right'] as const).map((key, index) => {
              const blocked = (key === 'left' && telemetry.playerX <= 55) || (key === 'right' && telemetry.playerX >= 245)
              return <div key={key} className="">
                <div className="mb-1">Sensor {['Kiri', 'Depan', 'Kanan'][index]}</div>
                <div className={`text-2xl font-bold ${blocked ? 'text-slate-600' : rayClass(telemetry[key])}`}>{blocked ? '-' : `${telemetry[key]} m`}</div>
              </div>
            })}
          </div>
          <canvas ref={canvasRef} className="w-full grow block" aria-label="Simulasi radar tabrakan" />
          {frameState.crashed && (
            <div className="absolute inset-0 bg-red-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
              <div className="text-red-400 font-mono text-2xl font-bold mb-2">TABRAKAN!</div>
              <p className="text-sm text-slate-300 mb-4 font-mono">{crashMessage}</p>
              <button onClick={reset} className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition shadow-lg">Mulai Ulang</button>
            </div>
          )}
          <div className='grid grid-cols-2 p-2 gap-2'>
            <div className=''>
              <label htmlFor="text-lg">Kecepatan Relatif (V_rel) :</label>
              <div className='flex p-2 gap-4 items-center'>
                <button onClick={() => setSpeed(speed > 2 ? speed - 1 : 2)} className={`px-2 border rounded p-4 bg-neutral-200 border-neutral-300 text-lg`}>-</button>
                <span className="text-2xl">{speed}0 KM/j</span>
                <button onClick={() => setSpeed(speed < 7 ? speed + 1 : 7)} className={`px-2 border rounded p-4 bg-neutral-200 border-neutral-300 text-lg`}>+</button>
              </div>
            </div>
            <div className='flex flex-col'>
              <p>Status :</p>
              <span className={`px-2.5 py-1 rounded-md w-full font-mono flex items-center justify-center text-xl grow font-bold border ${status[1]}`}>{status[0]}</span>
            </div>
          </div>
        </div>
        <div className='space-y-8  p-8 grow flex flex-col justify-center'>
          <button onClick={togglePause} className={` ${button} flex items-center justify-center gap-2`}>
            {frameState.paused ? <Play /> : <Pause />}
            {frameState.paused ? 'Lanjut' : 'Jeda'}
          </button>
          <div className='space-y-4 '>
            <h1 className='font-bold text-xl'>Sistem Penghindar Otomatis</h1>
            <div className="flex items-center gap-2">
              <input type="checkbox" className='size-6' checked={autoEvade} onChange={event => setAutoEvade(event.target.checked)} />
              <span className='text-lg'>aktifkan sistem</span>
            </div>
            {!autoEvade && (<div className='grid grid-cols-2'>
              <button onClick={() => movePlayer(-1)} className={`${button} flex items-center justify-center gap-1`}><span>←</span></button>
              <button onClick={() => movePlayer(1)} className={`${button} flex items-center justify-center gap-1`}><span>→</span></button>
            </div>)}
            <hr />
            <div className='space-y-4 w-full'>
              <VectorCard label="Mobil (P_vehicle)" color="text-sky-400" values={[telemetry.playerX, telemetry.playerY]} />
              <VectorCard label="Mobil Lain di Lajur Sama (P_object)" color="text-amber-400" values={[telemetry.targetX ?? '-', telemetry.targetY ?? '-']} />
              <VectorCard label="Selisih (D = P_v - P_o)" color="text-rose-400" values={[telemetry.dx, telemetry.dy]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function VectorCard({ label, values }: { label: string; color: string; values: (number | string)[] }) {
  return <div className="flex items-center justify-between">
    <div className="mb-2 font-mono">{label}</div>
    <div className="flex items-centerpy-1">
      <div className={`font-mono text-sm font-bold border-x text-lg rounded-lg p-2 border-neutral-500 space-y-2`}>
        <div className="flex flex-col text-right leading-tight">{values.map((value, i) => <span key={i}>{value}</span>)}</div>
      </div>
    </div>
  </div>
}
