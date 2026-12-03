import { describe, expect, it, mock } from 'bun:test'
import { decideStartRoute, planStart } from '@/utils/onboarding'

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

	it('keeps an existing user in onboarding after "Show introduction again"', () => {
		expect(decideStartRoute({ isOnboarded: false, existing: true })).toBe(
			'/onboarding'
		)
	})

	it('resumes onboarding for a student who saved steps and quit mid-flow', () => {
		const readExisting = mock(() => true)
		// First start: fresh install, onboarding begins and is persisted as false.
		expect(
			planStart({ isOnboarded: undefined, readExisting: () => false })
		).toEqual({
			route: '/onboarding',
			persist: 'started'
		})
		// Next start: saved campus/food choices look like content, but `false`
		// means onboarding is still running, so the content check is skipped.
		expect(planStart({ isOnboarded: false, readExisting })).toEqual({
			route: '/onboarding',
			persist: 'started'
		})
		expect(readExisting).not.toHaveBeenCalled()
	})

	it('marks an existing user onboarded on the first start', () => {
		expect(
			planStart({ isOnboarded: undefined, readExisting: () => true })
		).toEqual({
			route: '/(tabs)',
			persist: 'onboarded'
		})
	})

	it('leaves an onboarded user alone', () => {
		const readExisting = mock(() => false)
		expect(planStart({ isOnboarded: true, readExisting })).toEqual({
			route: '/(tabs)',
			persist: null
		})
		expect(readExisting).not.toHaveBeenCalled()
	})
})
