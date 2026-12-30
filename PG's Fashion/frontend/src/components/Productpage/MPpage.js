import React, { useEffect, Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { singleProduct } from '../../action/productaction'
import Loader from '../Loader/Loader'
import './Ppage.css'
import { Carousel } from 'react-responsive-carousel'
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { BsHeart } from 'react-icons/bs'
import { BsHandbag } from 'react-icons/bs'
import SingleProduct from '../Product/Single_product'
import {createbag, createwishlist} from '../../action/orderaction'
import {useAlert} from 'react-alert'
import Footer from '../Footer/Footer'
import ReviewSection from './ReviewSection';
import OutfitSuggestions from '../Stylist/OutfitSuggestions';
import ProductInformation from './ProductInformation';

const MPpage = () => {
    const param = useParams()
    const alert = useAlert()
    const dispatch = useDispatch()
    const { product, loading, similar } = useSelector(state => state.Sproduct)
    const productImages = Array.isArray(product && product.images)
        ? product.images.filter(image => image && image.url)
        : []

    useEffect(() => {
        dispatch(singleProduct(param.id))
        window.scrollTo(0, 0)
    }, [dispatch, param.id]);

    const indicatorStyles = {
        background: '#CFCECD',
        width: 7,
        height: 7,
        borderRadius: 50,
        display: 'inline-block',
        margin: '0 4px 0 4px'

    };
    // #CFCECD
    function indicator(onClickHandler, isSelected, index, label) {
        if (isSelected) {
            return (
                <li
                    style={{ ...indicatorStyles, background: '#fb56c1' }}
                    aria-label={`Selected: ${label} ${index + 1}`}
                    title={`Selected: ${label} ${index + 1}`}
                />
            );
        }
        return (

            <li
                style={{ ...indicatorStyles }}
                onClick={onClickHandler}
                onKeyDown={onClickHandler}
                value={index}
                key={index}
                role="button"
                tabIndex={0}
                title={`${label} ${index + 1}`}
                aria-label={`${label} ${index + 1}`}
            />
        );
    }
    const {user} = useSelector(state => state.user)

    async function addtowishlist() {
        if (user) {
         const option ={
            user:user._id,
            orderItems:[
              {product:param.id}
            ]
           
          }
          console.log(option)
          if (await dispatch(createwishlist(option))) {
              alert.success('Product added successfully in wishlist')
          } else {
              alert.error('The product could not be added to your wishlist.')
          }
          
        }else{
          alert.error('You have To Login To Add This Product Into Wishlist')
        }
      }

    async function addtobag() {
        if (!product || !Number.isSafeInteger(Number(product.stock)) || Number(product.stock) <= 0) {
            alert.show('This product is currently out of stock')
            return
        }
        if (user) {
    
          const option ={
             user:user._id,
             orderItems:[
               {product:param.id, qty:1}
             ]
            
           }
         
           if (await dispatch(createbag(option))) {
               alert.success('Product added successfully in Bag')
           } else {
               alert.error('The product could not be added. Check the available stock and try again.')
           }
    
         }else{
           alert.error('You have To Login To Add This Product Into Bag')
         }
      }
      

    return (
        <Fragment>
            {
                loading === false && product ?
                    <div>
                        <Carousel showThumbs={false} showStatus={false} showArrows={false} showIndicators={true} renderIndicator={(onClickHandler, isSelected, index, label) => indicator(onClickHandler, isSelected, index, label)}>
                            {
                                productImages.map((im, index) => (
                                    <div key={`${im.url}-${index}`}>
                                        <img src={im.url} alt={`${product.title || 'Product'} view ${index + 1}`} />
                                        <div className='h-[30px] bg-white'>

                                        </div>
                                    </div>

                                ))
                            }

                        </Carousel>
                        {productImages.length === 0 && <p className='bg-white px-4 py-10 text-center text-slate-500'>Product images are not available.</p>}
                        <div className=''>
                            <div className='bg-[#e9e9e9] '>
                                <h1 className='text-lg text-[#808080e8] font-light font1 bg-white px-4'>{product.title}</h1>
                                <div className='border-b-[1px] border-slate-200  pb-6 pt-2 bg-white px-4'>
                                    <h1 className='font1 text-lg font-semibold text-slate-800'>
                                        <span className="mr-4 font-bold">&#8377;&nbsp;{Number.isFinite(Number(product.sellingPrice)) ? Math.round(product.sellingPrice) : 'Price unavailable'}</span>
                                        {Number(product.mrp) > Number(product.sellingPrice) && (
                                            <><span className="line-through mr-4 font-extralight text-slate-500">&#8377;&nbsp;{product.mrp}</span>
                                            <span className="text-[#ff3f6c]">( {Math.round((1 - product.sellingPrice / product.mrp) * 100)}% OFF )</span></>
                                        )}</h1>
                                    <h1 className='text-[#0db7af] font-semibold font1 text-sm mt-1'>inclusive of all taxes</h1>
                                    <h1 className='font1 text-base font-semibold mt-2 mb-2'>SELECT SIZE</h1>
                                    {product.size && <button className='px-6 py-3 rounded-[35px] font1 text-sm font-semibold text-[#ff3f6c] border-[1px] border-[#ff3f6c]'>{product.size}</button>}
                                    <br />


                                </div>
                                <div className='mt-2 pb-6 pt-4 bg-white px-4'>
                                    {
                                        (product.bulletPoints || []).map((e, index) =>
                                            <div key={`${e.point}-${index}`} className=' font1 font-extralight text-slate-500'>
                                                {e.point}
                                            </div>
                                        )
                                    }
                                </div>
                                {Number.isSafeInteger(Number(product.stock)) && (
                                    <p className='bg-white px-4 pb-4 font1 text-sm font-semibold'>
                                        {Number(product.stock) > 0 ? `${product.stock} available` : 'Currently out of stock'}
                                    </p>
                                )}
                                <div className='pb-2 pt-2 bg-white px-2 grid grid-cols-2 sticky bottom-0 '>
                                    <button className="font1 font-semibold text-sm py-4 inline-flex items-center justify-center border-[1px] border-slate-300 rounded-md hover:border-[1px] hover:border-slate-900" onClick={addtowishlist}><BsHeart className='mr-4' /><span>WISHLIST</span></button>
                                    <button disabled={!Number.isSafeInteger(Number(product.stock)) || Number(product.stock) <= 0} className="font1 font-semibold text-sm py-4 px-6 inline-flex items-center justify-center bg-[#ff3f6c] text-white ml-4 rounded-md hover:bg-[#f64871] disabled:cursor-not-allowed disabled:opacity-50" onClick={addtobag}><BsHandbag className='mr-4'/> <span>ADD&nbsp;TO&nbsp;BAG</span></button>
                                </div>

                                <div className='mt-2 bg-white px-4'>
                                    <ProductInformation product={product} />
                                </div>

                                <div className='bg-white px-4 pb-6'>
                                    <ReviewSection productId={product._id} reviews={product.reviews || []} />
                                </div>
                                <div className='mt-2 bg-white px-4'>
                                    <OutfitSuggestions productId={product._id} />
                                </div>

                                <div className='mt-2 pb-6 pt-4 relative bg-white px-4'>
                                <h1 className='font1 flex items-center mt-4 font-semibold px-6 py-2'>SIMILAR PRODUCTS</h1>
                                    <ul className='grid grid-cols-2 gap-2'>
                                    {similar && similar.map((pro) => (<SingleProduct pro={pro} key={pro._id} />))}
                                    </ul>
                                </div>
                            </div>

                        </div>
                        <Footer/>
                    </div>
                    : loading === false ?
                    <main className='mx-auto px-6 py-20 text-center'>
                        <h1 className='font1 text-2xl font-semibold'>Product not found</h1>
                        <p className='mt-3 text-slate-600'>This product may have been removed or the link may be incorrect.</p>
                        <Link to='/products' className='mt-6 inline-block text-[#ff3f6c] underline'>Browse all products</Link>
                    </main>
                    :
                    <Loader />
            }

        </Fragment>
    )
}

export default MPpage