export type OnboardingStepHeaderProps = {
  currentStep: number;
  totalSteps: number;
  title: string;
  subtitle: string;
  // Optional: the header hides its back button when omitted (e.g. on the first step)
  onBack?: () => void;
  stepLabel?: string;
  showProgressBar?: boolean;
}
