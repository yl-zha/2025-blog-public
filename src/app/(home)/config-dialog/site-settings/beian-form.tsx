'use client'

import type { SiteContent } from '../../stores/config-store'
import { Input } from '@/components/ui/input'

interface BeianFormProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

type BeianKey = 'icp' | 'publicSecurity'
type BeianField = 'text' | 'link' | 'icon'

export function BeianForm({ formData, setFormData }: BeianFormProps) {
	const updateBeian = (type: BeianKey, field: BeianField, value: string) => {
		setFormData(prev => ({
			...prev,
			beian: {
				...(prev.beian || {}),
				[type]: {
					...(prev.beian?.[type] || { text: '', link: '', icon: '' }),
					[field]: value
				}
			}
		}))
	}

	const icp = formData.beian?.icp || { text: '', link: '', icon: '' }
	const publicSecurity = formData.beian?.publicSecurity || { text: '', link: '', icon: '' }

	return (
		<div className='space-y-5'>
			<div className='space-y-2'>
				<label className='mb-2 block text-sm font-medium'>ICP备案信息</label>
				<div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>备案号</label>
						<Input
							type='text'
							value={icp.text}
							onChange={e => updateBeian('icp', 'text', e.target.value)}
							placeholder='鄂ICP备12345678号-1'
						/>
					</div>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>备案链接（可选）</label>
						<Input
							type='url'
							value={icp.link}
							onChange={e => updateBeian('icp', 'link', e.target.value)}
							placeholder='https://beian.miit.gov.cn/'
						/>
					</div>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>图标路径（可选）</label>
						<Input
							type='text'
							value={icp.icon}
							onChange={e => updateBeian('icp', 'icon', e.target.value)}
							placeholder='/images/beian/icp.png'
						/>
					</div>
				</div>
			</div>

			<div className='space-y-2'>
				<label className='mb-2 block text-sm font-medium'>公安备案信息</label>
				<div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>备案号</label>
						<Input
							type='text'
							value={publicSecurity.text}
							onChange={e => updateBeian('publicSecurity', 'text', e.target.value)}
							placeholder='鄂公网安备42118202000164号'
						/>
					</div>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>备案链接（可选）</label>
						<Input
							type='url'
							value={publicSecurity.link}
							onChange={e => updateBeian('publicSecurity', 'link', e.target.value)}
							placeholder='http://www.beian.gov.cn/'
						/>
					</div>
					<div>
						<label className='text-secondary mb-1.5 block text-xs font-medium'>图标路径（可选）</label>
						<Input
							type='text'
							value={publicSecurity.icon}
							onChange={e => updateBeian('publicSecurity', 'icon', e.target.value)}
							placeholder='/images/beian/public-security.png'
						/>
					</div>
				</div>
			</div>

			<div className='rounded-xl border border-slate-200/80 bg-slate-50/60 p-4'>
				<h3 className='mb-3 text-sm font-medium'>备案信息预览</h3>
				<div className='flex flex-wrap items-center gap-2'>
					{icp.text && (
						<a
							href={icp.link || 'https://beian.miit.gov.cn/'}
							target='_blank'
							rel='noopener noreferrer'
							className='text-blue-600 hover:underline'>
							{icp.text}
						</a>
					)}
					{publicSecurity.icon && <img src={publicSecurity.icon} alt='公安备案图标' className='h-4 w-auto' />}
					{publicSecurity.text && (
						<a
							href={publicSecurity.link || 'http://www.beian.gov.cn/'}
							target='_blank'
							rel='noopener noreferrer'
							className='text-blue-600 hover:underline'>
							{publicSecurity.text}
						</a>
					)}
					{!icp.text && !publicSecurity.text && (
						<span className='text-sm text-slate-400 italic'>输入备案信息后将在此处显示预览</span>
					)}
				</div>
			</div>
		</div>
	)
}
