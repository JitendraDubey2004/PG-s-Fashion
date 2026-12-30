import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Filter from './Filter'
import './MFilter.css'

const sortOptions = [
    ['Recommended', ''],
    ["What's New", 'newest'],
    ['Popularity', 'rating'],
    ['Better Discount', 'discount'],
    ['Price: High To Low', 'price_desc'],
    ['Price: Low To High', 'price_asc'],
    ['Customer Rating', 'rating'],
]

const MFilter = ({ product }) => {
    const [searchParams, setSearchParams] = useSearchParams()
    const [activePanel, setActivePanel] = useState('')
    const selectedSort = searchParams.get('sort') || ''
    const selectedLabel = useMemo(
        () => sortOptions.find(([, value]) => value === selectedSort)?.[0] || 'Recommended',
        [selectedSort]
    )

    const applySort = (sort) => {
        const params = new URLSearchParams(searchParams)
        if (sort) params.set('sort', sort)
        else params.delete('sort')
        params.delete('low')
        params.delete('date')
        params.delete('page')
        setSearchParams(params)
        setActivePanel('')
    }

    return (
        <div className='mobilevisible fixed bottom-0 z-10 w-full'>
            <div className='grid grid-cols-2 border-t border-slate-200 bg-white py-3 font1 text-lg'>
                <button type='button' onClick={() => setActivePanel('sort')}>SORT: {selectedLabel}</button>
                <button type='button' onClick={() => setActivePanel('filter')}>FILTER</button>
            </div>

            {activePanel && (
                <div className='fixed inset-0 z-20 bg-black/40'>
                    <section className='absolute inset-x-0 bottom-0 max-h-[85vh] overflow-hidden rounded-t-lg bg-white'>
                        <header className='flex items-center justify-between border-b px-5 py-4'>
                            <h2 className='font1 font-semibold'>
                                {activePanel === 'sort' ? 'SORT BY' : 'FILTERS'}
                            </h2>
                            <button type='button' onClick={() => setActivePanel('')}>CLOSE</button>
                        </header>

                        {activePanel === 'sort' ? (
                            <div className='max-h-[70vh] overflow-y-auto'>
                                {sortOptions.map(([label, value]) => (
                                    <button
                                        key={label}
                                        type='button'
                                        onClick={() => applySort(value)}
                                        className={`block w-full border-b px-5 py-4 text-left ${value === selectedSort ? 'font-bold text-[#ff3f6c]' : ''}`}
                                    >{label}</button>
                                ))}
                            </div>
                        ) : (
                            <div className='max-h-[70vh] overflow-y-auto'>
                                <Filter product={product} />
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}

export default MFilter
