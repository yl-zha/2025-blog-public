'use client'

import { motion } from 'motion/react'
import { useConfigStore, type CardStyles } from '../stores/config-store'
import { useLayoutEditStore } from '../stores/layout-edit-store'
import cardStylesDefault from '@/config/card-styles-default.json'

const CARD_LABELS: Record<string, string> = {
	artCard: '首图',
	hiCard: '中心',
	clockCard: '时钟',
	calendarCard: '日历',
	musicCard: '音乐',
	socialButtons: '联系',
	shareCard: '分享',
	articleCard: '文章',
	writeButtons: '写作',
	navCard: '导航',
	likePosition: '点赞',
	beianCard: '备案',
	rssReader: 'RSS'
}

/** 已下线的卡片（配置文件保留旧字段，但不再出现在布局编辑表） */
const REMOVED_CARDS = new Set(['hatCard'])

interface HomeLayoutProps {
	cardStylesData: CardStyles
	setCardStylesData: React.Dispatch<React.SetStateAction<CardStyles>>
	onClose?: () => void
}

export function HomeLayout({ cardStylesData, setCardStylesData, onClose }: HomeLayoutProps) {
	const { setCardStyles } = useConfigStore()
	const startEditing = useLayoutEditStore(state => state.startEditing)
	const editing = useLayoutEditStore(state => state.editing)

	const handleStartManualLayout = () => {
		setCardStyles(cardStylesData)
		startEditing()
		onClose?.()
	}

	const handleReset = () => {
		setCardStylesData(cardStylesDefault as unknown as CardStyles)
	}

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='text-xs text-slate-500'>（偏移代表相对中心的偏移；数字可直接改，也可进入主页拖拽）</div>
				<div className='flex shrink-0 items-center gap-2 whitespace-nowrap'>
					<motion.button
						whileHover={{ scale: 1.03 }}
						whileTap={{ scale: 0.97 }}
						type='button'
						onClick={handleReset}
						className='rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50'>
						重置
					</motion.button>
					<motion.button
						whileHover={{ scale: 1.03 }}
						whileTap={{ scale: 0.97 }}
						type='button'
						onClick={handleStartManualLayout}
						disabled={editing}
						className='brand-btn px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50'>
						{editing ? '主页正在编辑中' : '进入主页拖拽布局'}
					</motion.button>
				</div>
			</div>

			<div className='overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<table className='w-full border-collapse text-sm whitespace-nowrap'>
					<thead>
						<tr className='border-b border-slate-200/80 bg-slate-50/60 text-xs text-slate-500'>
							<th className='px-3 py-2.5 text-left font-medium'>卡片</th>
							<th className='px-3 py-2.5 text-left font-medium'>宽度</th>
							<th className='px-3 py-2.5 text-left font-medium'>高度</th>
							<th className='px-3 py-2.5 text-left font-medium'>显示顺序</th>
							<th className='px-3 py-2.5 text-left font-medium'>横向偏移</th>
							<th className='px-3 py-2.5 text-left font-medium'>纵向偏移</th>
							<th className='px-3 py-2.5 text-left font-medium'>启用</th>
						</tr>
					</thead>
					<tbody>
						{Object.entries(cardStylesData).filter(([key]) => !REMOVED_CARDS.has(key)).map(([key, cardStyle]: [string, any]) => (
							<tr key={key} className='border-b border-slate-100 last:border-0'>
								<td className='px-3 py-2 align-middle whitespace-nowrap font-medium text-slate-700'>
									{CARD_LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').trim()}
								</td>

								<td className='px-3 py-2'>
									{cardStyle.width !== undefined ? (
										<input
											type='number'
											value={cardStyle.width}
											onChange={e =>
												setCardStylesData(prev => ({
													...prev,
													[key]: {
														...prev[key as keyof CardStyles],
														width: parseInt(e.target.value) || 0
													}
												}))
											}
											className='no-spinner w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-xs'
										/>
									) : (
										<span className='text-xs text-gray-400'>-</span>
									)}
								</td>
								<td className='px-3 py-2'>
									{cardStyle.height !== undefined ? (
										<input
											type='number'
											value={cardStyle.height}
											onChange={e =>
												setCardStylesData(prev => ({
													...prev,
													[key]: {
														...prev[key as keyof CardStyles],
														height: parseInt(e.target.value) || 0
													}
												}))
											}
											className='no-spinner w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-xs'
										/>
									) : (
										<span className='text-xs text-gray-400'>-</span>
									)}
								</td>
								<td className='px-3 py-2'>
									<input
										type='number'
										value={cardStyle.order}
										onChange={e =>
											setCardStylesData(prev => ({
												...prev,
												[key]: {
													...prev[key as keyof CardStyles],
													order: parseInt(e.target.value) || 0
												}
											}))
										}
										className='no-spinner w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-xs'
									/>
								</td>
								<td className='px-3 py-2'>
									<input
										type='number'
										value={cardStyle.offsetX ?? ''}
										placeholder='null'
										onChange={e => {
											const value = e.target.value === '' ? null : parseInt(e.target.value) || 0
											setCardStylesData(prev => ({
												...prev,
												[key]: {
													...prev[key as keyof CardStyles],
													offsetX: value
												}
											}))
										}}
										className='no-spinner w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-xs'
									/>
								</td>
								<td className='px-3 py-2'>
									<input
										type='number'
										value={cardStyle.offsetY ?? ''}
										placeholder='null'
										onChange={e => {
											const value = e.target.value === '' ? null : parseInt(e.target.value) || 0
											setCardStylesData(prev => ({
												...prev,
												[key]: {
													...prev[key as keyof CardStyles],
													offsetY: value
												}
											}))
										}}
										className='no-spinner w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-xs'
									/>
								</td>
								<td className='px-3 py-2'>
									<input
										type='checkbox'
										checked={cardStyle.enabled ?? true}
										onChange={e =>
											setCardStylesData(prev => ({
												...prev,
												[key]: {
													...prev[key as keyof CardStyles],
													enabled: e.target.checked
												}
											}))
										}
										className='accent-brand h-4 w-4 rounded border-gray-300'
									/>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
