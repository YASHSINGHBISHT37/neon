import React from 'react'

export default function About() {
    return (
        < div className="w-full max-w-7xl min-w-0 px-4 mx-auto" >

            {/* Heading */}
            < div className='' >
                <h1 className='font-bold text-6xl md:text-9xl tracking-tighter leading-13'>Get to <br /> know us</h1>
                <p className='text-xmd:text-md tracking-tight mt-2 leading-4 md:leading-4 relative z-2 text-muted-text'>About.</p>
            </div >

            <div className='mt-14'>
                <p className='text-xs text-muted-text font-reg'>
                    Hi, I'm Yash Singh Bisht and I'm a Developer of myResult.
                    I built myResult because I was tired of squinting at the official GGSIPU result portal every semester. Don't get me wrong — the portal works, it gets the job done. But every time I logged in, I'd stare at a table full of numbers with no real sense of how I was actually doing. No SGPA trend, no overall percentage on top, no quick way to see which subjects I aced and which ones I barely scraped through. I'd end up doing the math myself, on a calculator, every single semester.
                    So one evening, instead of complaining about it again, I decided to just build the thing I actually wanted to use.
                    myResult started as a small side project — fetch the result, parse it, throw the numbers into a clean dashboard. But the more I worked on it, the more I realized how much a proper UI actually changes the experience. Suddenly my CGPA trend was right there. My best and worst subjects were obvious at a glance. And I thought — if this is helpful to me, it's probably helpful to a few hundred other GGSIPU students dealing with the exact same portal.
                    That's really it. No big master plan, no funding pitch — just a student building something for other students, because the tool I wished existed, didn't.
                </p>

                <div className='mt-10 text-right'>
                    <h1 className='text-accent font-bold text-sm'>What I’m Trying to Do</h1>
                    <p className='text-xs text-muted-text'>Keep it simple: fetch your result, show it in a way that actually makes sense, and get out of your way. No ads, no clutter, no forcing you to create seventeen accounts just to see your SGPA.</p>
                </div>
            </div>

        </div>
    )
}