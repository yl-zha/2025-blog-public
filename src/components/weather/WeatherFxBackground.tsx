'use client'

import { useEffect, useRef } from 'react'
import { createGlass } from './glass.js'
import { advanceRain, paintRain, rainLight } from './rainField.js'
import { rainPattern, rainFlux } from './rainPattern.js'
import { discharge, lightning, snowfall } from './weatherSprites.js'
import { weatherProfile, weatherBudget } from './weatherProfile.js'
import { motionRandom } from './motionRandom.js'
import { fetchWeather, type WeatherReading } from './weatherClient'

interface WeatherFxBackgroundProps {
	place?: { city?: string; lat?: number; lon?: number } | null
	/** 0..1 强度倍率，默认 1 */
	strength?: number
}

type WeatherP = NonNullable<ReturnType<typeof weatherProfile>> & Record<string, any>

const TAU = Math.PI * 2
const DEFAULT_PLACE = { city: '成都', lat: 30.66667, lon: 104.06667 }

/**
 * Standalone dynamic weather layer (rain streaks + glass droplets + snow + lightning)
 * ported from CueSky's weather modules. No season / star / wallpaper-scene dependency.
 * Sits fixed behind page content, pointer-events none.
 */
export default function WeatherFxBackground({ place, strength = 1 }: WeatherFxBackgroundProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const placeRef = useRef(place)
	placeRef.current = place

	useEffect(() => {
		const canvasEl = canvasRef.current
		if (!canvasEl) return
		const ctxRaw = canvasEl.getContext('2d')
		if (!ctxRaw) return
		const canvas = canvasEl
		const ctx = ctxRaw

		let w = window.innerWidth
		let h = window.innerHeight
		let s = 1
		let density = 1
		let raf = 0
		let last = 0
		let t = 0
		let disposed = false
		let weather: WeatherReading | null = null
		let p: WeatherP | null = null
		let pattern: any = null

		// light model for rain/snow: derive from current is_day + mode
		const particles: any[] = []
		const glass = createGlass()
		let flash: any = null
		let flashAt = 0
		let nextStrike = 0
		let rainAccum = 0

		const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2)
			w = window.innerWidth
			h = window.innerHeight
			const budget = weatherBudget(w, h, dpr, 1)
			s = budget.scale
			density = budget.density * Math.max(0.15, strength)
			canvas.width = Math.max(1, Math.round(w * Math.min(1.65, dpr)))
			canvas.height = Math.max(1, Math.round(h * Math.min(1.65, dpr)))
			ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
			populate()
		}

		function populate() {
			if (!p) return
			const count = Math.round(
				density *
					(p.snow
						? 100 + 470 * p.intensity
						: p.rain
							? 130 + 745 * p.intensity + 1180 * (p.surfaceRain ?? p.intensity) ** 2
							: 0)
			)
			const random = motionRandom(12345 ^ (count + 1))
			while (particles.length < count) {
				particles.push({ x: random(), y: random(), depth: random(), seed: random() * TAU })
			}
			particles.length = count
		}

		function applyWeather(next: WeatherReading | null) {
			weather = next
			if (!next?.mode) {
				p = null
				particles.length = 0
				glass.reset()
				return
			}
			p = weatherProfile({}, next) as WeatherP
			populate()
		}

		// simple timers: refresh weather every 10 min, lightning strikes occasionally when storm
		let refreshTimer = 0
		async function loadWeather() {
			const target = placeRef.current ?? DEFAULT_PLACE
			try {
				const data = await fetchWeather(target)
				if (disposed) return
				applyWeather(data)
			} catch {
				// keep previous weather (or clear)
			}
		}
		loadWeather()
		refreshTimer = window.setInterval(loadWeather, 10 * 60 * 1000)

		function frame(now: number) {
			if (disposed) return
			raf = requestAnimationFrame(frame)
			if (!p) return
			const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
			last = now
			t += dt

			const mode = p.mode
			const storm = p.storm
			const day = weather?.is_day === 0 ? 0 : 1
			const wind = p.wind ?? 0
			// wind offset for particle advance uses cross sheet
			const frameData: any = {
				wind: wind,
				rainPattern: p.rain ? rainPattern(t, 0) : undefined,
				surfaceRain: rainFlux(p.surfaceRain ?? p.intensity, 1)
			}
			pattern = frameData.rainPattern

			ctx.clearRect(0, 0, w, h)

			// lightning
			if (storm && !reduced) {
				if (t > nextStrike) {
					nextStrike = t + 4 + Math.random() * 6
					flash = discharge([{ x: w * (0.2 + Math.random() * 0.6), y: h * (0.05 + Math.random() * 0.15), length: h * 0.25 }], {
						seed: Math.floor(Math.random() * 1e9),
						at: t
					})
					flashAt = t
				}
				if (flash) {
					flash.age = t - flashAt
					if (flash.age < 0.88) lightning(ctx, s, flash)
					else flash = null
				}
			}

			if (p.rain || p.snow) {
				const rainFrame = p.rain ? frameData : undefined
				if (p.rain) {
					advanceRain(particles, p, rainFrame, null, null, w, h, s, wind, dt)
					const light = rainLight(p, rainFrame, null)
					paintRain(ctx, particles, w, h, light, null)
				} else if (p.snow) {
					snowfall(ctx, p, w, h, s, t, particles, dt, wind)
				}
			}

			// glass droplets/snow flakes on pane
			const impact = { cross: wind, along: 0, normal: 0, load: p.rain || p.snow ? Math.min(1, p.intensity) : 0, heightM: 10, exposure: 1 }
			const pane = !p.snow && p.rain && !reduced ? glass.advance(p, w, h, s, dt, density, impact) : null
			if (pane) {
				glass.paint(ctx, p, w, h, s, dt, wind, null, 0, density, { day, direct: 0.06, sky: 0.2, sunX: 0.5, warmth: 0 }, pane, false)
			}
		}

		resize()
		window.addEventListener('resize', resize)
		raf = requestAnimationFrame(frame)

		return () => {
			disposed = true
			cancelAnimationFrame(raf)
			clearInterval(refreshTimer)
			window.removeEventListener('resize', resize)
		}
	}, [strength])

	return (
		<canvas
			ref={canvasRef}
			aria-hidden='true'
			className='pointer-events-none fixed inset-0 z-0'
			style={{ width: '100%', height: '100%' }}
		/>
	)
}
