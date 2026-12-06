/**
 * NotFoundPage — 404 handler for unknown routes
 */

import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import UnstuckLogo from '../components/common/UnstuckLogo'

export function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
      style={{
        background: '#faf4e1',
        fontFamily: '"Space Grotesk", sans-serif',
      }}
    >
      <div
        className="w-full max-w-md p-8 rounded-[8px] border-2 border-[#111111] bg-white shadow-[5px_5px_0px_#111111] flex flex-col items-center"
      >
        <UnstuckLogo size="md" variant="dark" className="mb-6" />

        <div className="w-16 h-16 rounded-[4px] bg-[#c6f135] border-2 border-[#111111] flex items-center justify-center text-2xl font-black text-[#111111] mb-4 shadow-[2px_2px_0px_#111111]">
          404
        </div>

        <h1 className="text-2xl font-black text-[#111111] mb-2">
          Page Not Found
        </h1>

        <p
          className="text-sm text-gray-600 mb-6 leading-relaxed"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          The question or page you are looking for does not exist, but every question has a way forward.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Link
            to="/"
            className="flex-1 py-2.5 px-4 rounded-[4px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] transition-all"
          >
            <Home size={15} />
            <span>Go to Home</span>
          </Link>
          <Link
            to="/login"
            className="flex-1 py-2.5 px-4 rounded-[4px] border-2 border-[#111111] bg-[#faf4e1] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] transition-all"
          >
            <ArrowLeft size={15} />
            <span>Sign In</span>
          </Link>
        </div>
      </div>

      <p className="mt-8 text-xs text-gray-500 font-mono">
        UNSTUCK · Never Stay Stuck.
      </p>
    </div>
  )
}

export default NotFoundPage
