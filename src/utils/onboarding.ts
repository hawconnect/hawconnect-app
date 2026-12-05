import { useDashboardOrderStore } from '@/hooks/useDashboardOrderStore'
import { useFoodFilterStore } from '@/hooks/useFoodFilterStore'
import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import { useTimetableStore } from '@/hooks/useTimetableStore'
import type { QuickFilter } from '@/utils/food-filter'
import {
	dashboardOrderDiffers,
	foodFilterDiffers,
	sameMembers,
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

/**
 * Campuses the Campus step starts with. The default selection (every Mensa)
 * is not the student's choice, so it starts with nothing ticked; a changed
 * selection is shown as its campuses.
 */
export function initialCampusSelection(
	current: readonly string[],
	defaults: readonly string[]
): Campus[] {
	if (sameMembers(current, defaults)) return []
	return restaurantsToCampuses([...current])
}

/** The quick filters the Food step offers; `favorite` is not part of it. */
export const ONBOARDING_QUICK_FILTERS: readonly QuickFilter[] = [
	'vegan',
	'vegetarian',
	'fish',
	'noPork',
	'noAlcohol'
]

/** Filters to toggle so `current` becomes `wanted`, limited to the onboarding filters. */
export function quickFilterChanges(
	current: QuickFilter[],
	wanted: QuickFilter[]
): QuickFilter[] {
	return ONBOARDING_QUICK_FILTERS.filter(
		(filter) => current.includes(filter) !== wanted.includes(filter)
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

/**
 * Where `/` leads. `true` opens Home and `false` means onboarding is running
 * (started by the gate, not finished), so it always opens onboarding.
 * Settings → Onboarding only navigates there and does not change the flag. Only
 * `undefined` (never decided) lets existing-user content skip it.
 */
export function decideStartRoute(state: {
	isOnboarded: boolean | undefined
	existing: boolean
}): StartRoute {
	if (state.isOnboarded !== undefined)
		return state.isOnboarded ? '/(tabs)' : '/onboarding'
	return state.existing ? '/(tabs)' : '/onboarding'
}

export interface StartPlan {
	route: StartRoute
	/** What the gate stores: `onboarded` → setOnboarded, `started` → resetOnboarded. */
	persist: 'onboarded' | 'started' | null
}

/**
 * The gate's decision. Reads existing-user content only while `isOnboarded`
 * is undefined, and marks onboarding as started before redirecting there, so
 * choices saved mid-flow never make the student look existing.
 */
export function planStart(state: {
	isOnboarded: boolean | undefined
	readExisting: () => boolean
}): StartPlan {
	const existing =
		state.isOnboarded === undefined ? state.readExisting() : false
	const route = decideStartRoute({ isOnboarded: state.isOnboarded, existing })
	if (route === '/onboarding') return { route, persist: 'started' }
	return { route, persist: state.isOnboarded === true ? null : 'onboarded' }
}
