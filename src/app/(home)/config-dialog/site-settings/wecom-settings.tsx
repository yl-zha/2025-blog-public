'use client'

import type { SiteContent } from '../../stores/config-store'
import { Input } from '@/components/ui/input'

interface WecomSettingsProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function WecomSettings({ formData, setFormData }: WecomSettingsProps) {
	return (
		<div className='space-y-3'>
			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>微信 Webhook URL</label>
				<Input
					type='text'
					value={formData.wecomWebhookUrl || ''}
					onChange={e => setFormData({ ...formData, wecomWebhookUrl: e.target.value })}
					placeholder='https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...'
				/>
			</div>

			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>车主联系电话（可选）</label>
				<Input
					type='tel'
					value={formData.ncPhoneNumber || ''}
					onChange={e => setFormData({ ...formData, ncPhoneNumber: e.target.value })}
					placeholder='13800138000'
				/>
			</div>

			<p className='text-secondary text-xs'>配置后关于页面显示挪车通知功能，留空则显示原关于页面</p>
		</div>
	)
}
