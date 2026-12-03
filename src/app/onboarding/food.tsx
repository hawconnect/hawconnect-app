import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { allergenOnlyOptions } from '@/components/Food/allergen-options'
import ChoiceChip from '@/components/Onboarding/choice-chip'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'
import { useFoodFilterStore } from '@/hooks/useFoodFilterStore'
import type { QuickFilter } from '@/utils/food-filter'
import {
	ONBOARDING_QUICK_FILTERS,
	quickFilterChanges
} from '@/utils/onboarding'

function toggled<T>(list: T[], item: T): T[] {
	return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

export default function OnboardingFood(): React.JSX.Element {
	const { t, i18n } = useTranslation('onboarding')
	const router = useRouter()
	const [filters, setFilters] = useState<QuickFilter[]>(
		() => useFoodFilterStore.getState().quickFilters
	)
	const [allergens, setAllergens] = useState<string[]>(() =>
		useFoodFilterStore
			.getState()
			.allergenSelection.filter((code) => code !== 'not-configured')
	)

	const save = (): void => {
		const store = useFoodFilterStore.getState()
		for (const filter of quickFilterChanges(store.quickFilters, filters))
			store.toggleQuickFilter(filter)
		const before = store.allergenSelection
		const wanted = new Set(allergens)
		const current = new Set(before)
		for (const { key } of allergenOnlyOptions(i18n.language))
			if (wanted.has(key) !== current.has(key))
				useFoodFilterStore.getState().toggleSelectedAllergens(key)
		router.push('/onboarding/calendar')
	}

	return (
		<OnboardingScreen
			step={3}
			title={t('food.title')}
			lead={t('food.lead')}
			primary={{
				label: t('actions.continue'),
				testID: 'onboarding-continue',
				onPress: save
			}}
			skip={{
				label: t('actions.skip'),
				testID: 'onboarding-skip',
				onPress: () => router.push('/onboarding/calendar')
			}}
		>
			<View className="gap-3">
				<Text className="text-text text-lg font-semibold">
					{t('food.diet')}
				</Text>
				<View className="flex-row flex-wrap gap-2">
					{ONBOARDING_QUICK_FILTERS.map((filter) => (
						<ChoiceChip
							key={filter}
							testID={`onboarding-food-${filter}`}
							label={t(`filter.quickFilters.${filter}`, { ns: 'food' })}
							checked={filters.includes(filter)}
							onPress={() => setFilters((list) => toggled(list, filter))}
						/>
					))}
				</View>
			</View>
			<View className="gap-3">
				<Text className="text-text text-lg font-semibold">
					{t('food.allergens')}
				</Text>
				<Text className="text-label text-sm">{t('food.allergensLead')}</Text>
				<View className="flex-row flex-wrap gap-2">
					{allergenOnlyOptions(i18n.language).map(({ key, title }) => (
						<ChoiceChip
							key={key}
							testID={`onboarding-allergen-${key}`}
							label={title}
							checked={allergens.includes(key)}
							onPress={() => setAllergens((list) => toggled(list, key))}
						/>
					))}
				</View>
				<Text className="text-label text-sm leading-[18px]">
					{t('food.note')}
				</Text>
			</View>
		</OnboardingScreen>
	)
}
