import React from 'react'
import { User } from 'lucide-react'
import { useAuthStore } from '../store/store'

export const TopBar = () => {
    const user = useAuthStore((state) => state.user) || {}
    const profileName = user.full_name || user.name || user.email?.split('@')[0] || 'Traveler'
    const initials = profileName
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('') || 'T'

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-end border-b border-gray-100 bg-white/50 px-5 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-white/70 px-3 py-2 shadow-sm sm:gap-4 sm:px-4" aria-label="Profile">
                <div className="min-w-0 text-right">
                    <p className="max-w-[180px] truncate text-sm font-bold text-text-main sm:max-w-[240px]">{profileName}</p>
                    <p className="max-w-[180px] truncate text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted sm:max-w-[240px]">
                        {user.email || 'Your profile'}
                    </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-sm font-black text-primary ring-4 ring-primary/5">
                    {user.name || user.full_name || user.email ? initials : <User className="h-5 w-5" />}
                </div>
            </div>
        </header>
    )
}
