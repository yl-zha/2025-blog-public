'use client'

import { useState } from 'react'
import { Plus, Rss, X } from 'lucide-react'
import type { SiteContent } from '../../stores/config-store'
import { Input } from '@/components/ui/input'

interface RssFeedsSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function RssFeedsSection({ formData, setFormData }: RssFeedsSectionProps) {
	const [newFeedUrl, setNewFeedUrl] = useState('')
	const [newFeedTitle, setNewFeedTitle] = useState('')

	const rssFeeds = formData.rssFeeds || []

	const addFeed = () => {
		if (!newFeedUrl.trim()) return

		const newFeed = {
			url: newFeedUrl.trim(),
			title: newFeedTitle.trim() || newFeedUrl.trim()
		}

		setFormData({ ...formData, rssFeeds: [...rssFeeds, newFeed] })

		setNewFeedUrl('')
		setNewFeedTitle('')
	}

	const removeFeed = (index: number) => {
		setFormData({ ...formData, rssFeeds: rssFeeds.filter((_: any, i: number) => i !== index) })
	}

	const updateFeedTitle = (index: number, title: string) => {
		setFormData({
			...formData,
			rssFeeds: rssFeeds.map((feed: any, i: number) => (i === index ? { ...feed, title } : feed))
		})
	}

	return (
		<div className='space-y-3'>
			{rssFeeds.length === 0 && <p className='text-xs text-slate-400'>暂未配置 RSS 订阅源</p>}
			{rssFeeds.map((feed: { url: string; title?: string }, index: number) => (
				<div
					key={index}
					className='flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 transition-colors hover:border-slate-300/80'>
					<Rss className='h-4 w-4 shrink-0 text-orange-500' />
					<div className='min-w-0 flex-1'>
						<Input
							type='text'
							value={feed.title || ''}
							onChange={e => updateFeedTitle(index, e.target.value)}
							placeholder='订阅源标题'
							className='py-1 text-xs'
						/>
						<Input type='text' value={feed.url} readOnly className='mt-1 py-1 text-xs text-slate-400' />
					</div>
					<button
						type='button'
						onClick={() => removeFeed(index)}
						title='删除订阅源'
						className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500'>
						<X className='h-4 w-4' />
					</button>
				</div>
			))}

			<div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
				<Input
					type='text'
					value={newFeedTitle}
					onChange={e => setNewFeedTitle(e.target.value)}
					placeholder='订阅源标题（可选）'
					className='py-1.5 text-xs sm:w-1/3'
				/>
				<Input
					type='url'
					value={newFeedUrl}
					onChange={e => setNewFeedUrl(e.target.value)}
					placeholder='订阅源 URL'
					className='flex-1 py-1.5 text-xs'
					onKeyDown={e => {
						if (e.key === 'Enter') {
							e.preventDefault()
							addFeed()
						}
					}}
				/>
				<button
					type='button'
					onClick={addFeed}
					disabled={!newFeedUrl.trim()}
					className='brand-btn shrink-0 justify-center px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50'>
					<Plus className='h-3.5 w-3.5' />
					添加
				</button>
			</div>
		</div>
	)
}
