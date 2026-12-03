import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { LanguageKey } from '@/localization/i18n'
import { type QuickFilter, resetAllergenSelection } from '@/utils/food-filter'
import { zustandStorage } from '@/utils/storage'

export type FoodLanguage = LanguageKey | 'default'

interface FoodFilterStore {
	selectedRestaurants: string[]
	preferencesSelection: string[]
	allergenSelection: string[]
	selectedAdditives: string[]
	quickFilters: QuickFilter[]
	showStatic: boolean | undefined
	foodLanguage: FoodLanguage
	toggleSelectedRestaurant: (name: string) => void
	setSelectedRestaurants: (names: string[]) => void
	toggleSelectedAllergens: (name: string) => void
	initAllergenSelection: () => void
	toggleSelectedPreferences: (name: string) => void
	toggleSelectedAdditive: (code: string) => void
	toggleQuickFilter: (filter: QuickFilter) => void
	resetFilters: () => void
	setShowStatic: (value: boolean) => void
	toggleFoodLanguage: (language: string) => void
	reset: () => void
}

const initialState: Omit<
	FoodFilterStore,
	| 'toggleSelectedRestaurant'
	| 'setSelectedRestaurants'
	| 'toggleSelectedAllergens'
	| 'initAllergenSelection'
	| 'toggleSelectedPreferences'
	| 'toggleSelectedAdditive'
	| 'toggleQuickFilter'
	| 'resetFilters'
	| 'setShowStatic'
	| 'toggleFoodLanguage'
	| 'reset'
> = {
	selectedRestaurants: ['BerlinerTorMensa', 'BergedorfMensa', 'FinkenauMensa'],
	preferencesSelection: ['veg', 'V'],
	allergenSelection: ['not-configured'],
	selectedAdditives: [],
	quickFilters: [],
	showStatic: undefined,
	foodLanguage: 'default'
}

export const useFoodFilterStore = create<FoodFilterStore>()(
	persist(
		(set) => ({
			...initialState,
			toggleSelectedRestaurant: (name: string) => {
				set((state) => {
					const checked = state.selectedRestaurants.includes(name)
					const newSelection = state.selectedRestaurants.filter(
						(x) => x !== name
					)
					if (!checked) {
						newSelection.push(name)
					}
					return { selectedRestaurants: newSelection }
				})
			},
			setSelectedRestaurants: (names: string[]) => {
				set({ selectedRestaurants: names })
			},
			toggleSelectedAllergens: (name: string) => {
				set((state) => {
					const checked = state.allergenSelection.includes(name)
					let newSelection = state.allergenSelection.filter((x) => x !== name)
					if (!checked) {
						newSelection.push(name)
					}
					if (newSelection.includes('not-configured')) {
						newSelection = newSelection.filter((x) => x !== 'not-configured')
					}

					return { allergenSelection: newSelection }
				})
			},
			initAllergenSelection: () => {
				set({ allergenSelection: [] })
			},
			toggleSelectedPreferences: (name: string) => {
				set((state) => {
					const checked = state.preferencesSelection.includes(name)
					const newSelection = state.preferencesSelection.filter(
						(x) => x !== name
					)
					if (!checked) {
						newSelection.push(name)
					}

					return { preferencesSelection: newSelection }
				})
			},
			toggleSelectedAdditive: (code: string) => {
				set((state) => ({
					selectedAdditives: state.selectedAdditives.includes(code)
						? state.selectedAdditives.filter((x) => x !== code)
						: [...state.selectedAdditives, code]
				}))
			},
			toggleQuickFilter: (filter: QuickFilter) => {
				set((state) => ({
					quickFilters: state.quickFilters.includes(filter)
						? state.quickFilters.filter((x) => x !== filter)
						: [...state.quickFilters, filter]
				}))
			},
			resetFilters: () => {
				set((state) => ({
					selectedRestaurants: initialState.selectedRestaurants,
					allergenSelection: resetAllergenSelection(state.allergenSelection),
					selectedAdditives: [],
					quickFilters: []
				}))
			},
			setShowStatic: (value: boolean) => {
				set({ showStatic: value })
			},
			toggleFoodLanguage: (language: string) => {
				set({ foodLanguage: language as FoodLanguage })
			},
			reset: () => {
				set({ ...initialState })
				zustandStorage.removeItem('food-filter-storage')
			}
		}),
		{
			name: 'food-filter-storage',
			version: 2,
			migrate: (persisted) => {
				const state = persisted as Partial<FoodFilterStore>
				const previous = state.selectedRestaurants
				const supported = initialState.selectedRestaurants
				const selected = Array.isArray(previous)
					? previous.filter((key) => supported.includes(key))
					: supported
				return {
					...state,
					selectedAdditives: state.selectedAdditives ?? [],
					quickFilters: state.quickFilters ?? [],
					selectedRestaurants:
						previous?.length && !selected.length ? supported : selected
				}
			},
			storage: createJSONStorage(() => zustandStorage)
		}
	)
)
