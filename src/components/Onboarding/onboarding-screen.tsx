import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
	Pressable,
	ScrollView,
	Text,
	useWindowDimensions,
	View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '@/components/Universal/button'

/** Steps with progress dots: features, campus, food and calendar. */
const STEP_COUNT = 4

export interface OnboardingScreenProps {
	step?: 1 | 2 | 3 | 4
	title: string
	lead?: string
	children?: ReactNode
	/** Omit when the body drives its own actions (calendar step). */
	primary?: {
		label: string
		testID: string
		onPress(): void
		disabled?: boolean
	}
	skip?: { label: string; testID: string; onPress(): void }
	/** Shown above the title, e.g. the logo on the welcome step. */
	hero?: ReactNode
	/** Centre hero, title and lead vertically and horizontally (welcome step). */
	centered?: boolean
}

function ProgressDots({ step }: { step: number }): React.JSX.Element {
	const { t } = useTranslation('onboarding')
	return (
		<View
			className="flex-row gap-2 self-center"
			accessible
			accessibilityRole="progressbar"
			accessibilityLabel={t('progress', { current: step, total: STEP_COUNT })}
			accessibilityValue={{ min: 1, max: STEP_COUNT, now: step }}
		>
			{Array.from({ length: STEP_COUNT }, (_, index) => (
				<View
					key={index}
					className={`h-2 rounded-infinite ${index + 1 === step ? 'w-6 bg-primary' : 'w-2 bg-border'}`}
				/>
			))}
		</View>
	)
}

/** Shared frame for every onboarding step: dots, title, lead, body and actions. */
export default function OnboardingScreen({
	step,
	title,
	lead,
	children,
	primary,
	skip,
	hero,
	centered = false
}: OnboardingScreenProps): React.JSX.Element {
	const insets = useSafeAreaInsets()
	const { width, height } = useWindowDimensions()
	// On large screens (tablets, desktop web) the actions sit right under the
	// content and the whole step is centred, instead of being pinned to the
	// bottom edge far away from it. Phones keep the pinned, thumb-friendly bar.
	const inline = width >= 768 && height >= 600
	const actions =
		primary || skip ? (
			<View
				className={`gap-2 w-full max-w-[560px] self-center${inline ? ' pt-2' : ' px-page pb-page pt-3'}`}
			>
				{primary ? (
					<Button
						testID={primary.testID}
						disabled={primary.disabled}
						onPress={primary.onPress}
					>
						{primary.label}
					</Button>
				) : null}
				{skip ? (
					<Pressable
						testID={skip.testID}
						accessibilityRole="button"
						onPress={skip.onPress}
						hitSlop={8}
						className="h-12 justify-center items-center active:opacity-60"
					>
						<Text className="text-primary text-base font-semibold">
							{skip.label}
						</Text>
					</Pressable>
				) : null}
			</View>
		) : null
	return (
		<View
			className="flex-1 bg-background"
			style={{
				paddingTop: insets.top,
				paddingBottom: insets.bottom,
				paddingLeft: insets.left,
				paddingRight: insets.right
			}}
		>
			<ScrollView
				className="flex-1"
				keyboardShouldPersistTaps="handled"
				// iOS: scrolls inputs and the inline actions clear of the keyboard.
				automaticallyAdjustKeyboardInsets
				contentContainerClassName={`p-page gap-6 grow w-full max-w-[560px] self-center${centered || inline ? ' justify-center' : ''}`}
			>
				{step ? <ProgressDots step={step} /> : null}
				{hero ? (
					<View className="items-center" accessible={false}>
						{hero}
					</View>
				) : null}
				<View className={`gap-3${centered ? ' items-center' : ''}`}>
					<Text
						className={`text-text text-3xl font-bold${centered ? ' text-center' : ''}`}
						accessibilityRole="header"
					>
						{title}
					</Text>
					{lead ? (
						<Text
							className={`text-label text-base leading-[22px]${centered ? ' text-center' : ''}`}
						>
							{lead}
						</Text>
					) : null}
				</View>
				{children}
				{inline ? actions : null}
			</ScrollView>
			{inline ? null : actions}
		</View>
	)
}
