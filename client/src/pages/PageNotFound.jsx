import React from 'react'

export default function PageNotFound() {
  return (
    <div className='w-full inset-0 flex items-end md:p-10 p-6  bg-bg fixed z-999999'>
      <div className='w-full h-full backdrop-blur-md z-99999 absolute top-0 left-0'></div>
      <h1 className='text-[26vh] -tracking-[2.5vh] pr-6 z-9999 absolute text-accent font-bold top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>404</h1>

      <h1 className='md:text-4xl text-xl tracking-tighter leading-6 relative z-9999999 md:hidden'>404 Error, Page Not Found. <br /> The required URL doesn't exist. Go to back to
        <a href='/' className='tracking-normal cursor-pointer underline'> myResult®</a>
      </h1>
    </div>
  )
}