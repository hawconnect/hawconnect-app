import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import LogoSVG from '@/components/Flow/svgs/logo'
import OnboardingScreen from '@/components/Onboarding/onboarding-screen'

export default function OnboardingWelcome(): React.JSX.Element {
	const { t } = useTranslation('onboarding')
	const router = useRouter()
	return (
		<OnboardingScreen
			title={t('welcome.title')}
			lead={t('welcome.lead')}
			primary={{
				label: t('welcome.start'),
				testID: 'onboarding-start',
				onPress: () => router.push('/onboarding/features')
			}}
			hero={<LogoSVG size={96} />}
			centered
		/>
	)
}
