import React, { Fragment, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

const Filter = ({ product }) => {
    const [searchParams, setSearchParams] = useSearchParams()
    const products = useMemo(() => (Array.isArray(product) ? product : []), [product])
    const valuesByField = useMemo(() => {
        const fields = ['gender', 'category', 'brand', 'size', 'color', 'material']
        return fields.reduce((values, field) => {
            values[field] = [...new Set(
                products.map((item) => item[field]).filter((value) => typeof value === 'string' && value.trim())
            )].sort((first, second) => first.localeCompare(second))
            return values
        }, {})
    }, [products])
    const prices = products
        .map((item) => Number(item.sellingPrice))
        .filter((price) => Number.isFinite(price) && price >= 0)
        .sort((first, second) => first - second)
    const priceRanges = prices.length === 0 ? [] : (() => {
        const min = Math.floor(prices[0])
        const max = Math.floor(prices[prices.length - 1])
        if (min === max) return [{ min, max }]
        const rangeSize = Math.max(1, Math.ceil((max - min + 1) / 3))
        return [0, 1, 2]
            .map((index) => ({
                min: min + (rangeSize * index),
                max: index === 2 ? max : Math.min(max, min + (rangeSize * (index + 1)) - 1),
            }))
            .filter((range) => range.min <= max)
    })()

    const updateParams = (update) => {
        const params = new URLSearchParams(searchParams)
        update(params)
        params.delete('page')
        setSearchParams(params)
    }

    const toggleValue = (field, value) => updateParams((params) => {
        const values = params.getAll(field)
        params.delete(field)
        const nextValues = values.includes(value)
            ? values.filter((item) => item !== value)
            : [...values, value]
        nextValues.forEach((item) => params.append(field, item))
    })

    const togglePriceRange = ({ min, max }) => updateParams((params) => {
        const currentMin = params.get('sellingPrice[$gte]')
        const currentMax = params.get('sellingPrice[$lte]')
        if (currentMin === String(min) && currentMax === String(max)) {
            params.delete('sellingPrice[$gte]')
            params.delete('sellingPrice[$lte]')
        } else {
            params.set('sellingPrice[$gte]', String(min))
            params.set('sellingPrice[$lte]', String(max))
        }
    })

    const clearFilters = () => {
        const params = new URLSearchParams()
        if (searchParams.has('keyword')) params.set('keyword', searchParams.get('keyword'))
        if (searchParams.has('sort')) params.set('sort', searchParams.get('sort'))
        setSearchParams(params)
    }

    const renderOptions = (field, title) => valuesByField[field].length > 0 && (
        <section className='border-b border-slate-200 px-6 py-4' key={field}>
            <h2 className='mb-2 font1 text-base font-semibold'>{title}</h2>
            {valuesByField[field].map((value) => (
                <label key={`${field}-${value}`} className='flex cursor-pointer items-center gap-2 py-1 text-sm'>
                    <input
                        type='checkbox'
                        checked={searchParams.getAll(field).includes(value)}
                        onChange={() => toggleValue(field, value)}
                        className='accent-pink-500'
                    />
                    <span>{value}</span>
                    <span className='ml-auto text-xs text-slate-400'>
                        {products.filter((item) => item[field] === value).length}
                    </span>
                </label>
            ))}
        </section>
    )

    return (
        <Fragment>
            <div className='flex items-center justify-between border-b border-slate-200 px-6 py-4'>
                <h2 className='font1 text-base font-semibold'>FILTERS</h2>
                <button
                    type='button'
                    onClick={clearFilters}
                    className='text-xs font-semibold text-[#ff3f6c]'
                    disabled={!['category', 'brand', 'gender', 'color', 'size', 'material', 'sellingPrice[$gte]', 'sellingPrice[$lte]']
                        .some((field) => searchParams.has(field))}
                >CLEAR ALL</button>
            </div>
            {['gender', 'category', 'brand', 'size', 'color', 'material'].map((field) => (
                renderOptions(field, field.charAt(0).toUpperCase() + field.slice(1))
            ))}
            {priceRanges.length > 0 && (
                <section className='px-6 py-4'>
                    <h2 className='mb-2 font1 text-base font-semibold'>PRICE</h2>
                    {priceRanges.map((range) => (
                        <label key={`${range.min}-${range.max}`} className='flex cursor-pointer items-center gap-2 py-1 text-sm'>
                            <input
                                type='checkbox'
                                checked={
                                    searchParams.get('sellingPrice[$gte]') === String(range.min)
                                    && searchParams.get('sellingPrice[$lte]') === String(range.max)
                                }
                                onChange={() => togglePriceRange(range)}
                                className='accent-pink-500'
                            />
                            <span>Rs. {range.min} - Rs. {range.max}</span>
                        </label>
                    ))}
                </section>
            )}
        </Fragment>
    )
}

export default Filter
