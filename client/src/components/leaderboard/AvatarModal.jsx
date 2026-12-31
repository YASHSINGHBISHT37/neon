import React from 'react'
import { AVATAR_OPTIONS } from '../../utils/academic'

export default function AvatarModal({
    student,
    avatarTab,
    setAvatarTab,
    saving,
    onClose,
    onPickAvatar,
}) {
    if (!student) return null

    const filteredAvatars =
        avatarTab === 'Girls'
            ? AVATAR_OPTIONS.filter((a) => a.gender === 'girl')
            : avatarTab === 'Boys'
              ? AVATAR_OPTIONS.filter((a) => a.gender === 'boy')
              : AVATAR_OPTIONS

    return (
        <div
            onClick={onClose}
            className='fixed inset-0 flex items-center justify-center bg-black/45 backdrop-blur-xs z-999999 p-4'
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className='border border-border-20 rounded-4xl max-h-[85vh] w-full max-w-lg bg-bg p-5 relative flex flex-col gap-4 overflow-y-auto shadow-2xl'
            >
                <button
                    type='button'
                    aria-label='Close avatar picker'
                    onClick={onClose}
                    className='border border-border-10 w-9 h-9 flex items-center justify-center rounded-full bg-muted-bg text-muted-text hover:text-text absolute top-4 right-4 cursor-pointer'
                >
                    <i className='ph ph-x' />
                </button>

                <div>
                    <h1 className='text-2xl tracking-tight leading-7 font-bold'>Choose Profile Avatar</h1>
                    <p className='text-xs text-muted-text'>
                        {saving ? 'Saving to Firestore…' : `Updates ${student.name} directly in Firestore.`}
                    </p>
                </div>

                <div className='border p-1.5 rounded-2xl border-border-20 bg-muted-bg flex gap-1'>
                    {[
                        { name: 'All', qt: AVATAR_OPTIONS.length },
                        { name: 'Girls', qt: AVATAR_OPTIONS.filter((a) => a.gender === 'girl').length },
                        { name: 'Boys', qt: AVATAR_OPTIONS.filter((a) => a.gender === 'boy').length },
                    ].map((tab) => (
                        <button
                            key={tab.name}
                            type='button'
                            onClick={() => setAvatarTab(tab.name)}
                            className={`flex items-center gap-1.5 flex-1 justify-center rounded-xl py-1.5 text-xs font-dot cursor-pointer transition-colors ${
                                avatarTab === tab.name ? 'bg-accent text-white' : 'text-muted-text hover:text-text'
                            }`}
                        >
                            <span>{tab.name}</span>
                            <span className='opacity-75'>({tab.qt})</span>
                        </button>
                    ))}
                </div>

                <div className='grid grid-cols-4 gap-3'>
                    {filteredAvatars.map((avatar) => {
                        const isSelected = student.avatarId === avatar.id
                        return (
                            <button
                                key={avatar.id}
                                type='button'
                                disabled={saving}
                                onClick={() => onPickAvatar(avatar)}
                                className={`flex flex-col items-center p-2 rounded-2xl border cursor-pointer transition-all hover:scale-105 disabled:opacity-60 ${
                                    isSelected
                                        ? 'border-accent bg-accent/10'
                                        : 'border-border-10 bg-muted-bg hover:border-accent'
                                }`}
                            >
                                <img src={avatar.src} alt={avatar.label} loading='lazy' decoding='async' width='56' height='56' className='w-14 h-14 object-contain [image-rendering:pixelated]' />
                                <span className='text-[11px] font-dot text-muted-text mt-1'>{avatar.label}</span>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
