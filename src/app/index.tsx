import { Redirect } from 'expo-router'
import { useEffect, useState } from 'react'
import { useDashboardOrderStore } from '@/hooks/useDashboardOrderStore'
import { useFlowStore } from '@/hooks/useFlowStore'
import { useFoodFilterStore } from '@/hooks/useFoodFilterStore'
import { useImportedCalendarStore } from '@/hooks/useImportedCalendarStore'
import { useTimetableStore } from '@/hooks/useTimetableStore'
import {
	decideStartRoute,
	isExistingUser,
	readOnboardingSignals,
	type StartRoute
} from '@/utils/onboarding'

/** The persisted stores the onboarding decision reads. */
const gateStores = [
	useFlowStore,
	useImportedCalendarStore,
	useFoodFilterStore,
	useDashboardOrderStore,
	useTimetableStore
]

function waitForHydration(): Promise<void> {
	return Promise.all(
		gateStores.map(
			(store) =>
				new Promise<void>((resolve) => {
					if (store.persist.hasHydrated()) {
						resolve()
						return
					}
					const unsubscribe = store.persist.onFinishHydration(() => {
						unsubscribe()
						resolve()
					})
				})
		)
	).then(() => undefined)
}

async function resolveStartRoute(): Promise<StartRoute> {
	await waitForHydration()
	const { isOnboarded, setOnboarded } = useFlowStore.getState()
	if (isOnboarded === true)
		return decideStartRoute({ isOnboarded, existing: false })
	const existing = isExistingUser(await readOnboardingSignals())
	if (existing) setOnboarded()
	return decideStartRoute({ isOnboarded, existing })
}

/** Only `/` is gated: first launch opens onboarding, everything else Home. */
export default function IndexRedirect() {
	const [route, setRoute] = useState<StartRoute | null>(null)

	useEffect(() => {
		let active = true
		void resolveStartRoute()
			.catch(() => '/(tabs)' as const)
			.then((next) => {
				if (active) setRoute(next)
			})
		return () => {
			active = false
		}
	}, [])

	// Render nothing until decided, so Home never flashes before onboarding.
	return route ? <Redirect href={route} /> : null
}
