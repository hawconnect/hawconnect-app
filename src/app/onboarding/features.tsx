import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import PlatformIcon, { type WebIcon } from '@/components/Universal/icon'
import { useFlowStore } from '@/hooks/useFlowStore'
import { toColor } from '@/utils/uniwind-utils'

// `Utensils` and `PartyPopper` draw Tabler's ToolsKitchen2 and Confetti.
const FEATURES: readonly {
	key: 'schedule' | 'food' | 'map' | 'campusLife'
	icon: WebIcon
}[] = [
	{ key: 'schedule', icon: 'Calendar' },
	{ key: 'food', icon: 'Utensils' },
	{ key: 'map', icon: 'Map' },
	{ key: 'campusLife', icon: 'PartyPopper' }
]

export default function OnboardingFeatures(): React.JSX.Element {
	const { t } = useTranslation('onboarding')
	const router = useRouter()
	const setOnboarded = useFlowStore((state) => state.setOnboarded)
	const primary = String(
		toColor(useCSSVariable('--color-primary')) ?? '#40296c'
	)
	const iconBackground = String(
		toColor(useCSSVariable('--color-primary-background')) ?? '#ece8f3'
	)
	return (
		<OnboardingScreen
			step={1}
			title={t('features.title')}
			lead={t('features.lead')}
			primary={{
				label: t('actions.continue'),
				testID: 'onboarding-continue',
				onPress: () => router.push('/onboarding/campus')
			}}
			skip={{
				label: t('actions.skipSetup'),
				testID: 'onboarding-skip-setup',
				onPress: () => {
					setOnboarded()
					router.dismissTo('/(tabs)')
				}
			}}
		>
			<View className="gap-3">
				{FEATURES.map(({ key, icon }) => (
					<View
						key={key}
						accessible
						accessibilityLabel={`${t(`features.${key}.title`)}. ${t(`features.${key}.description`)}`}
						className="flex-row items-center gap-4 bg-card border-hairline border-border rounded-base p-card"
					>
						<View
							className="w-11 h-11 rounded-infinite items-center justify-center"
							style={{ backgroundColor: iconBackground }}
						>
							<PlatformIcon
								ios={{ name: 'circle', size: 22 }}
								android={{ name: 'circle', size: 24 }}
								web={{ name: icon, size: 24 }}
								style={{ color: primary }}
							/>
						</View>
						<View className="flex-1 gap-1">
							<Text className="text-text text-base font-semibold">
								{t(`features.${key}.title`)}
							</Text>
							<Text className="text-label text-sm leading-[18px]">
								{t(`features.${key}.description`)}
							</Text>
						</View>
					</View>
				))}
			</View>
		</OnboardingScreen>
	)
}
