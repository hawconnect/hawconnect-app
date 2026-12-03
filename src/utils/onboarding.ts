import { useDashboardOrderStore } from '@/hooks/useDashboardOrderStore'
import { useFoodFilterStore } from '@/hooks/useFoodFilterStore'
import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import { useTimetableStore } from '@/hooks/useTimetableStore'
import {
	dashboardOrderDiffers,
	foodFilterDiffers,
	timetableDiffers
} from '@/utils/onboarding-defaults'

export type Campus =
	| 'berliner-tor'
	| 'bergedorf'
	| 'finkenau'
	| 'armgartstrasse'

export const CAMPUSES: readonly Campus[] = [
	'berliner-tor',
	'bergedorf',
	'finkenau',
	'armgartstrasse'
]

const CAMPUS_RESTAURANT: Record<Campus, string> = {
	'berliner-tor': 'BerlinerTorMensa',
	bergedorf: 'BergedorfMensa',
	finkenau: 'FinkenauMensa',
	armgartstrasse: 'FinkenauMensa'
}

export function campusesToRestaurants(campuses: Campus[]): string[] {
	const restaurants = CAMPUSES.filter((campus) =>
		campuses.includes(campus)
	).map((campus) => CAMPUS_RESTAURANT[campus])
	return [...new Set(restaurants)]
}

export function restaurantsToCampuses(restaurants: string[]): Campus[] {
	return CAMPUSES.filter(
		(campus) =>
			campus !== 'armgartstrasse' &&
			restaurants.includes(CAMPUS_RESTAURANT[campus])
	)
}

export interface OnboardingSignals {
	importedCalendars: number
	foodFilterChanged: boolean
	dashboardOrderChanged: boolean
	timetableChanged: boolean
}

export function isExistingUser(signals: OnboardingSignals): boolean {
	return (
		signals.importedCalendars > 0 ||
		signals.foodFilterChanged ||
		signals.dashboardOrderChanged ||
		signals.timetableChanged
	)
}

/**
 * Compares the hydrated stores with their defaults. Call after the persisted
 * stores have hydrated. `dashboardDefaults` are the default dashboard orders
 * (one per feature-flag state) a saved order may still equal.
 */
export function readOnboardingSignals(
	dashboardDefaults: readonly (readonly string[])[]
): OnboardingSignals {
	return {
		importedCalendars: useImportedCalendarStore.getState().calendars.length,
		foodFilterChanged: foodFilterDiffers(
			useFoodFilterStore.getState(),
			useFoodFilterStore.getInitialState()
		),
		dashboardOrderChanged: dashboardOrderDiffers(
			useDashboardOrderStore.getState().shown,
			dashboardDefaults
		),
		timetableChanged: timetableDiffers(
			useTimetableStore.getState(),
			useTimetableStore.getInitialState()
		)
	}
}

export type StartRoute = '/onboarding' | '/(tabs)'

/** Where `/` leads: Home once onboarded or for an existing user, else onboarding. */
export function decideStartRoute(state: {
	isOnboarded: boolean | undefined
	existing: boolean
}): StartRoute {
	return state.isOnboarded === true || state.existing
		? '/(tabs)'
		: '/onboarding'
}
