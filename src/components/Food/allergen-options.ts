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

/**
 * Additive codes in the Studierendenwerk data are the numbers 1 to 10; real
 * allergens use letter codes (Ei, Mi, GlW, ...). Decided by the code format,
 * never by the name.
 */
export function isAdditiveKey(key: string): boolean {
	return /^\d+$/.test(key)
}

/** Only the allergens, without additives. The full list stays in the picker. */
export function allergenOnlyOptions(language: string): AllergenOption[] {
	return allergenOptions(language).filter(({ key }) => !isAdditiveKey(key))
}
