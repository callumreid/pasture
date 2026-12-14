"use client"

import { useEffect, useRef, useState } from "react"
import { condition, decayAt, HOUR } from "@/lib/pasture/health"
import { preview } from "./preview"
import styles from "./health.module.css"

export default function Health() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [minutes, setMinutes] = useState(1440)
  const [playing, setPlaying] = useState(false)
  const scene = useRef<ReturnType<typeof preview> | null>(null)

  useEffect(() => {
    const view = preview(canvas.current!)
    scene.current = view
    return () => view.dispose()
  }, [])
  useEffect(() => scene.current?.seek(minutes), [minutes])
  useEffect(() => {
    if (!playing) return
    if (minutes >= 1440) return setPlaying(false)
    const timer = window.setTimeout(() => setMinutes(Math.min(1440, minutes + 15)), 125)
    return () => window.clearTimeout(timer)
  }, [playing, minutes])

  const decay = decayAt(HOUR, HOUR + minutes * 60_000)
  const time = `${Math.floor(minutes / 60)}h${minutes % 60 ? " " + minutes % 60 + "m" : ""}`
  function seek(value: number) {
    setPlaying(false)
    setMinutes(value)
  }

  return (
    <main className={styles.demo}>
      <a className="brand" href="/">← Pasture</a>
      <h1>Cow health</h1>
      <p>After an hour waiting for review, a cow starts to thin. By tomorrow, only bones remain.</p>
      <div className={styles.field}>
        <canvas ref={canvas} aria-label={`A ${condition(decay).toLowerCase()} Hereford cow. Drag to look around.`} />
        <strong>{condition(decay)}</strong>
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => {
          if (minutes === 1440) setMinutes(0)
          setPlaying(!playing)
        }}>{playing ? "Pause" : minutes === 1440 ? "Replay" : "Play"}</button>
        <label htmlFor="wait">{time} in review</label>
      </div>
      <input id="wait" type="range" min={0} max={1440} step={15} value={minutes}
        aria-valuetext={time} onChange={(e) => seek(e.target.valueAsNumber)} />
      <div className={styles.ticks}>
        {[0, 6, 12, 18, 24].map(h => <button key={h} onClick={() => seek(h * 60)}>{h}h</button>)}
      </div>
      <p className={styles.note}>Sample cow · Drag to rotate. Move the slider to change the wait.</p>
      <p className={styles.note}>Thanks to <strong>Tobi Opeyemi</strong> for the cow health idea!</p>
    </main>
  )
}
