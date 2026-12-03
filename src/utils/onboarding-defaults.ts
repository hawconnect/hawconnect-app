/**
 * Pure checks whether stored app state still equals its defaults. The
 * onboarding gate uses them to tell a fresh install from an existing user,
 * since account sync and the dashboard provider write default state on start.
 */

export interface FoodFilterContent {
	selectedRestaurants: readonly string[]
	quickFilters: readonly string[]
	allergenSelection: readonly string[]
	selectedAdditives: readonly string[]
	preferencesSelection: readonly string[]
	foodLanguage: string
}

export interface TimetableContent {
	timetableMode: string
	showCalendarEvents: boolean
}

const FOOD_LIST_FIELDS = [
	'selectedRestaurants',
	'quickFilters',
	'allergenSelection',
	'selectedAdditives',
	'preferencesSelection'
] as const

/** Same entries, ignoring order and duplicates. */
export function sameMembers(
	a: readonly string[],
	b: readonly string[]
): boolean {
	const left = new Set(a)
	const right = new Set(b)
	return left.size === right.size && [...left].every((x) => right.has(x))
}

export function foodFilterDiffers(
	state: FoodFilterContent,
	defaults: FoodFilterContent
): boolean {
	return (
		state.foodLanguage !== defaults.foodLanguage ||
		FOOD_LIST_FIELDS.some(
			(field) => !sameMembers(state[field] ?? [], defaults[field])
		)
	)
}

/**
 * `undefined` means the dashboard shows its default. A saved order counts as
 * changed unless it equals one of the default orders (they vary with feature
 * flags); order matters here.
 */
export function dashboardOrderDiffers(
	shown: readonly string[] | undefined,
	defaults: readonly (readonly string[])[]
): boolean {
	if (shown === undefined) return false
	return !defaults.some(
		(order) =>
			order.length === shown.length &&
			order.every((key, index) => key === shown[index])
	)
}

export function timetableDiffers(
	state: TimetableContent,
	defaults: TimetableContent
): boolean {
	return (
		state.timetableMode !== defaults.timetableMode ||
		state.showCalendarEvents !== defaults.showCalendarEvents
	)
}
