'use client'

import { ANIMATION_DELAY, CARD_SPACING } from '@/consts'
import { Pen } from 'lucide-react'
import PenSVG from '@/svgs/pen.svg'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { getActiveThemeId, useConfigStore } from './stores/config-store'
import { useCenterStore } from '@/hooks/use-center'
import { useRouter } from 'next/navigation'
import { useSize } from '@/hooks/use-size'
import DotsSVG from '@/svgs/dots.svg'
import { HomeDraggableLayer } from './home-draggable-layer'
import { PasswordDialog } from '@/components/password-dialog'

export default function WriteButton() {
	const center = useCenterStore()
	const { cardStyles, setConfigDialogOpen, siteContent } = useConfigStore()
	const { maxSM, init } = useSize()
	const router = useRouter()
	const styles = cardStyles.writeButtons
	const hiCardStyles = cardStyles.hiCard
	const clockCardStyles = cardStyles.clockCard
	const theme = getActiveThemeId(siteContent)
	const bamboo = theme === 'bamboo-ink'

	const [show, setShow] = useState(false)
	const [pendingOpen, setPendingOpen] = useState(false)

	const password = siteContent.passwordProtection?.password || ''

	useEffect(() => {
		if (bamboo) return
		const timer = setTimeout(() => setShow(true), styles.order * ANIMATION_DELAY * 1000)
		return () => clearTimeout(timer)
	}, [styles.order, bamboo])

	const handleOpenConfig = () => {
		setPendingOpen(true)
	}

	const handlePasswordSuccess = () => {
		setPendingOpen(false)
		setConfigDialogOpen(true)
	}

	const handlePasswordCancel = () => {
		setPendingOpen(false)
	}

	if (maxSM) return null

	if (bamboo ? !init : !show) return null

	const x = styles.offsetX !== null ? center.x + styles.offsetX : center.x + CARD_SPACING + hiCardStyles.width / 2
	const y = styles.offsetY !== null ? center.y + styles.offsetY : center.y - clockCardStyles.offset - styles.height - CARD_SPACING / 2 - clockCardStyles.height

	return (
		<>
			<PasswordDialog
				open={pendingOpen}
				password={password}
				onSuccess={handlePasswordSuccess}
				onCancel={handlePasswordCancel}
			/>
			<HomeDraggableLayer cardKey='writeButtons' x={x} y={y} width={styles.width} height={styles.height}>
				<motion.div initial={{ left: x, top: y }} animate={{ left: x, top: y }} className='home-actions absolute flex items-center gap-4'>
					<motion.button
						onClick={() => router.push('/write')}
						initial={bamboo ? false : { opacity: 0, scale: 0.6 }}
						animate={{ opacity: 1, scale: 1 }}
						whileHover={bamboo ? undefined : { scale: 1.05 }}
						whileTap={bamboo ? undefined : { scale: 0.95 }}
						style={bamboo ? undefined : { boxShadow: 'inset 0 0 12px rgba(255, 255, 255, 0.4)' }}
						className={bamboo ? 'home-write' : 'home-write brand-btn whitespace-nowrap'}>
						{siteContent.enableChristmas && (
							<>
								<img
									src='/images/christmas/snow-8.webp'
									alt='Christmas decoration'
									className='pointer-events-none absolute'
									style={{ width: 60, left: -2, top: -4, opacity: 0.95 }}
								/>
							</>
						)}

						{bamboo ? <Pen size={16} strokeWidth={1.65} aria-hidden /> : <PenSVG />}
						<span>写文章</span>
					</motion.button>
					<motion.button
						initial={bamboo ? false : { opacity: 0, scale: 0.6 }}
						animate={{ opacity: 1, scale: 1 }}
						whileHover={bamboo ? undefined : { scale: 1.05 }}
						whileTap={bamboo ? undefined : { scale: 0.95 }}
						onClick={handleOpenConfig}
						aria-label='打开站点设置'
						className='home-settings p-2'>
						<DotsSVG className='h-6 w-6' />
					</motion.button>
				</motion.div>
			</HomeDraggableLayer>
		</>
	)
}
