'use client'
import { PropsWithChildren, useEffect } from 'react'
import { useCenterInit } from '@/hooks/use-center'
import dynamic from 'next/dynamic'
import { ThemeBackground } from './backgrounds/theme-background'
import BlurredBubblesBackground from './backgrounds/blurred-bubbles'
import NavCard from '@/components/nav-card'
import { Toaster } from 'sonner'
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import { useSize, useSizeInit } from '@/hooks/use-size'
import { getActiveThemeId, useConfigStore } from '@/app/(home)/stores/config-store'
import { applyThemeToDocument } from '@/config/themes'
import { ScrollTopButton } from '@/components/scroll-top-button'
import { BambooScrollRail } from '@/components/bamboo-scroll-rail'
import { usePathname } from 'next/navigation'
import MusicCard from '@/components/music-card'

const WeatherFxBackground = dynamic(() => import('@/components/weather/WeatherFxBackground'), { ssr: false })

export default function Layout({ children }: PropsWithChildren) {
	const pathname = usePathname()
	const isHome = pathname === '/'
	useCenterInit()
	useSizeInit()
	const { cardStyles, siteContent, regenerateKey } = useConfigStore()
	const { maxSM, init } = useSize()
	const activeThemeId = getActiveThemeId(siteContent)

	useEffect(() => {
		applyThemeToDocument(activeThemeId)
	}, [activeThemeId])

	const backgroundImages = (siteContent.backgroundImages ?? []) as Array<{ id: string; url: string }>
	const currentBackgroundImageId = siteContent.currentBackgroundImageId
	const currentBackgroundImage =
		currentBackgroundImageId && currentBackgroundImageId.trim() ? backgroundImages.find(item => item.id === currentBackgroundImageId) : null
	const weather = siteContent.weather
	const weatherOn = Boolean(weather?.enabled)

	return (
		<>
			<Toaster
				position='bottom-right'
				richColors
				icons={{
					success: <CircleCheckIcon className='size-4' />,
					info: <InfoIcon className='size-4' />,
					warning: <TriangleAlertIcon className='size-4' />,
					error: <OctagonXIcon className='size-4' />,
					loading: <Loader2Icon className='size-4 animate-spin' />
				}}
				style={
					{
						'--border-radius': '12px'
					} as React.CSSProperties
				}
			/>
			{currentBackgroundImage ? (
				<div
					className='fixed inset-0 z-0 overflow-hidden'
					style={{
						backgroundImage: `url(${currentBackgroundImage.url})`,
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						backgroundRepeat: 'no-repeat'
					}}
				/>
			) : siteContent.themeId ? (
				<ThemeBackground themeId={activeThemeId} bubbleColors={siteContent.backgroundColors} regenerateKey={regenerateKey} />
			) : (
				<BlurredBubblesBackground colors={siteContent.backgroundColors} regenerateKey={regenerateKey} />
			)}

			{weatherOn && <WeatherFxBackground place={{ city: weather?.city, lat: weather?.lat, lon: weather?.lon }} />}

			<main className={isHome ? 'relative z-10 h-full' : 'relative z-10 h-full pl-16 max-sm:pl-0'}>
				{children}
				<NavCard />

				{!maxSM && cardStyles.musicCard?.enabled !== false && <MusicCard />}
			</main>

			{maxSM && init && <ScrollTopButton className='bg-brand/20 fixed right-6 bottom-8 z-50 shadow-md' />}
			{activeThemeId === 'bamboo-ink' && <BambooScrollRail />}
		</>
	)
}
