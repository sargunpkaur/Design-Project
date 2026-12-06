/**
 * SignupPage — Route /signup
 */

import AuthLayout from '../../components/auth/AuthLayout'
import SignupForm from '../../components/auth/SignupForm'

export function SignupPage() {
  return (
    <AuthLayout
      title="Join the community."
      subtitle="Never stay stuck on a question again."
    >
      <SignupForm />
    </AuthLayout>
  )
}

export default SignupPage
