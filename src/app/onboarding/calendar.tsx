import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Linking, Pressable, Text, View } from 'react-native'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import CalendarImportForm from '@/components/Timetable/calendar-import-form'
import { projectLinks } from '@/data/project-links'
import { useAccountStore } from '@/hooks/useAccountStore'
import { calendarDocsUrl } from '@/utils/docs-links'

export default function OnboardingCalendar(): React.JSX.Element {
	const { t, i18n } = useTranslation('onboarding')
	const router = useRouter()
	const signedIn = useAccountStore((state) => state.status === 'authenticated')
	const skip = (): void => router.push('/onboarding/done')
	const imported = (): void => router.replace('/onboarding/done')

	return (
		<OnboardingScreen
			step={4}
			title={t('calendar.title')}
			lead={t(signedIn ? 'calendar.leadSignedIn' : 'calendar.lead')}
			skip={{
				label: t('actions.skipForNow'),
				testID: 'onboarding-skip',
				onPress: skip
			}}
		>
			<CalendarImportForm
				compact
				confirmTestID="onboarding-calendar-import"
				onImported={imported}
			/>
			<View className="gap-1">
				<Text className="text-label text-sm leading-[18px]">
					{t('calendar.help')}
				</Text>
				<Pressable
					testID="onboarding-calendar-help"
					accessibilityRole="link"
					hitSlop={8}
					className="self-start min-h-11 justify-center active:opacity-60"
					onPress={() =>
						void Linking.openURL(
							calendarDocsUrl(i18n.language, projectLinks.website)
						).catch(() => {})
					}
				>
					<Text className="text-primary text-sm font-semibold">
						{t('calendar.showMeHow')}
					</Text>
				</Pressable>
			</View>
		</OnboardingScreen>
	)
}
