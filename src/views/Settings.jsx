import { supabase } from '../utils/supabase.js'

export default function Settings({ user }) {
  return (
    <div className="px-6 py-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-lg font-semibold text-white">Settings</h1>

      {/* Account */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-gray-300">Account</h2>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Email</span>
          <span className="text-gray-200">{user?.email}</span>
        </div>
        <div className="pt-1 border-t border-gray-800">
          <button className="btn-ghost text-xs mt-2" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
