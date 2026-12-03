import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import { zustandStorage } from '@/utils/storage'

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
	timetableKey: boolean
	foodFilterKey: boolean
	dashboardOrderKey: boolean
}

export function isExistingUser(signals: OnboardingSignals): boolean {
	return (
		signals.importedCalendars > 0 ||
		signals.timetableKey ||
		signals.foodFilterKey ||
		signals.dashboardOrderKey
	)
}

/**
 * Call after the persisted stores have hydrated, so the key checks see
 * what hydration left in storage.
 */
export async function readOnboardingSignals(): Promise<OnboardingSignals> {
	const read = async (key: string) =>
		(await zustandStorage.getItem(key)) ?? null
	const [timetable, foodFilter, dashboardOrder] = await Promise.all([
		read('timetable-storage'),
		read('food-filter-storage'),
		read('dashboard-order-storage')
	])
	return {
		importedCalendars: useImportedCalendarStore.getState().calendars.length,
		timetableKey: typeof timetable === 'string',
		foodFilterKey: typeof foodFilter === 'string',
		dashboardOrderKey: typeof dashboardOrder === 'string'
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
