import React, { Fragment, useEffect, useState } from 'react'
import SingleProduct from './Single_product'
import { useDispatch, useSelector } from 'react-redux'
import { Allproduct as getproduct, clearErrors } from '../../action/productaction'
import Loader from '../Loader/Loader'
import Filter from './Filter'
import { IoIosArrowDown } from 'react-icons/io'
import { useLocation, useNavigate } from 'react-router-dom'
import Pagination from 'react-js-pagination'
import './allproduct.css'
import {IoIosArrowBack, IoIosArrowForward} from 'react-icons/io'
import MFilter from './MFilter'
import Footer from '../Footer/Footer'
import { useAlert } from 'react-alert'

const Allproductpage = () => {
    const dispatch = useDispatch()
    const { product, pro, loading, error, length } = useSelector(state => state.Allproducts)
    const productList = Array.isArray(product) ? product : []
    const allProducts = Array.isArray(pro) ? pro : []
    const totalProducts = Number(length) || 0
    const Redirect = useNavigate()
    const location = useLocation()
    const alert = useAlert()
    const sortLabels = {
        newest: "What's New",
        rating: 'Popularity',
        discount: 'Better Discount',
        price_desc: 'Price: High To Low',
        price_asc: 'Price: Low To High',
    }
    const sortvalue = sortLabels[new URLSearchParams(location.search).get('sort')] || 'Recommended'
    const [currentPage, setCurrentPage] = useState(1)
    const setCurrentPageNo = (e)=>{
        setCurrentPage(e)
        const params = new URLSearchParams(location.search)
        params.set('page', String(e))
        Redirect(`/products?${params.toString()}`)
    }

    function sortProducts(sort) {
        const params = new URLSearchParams(location.search)
        if (sort) params.set('sort', sort)
        else params.delete('sort')
        params.delete('low')
        params.delete('date')
        params.delete('page')
        Redirect(`/products?${params.toString()}`)
    }

    function pricefun(e) {
        let url = window.location.search

        if (url.includes('?')) {

            if (url.includes('low')) {

                if (url.includes('&low')) {
                    let newurl = url.includes(`&low=1`) ? url.replace(`&low=1`, `&low=${e}`) : null
                    let newurl2 = url.includes(`&low=-1`) ? url.replace(`&low=-1`, `&low=${e}`) : null
                    let newurlsuccess = (newurl === null ? newurl2 : newurl)

                    Redirect(newurlsuccess)
                    dispatch(getproduct())
                    //  window.location = newurlsuccess 
                }
                if (url.includes('?low')) {
                    let newurl = url.includes(`?low=1`) ? url.replace(`?low=1`, `?low=${e}`) : null
                    let newurl2 = url.includes(`?low=-1`) ? url.replace(`?low=-1`, `?low=${e}`) : null
                    let newurlsuccess = (newurl === null ? newurl2 : newurl)
                    Redirect(newurlsuccess)
                    dispatch(getproduct())
                    //  window.location = newurlsuccess
                }


            } else {


                let newurl = window.location.search += `&low=${e}`

                Redirect(newurl)
                dispatch(getproduct())
                //  url += `&low=${e}`
                //  Redirect(url)
                //  window.location = url
            }

        } else {

            //   url += `?low=${e}`

            Redirect(`?low=${e}`)
            dispatch(getproduct())



        }

    }

    function datefun(e) {
        let url = window.location.search

        if (url.includes('?')) {

            if (url.includes('date')) {

                if (url.includes('&date')) {
                    let newurl = url.includes(`&date=1`) ? url.replace(`&date=1`, `&date=${e}`) : null
                    let newurl2 = url.includes(`&date=-1`) ? url.replace(`&date=-1`, `&date=${e}`) : null
                    let newurlsuccess = (newurl === null ? newurl2 : newurl)
                    //  window.location = newurlsuccess 
                    Redirect(newurlsuccess)
                    dispatch(getproduct())
                }
                if (url.includes('?date')) {
                    let newurl = url.includes(`?date=1`) ? url.replace(`?date=1`, `?date=${e}`) : null
                    let newurl2 = url.includes(`?date=-1`) ? url.replace(`?date=-1`, `?date=${e}`) : null
                    let newurlsuccess = (newurl === null ? newurl2 : newurl)
                    //  window.location = newurlsuccess
                    Redirect(newurlsuccess)
                    dispatch(getproduct())
                }

            } else {
                url += `&date=${e}`
                //  window.location = url
                Redirect(url)
                dispatch(getproduct())
            }

        } else {

            url += `?date=${e}`
            //   window.location = url
            Redirect(url)
            dispatch(getproduct())

        }

    }

    

    const [state, setstate] = useState(false)

    useEffect(() => {
        const page = Math.max(1, Number(new URLSearchParams(location.search).get('page')) || 1)
        setCurrentPage(page)
        dispatch(getproduct(page))
    }, [dispatch, location.search])

    useEffect(() => {
        if (error) {
            alert.error(error)
            dispatch(clearErrors())
        }
        if (state === false) {
            if (loading === false) {
                window.scrollTo(0, 0)
                setstate(true)
            }
        }
    }, [alert, dispatch, error, state, loading]);

    return (
        <Fragment>
            

            <div className="hidden 2xl:block xl:block lg:block font2 text-sm px-8 py-2"><span className='text-slate-400 font-light'>Home</span>
                <span className='font-light text-slate-400 capitalize'>{window.location.pathname}</span> </div>
            <div className="hidden 2xl:block xl:block lg:block font2 px-8 pb-2 "> <span className=" font1  text-sm capitalize">NO OF ITEMS</span>
                <span className="text-slate-400 font-light">- { loading === false ? allProducts.length : '...'} items</span>  </div>

            {/* Filter__titile div *********************************** */}
            <div className="hidden 2xl:grid xl:grid lg:grid grid-cols-12 font2 px-8 border-b-[1px] border-slate-200 py-2 items-center">
                <div className="col-span-2 font-semibold text-base font1">FILTERS</div>
                <div className="col-span-7 text-slate-400 text-xs">SIZE</div>
                <div className="col-span-3 relative cursor-pointer">
                    <div className='h-10 overflow-hidden hover:overscroll-none hover:h-max z-[5] border-[1px] border-slate-300 w-[260px] absolute top-[-22px] bg-white'>
                        <div className=' text-sm w-max pl-4 pr-24 py-2 float-right  relative items-center' >
                            Sort by :  <span className='font1 font-semibold '>{sortvalue}</span> <span className='absolute right-4 font-serif text-lg'><IoIosArrowDown /></span>
                        </div>

                        <div className=' text-sm w-max pl-5  py-2 mt-12' onClick={() => sortProducts('newest')} >
                            <span className='font1 '>What`s New</span>
                        </div>
                        <div className=' text-sm w-max pl-5  py-2 ' onClick={() => sortProducts('rating')} >
                            <span className='font1'>Popularity</span>
                        </div>
                        <div className=' text-sm w-max pl-5  py-2 ' onClick={() => sortProducts('discount')}>
                            <span className='font1'>Better Discount</span>
                        </div>
                        <div className=' text-sm w-max pl-5  py-2 ' onClick={() => sortProducts('price_desc')}>
                            <span className='font1'>Price: High To Low</span>
                        </div>
                        <div className=' text-sm w-max pl-5  py-2 ' onClick={() => sortProducts('price_asc')} >
                            <span className='font1'>Price: Low To High</span>
                        </div>
                        <div className=' text-sm w-max pl-5  py-2 ' onClick={() => sortProducts('rating')} >
                            <span className='font1'>Customer Rating</span>
                        </div>

                    </div>



                </div>


            </div>


            <div className='w-full 2xl:grid  xl:grid  lg:grid 2xl:grid-cols-12 xl:grid-cols-12 lg:grid-cols-12 '>
                {/* Filter ******************** */}
                <div className="hidden 2xl:col-span-2 xl:col-span-2 lg:col-span-2 2xl:block xl:block lg:block border-r-[1px] border-slate-200 h-max sticky top-0 ">
                    {
                        loading === false &&
                        (allProducts.length > 0
                            ? <Filter product={allProducts} />
                            : <p className="px-4 py-6 text-sm text-slate-500">No filters available.</p>)

                    }

                </div>

                {/* Product DIV *************************************** */}

                <div className="w-full 2xl:col-span-10 xl:col-span-10 lg:col-span-10 2xl:p-4 xl:p-4 lg:p-4">
                    {
                        loading === true ? (<Loader />) :

                            (
                                // ( document.URL.includes('?') ? product.length > 50 : pro.length > 50)
                                loading === false &&
                                <Fragment>
                                    <ul className='grid grid-cols-2 2xl:grid-cols-4 xl:grid-cols-4 lg:grid-cols-4 2xl:gap-10 xl:gap-10 lg:gap-10 '>
                                        {productList.map((pro) => (<SingleProduct pro={pro} key={pro._id} />))}
                                       
                                    </ul>
                                    {productList.length === 0 && (
                                        <p className='px-6 py-12 text-center font1 text-slate-600'>No products matched this search. Try another category or search term.</p>
                                    )}
                                    {
                                        window.innerWidth >= 1024 && totalProducts > 50 ?
                                        <div className='paginationBox font1 border-t-[1px] border-slate-200 py-4 hidden 2xl:block xl:block lg:block relative'>
                                        <span className='left-0 absolute text-sm text-[grey]'>Page {currentPage} of {Math.ceil(totalProducts / 50)}</span>
                                        {
                                            currentPage === 1 ? "" :
                                            <button className=' mr-10  text-lg flex items-center border-[1px] border-slate-300 py-1 px-5 rounded-[4px]
                                            hover:border-[black]' onClick={() => setCurrentPageNo(currentPage - 1)} ><IoIosArrowBack/><h1>Previous</h1>  </button>
                                        }
                                       
                                    <Pagination
                                        activePage={currentPage}
                                        itemsCountPerPage={50}
                                        totalItemsCount={length}
                                        onChange={setCurrentPageNo}
                                        nextPageText={false}
                                        prevPageText={false}
                                        firstPageText={false}
                                        lastPageText={false}
                                        itemClassFirst='hidden'
                                        itemClassPrev='hidden'
                                        itemClassNext='hidden'
                                        itemClassLast='hidden'
                                        itemClass="page-item"
                                        linkClass="page-link"
                                        activeClass="pageItemActive"
                                        activeLinkClass="pageLinkActive"
                                    />
                                    {
                                        currentPage === Math.ceil(totalProducts / 50) ? '' :
                                        <button className=' ml-10 text-lg flex items-center border-[1px] border-slate-300 py-1 px-5 rounded-[4px]
                                        hover:border-[black]' onClick={() => setCurrentPageNo(currentPage + 1)}><h1>Next</h1> <IoIosArrowForward/> </button>
                                    }
                                   
                                 </div> 
                                 : ""
                                    }
                                    
                                </Fragment>)
                    }
                   
                </div>
               
            </div>
            {
               ( window.innerWidth < 1024 && allProducts.length > 0) &&
                <MFilter product={allProducts} />
            }

            
<Footer/>
        </Fragment>

    )
}

export default Allproductpage