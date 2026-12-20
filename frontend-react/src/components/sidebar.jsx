
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  ChartNoAxesCombined,
  GraduationCap,
  Settings
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Learn', path: '/learn', icon: BookOpen },
  { name: 'My Quizzes', path: '/my-quizzes', icon: ClipboardList },
  { name: 'Progress', path: '/progress', icon: ChartNoAxesCombined },
]

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#101625] border-r border-slate-800 p-5 flex flex-col">

      <div className="flex items-center gap-3 mb-12">
        <div className="bg-violet-600 p-2 rounded-xl">
          <GraduationCap size={25} />
        </div>

        <div>
          <h1 className="font-bold text-lg">StudyAI</h1>
          <p className="text-xs text-slate-400">
            Your AI Learning Partner
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 uppercase mb-4">
        Workspace
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-slate-800 pt-5">
        <div className="flex items-center gap-3 text-slate-400">
          <Settings size={19} />
          <span>Settings</span>
        </div>

        <p className="text-xs text-slate-500 mt-5">
          AI Study Assistant v1.0
        </p>
      </div>

    </aside>
  )
}
