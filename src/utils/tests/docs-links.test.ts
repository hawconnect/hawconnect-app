import { describe, expect, it } from 'bun:test'
import { calendarDocsUrl } from '../docs-links'

describe('calendarDocsUrl', () => {
	it('uses the configured website and the app language', () => {
		expect(calendarDocsUrl('de-DE', 'https://example.org/')).toBe(
			'https://example.org/de/docs/app/calendar'
		)
		expect(calendarDocsUrl('en', 'https://example.org')).toBe(
			'https://example.org/en/docs/app/calendar'
		)
	})

	it('falls back to hawconnect.de and English', () => {
		expect(calendarDocsUrl(undefined, '')).toBe(
			'https://hawconnect.de/en/docs/app/calendar'
		)
		expect(calendarDocsUrl('fr')).toBe(
			'https://hawconnect.de/en/docs/app/calendar'
		)
	})
})
