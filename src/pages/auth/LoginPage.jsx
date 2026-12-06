/**
 * LoginPage — Route /login
 */

import AuthLayout from '../../components/auth/AuthLayout'
import LoginForm from '../../components/auth/LoginForm'

export function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back!"
      subtitle="Your questions deserve answers. Let's pick up where you left off."
    >
      <LoginForm />
    </AuthLayout>
  )
}

export default LoginPage
