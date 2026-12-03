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
	timetableData: boolean
	foodFilterKey: boolean
	dashboardOrderKey: boolean
}

export function isExistingUser(signals: OnboardingSignals): boolean {
	return (
		signals.importedCalendars > 0 ||
		signals.timetableData ||
		signals.foodFilterKey ||
		signals.dashboardOrderKey
	)
}

function hasContent(value: unknown): boolean {
	if (Array.isArray(value)) return value.length > 0
	if (value && typeof value === 'object') return Object.keys(value).length > 0
	return false
}

export function timetableHasData(raw: string | null): boolean {
	if (typeof raw !== 'string') return false
	try {
		const state = (JSON.parse(raw) as { state?: unknown }).state
		return (
			!!state &&
			typeof state === 'object' &&
			Object.values(state).some(hasContent)
		)
	} catch {
		return false
	}
}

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
		timetableData: timetableHasData(timetable),
		foodFilterKey: typeof foodFilter === 'string',
		dashboardOrderKey: typeof dashboardOrder === 'string'
	}
}
