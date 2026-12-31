'use client'

import type { SiteContent } from '../stores/config-store'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { FEATURE_SWITCHES } from './constants'

interface PreferencesSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function PreferencesSection({ formData, setFormData }: PreferencesSectionProps) {
	const protection = formData.passwordProtection ?? { enabled: false, items: [], password: '' }
	const labels: Record<string, string> = { blog: '笔记', projects: '项目', share: '收藏', about: '关于' }

	const toggleProtectionItem = (key: string) => {
		const items = protection.items || []
		const newItems = items.includes(key) ? items.filter((i: string) => i !== key) : [...items, key]
		setFormData(prev => ({
			...prev,
			passwordProtection: { ...(prev.passwordProtection || protection), enabled: protection.enabled, items: newItems, password: protection.password }
		}))
	}

	return (
		<div className='space-y-4'>
			<div className='divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				{FEATURE_SWITCHES.map(item => (
					<div key={item.key} className='flex items-center justify-between gap-4 px-4 py-3.5'>
						<div className='min-w-0'>
							<div className='text-primary text-sm font-medium'>{item.label}</div>
							<div className='mt-0.5 text-xs text-slate-500'>{item.desc}</div>
						</div>
						<Switch
							checked={Boolean(formData[item.key])}
							onChange={checked => setFormData({ ...formData, [item.key]: checked })}
							size='sm'
							ariaLabel={item.label}
						/>
					</div>
				))}
			</div>

			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 text-sm font-semibold text-slate-900'>导航密码保护</div>
				<div className='space-y-3'>
					<label className='flex items-center justify-between gap-3'>
						<span className='text-sm text-slate-600'>启用密码保护</span>
						<Switch
							checked={protection.enabled ?? false}
							onChange={checked =>
								setFormData(prev => ({
									...prev,
									passwordProtection: {
										...(prev.passwordProtection || protection),
										enabled: checked,
										items: prev.passwordProtection?.items || [],
										password: prev.passwordProtection?.password || ''
									}
								}))
							}
							size='sm'
							ariaLabel='启用密码保护'
						/>
					</label>

					{protection.enabled && (
						<>
							<div className='flex flex-wrap gap-2'>
								{Object.entries(labels).map(([key, label]) => {
									const isSelected = (protection.items || []).includes(key)
									return (
										<button
											key={key}
											type='button'
											onClick={() => toggleProtectionItem(key)}
											className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
												isSelected ? 'brand-btn text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
											}`}>
											{label}
										</button>
									)
								})}
							</div>
							<Input
								type='password'
								placeholder='设置访问密码'
								value={protection.password || ''}
								onChange={e =>
									setFormData(prev => ({
										...prev,
										passwordProtection: {
											...(prev.passwordProtection || protection),
											enabled: true,
											items: prev.passwordProtection?.items || [],
											password: e.target.value
										}
									}))
								}
								autoComplete='new-password'
							/>
						</>
					)}
				</div>
			</div>
		</div>
	)
}
