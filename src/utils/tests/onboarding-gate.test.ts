import { describe, expect, it } from 'bun:test'
import { decideStartRoute } from '@/utils/onboarding'

describe('decideStartRoute', () => {
	it('opens Home once onboarded', () => {
		expect(decideStartRoute({ isOnboarded: true, existing: false })).toBe(
			'/(tabs)'
		)
	})

	it('opens onboarding on a fresh install', () => {
		expect(decideStartRoute({ isOnboarded: undefined, existing: false })).toBe(
			'/onboarding'
		)
	})

	it('opens onboarding again after the introduction was reset', () => {
		expect(decideStartRoute({ isOnboarded: false, existing: false })).toBe(
			'/onboarding'
		)
	})

	it('opens Home for an existing user who never saw onboarding', () => {
		expect(decideStartRoute({ isOnboarded: undefined, existing: true })).toBe(
			'/(tabs)'
		)
	})
})
