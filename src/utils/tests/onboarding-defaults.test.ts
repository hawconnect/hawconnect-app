import { describe, expect, it } from 'bun:test'
import {
	dashboardOrderDiffers,
	type FoodFilterContent,
	foodFilterDiffers,
	type TimetableContent,
	timetableDiffers
} from '@/utils/onboarding-defaults'

const foodDefaults: FoodFilterContent = {
	selectedRestaurants: ['BerlinerTorMensa', 'BergedorfMensa', 'FinkenauMensa'],
	quickFilters: [],
	allergenSelection: ['not-configured'],
	selectedAdditives: [],
	preferencesSelection: ['veg', 'V'],
	foodLanguage: 'default'
}

describe('foodFilterDiffers', () => {
	it('is false for the defaults', () => {
		expect(foodFilterDiffers({ ...foodDefaults }, foodDefaults)).toBe(false)
	})

	it('ignores the order of array entries', () => {
		expect(
			foodFilterDiffers(
				{
					...foodDefaults,
					selectedRestaurants: [
						'FinkenauMensa',
						'BerlinerTorMensa',
						'BergedorfMensa'
					],
					preferencesSelection: ['V', 'veg']
				},
				foodDefaults
			)
		).toBe(false)
	})

	it.each([
		['selectedRestaurants', ['BergedorfMensa']],
		['quickFilters', ['vegan']],
		['allergenSelection', []],
		['selectedAdditives', ['1']],
		['preferencesSelection', ['veg']],
		['foodLanguage', 'en']
	] as const)('is true when %s changed', (field, value) => {
		expect(
			foodFilterDiffers({ ...foodDefaults, [field]: value }, foodDefaults)
		).toBe(true)
	})
})

describe('dashboardOrderDiffers', () => {
	const defaults = [
		['timetable', 'events'],
		['timetable', 'news', 'events']
	]

	it('is false when no order was saved', () => {
		expect(dashboardOrderDiffers(undefined, defaults)).toBe(false)
	})

	it('is false when the saved order equals a default order', () => {
		expect(dashboardOrderDiffers(['timetable', 'events'], defaults)).toBe(false)
		expect(
			dashboardOrderDiffers(['timetable', 'news', 'events'], defaults)
		).toBe(false)
	})

	it('is true for a reordered or edited dashboard', () => {
		expect(dashboardOrderDiffers(['events', 'timetable'], defaults)).toBe(true)
		expect(dashboardOrderDiffers(['timetable'], defaults)).toBe(true)
	})
})

describe('timetableDiffers', () => {
	const defaults: TimetableContent = {
		timetableMode: 'timeline-3',
		showCalendarEvents: false
	}

	it('is false for the defaults', () => {
		expect(timetableDiffers({ ...defaults }, defaults)).toBe(false)
	})

	it('is true when the mode changed', () => {
		expect(
			timetableDiffers({ ...defaults, timetableMode: 'list' }, defaults)
		).toBe(true)
	})

	it('is true when calendar events are shown', () => {
		expect(
			timetableDiffers({ ...defaults, showCalendarEvents: true }, defaults)
		).toBe(true)
	})
})
