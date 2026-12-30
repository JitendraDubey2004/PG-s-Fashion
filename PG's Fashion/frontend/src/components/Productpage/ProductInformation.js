import React from 'react'

const ProductInformation = ({ product }) => {
  const specifications = [
    ['Brand', product.brand],
    ['Category', product.category],
    ['For', product.gender],
    ['Color', product.color],
    ['Size', product.size],
    ['Material', product.material],
    ['Style code', product.style_no],
    ['Availability', product.stock === undefined || product.stock === null
      ? null
      : Number(product.stock) > 0 ? `${product.stock} in stock` : 'Out of stock'],
    ['Customer rating', Number(product.ratings) > 0 ? `${Number(product.ratings).toFixed(1)} / 5` : null],
    ['Reviews', Number(product.numOfReviews) > 0 ? product.numOfReviews : null],
  ].filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
  const bulletPoints = Array.isArray(product.bulletPoints) ? product.bulletPoints : []
  const productSpecs = Array.isArray(product.specification) ? product.specification : []
  const hasDetails = Boolean(product.productDetails || bulletPoints.some(item => item.point) || productSpecs.some(item => item.point))

  return (
    <section className='border-b border-slate-200 py-6 font1' aria-labelledby='product-details-heading'>
      <h2 id='product-details-heading' className='text-base font-semibold text-slate-800'>PRODUCT DETAILS</h2>
      {product.productDetails && <p className='mt-3 whitespace-pre-line text-slate-600'>{product.productDetails}</p>}
      {!hasDetails && <p className='mt-3 text-slate-500'>Additional product details have not been provided by the seller.</p>}
      {bulletPoints.length > 0 && (
        <ul className='mt-3 list-disc space-y-1 pl-5 text-slate-600'>
          {bulletPoints.map((item, index) => item.point && <li key={`${item.point}-${index}`}>{item.point}</li>)}
        </ul>
      )}
      <dl className='mt-5 divide-y divide-slate-100 border-y border-slate-100'>
        {specifications.map(([label, value]) => (
          <div className='grid grid-cols-2 gap-4 py-3' key={label}>
            <dt className='text-sm text-slate-500'>{label}</dt>
            <dd className='break-words text-sm font-medium text-slate-800'>{value}</dd>
          </div>
        ))}
        {productSpecs.map((item, index) => item.point && (
          <div className='grid grid-cols-2 gap-4 py-3' key={`${item.point}-${index}`}>
            <dt className='text-sm text-slate-500'>Specification</dt>
            <dd className='break-words text-sm font-medium text-slate-800'>{item.point}</dd>
          </div>
        ))}
      </dl>
      <p className='mt-3 text-xs text-slate-500'>Product information is provided by the seller.</p>
    </section>
  )
}

export default ProductInformation
