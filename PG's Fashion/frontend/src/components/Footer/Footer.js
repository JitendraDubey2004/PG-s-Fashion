import React from 'react'
import { Link } from 'react-router-dom'

const shopLinks = [
  ['Men', 'Men'],
  ['Women', 'Women'],
  ['Kids', 'Kids'],
  ['Home & Living', 'Home'],
  ['Beauty', 'Beauty'],
]

const helpLinks = [
  ['Contact Us', '/help/contact'],
  ['FAQ', '/help/faq'],
  ['Terms & Conditions', '/help/terms'],
  ['Track Orders', '/my_orders'],
  ['Shipping', '/help/shipping'],
  ['Cancellations', '/help/cancellations'],
  ['Returns', '/help/returns'],
  ['Privacy Policy', '/help/privacy'],
  ["About PG's Fashion", '/help/about'],
]

const Footer = () => (
  <footer className='mx-auto mt-12 w-10/12 pb-8 font1 text-slate-600'>
    <div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4'>
      <section>
        <h2 className='text-sm font-semibold text-slate-900'>ONLINE SHOPPING</h2>
        <ul className='mt-4 space-y-2 text-sm'>
          {shopLinks.map(([label, keyword]) => (
            <li key={label}>
              <Link className='hover:text-[#ff3f6c]' to={`/products?keyword=${encodeURIComponent(keyword)}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-sm font-semibold text-slate-900'>HELP & INFORMATION</h2>
        <ul className='mt-4 space-y-2 text-sm'>
          {helpLinks.map(([label, to]) => (
            <li key={label}><Link className='hover:text-[#ff3f6c]' to={to}>{label}</Link></li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-sm font-semibold text-slate-900'>PG'S FASHION</h2>
        <p className='mt-4 text-sm leading-6'>Browse the collection, search by photo, or review your order history.</p>
        <div className='mt-4 flex flex-col items-start gap-2 text-sm'>
          <Link className='hover:text-[#ff3f6c]' to='/products'>Browse products</Link>
          <Link className='hover:text-[#ff3f6c]' to='/visual-search'>Search by photo</Link>
          <Link className='hover:text-[#ff3f6c]' to='/me'>Your account</Link>
        </div>
      </section>

      <section>
        <h2 className='text-sm font-semibold text-slate-900'>PRODUCT INFORMATION</h2>
        <p className='mt-4 text-sm leading-6'>Product attributes and availability are shown on each product page. Confirm current order and delivery information before checkout.</p>
      </section>
    </div>
    <div className='mt-8 border-t border-slate-200 pt-4 text-xs'>
      © 2022-2026 Jitendra Dubey &amp; PG's Fashion team. All rights reserved.
    </div>
  </footer>
)

export default Footer
