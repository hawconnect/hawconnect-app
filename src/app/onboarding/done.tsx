import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import EventItem from '@/components/Universal/event-item'
import PlatformIcon from '@/components/Universal/icon'
import { useFlowStore } from '@/hooks/useFlowStore'
import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import { useNow } from '@/hooks/useNow'
import { toColor } from '@/utils/uniwind-utils'
import { upcomingImportedClasses } from '@/utils/upcoming-imported-classes'

export default function OnboardingDone(): React.JSX.Element {
	const { t, i18n } = useTranslation('onboarding')
	const router = useRouter()
	const setOnboarded = useFlowStore((state) => state.setOnboarded)
	const calendars = useImportedCalendarStore((state) => state.calendars)
	const now = useNow(true)
	const next = useMemo(
		() => upcomingImportedClasses(calendars, now).events[0],
		[calendars, now]
	)
	const locale = i18n.language.startsWith('de') ? 'de-DE' : 'en-GB'
	const date = new Intl.DateTimeFormat(locale, {
		weekday: 'short',
		day: '2-digit',
		month: '2-digit',
		timeZone: 'Europe/Berlin'
	})
	const time = new Intl.DateTimeFormat(locale, {
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
		timeZone: 'Europe/Berlin'
	})
	const start = next ? new Date(next.start) : undefined
	const end = next ? new Date(next.end) : undefined
	const differentDay = start && end && date.format(start) !== date.format(end)
	const success = String(
		toColor(useCSSVariable('--color-success')) ?? '#15803d'
	)
	return (
		<OnboardingScreen
			title={t('done.title')}
			centered
			hero={
				<View
					className="w-20 h-20 rounded-infinite items-center justify-center"
					style={{ backgroundColor: `${success}22` }}
				>
					<PlatformIcon
						ios={{ name: 'checkmark', size: 34 }}
						android={{ name: 'check', size: 40 }}
						web={{ name: 'Check', size: 36 }}
						style={{ color: success }}
					/>
				</View>
			}
			primary={{
				label: t('done.start'),
				testID: 'onboarding-done',
				onPress: () => {
					setOnboarded()
					router.dismissTo('/(tabs)')
				}
			}}
		>
			{next && start && end ? (
				<View className="gap-3" testID="onboarding-next-class">
					<Text className="text-label text-base">{t('done.nextClass')}</Text>
					<EventItem
						title={next.title}
						subtitle={start <= now ? t('done.ongoing') : undefined}
						timeLabel={`${date.format(start)} · ${time.format(start)}–${differentDay ? `${date.format(end)} ` : ''}${time.format(end)}`}
						location={next.location || undefined}
					/>
				</View>
			) : (
				<Text className="text-label text-base leading-[22px] text-center">
					{t('done.hint')}
				</Text>
			)}
		</OnboardingScreen>
	)
}
