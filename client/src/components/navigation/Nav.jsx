import React, { useState, useEffect } from 'react'
import { Link, useLocation } from "react-router-dom";
import { startPresenceTracking } from '../../lib/firebase';
import BrandLogo, { getStoredLogoVariant, saveLogoVariant, syncBrowserFavicon } from './BrandLogo';
import LogoPickerModal from './LogoPickerModal';

const navItems = [
    { name: "Login", href: "/" },
    { name: "Result", href: "/result" },
    { name: "Calculator", href: "/calculator" },
    { name: "Leaderboard", href: "/leaderboard" },
    { name: "Resource", href: "/study-resources" },
    { name: "Privacy", href: "/privacy-policy" },
    { name: "Terms", href: "/terms" },
    { name: "About", href: "/about" },
]

export default function Nav() {
    const location = useLocation();
    const pathname = location.pathname;
    const [onlineCount, setOnlineCount] = useState(1);
    const [logoVariant, setLogoVariant] = useState(() => getStoredLogoVariant())
    const [logoPickerOpen, setLogoPickerOpen] = useState(false)
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem('theme') || 'light'
        } catch {
            return 'light'
        }
    })

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        try {
            localStorage.setItem('theme', theme)
        } catch {
            // Ignore storage errors
        }
    }, [theme])

    useEffect(() => {
        return startPresenceTracking((count) => {
            setOnlineCount(count)
        })
    }, [])

    useEffect(() => {
        syncBrowserFavicon(logoVariant)
    }, [logoVariant])

    const handleSelectLogo = (variantId) => {
        setLogoVariant(saveLogoVariant(variantId))
    }

    return (
        <>
        <nav className="w-full fixed left-0 top-0 md:p-2 md:px-7 z-9999 text-text backdrop-blur-xl bg-bg/90 border-b border-border-10 md:border-none">
            <div className='flex items-center justify-between w-full px-4 p-1.5 bg-bg/80 md:rounded-2xl md:border md:border-border-10'>
                <Link to="/" className="group flex items-center gap-2.5 shrink-0">
                    <BrandLogo
                        variant={logoVariant}
                        size={36}
                        idPrefix="nav"
                        className="shrink-0 transition-transform duration-150 ease-out group-hover:scale-105"
                    />
                    <span className="font-dot font-bold text-lg tracking-tight hidden sm:inline whitespace-nowrap">myResult</span>
                </Link>

                <div className="hidden md:flex items-center justify-center gap-5">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={`transition-all relative duration-300 ease-in-out text-sm ${
                                pathname === item.href
                                    ? "font-dot font-bold tracking-wide text-accent"
                                    : "text-muted-text hover:text-text"
                            }`}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                <div className='flex items-center gap-3 relative'>
                    <div className='flex gap-2 items-center border dark:border-border-20 border-border-10 rounded-full bg-muted-bg py-1 px-2.5 backdrop-blur-sm'>
                        <div className='relative flex items-center justify-center'>
                            <div className='w-1.5 h-1.5 bg-green-600 rounded-full relative z-1'></div>
                            <div className='w-2 h-2 bg-green-500 animate-ping rounded-full -z-1 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'></div>
                        </div>
                        <div className='flex items-center gap-1'>
                            <p className='text-xs font-dot font-bold tabular-nums'>{onlineCount}</p>
                            <p className='text-xs font-dot hidden md:block text-muted-text'>online</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="Customize logo style"
                        title="Customize logo"
                        onClick={() => setLogoPickerOpen(true)}
                        className="w-8 h-8 rounded-full border border-border-10 bg-muted-bg flex items-center justify-center cursor-pointer hover:border-accent transition-colors"
                    >
                        <i className="ph ph-palette text-lg" />
                    </button>

                    <button
                        type="button"
                        aria-label="Toggle theme"
                        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                        className="w-8 h-8 rounded-full border border-border-10 bg-muted-bg flex items-center justify-center cursor-pointer"
                    >
                        <i
                            className={`ph ${theme === 'light' ? 'ph-sun' : 'ph-moon'} transition-transform text-lg duration-200 ease-in-out`}
                            style={{ transform: theme === 'light' ? 'rotate(90deg)' : 'rotate(0deg)' }}
                        ></i>
                    </button>
                </div>
            </div>

            <div className='md:hidden border-t border-border-10 dark:border-border-20 bg-muted-bg backdrop-blur-3xl py-1.5 px-3 overflow-x-auto scrollbar-hide'>
                <div className="flex items-center justify-start sm:justify-center gap-4 min-w-max">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={`transition-all relative duration-300 ease-in-out text-xs whitespace-nowrap ${
                                pathname === item.href
                                    ? "font-dot font-bold text-accent"
                                    : "text-muted-text"
                            }`}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
        <LogoPickerModal
            open={logoPickerOpen}
            onClose={() => setLogoPickerOpen(false)}
            activeVariant={logoVariant}
            onSelect={handleSelectLogo}
        />
        </>
    )
}