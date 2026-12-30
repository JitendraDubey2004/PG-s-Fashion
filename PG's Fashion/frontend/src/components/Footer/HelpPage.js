import React from 'react'
import { Link, useParams } from 'react-router-dom'

const helpContent = {
  about: {
    title: "About PG's Fashion",
    message: "PG's Fashion is an online fashion storefront. Product-specific descriptions and attributes are displayed on each product page.",
  },
  contact: {
    title: 'Contact Us',
    message: 'A public support email or phone number has not been configured yet. For an existing order, sign in and open My Orders.',
  },
  faq: {
    title: 'Frequently Asked Questions',
    message: 'Check each product page for the available description, material, size, color, seller, stock, and customer reviews. Sign in to manage your wishlist, bag, and orders.',
  },
  shipping: {
    title: 'Shipping Information',
    message: 'Shipping rates and delivery estimates have not been published on this site. Confirm the delivery terms shown at checkout before placing an order.',
  },
  cancellations: {
    title: 'Cancellations',
    message: 'A cancellation policy has not been published on this site. Please confirm the applicable terms before placing an order.',
  },
  returns: {
    title: 'Returns',
    message: 'A returns policy has not been published on this site. Please confirm the applicable terms before placing an order.',
  },
  terms: {
    title: 'Terms & Conditions',
    message: 'Terms and conditions have not been published on this site. Please confirm the applicable terms before placing an order.',
  },
  privacy: {
    title: 'Privacy Policy',
    message: 'A privacy policy has not been published on this site.',
  },
}

const HelpPage = () => {
  const { topic } = useParams()
  const content = helpContent[topic] || {
    title: 'Information',
    message: 'This information page is not available.',
  }

  return (
    <main className='mx-auto min-h-[40vh] max-w-3xl px-6 py-16 font1'>
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#ff3f6c]'>PG'S FASHION HELP</p>
      <h1 className='mt-3 text-3xl font-semibold text-slate-900'>{content.title}</h1>
      <p className='mt-5 leading-7 text-slate-600'>{content.message}</p>
      <div className='mt-8 flex flex-wrap gap-5 text-sm'>
        <Link className='text-[#ff3f6c] underline' to='/products'>Browse products</Link>
        <Link className='text-[#ff3f6c] underline' to='/my_orders'>My orders</Link>
        <Link className='text-[#ff3f6c] underline' to='/me'>My account</Link>
      </div>
    </main>
  )
}

export default HelpPage
