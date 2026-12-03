import allergenMap from '@/data/allergens.json'
import type { LanguageKey } from '@/localization/i18n'

export interface AllergenOption {
	key: string
	title: string
}

/** Allergens and additives as the Studierendenwerk lists them, in `language`. */
export function allergenOptions(language: string): AllergenOption[] {
	return Object.entries(allergenMap)
		.filter(([key]) => key !== '_source')
		.map(([key, value]) => ({
			key,
			title: value[language as LanguageKey]
		}))
}
