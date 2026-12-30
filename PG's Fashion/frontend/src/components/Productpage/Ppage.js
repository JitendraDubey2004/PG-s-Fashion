import React, { useEffect, Fragment, useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { singleProduct } from '../../action/productaction'
import { useDispatch, useSelector } from 'react-redux'
import Loader from '../Loader/Loader'
import './Ppage.css'
import { BsHandbag, BsHeart, BsCameraVideo } from 'react-icons/bs'
import elementClass from 'element-class'
import SingleProduct from '../Product/Single_product'
import {VscChromeClose} from 'react-icons/vsc'
import {useAlert} from 'react-alert'
import {createbag, createwishlist, clearErrors} from '../../action/orderaction'
import Footer from '../Footer/Footer'
import ReviewSection from './ReviewSection';
import OutfitSuggestions from '../Stylist/OutfitSuggestions';
import ProductInformation from './ProductInformation';

const Ppage = () => {
  const param = useParams()
  const alert  =useAlert()
  const dispatch = useDispatch()
  const { product, loading, similar } = useSelector(state => state.Sproduct)
  const productImages = Array.isArray(product && product.images)
    ? product.images.filter(image => image && image.url)
    : []
  const {user} = useSelector(state => state.user)
  const {error} = useSelector(state => state.bag)
  const {error:werror} = useSelector(state => state.wishlist)
  const [img, setimg] = useState('')
  function Addclass() {
    var foo1 = document.querySelector(`.imgfulldiv`)
    elementClass(foo1).add('visible')
  }
  function Removeclass() {
    var foo1 = document.querySelector(`.imgfulldiv`)
    elementClass(foo1).remove('visible')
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
       alert.show('You have To Login To Add This Product Into Bag')
     }
  }

  async function addtowishlist() {
    if (user) {

     const option ={
        user:user._id,
        orderItems:[
          {product:param.id}
        ]
       
      }
      if (await dispatch(createwishlist(option))) {
        alert.success('Product added successfully in wishlist')
      } else {
        alert.error('The product could not be added to your wishlist.')
      }
      
      
    }else{
      alert.show('You have To Login To Add This Product Into Wishlist')
    }
  }

  const [showAR, setShowAR] = useState(false);
  const videoRef = useRef(null);

  const openAR = () => {
    setShowAR(true);
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Camera error:", err);
          alert.show("Could not access camera");
        });
    }
  };

  const closeAR = () => {
    setShowAR(false);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };
  
  useEffect(() => {
    dispatch(singleProduct(param.id))
    window.scrollTo(0, 0)
  }, [dispatch, param.id])

  useEffect(() => {
    if(error){
      alert.error(error)
      dispatch(clearErrors())
    }
    if(werror){
      alert.error(werror)
      dispatch(clearErrors())
    }
  }, [dispatch, error, alert, werror]);

  useEffect(() => () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
    }
  }, [])

  return (
    <Fragment>
      {
        loading === false && product ?
          <div>
            <div className='hidden fixed top-0 z-10 w-full h-screen imgfulldiv overflow-scroll ' >
              <div className='flex'>
              <div className='w-[10%] bg-[#2b2b2b6d] h-screen fixed top-0 left-0'onClick={Removeclass}></div>
                <div className='min-h-screen w-[80%] mx-auto relative '>
                  <div className='absolute top-5 right-5 bg-white border-[1px] border-slate-200 font-thin text-[50px] text-slate-300 rounded-md cursor-pointer' onClick={Removeclass}><VscChromeClose/></div>
                    <img src={img} alt="Product" className='min-h-screen w-full '/>
                </div>
                <div className='w-[10%] bg-[#2b2b2b6d] h-screen fixed right-0 top-0'onClick={Removeclass}></div>
              </div>
              
            </div>
            <div className='grid grid-cols-12 px-6 gap-8 mt-8'>
              {/* Image div for large screen */}
              <div className='h-max col-span-7'>
                <div className='grid grid-cols-2 gap-2 '>
                  {
                    productImages.length > 0 ? productImages.map((e, index) =>
                      <div key={`${e.url}-${index}`} className='w-full overflow-hidden' onClick={() => { Addclass(); setimg(e.url) }}>
                        <img src={e.url} className='w-full border-[0.5px] border-slate-100 hover:-translate-y-1 hover:scale-110 duration-300 cursor-zoom-in ' alt={`${product.title || 'Product'} view ${index + 1}`} />
                      </div>

                    ) : <p className='col-span-2 py-20 text-center text-slate-500'>Product images are not available.</p>
                  }
                </div>
              </div>
              {/* Content div for large screen */}
              <div className='col-span-5'>
                <div className='border-b-[1px] border-slate-300  pb-6 pt-4'>
                  <h1 className='font1 text-2xl font-semibold text-slate-800'>{product.brand}</h1>
                  <h1 className='text-xl text-[#808080e8] font-light'>{product.title}</h1>
                </div>
                <div className='border-b-[1px] border-slate-200  pb-6 pt-4'>
                  <h1 className='font1 text-xl font-semibold text-slate-800'>
                    <span className="mr-4 font-bold">Rs. {Number.isFinite(Number(product.sellingPrice)) ? Math.round(product.sellingPrice) : 'Price unavailable'}</span>
                    {Number(product.mrp) > Number(product.sellingPrice) && (
                      <><span className="line-through mr-4 font-extralight text-slate-500">Rs. {product.mrp}</span>
                      <span className="text-[#f26a10e1]">( {Math.round((1 - product.sellingPrice / product.mrp) * 100)}% OFF )</span></>
                    )}</h1>
                  <h1 className='text-[#0db7af] font-semibold font1 text-sm mt-1'>inclusive of all taxes</h1>
                  <h1 className='font1 text-base font-semibold mt-8 mb-6'>SELECT SIZE</h1>
                  {product.size && <button className='px-6 py-3 rounded-[35px] font1 text-sm font-semibold text-[#ff3f6c] border-[1px] border-[#ff3f6c]'>{product.size}</button>}
                  <br />
                  <button disabled={!Number.isSafeInteger(Number(product.stock)) || Number(product.stock) <= 0} className="font1 w-60 font-semibold text-base py-4 px-12 inline-flex items-center justify-center bg-[#ff3f6c] text-white mr-6 mt-4 rounded-md hover:bg-[#f64871] disabled:cursor-not-allowed disabled:opacity-50" onClick={addtobag}><BsHandbag className='mr-4' /> <span>ADD TO BAG</span></button>
                  <button className="font1 font-semibold text-base py-4 px-8 inline-flex items-center justify-center border-[1px] border-slate-300 mt-4 mr-6 rounded-md hover:border-[1px] hover:border-slate-900"onClick={addtowishlist}><BsHeart className='mr-4' /><span>WISHLIST</span></button>
                  <button className="font1 font-semibold text-base py-4 px-8 inline-flex items-center justify-center border-[1px] border-[#0db7af] text-[#0db7af] mt-4 rounded-md hover:bg-[#0db7af] hover:text-white transition-colors" onClick={openAR}><BsCameraVideo className='mr-4' /><span>VIRTUAL TRY-ON</span></button>

                </div>
                <div className='border-b-[1px] border-slate-200  pb-6 pt-4'>

                  {
                    (product.bulletPoints || []).map((e, index) =>
                      <div key={`${e.point}-${index}`} className='mb-2 font-extralight text-slate-600'>
                        {e.point}
                      </div>
                    )
                  }
                  {Number.isSafeInteger(Number(product.stock)) && (
                    <p className='mt-6 font1 text-sm font-semibold'>
                      {Number(product.stock) > 0 ? `${product.stock} available` : 'Currently out of stock'}
                    </p>
                  )}
                </div>

                <ProductInformation product={product} />

                <ReviewSection productId={product._id} reviews={product.reviews || []} />
                <OutfitSuggestions productId={product._id} />

              </div>
            </div>
            <h1 className='font1 flex items-center mt-4 font-semibold px-6 py-2'>SIMILAR PRODUCTS</h1>
            <ul className='grid grid-cols-2 2xl:grid-cols-5 xl:grid-cols-5 lg:grid-cols-5 2xl:gap-10 xl:gap-10 lg:gap-10 px-6'>
              {similar && similar.map((pro) => (<SingleProduct pro={pro} key={pro._id} />))}
            </ul>
            <Footer/>

            {showAR && (
              <div className='fixed inset-0 z-50 bg-black/80 flex items-center justify-center overflow-hidden'>
                <div className='relative w-[90%] max-w-2xl bg-white rounded-lg p-4 flex flex-col items-center'>
                  <div className='absolute top-4 right-4 text-3xl cursor-pointer text-gray-500 hover:text-red-500 z-10' onClick={closeAR}>
                    <VscChromeClose />
                  </div>
                  <h2 className='text-2xl font1 font-bold mb-4 flex items-center gap-2'>
                    <BsCameraVideo /> Virtual Try-On <span className='text-xs bg-[#0db7af] text-white px-2 py-1 rounded-full'>BETA</span>
                  </h2>
                  <div className='relative w-full aspect-video bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center'>
                    <video ref={videoRef} autoPlay playsInline className='w-full h-full object-cover scale-x-[-1]'></video>
                    {productImages[0] && (
                      <div className='absolute inset-0 flex items-center justify-center opacity-70 mix-blend-multiply'>
                        <img src={productImages[0].url} alt='Product overlay' className='max-h-[60%] object-contain pointer-events-none drop-shadow-2xl' />
                      </div>
                    )}
                    <div className='absolute bottom-4 left-0 right-0 text-center pointer-events-none'>
                       <p className='text-white bg-black/50 inline-block px-4 py-2 rounded-full font1 text-sm'>
                          Step back and position yourself to try on {product.title || 'this item'}
                       </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          : loading === false ?
          <main className='mx-auto max-w-3xl px-6 py-20 text-center'>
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

export default Ppage