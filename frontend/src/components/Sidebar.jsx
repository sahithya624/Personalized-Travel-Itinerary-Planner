import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Compass, Globe, History, LayoutDashboard, LogOut, PlusCircle } from 'lucide-react'

export const Sidebar = () => {
    const location = useLocation()

    const menuItems = [
        { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', path: '/dashboard' },
        { icon: <PlusCircle className="w-5 h-5" />, label: 'Plan New Trip', path: '/create-trip' },
        { icon: <Compass className="w-5 h-5" />, label: 'Explore', path: '/explore' },
        { icon: <History className="w-5 h-5" />, label: 'Trip History', path: '/history' },
    ]

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/'
    }

    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-72 flex-col border-r border-gray-100 bg-white">
            <div className="p-8">
                <div className="mb-10 flex items-center space-x-3">
                    <div className="rounded-xl bg-primary p-2 text-white shadow-lg shadow-primary/20">
                        <Globe className="h-6 w-6" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">Travel<span className="text-primary">Planner</span></span>
                </div>

                <nav className="space-y-1" aria-label="Main navigation">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`group flex items-center space-x-3 rounded-2xl px-4 py-3 transition-all duration-200 ${location.pathname === item.path
                                ? 'bg-primary/10 font-bold text-primary shadow-sm shadow-primary/5'
                                : 'text-text-muted hover:bg-gray-50'
                                }`}
                        >
                            <span className={location.pathname === item.path ? 'text-primary' : 'text-gray-400 transition-colors group-hover:text-primary'}>
                                {item.icon}
                            </span>
                            <span className="text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="mt-auto p-8">
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-3 rounded-2xl px-4 py-3 text-text-muted transition-all hover:bg-red-50 hover:text-red-500"
                >
                    <LogOut className="h-5 w-5" />
                    <span className="text-sm font-bold">Sign Out</span>
                </button>
            </div>
        </aside>
    )
}
