import { openForecast, openQuery } from './openForecast.js'
import { normalizeWeather } from './weatherInput.js'

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

type WeatherPlace = { city?: string; lat?: number; lon?: number }

export type WeatherReading = Record<string, any> & { mode?: string }

let cache: { key: string; at: number; data: WeatherReading } | null = null
let inflight: { key: string; promise: Promise<WeatherReading> } | null = null

/** Fetch current weather from Open-Meteo (browser direct, CORS open). */
export async function fetchWeather(place?: WeatherPlace | null, force = false): Promise<WeatherReading> {
	const lat = Number.isFinite(place?.lat) ? Number(place!.lat) : 30.66667
	const lon = Number.isFinite(place?.lon) ? Number(place!.lon) : 104.06667
	const key = `${lat.toFixed(4)},${lon.toFixed(4)}`
	const now = Date.now()
	// Reuse fresh readings for 10 minutes (Open-Meteo updates hourly).
	if (!force && cache && cache.key === key && now - cache.at < 10 * 60 * 1000) return cache.data
	if (inflight && inflight.key === key) return inflight.promise

	const promise = (async () => {
		const query = openQuery(lat.toFixed(5), lon.toFixed(5), 'basic')
		const res = await fetch(`${FORECAST_URL}?${query.toString()}`, { cache: 'no-store' })
		if (!res.ok) throw new Error(`weather http ${res.status}`)
		const raw = await res.json()
		const data = normalizeWeather(openForecast(raw, 'basic')) as WeatherReading
		if (!data || !data.mode) throw new Error('weather data unavailable')
		cache = { key, at: Date.now(), data }
		return data
	})()

	inflight = { key, promise }
	try {
		return await promise
	} finally {
		if (inflight?.promise === promise) inflight = null
	}
}

export function clearWeatherCache() {
	cache = null
}
