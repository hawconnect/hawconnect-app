import type { BottomTabBarProps } from 'expo-router/js-tabs'
import type { JSX } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'
import { toColor } from '@/utils/uniwind-utils'

const ICON = 22

const colorOf = (value: unknown, fallback: string) =>
	String(toColor(value as never) ?? fallback)

/**
 * Phone-width web navigation: icon and name for every tab, the active tab's
 * icon on a soft pill (like the desktop rail), and room for the home
 * indicator / browser toolbar at the bottom.
 */
export default function MobileTabBar({
	state,
	descriptors,
	emitter,
	navigateToTab
}: BottomTabBarProps): JSX.Element {
	const card = colorOf(useCSSVariable('--color-card'), '#ffffff')
	const border = colorOf(useCSSVariable('--color-border'), '#d8d8d8')
	const primary = colorOf(useCSSVariable('--color-primary'), '#40296c')
	const primaryBackground = colorOf(
		useCSSVariable('--color-primary-background'),
		'#40296c15'
	)
	const label = colorOf(useCSSVariable('--color-label'), '#606062')

	return (
		<View
			testID="mobile-tab-bar"
			accessibilityRole="tablist"
			style={{
				flexDirection: 'row',
				backgroundColor: card,
				borderTopColor: border,
				borderTopWidth: 1,
				paddingTop: 6,
				// Web-only CSS. env(safe-area-inset-bottom) is 0 while the page has
				// no `viewport-fit=cover`, so this is 8px today; it starts keeping
				// the bar above the iOS home indicator if viewport-fit is added.
				paddingBottom: 'max(8px, env(safe-area-inset-bottom))' as never
			}}
		>
			{state.routes.map((route, index) => {
				const { options } = descriptors[route.key]
				const focused = state.index === index
				const title =
					typeof options.tabBarLabel === 'string'
						? options.tabBarLabel
						: (options.title ?? route.name)
				const color = focused ? primary : label
				return (
					<Pressable
						key={route.key}
						testID={`tab-${route.name}`}
						accessibilityRole="tab"
						accessibilityLabel={title}
						accessibilityState={{ selected: focused }}
						onPress={() => {
							const event = emitter.emit({
								type: 'tabPress',
								target: route.key,
								canPreventDefault: true
							})
							if (!focused && !event.defaultPrevented) navigateToTab(route.key)
						}}
						onLongPress={() =>
							emitter.emit({ type: 'tabLongPress', target: route.key })
						}
						style={({ pressed }) => ({
							flex: 1,
							alignItems: 'center',
							gap: 3,
							minHeight: 48,
							opacity: pressed ? 0.7 : 1
						})}
					>
						<View
							style={{
								width: 56,
								height: 30,
								borderRadius: 15,
								alignItems: 'center',
								justifyContent: 'center',
								backgroundColor: focused ? primaryBackground : 'transparent'
							}}
						>
							{options.tabBarIcon?.({ focused, color, size: ICON })}
						</View>
						<Text
							numberOfLines={1}
							style={{
								color,
								fontSize: 11,
								fontWeight: focused ? '600' : '500'
							}}
						>
							{title}
						</Text>
					</Pressable>
				)
			})}
		</View>
	)
}
