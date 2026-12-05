import allergenMap from '@/data/allergens.json'
import type { LanguageKey } from '@/localization/i18n'
import { isAdditiveCode } from '@/utils/food-filter'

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
 * Only the allergens, without additives (numbered codes, decided by the code
 * format, never by the name). The full list stays in the picker.
 */
export function allergenOnlyOptions(language: string): AllergenOption[] {
	return allergenOptions(language).filter(({ key }) => !isAdditiveCode(key))
}
