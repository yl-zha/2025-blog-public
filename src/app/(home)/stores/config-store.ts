import { create } from 'zustand'
import siteContent from '@/config/site-content.json'
import cardStyles from '@/config/card-styles.json'
import { DEFAULT_THEME_ID, getThemePreset, type ThemeId } from '@/config/themes'

export type WeatherConfig = {
	enabled?: boolean
	city?: string
	lat?: number
	lon?: number
}

export type SiteContent = Omit<typeof siteContent, 'themeId'> & {
	/** 可选：主题标识（不写时由 theme 字段颜色决定，写入后由主题预设驱动） */
	themeId?: ThemeId
	/** 可选：头像/图标更换后的缓存版本号 */
	avatarVersion?: number
	faviconVersion?: number
	/** 可选：动态天气（开关 + 位置） */
	weather?: WeatherConfig
}

export type CardStyles = typeof cardStyles

export function getActiveThemeId(content?: Partial<SiteContent>): ThemeId {
	return getThemePreset(content?.themeId ?? DEFAULT_THEME_ID).id
}

export function getAvatarUrl(content?: Partial<SiteContent>): string {
	return content?.avatarVersion ? `/images/avatar.png?v=${content.avatarVersion}` : '/images/avatar.png'
}

export function getFaviconUrl(content?: Partial<SiteContent>): string {
	return content?.faviconVersion ? `/favicon.png?v=${content.faviconVersion}` : '/favicon.png'
}

interface ConfigStore {
	siteContent: SiteContent
	cardStyles: CardStyles
	regenerateKey: number
	configDialogOpen: boolean
	setSiteContent: (content: SiteContent) => void
	setCardStyles: (styles: CardStyles) => void
	resetSiteContent: () => void
	resetCardStyles: () => void
	regenerateBubbles: () => void
	setConfigDialogOpen: (open: boolean) => void
}

const initialSiteContent = siteContent as SiteContent

export const useConfigStore = create<ConfigStore>((set, get) => ({
	siteContent: { ...initialSiteContent },
	cardStyles: { ...cardStyles },
	regenerateKey: 0,
	configDialogOpen: false,
	setSiteContent: (content: SiteContent) => {
		set({ siteContent: content })
	},
	setCardStyles: (styles: CardStyles) => {
		set({ cardStyles: styles })
	},
	resetSiteContent: () => {
		set({ siteContent: { ...initialSiteContent } })
	},
	resetCardStyles: () => {
		set({ cardStyles: { ...cardStyles } })
	},
	regenerateBubbles: () => {
		set(state => ({ regenerateKey: state.regenerateKey + 1 }))
	},
	setConfigDialogOpen: (open: boolean) => {
		set({ configDialogOpen: open })
	}
}))
