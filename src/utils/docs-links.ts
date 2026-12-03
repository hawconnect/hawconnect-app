const DEFAULT_WEBSITE = 'https://hawconnect.de'

/** App docs page on the website about the myHAW calendar link, in de or en. */
export function calendarDocsUrl(language?: string, website?: string): string {
	const lang = language?.toLowerCase().startsWith('de') ? 'de' : 'en'
	const base = (website || DEFAULT_WEBSITE).replace(/\/+$/, '')
	return `${base}/${lang}/docs/app/calendar`
}
