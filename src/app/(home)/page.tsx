'use client'

import './bamboo-home.css'
import './bamboo-opening.css'
import HiCard from '@/app/(home)/hi-card'
import ArtCard from '@/app/(home)/art-card'
import ClockCard from '@/app/(home)/clock-card'
import CalendarCard from '@/app/(home)/calendar-card'
import SocialButtons from '@/app/(home)/social-buttons'
import ShareCard from '@/app/(home)/share-card'
import AritcleCard from '@/app/(home)/aritcle-card'
import WriteButtons from '@/app/(home)/write-buttons'
import LikePosition from './like-position'
import BeianCard from './beian-card'
import RssReader from './rss-reader'
import { useSize } from '@/hooks/use-size'
import { motion } from 'motion/react'
import { useLayoutEditStore } from './stores/layout-edit-store'
import { getActiveThemeId, useConfigStore } from './stores/config-store'
import { toast } from 'sonner'
import ConfigDialog from './config-dialog/index'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SnowfallBackground from '@/layout/backgrounds/snowfall'
import { PasswordDialog } from '@/components/password-dialog'

/** 可见时才渲染子组件，避免首屏加载过多 motion 动画 */
function LazyMount({ children, className = '' }: { children: React.ReactNode; className?: string }) {
	const ref = useRef<HTMLDivElement>(null)
	const [visible, setVisible] = useState(false)

	useEffect(() => {
		if (!ref.current) return
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setVisible(true)
					observer.disconnect()
				}
			},
			{ rootMargin: '200px' }
		)
		observer.observe(ref.current)
		return () => observer.disconnect()
	}, [])

	return (
		<div ref={ref} className={className}>
			{visible ? children : null}
		</div>
	)
}

export default function Home() {
	const { maxSM } = useSize()
	const { cardStyles, configDialogOpen, setConfigDialogOpen, siteContent } = useConfigStore()
	const [opening, setOpening] = useState(() => getActiveThemeId(siteContent) === 'bamboo-ink')
	const [pendingShortcut, setPendingShortcut] = useState(false)
	const shortcutPassword = siteContent.passwordProtection?.password || ''
	const needsShortcutPassword = Boolean(shortcutPassword)

	useLayoutEffect(() => {
		if (!opening) return
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setOpening(false)
			return
		}
		const wasInert = document.body.inert
		document.body.inert = true
		let active = true
		const frame = requestAnimationFrame(() => {
			const animations = document.getAnimations().filter(a => a instanceof CSSAnimation && a.animationName.startsWith('bamboo-'))
			Promise.allSettled(animations.map(a => a.finished)).then(() => {
				if (active) setOpening(false)
			})
		})
		return () => {
			active = false
			cancelAnimationFrame(frame)
			document.body.inert = wasInert
		}
	}, [opening])
	const editing = useLayoutEditStore(state => state.editing)
	const saveEditing = useLayoutEditStore(state => state.saveEditing)
	const cancelEditing = useLayoutEditStore(state => state.cancelEditing)

	const handleSave = () => {
		saveEditing()
		toast.success('首页布局偏移已保存（尚未提交到远程配置）')
	}

	const handleCancel = () => {
		cancelEditing()
		toast.info('已取消此次拖拽布局修改')
	}

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === ',')) {
				e.preventDefault()
				if (needsShortcutPassword) {
					setPendingShortcut(true)
				} else {
					setConfigDialogOpen(true)
				}
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [needsShortcutPassword, setConfigDialogOpen])

	return (
		<>
			{siteContent.enableChristmas && <SnowfallBackground zIndex={0} count={!maxSM ? 125 : 20} />}

			{editing && (
				<div className='pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-6'>
					<div className='pointer-events-auto flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-2 shadow-lg backdrop-blur'>
						<span className='text-xs text-gray-600'>正在编辑首页布局，拖拽卡片调整位置</span>
						<div className='flex gap-2'>
							<motion.button
								type='button'
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								onClick={handleCancel}
								className='rounded-xl border bg-white px-3 py-1 text-xs font-medium text-gray-700'>
								取消
							</motion.button>
							<motion.button type='button' whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSave} className='brand-btn px-3 py-1 text-xs'>
								保存偏移
							</motion.button>
						</div>
					</div>
				</div>
			)}

			<div data-opening={opening || undefined} className='home-cards max-sm:flex max-sm:flex-col max-sm:items-center max-sm:gap-6 max-sm:pt-28 max-sm:pb-20'>
				{cardStyles.artCard?.enabled !== false && <ArtCard />}
				{cardStyles.hiCard?.enabled !== false && <HiCard />}
				{!maxSM && cardStyles.clockCard?.enabled !== false && (
					<LazyMount><ClockCard /></LazyMount>
				)}
				{!maxSM && cardStyles.calendarCard?.enabled !== false && (
					<LazyMount><CalendarCard /></LazyMount>
				)}
				{cardStyles.socialButtons?.enabled !== false && (
					<LazyMount><SocialButtons /></LazyMount>
				)}
				{!maxSM && cardStyles.shareCard?.enabled !== false && (
					<LazyMount><ShareCard /></LazyMount>
				)}
				{cardStyles.articleCard?.enabled !== false && <AritcleCard />}
				{!maxSM && cardStyles.writeButtons?.enabled !== false && (
					<LazyMount><WriteButtons /></LazyMount>
				)}
				{cardStyles.likePosition?.enabled !== false && (
					<LazyMount><LikePosition /></LazyMount>
				)}
				{cardStyles.beianCard?.enabled !== false && (
					<LazyMount><BeianCard /></LazyMount>
				)}
				{cardStyles.rssReader?.enabled !== false && (
					<LazyMount><RssReader /></LazyMount>
				)}
			</div>

			{siteContent.enableChristmas && <SnowfallBackground zIndex={2} count={!maxSM ? 125 : 20} />}
			<PasswordDialog
				open={pendingShortcut}
				password={shortcutPassword}
				onSuccess={() => {
					setPendingShortcut(false)
					setConfigDialogOpen(true)
				}}
				onCancel={() => setPendingShortcut(false)}
			/>
			<ConfigDialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} />
		</>
	)
}
