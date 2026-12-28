import React from 'react'

export default function Terms() {
    const Privacy = [
        {
            number: '01',
            title: 'Client-Side Password Security',
            points: [
                'Your portal password is SHA-256 hashed locally inside your browser using the captcha salt before a single request is forwarded to examweb.ggsipu.ac.in.',
                'Plaintext passwords are never stored, logged, cached, or transmitted to our database.',
            ],
        },
        {
            number: '02',
            title: 'Academic Data We Process',
            points: [
                'When you fetch your result, SemCheck processes your name, enrollment number, institute, programme, batch year, semester-wise marks, credits, SGPA, and CGPA.',
                'Profile pictures on the leaderboard use predefined avatars only; personal photo uploads are not collected.',
            ],
        },
        {
            number: '03',
            title: 'Shared Leaderboard Visibility',
            points: [
                'Your fetched academic summary and selected predefined avatar are synced to the shared cohort leaderboard so classmates can view rankings and compare progress.',
                'Passwords, phone numbers, email addresses, and login credentials are never stored or displayed publicly.',
            ],
        },
        {
            number: '04',
            title: 'Local Storage & Session Cookies',
            points: [
                'Saved result snapshots, theme preferences, and password-attempt safety counters are kept locally in your browser storage.',
                'Temporary portal JSESSIONID cookies are used solely for the active lookup request and cleared immediately afterward (max 10-minute expiry).',
            ],
        },
        {
            number: '05',
            title: 'Anonymous Active Counter',
            points: [
                'Each open tab creates a random anonymous session token to keep an ephemeral heartbeat for the live online visitor count.',
                'No personal identity, IP address, or browsing history is attached to this counter.',
            ],
        },
        {
            number: '06',
            title: 'No Data Selling or Ad Tracking',
            points: [
                'SemCheck does not sell student information, inject third-party advertising trackers, or share credentials with external services.',
                'You may clear your locally saved results anytime by clearing site data in your browser settings.',
            ],
        },
    ];
    return (
        < div className="w-full max-w-7xl min-w-0 px-4 mx-auto" >

            {/* Heading */}
            < div className='' >
                <h1 className='font-bold text-6xl md:text-9xl tracking-tighter leading-13'>Privacy Policy</h1>
                <p className='text-xs md:text-md tracking-tight mt-2 leading-3 md:leading-4 relative z-2 text-muted-text'>Updated December 2026</p>
                <p className='text-xs md:text-md tracking-tight mt-2 leading-3 md:leading-4 relative z-2 text-muted-text'>Your privacy matters. Below is a clear summary of how SemCheck handles credentials, academic records, and browser storage.</p>
            </div >

            <div className='mt-16 flex flex-col gap-4 divide-y divide-border-20'>

                {Privacy.map((item, i) => (
                    <ul className='pb-3 px-2'>
                        <div className='flex items-center text-sm gap-1 font-bold'>
                            {/* <p>{item.number}</p> */}
                            <h1 className=''>{item.title}</h1>
                        </div>
                        <ol className='pl- mt-1'>
                            {item.points.map((point, i) => (
                                <li className='text-muted-text text-xs list-dic leading-4'>{point}</li>
                            ))}
                        </ol>
                    </ul>
                ))}
            </div>

        </div>
    )
}
