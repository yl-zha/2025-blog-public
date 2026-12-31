'use client'

import { useMemo, useState } from 'react'
import { CloudSun, LocateFixed, Search } from 'lucide-react'
import { toast } from 'sonner'
import type { SiteContent, WeatherConfig } from '../stores/config-store'
import { Input, Switch } from '@/components/ui'
import { cityGroups, nearestCity } from '@/components/weather/cityDirectory.js'

interface WeatherSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

const DEFAULT_WEATHER: Required<WeatherConfig> = {
	enabled: false,
	city: '成都',
	lat: 30.66667,
	lon: 104.06667
}

export function WeatherSection({ formData, setFormData }: WeatherSectionProps) {
	const weather: Required<WeatherConfig> = { ...DEFAULT_WEATHER, ...(formData.weather ?? {}) }
	const [query, setQuery] = useState('')
	const [locating, setLocating] = useState(false)

	const updateWeather = (patch: Partial<WeatherConfig>) => {
		setFormData(prev => ({
			...prev,
			weather: { ...DEFAULT_WEATHER, ...(prev.weather ?? {}), ...patch }
		}))
	}

	const allCities = useMemo(() => {
		const seen = new Set<string>()
		const rows: Array<{ city: string; region?: string; lat: number; lon: number }> = []
		for (const group of cityGroups) {
			for (const c of group.cities) {
				if (!c || seen.has(c.city)) continue
				seen.add(c.city)
				rows.push(c)
			}
		}
		return rows
	}, [])

	const filtered = useMemo(() => {
		const q = query.trim()
		if (!q) return allCities.slice(0, 60)
		return allCities.filter(c => c.city.includes(q) || (c.region || '').includes(q)).slice(0, 60)
	}, [allCities, query])

	const useLocation = () => {
		if (!navigator.geolocation) {
			toast.error('当前浏览器不支持定位')
			return
		}
		setLocating(true)
		navigator.geolocation.getCurrentPosition(
			pos => {
				setLocating(false)
				const city = nearestCity(pos.coords.latitude, pos.coords.longitude)
				if (city) {
					updateWeather({ city: city.city, lat: city.lat, lon: city.lon })
					toast.success(`已定位到 ${city.city}`)
				} else {
					// 附近没有城市：直接用定位坐标
					updateWeather({
						city: `定位 ${pos.coords.latitude.toFixed(2)},${pos.coords.longitude.toFixed(2)}`,
						lat: pos.coords.latitude,
						lon: pos.coords.longitude
					})
					toast.success('已使用当前定位坐标')
				}
			},
			() => {
				setLocating(false)
				toast.error('定位失败，请检查浏览器权限')
			},
			{ enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
		)
	}

	return (
		<div className='space-y-4'>
			<div className='divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='flex items-center justify-between gap-4 px-4 py-3.5'>
					<div className='min-w-0'>
						<div className='text-primary flex items-center gap-2 text-sm font-medium'>
							<CloudSun className='text-brand h-4 w-4' />
							动态天气背景
						</div>
						<div className='mt-0.5 text-xs text-slate-500'>
							按实时天气在页面背景显示雨丝、玻璃水滴、雪花与闪电；关闭则保持原背景
						</div>
					</div>
					<Switch
						checked={Boolean(weather.enabled)}
						onChange={checked => updateWeather({ enabled: checked })}
						ariaLabel='动态天气背景'
					/>
				</div>
			</div>

			{weather.enabled && (
				<div className='space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
					<div className='flex items-center justify-between gap-3'>
						<div>
							<div className='text-sm font-semibold text-slate-900'>天气位置</div>
							<div className='mt-0.5 text-[11px] text-slate-400'>当前：{weather.city || '未选择'}（{Number(weather.lat).toFixed(2)}, {Number(weather.lon).toFixed(2)}）</div>
						</div>
						<button
							type='button'
							onClick={useLocation}
							disabled={locating}
							className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50'>
							<LocateFixed className='h-3.5 w-3.5' />
							{locating ? '定位中…' : '使用我的位置'}
						</button>
					</div>

					<div className='relative'>
						<Search className='pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400' />
						<Input
							type='text'
							value={query}
							onChange={e => setQuery(e.target.value)}
							placeholder='搜索城市，例如：成都 / 杭州 / 海淀'
							className='py-1.5 pl-8 text-xs'
						/>
					</div>

					<div className='grid max-h-40 grid-cols-3 gap-1.5 overflow-y-auto sm:grid-cols-4'>
						{filtered.map(c => {
							const active = c.city === weather.city
							return (
								<button
									key={c.city}
									type='button'
									onClick={() => updateWeather({ city: c.city, lat: c.lat, lon: c.lon })}
									className={`truncate rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
										active ? 'brand-btn text-white' : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100'
									}`}
									title={c.region || c.city}>
									{c.city}
								</button>
							)
						})}
						{filtered.length === 0 && <div className='col-span-full py-4 text-center text-xs text-slate-400'>没有匹配的城市</div>}
					</div>

					<div className='text-[11px] leading-relaxed text-slate-400'>
						天气数据来自 Open-Meteo（浏览器直连，不需要服务端代理），约每 10 分钟刷新一次。
					</div>
				</div>
			)}
		</div>
	)
}
