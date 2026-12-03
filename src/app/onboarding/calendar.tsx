import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Linking, Text, View } from 'react-native'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import CalendarImportForm from '@/components/Timetable/calendar-import-form'
import { projectLinks } from '@/data/project-links'
import { calendarDocsUrl } from '@/utils/docs-links'

export default function OnboardingCalendar(): React.JSX.Element {
	const { t, i18n } = useTranslation('onboarding')
	const router = useRouter()
	const finish = (): void => router.push('/onboarding/done')

	return (
		<OnboardingScreen
			step={4}
			title={t('calendar.title')}
			lead={t('calendar.lead')}
			skip={{
				label: t('actions.skipForNow'),
				testID: 'onboarding-skip',
				onPress: finish
			}}
		>
			<CalendarImportForm
				compact
				confirmTestID="onboarding-calendar-import"
				onImported={finish}
			/>
			<View className="gap-1">
				<Text className="text-label text-sm leading-[18px]">
					{t('calendar.help')}
				</Text>
				<Text
					testID="onboarding-calendar-help"
					accessibilityRole="link"
					className="text-primary text-sm font-semibold self-start"
					onPress={() =>
						void Linking.openURL(
							calendarDocsUrl(i18n.language, projectLinks.website)
						).catch(() => {})
					}
				>
					{t('calendar.showMeHow')}
				</Text>
			</View>
		</OnboardingScreen>
	)
}
