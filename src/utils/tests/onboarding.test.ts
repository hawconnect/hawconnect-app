import { describe, expect, it, mock } from 'bun:test'

mock.module('expo-application', () => ({ nativeApplicationVersion: '1.0.0' }))

const { useFlowStore } = await import('@/hooks/useFlowStore')
const { useFoodFilterStore } = await import('@/hooks/useFoodFilterStore')
const { useDashboardOrderStore } = await import(
	'@/hooks/useDashboardOrderStore'
)
const { useTimetableStore, TimetableMode } = await import(
	'@/hooks/useTimetableStore'
)

import {
	campusesToRestaurants,
	initialCampusSelection,
	isExistingUser,
	type OnboardingSignals,
	quickFilterChanges,
	readOnboardingSignals,
	restaurantsToCampuses
} from '@/utils/onboarding'

const none: OnboardingSignals = {
	importedCalendars: 0,
	foodFilterChanged: false,
	dashboardOrderChanged: false,
	timetableChanged: false
}

describe('campusesToRestaurants', () => {
	it('maps a single campus', () => {
		expect(campusesToRestaurants(['berliner-tor'])).toEqual([
			'BerlinerTorMensa'
		])
	})

	it('maps Armgartstrasse to Finkenau and de-duplicates', () => {
		expect(campusesToRestaurants(['berliner-tor', 'armgartstrasse'])).toEqual([
			'BerlinerTorMensa',
			'FinkenauMensa'
		])
		expect(campusesToRestaurants(['finkenau', 'armgartstrasse'])).toEqual([
			'FinkenauMensa'
		])
	})

	it('returns nothing for no campus', () => {
		expect(campusesToRestaurants([])).toEqual([])
	})
})

describe('restaurantsToCampuses', () => {
	it('maps restaurants and ignores unknown names', () => {
		expect(
			restaurantsToCampuses([
				'BerlinerTorMensa',
				'BergedorfMensa',
				'FinkenauMensa',
				'Unknown'
			])
		).toEqual(['berliner-tor', 'bergedorf', 'finkenau'])
	})
})

describe('initialCampusSelection', () => {
	const defaults = ['BerlinerTorMensa', 'BergedorfMensa', 'FinkenauMensa']

	it('ticks nothing while the selection equals the default', () => {
		expect(initialCampusSelection(defaults, defaults)).toEqual([])
	})

	it('ignores order when comparing with the default', () => {
		expect(
			initialCampusSelection(
				['FinkenauMensa', 'BerlinerTorMensa', 'BergedorfMensa'],
				defaults
			)
		).toEqual([])
	})

	it('maps a changed selection to campuses', () => {
		expect(initialCampusSelection(['BergedorfMensa'], defaults)).toEqual([
			'bergedorf'
		])
		expect(
			initialCampusSelection(['BerlinerTorMensa', 'FinkenauMensa'], defaults)
		).toEqual(['berliner-tor', 'finkenau'])
	})
})

describe('isExistingUser', () => {
	it('is false without signals', () => {
		expect(isExistingUser(none)).toBe(false)
	})

	it('is true for any single signal', () => {
		expect(isExistingUser({ ...none, importedCalendars: 1 })).toBe(true)
		expect(isExistingUser({ ...none, foodFilterChanged: true })).toBe(true)
		expect(isExistingUser({ ...none, dashboardOrderChanged: true })).toBe(true)
		expect(isExistingUser({ ...none, timetableChanged: true })).toBe(true)
	})
})

describe('store actions', () => {
	it('setSelectedRestaurants replaces the selection', () => {
		useFoodFilterStore.getState().setSelectedRestaurants(['BergedorfMensa'])
		expect(useFoodFilterStore.getState().selectedRestaurants).toEqual([
			'BergedorfMensa'
		])
	})

	it('resetOnboarded clears the flag', () => {
		useFlowStore.getState().setOnboarded()
		expect(useFlowStore.getState().isOnboarded).toBe(true)
		useFlowStore.getState().resetOnboarded()
		expect(useFlowStore.getState().isOnboarded).toBe(false)
	})
})

describe('readOnboardingSignals', () => {
	const dashboardDefaults = [['timetable', 'events']]
	const resetStores = () => {
		useFoodFilterStore.setState(useFoodFilterStore.getInitialState(), true)
		useDashboardOrderStore.setState(
			useDashboardOrderStore.getInitialState(),
			true
		)
		useTimetableStore.setState(useTimetableStore.getInitialState(), true)
	}

	it('treats default stores as a fresh install', () => {
		resetStores()
		// Written on start by the dashboard provider; not a user change.
		useDashboardOrderStore.getState().setIntroduced(['calendar'])
		const signals = readOnboardingSignals(dashboardDefaults)
		expect(signals).toEqual(none)
		expect(isExistingUser(signals)).toBe(false)
	})

	it('detects a changed food filter', () => {
		resetStores()
		useFoodFilterStore.getState().toggleQuickFilter('vegan')
		expect(readOnboardingSignals(dashboardDefaults).foodFilterChanged).toBe(
			true
		)
	})

	it('detects a customised dashboard', () => {
		resetStores()
		useDashboardOrderStore.getState().setShown(['events', 'timetable'])
		expect(readOnboardingSignals(dashboardDefaults).dashboardOrderChanged).toBe(
			true
		)
	})

	it('detects changed timetable settings', () => {
		resetStores()
		useTimetableStore.getState().setTimetableMode(TimetableMode.List)
		expect(readOnboardingSignals(dashboardDefaults).timetableChanged).toBe(true)
		resetStores()
		useTimetableStore.getState().setShowCalendarEvents(true)
		expect(readOnboardingSignals(dashboardDefaults).timetableChanged).toBe(true)
	})
})

describe('quickFilterChanges', () => {
	it('adds a wanted filter', () => {
		expect(quickFilterChanges([], ['vegan'])).toEqual(['vegan'])
	})

	it('removes a filter that is no longer wanted', () => {
		expect(quickFilterChanges(['vegan'], [])).toEqual(['vegan'])
	})

	it('returns only the difference', () => {
		expect(quickFilterChanges(['vegan', 'fish'], ['fish'])).toEqual(['vegan'])
	})

	it('never toggles favorite', () => {
		expect(quickFilterChanges(['favorite'], [])).toEqual([])
		expect(quickFilterChanges([], ['favorite'])).toEqual([])
	})
})

describe('campus pre-selection after restart', () => {
	it('restores the saved campus from the stored restaurants', () => {
		useFoodFilterStore.setState(useFoodFilterStore.getInitialState(), true)
		useFoodFilterStore.getState().setSelectedRestaurants(['BergedorfMensa'])
		expect(
			restaurantsToCampuses(useFoodFilterStore.getState().selectedRestaurants)
		).toEqual(['bergedorf'])
		useFoodFilterStore.setState(useFoodFilterStore.getInitialState(), true)
	})
})
