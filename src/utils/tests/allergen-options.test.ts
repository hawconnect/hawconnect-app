import { describe, expect, it } from 'bun:test'
import {
	allergenOnlyOptions,
	allergenOptions
} from '@/components/Food/allergen-options'

describe('allergenOnlyOptions', () => {
	it('drops every additive code and keeps the allergens', () => {
		const keys = allergenOnlyOptions('en').map((option) => option.key)
		expect(keys.some((key) => /^\d+$/.test(key))).toBe(false)
		expect(keys).toContain('Ei')
		expect(keys).toContain('GlW')
		expect(keys).not.toContain('1')
		expect(keys).not.toContain('10')
	})

	it('removes exactly the ten additives from the full list', () => {
		expect(
			allergenOptions('en').length - allergenOnlyOptions('en').length
		).toBe(10)
	})
})
