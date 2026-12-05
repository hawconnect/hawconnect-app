import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import PlatformIcon from '@/components/Universal/icon'
import { useFoodFilterStore } from '@/hooks/useFoodFilterStore'
import {
	CAMPUSES,
	type Campus,
	campusesToRestaurants,
	initialCampusSelection
} from '@/utils/onboarding'
import { toColor } from '@/utils/uniwind-utils'

const TEST_IDS: Record<Campus, string> = {
	'berliner-tor': 'onboarding-campus-berliner-tor',
	bergedorf: 'onboarding-campus-bergedorf',
	finkenau: 'onboarding-campus-finkenau',
	armgartstrasse: 'onboarding-campus-armgartstrasse'
}

export default function OnboardingCampus(): React.JSX.Element {
	const { t } = useTranslation('onboarding')
	const router = useRouter()
	const setSelectedRestaurants = useFoodFilterStore(
		(state) => state.setSelectedRestaurants
	)
	const [selected, setSelected] = useState<Campus[]>(() =>
		initialCampusSelection(
			useFoodFilterStore.getState().selectedRestaurants,
			useFoodFilterStore.getInitialState().selectedRestaurants
		)
	)
	const primary = String(
		toColor(useCSSVariable('--color-primary')) ?? '#40296c'
	)

	const toggle = (campus: Campus): void =>
		setSelected((current) =>
			current.includes(campus)
				? current.filter((item) => item !== campus)
				: [...current, campus]
		)

	return (
		<OnboardingScreen
			step={2}
			title={t('campus.title')}
			lead={t('campus.lead')}
			primary={{
				label: t('actions.continue'),
				testID: 'onboarding-continue',
				onPress: () => {
					if (selected.length > 0)
						setSelectedRestaurants(campusesToRestaurants(selected))
					router.push('/onboarding/food')
				}
			}}
			skip={{
				label: t('actions.skip'),
				testID: 'onboarding-skip',
				onPress: () => router.push('/onboarding/food')
			}}
		>
			<View className="gap-3">
				{CAMPUSES.map((campus) => {
					const checked = selected.includes(campus)
					return (
						<Pressable
							key={campus}
							testID={TEST_IDS[campus]}
							accessibilityRole="checkbox"
							accessibilityState={{ checked }}
							aria-checked={checked}
							onPress={() => toggle(campus)}
							className={`flex-row items-center gap-4 rounded-base p-card border-hairline active:opacity-60 ${checked ? 'bg-primary-background border-primary' : 'bg-card border-border'}`}
						>
							<View className="flex-1 gap-1">
								<Text className="text-text text-base font-semibold">
									{t(`campus.${campus}.title`)}
								</Text>
								<Text className="text-label text-sm leading-[18px]">
									{t(`campus.${campus}.description`)}
								</Text>
							</View>
							{checked ? (
								<PlatformIcon
									ios={{ name: 'checkmark.circle.fill', size: 20 }}
									android={{ name: 'check_circle', size: 22 }}
									web={{ name: 'Check', size: 20 }}
									style={{ color: primary }}
								/>
							) : null}
						</Pressable>
					)
				})}
			</View>
		</OnboardingScreen>
	)
}
