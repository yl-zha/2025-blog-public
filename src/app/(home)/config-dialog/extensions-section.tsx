'use client'

import { Bell, Rss } from 'lucide-react'
import { WecomSettings } from './site-settings/wecom-settings'
import { RssFeedsSection } from './site-settings/rss-feeds-section'
import type { SiteContent } from '../stores/config-store'

interface ExtensionsSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function ExtensionsSection({ formData, setFormData }: ExtensionsSectionProps) {
	return (
		<div className='space-y-4'>
			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900'>
					<Rss className='h-4 w-4 text-slate-400' />
					RSS 订阅源
				</div>
				<RssFeedsSection formData={formData} setFormData={setFormData} />
			</div>

			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900'>
					<Bell className='h-4 w-4 text-slate-400' />
					挪车通知
				</div>
				<WecomSettings formData={formData} setFormData={setFormData} />
			</div>
		</div>
	)
}
