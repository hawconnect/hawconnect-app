import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, Text, View } from 'react-native'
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
	skip
}: OnboardingScreenProps): React.JSX.Element {
	const insets = useSafeAreaInsets()
	return (
		<View
			className="flex-1 bg-background"
			style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
		>
			<ScrollView
				className="flex-1"
				keyboardShouldPersistTaps="handled"
				contentContainerClassName="p-page gap-6 grow w-full max-w-[560px] self-center"
			>
				{step ? <ProgressDots step={step} /> : null}
				<View className="gap-3">
					<Text
						className="text-text text-3xl font-bold"
						accessibilityRole="header"
					>
						{title}
					</Text>
					{lead ? (
						<Text className="text-label text-base leading-[22px]">{lead}</Text>
					) : null}
				</View>
				{children}
			</ScrollView>
			<View className="px-page pb-page pt-3 gap-2 w-full max-w-[560px] self-center">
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
		</View>
	)
}
