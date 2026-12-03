import { describe, expect, it, mock } from 'bun:test'

mock.module('expo-application', () => ({ nativeApplicationVersion: '1.0.0' }))

const { useFlowStore } = await import('@/hooks/useFlowStore')
const { useFoodFilterStore } = await import('@/hooks/useFoodFilterStore')

import {
	campusesToRestaurants,
	isExistingUser,
	type OnboardingSignals,
	restaurantsToCampuses
} from '@/utils/onboarding'

const none: OnboardingSignals = {
	importedCalendars: 0,
	timetableKey: false,
	foodFilterKey: false,
	dashboardOrderKey: false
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

describe('isExistingUser', () => {
	it('is false without signals', () => {
		expect(isExistingUser(none)).toBe(false)
	})

	it('is true for any single signal', () => {
		expect(isExistingUser({ ...none, importedCalendars: 1 })).toBe(true)
		expect(isExistingUser({ ...none, timetableKey: true })).toBe(true)
		expect(isExistingUser({ ...none, foodFilterKey: true })).toBe(true)
		expect(isExistingUser({ ...none, dashboardOrderKey: true })).toBe(true)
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
