import React, { useState } from "react"
import { Link } from "react-router-dom"

const footerLinks = [
    {
        header: "Navigation",
        links: [
            { name: "Login", href: "/" },
            { name: "IPU Result", href: "/result" },
            { name: "Leaderboard", href: "/leaderboard" },
            { name: "Study Resources", href: "/study-resources" },
        ],
    },
    {
        header: "Support",
        links: [
            { name: "About Us", href: "/about" },
            { name: "Privacy Policy", href: "/privacy-policy" },
            { name: "Terms of Service", href: "/terms" },
            { name: "Email", href: "mailto:yashbisht0007@gmail.com", external: true },
        ],
    },
    {
        header: "Connect",
        links: [
            { name: "Github", href: "https://github.com/YASHSINGHBISHT37", external: true },
            { name: "Email", href: "mailto:yashbisht0007@gmail.com", external: true },
        ],
    },
]

export default function Footer() {
    const [email, setEmail] = useState("")
    const [subscribed, setSubscribed] = useState(false)

    const handleSubscribe = (e) => {
        e.preventDefault()
        if (!email.trim() || !email.includes("@")) return
        setSubscribed(true)
        setEmail("")
    }

    return (
        <footer className="relative w-full flex flex-col justify-between p-4 bg-bg mt-12 z-10">
            <div className="border border-border-20 bg-muted-bg backdrop-blur-3xl p-4 md:p-8 rounded-3xl relative max-w-7xl w-full mx-auto">

                <div className="flex flex-wrap gap-6 md:gap-20 justify-around md:justify-end mb-7">
                    {footerLinks.map((item, i) => (
                        <div key={i} className="flex flex-col gap-1">
                            <h1 className="font-bold text-md md:text-2xl tracking-tight">{item.header}</h1>
                            <div className="flex flex-col text-sm tracking-tight text-muted-text md:text-base gap-0.5">
                                {item.links.map((link, j) =>
                                    link.external ? (
                                        <a
                                            key={j}
                                            href={link.href}
                                            target={link.href.startsWith("http") ? "_blank" : undefined}
                                            rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                                            className="hover:text-accent transition-colors leading-5 md:leading-6"
                                        >
                                            {link.name}
                                        </a>
                                    ) : (
                                        <Link
                                            key={j}
                                            to={link.href}
                                            className="hover:text-accent transition-colors leading-5 md:leading-6"
                                        >
                                            {link.name}
                                        </Link>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSubscribe} className="w-full md:w-md text-left mb-6">
                    <p className="md:leading-6 tracking-tight leading-5 pb-4 md:pb-6 text-md md:text-2xl">
                        Keep in the loop with the myResult® newsletter.
                    </p>
                    <div className="flex items-center border-b border-border-10 pb-1 gap-2">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value)
                                if (subscribed) setSubscribed(false)
                            }}
                            placeholder="Email Address"
                            className="outline-0 bg-transparent font-dot text-accent/90 w-full font-bold md:text-lg placeholder:text-muted-text/60"
                        />
                        <button
                            type="submit"
                            className="text-xs font-dot uppercase tracking-wide px-3 py-1 rounded-full border border-border-10 bg-muted-bg hover:bg-accent hover:text-bg transition-colors cursor-pointer shrink-0"
                        >
                            Join
                        </button>
                    </div>
                    {subscribed && (
                        <p className="text-xs text-accent font-dot mt-2">
                            Thanks! Saved locally for preview.
                        </p>
                    )}
                </form>

                <div>
                    <div className="flex items-start">
                        <h1 className="text-6xl md:text-[10vh] font-dot tracking-tight font-bold bg-linear-to-tr from-text via-accent to-text bg-clip-text text-transparent">
                            myResult
                        </h1>
                        <span className="text-2xl md:text-4xl bg-linear-to-t from-text via-accent to-text bg-clip-text text-transparent">®</span>
                    </div>

                    <div className="flex justify-between md:justify-end gap-8 leading-4 w-full text-xs md:text-base mt-2">
                        <div>
                            <h1 className="text-muted-text"><b className="text-text">Location:</b> Delhi, India</h1>
                            <h1>Developed with <b className="font-bold text-red-400">LOVE</b></h1>
                        </div>
                        <div>
                            <h1>© 2026 myResult</h1>
                            <h1>All rights reserved.</h1>
                        </div>
                    </div>
                </div>

            </div>
        </footer>
    )
}