import { useTranslation } from 'react-i18next'
import { Alert, Platform, ScrollView } from 'react-native'
import { useCSSVariable } from 'uniwind'
import { fetchCalendarText } from '@/api/calendar-import-api'
import {
	CalendarImportFormView,
	useCalendarImport
} from '@/components/Timetable/calendar-import-form'
import FormList from '@/components/Universal/form-list'
import type { LucideIcon } from '@/components/Universal/icon'
import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import type { FormListSections } from '@/types/components'
import type { CalendarSnapshot } from '@/types/imported-calendar'
import type { MaterialIcon } from '@/types/material-icons'
import {
	deleteCalendarLink,
	loadCalendarLink
} from '@/utils/calendar-link-storage'
import { calendarUpdate } from '@/utils/calendar-update'
import { expandCalendar, parseCalendar } from '@/utils/ical-import'
import { toColor } from '@/utils/uniwind-utils'

export default function CalendarImportScreen(): React.JSX.Element {
	const { t, i18n } = useTranslation('timetable')
	const calendars = useImportedCalendarStore((s) => s.calendars)
	const form = useCalendarImport()
	const { upsert, work, busy, replacement, setReplacement, startReplacement } =
		form
	const remove = useImportedCalendarStore((s) => s.remove)
	const notificationColor = String(
		toColor(useCSSVariable('--color-notification')) ?? '#ff3b30'
	)
	const dateTime = new Intl.DateTimeFormat(i18n.language, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	})
	const formatDate = (value: string) => dateTime.format(new Date(value))
	const refreshLink = (calendar: CalendarSnapshot) =>
		work(async () => {
			const link = await loadCalendarLink(calendar.id)
			if (!link) throw new Error('calendarStorageFailed')
			const preview = parseCalendar(await fetchCalendarText(link))
			expandCalendar(
				{ ...calendar, ...preview },
				new Date(Date.now() - 30 * 86400000),
				new Date(Date.now() + 180 * 86400000)
			)
			upsert(calendarUpdate(calendar, preview, new Date().toISOString()))
		})
	const confirmRemove = (calendar: CalendarSnapshot) => {
		const removeConfirmed = () =>
			void work(async () => {
				await deleteCalendarLink(calendar.id)
				remove(calendar.id)
				if (replacement === calendar.id) setReplacement(null)
			})
		if (Platform.OS === 'web') {
			if (window.confirm(t('import.removeConfirm', { name: calendar.name })))
				removeConfirmed()
			return
		}
		Alert.alert(t('import.remove'), calendar.name, [
			{ text: t('import.cancel'), style: 'cancel' },
			{
				text: t('import.remove'),
				style: 'destructive',
				onPress: removeConfirmed
			}
		])
	}

	const calendarSections: FormListSections[] = calendars.length
		? calendars.map((calendar, index) => ({
				header: index === 0 ? t('import.yourCalendars') : undefined,
				footer:
					calendar.sourceType === 'file' ? t('import.fileRefresh') : undefined,
				items: [
					{
						title: calendar.name,
						value: t(
							calendar.sourceType === 'link'
								? 'import.kindLinkUpdated'
								: 'import.kindFileUpdated',
							{ date: formatDate(calendar.updatedAt) }
						),
						layout: 'column' as const,
						icon:
							calendar.sourceType === 'link'
								? { ios: 'link', android: 'link', web: 'Link' }
								: { ios: 'doc.text', android: 'description', web: 'FileText' }
					},
					...(calendar.sourceType === 'link'
						? [
								{
									title: t('import.refresh'),
									icon: {
										ios: 'arrow.clockwise',
										android: 'refresh' as MaterialIcon,
										web: 'RefreshCw' as LucideIcon
									},
									disabled: busy,
									hideChevron: true,
									onPress: () => void refreshLink(calendar)
								}
							]
						: []),
					{
						title: t('import.replace'),
						icon: {
							ios: 'arrow.triangle.2.circlepath',
							android: 'swap_horiz',
							web: 'Replace'
						},
						disabled: busy || replacement === calendar.id,
						hideChevron: true,
						onPress: () => startReplacement(calendar)
					},
					{
						title: t('import.remove'),
						icon: { ios: 'trash', android: 'delete', web: 'Trash' },
						iconColor: notificationColor,
						disabled: busy,
						hideChevron: true,
						onPress: () => confirmRemove(calendar)
					}
				]
			}))
		: [{ header: t('import.yourCalendars'), item: t('import.empty') }]

	return (
		<ScrollView
			testID="calendar-import-screen"
			className="flex-1 bg-background"
			contentInsetAdjustmentBehavior="automatic"
			keyboardShouldPersistTaps="handled"
			showsVerticalScrollIndicator={false}
			contentContainerClassName="px-page pt-4 pb-10 gap-6 w-full max-w-[600px] self-center"
		>
			<CalendarImportFormView form={form} />
			<FormList sections={calendarSections} />
		</ScrollView>
	)
}
