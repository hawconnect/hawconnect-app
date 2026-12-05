import { Pressable, Text } from 'react-native'

interface ChoiceChipProps {
	testID: string
	label: string
	checked: boolean
	onPress(): void
}

/** Toggle chip for onboarding choices, announced as a checkbox. */
export default function ChoiceChip({
	testID,
	label,
	checked,
	onPress
}: ChoiceChipProps): React.JSX.Element {
	return (
		<Pressable
			testID={testID}
			accessibilityRole="checkbox"
			accessibilityState={{ checked }}
			aria-checked={checked}
			onPress={onPress}
			hitSlop={4}
			className={`min-h-11 px-4 justify-center rounded-infinite border-hairline active:opacity-60 ${checked ? 'bg-primary border-primary' : 'bg-card border-border'}`}
		>
			<Text
				className={`text-base font-semibold ${checked ? 'text-on-primary' : 'text-text'}`}
			>
				{label}
			</Text>
		</Pressable>
	)
}
