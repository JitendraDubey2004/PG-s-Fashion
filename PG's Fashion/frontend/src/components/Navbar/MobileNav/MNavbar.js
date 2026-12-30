import React, { Fragment, useState } from 'react'
import './MNavbar.css'
import { AiOutlineMenu } from 'react-icons/ai'
import { FiSearch } from 'react-icons/fi'
import { BsHeart } from 'react-icons/bs'
import { BsHandbag } from 'react-icons/bs'
import { GoDiffAdded } from 'react-icons/go'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { useTransition, animated } from 'react-spring'
import Mbanner from '../../images/Nbanner.webp'
import Ripples from 'react-ripples'
import { IoIosArrowForward, IoIosArrowDown } from 'react-icons/io'
import MMen from './Msubmenu/Men'
import MWoMen from './Msubmenu/Women'
import MKids from './Msubmenu/Kids'
import Mhome from './Msubmenu/Home'
import Mbeauty from './Msubmenu/Beauty'
import { Link, useNavigate } from 'react-router-dom'
import {logout, getuser, otpverifie} from '../../../action/useraction'
import { useDispatch} from 'react-redux'
import { useAlert } from 'react-alert'
import {registermobile} from '../../../action/useraction'
import {MdArrowBack} from 'react-icons/md'


const MNavbar = ({ user }) => {

    const dispatch = useDispatch()
    const redirect = useNavigate()
    const [show, setShow] = useState(false);
    const [Class, setClass] = useState("hidden");
    const [Menul, setMenul] = useState("hidden");
    const [Menu2, setMenu2] = useState("hidden");
    const [Menu3, setMenu3] = useState("hidden");
    const [Menu4, setMenu4] = useState("hidden");
    const [Menu5, setMenu5] = useState("hidden");
    const [startX, setstartX] = useState(null)
    const [startY, setstartY] = useState(null)
    const [Men, setMen] = useState(false)
    const [Women, setWomen] = useState(false)
    const [Kids, setKids] = useState(false)
    const [Home, setHome] = useState(false)
    const [Beauty, setBeauty] = useState(false)
    const classchange = () => setClass("block");
    const classunchange = () => setClass("hidden");
    const handleClose = (category) => {
        setShow(false)
        redirect(category ? `/products?keyword=${encodeURIComponent(category)}` : '/products')
    }
    const handleShow = () => setShow(true);
    const loginunchange = () => setClass("hidden");
    const loginClose = () => setShow(false);


    const transitions = useTransition(show, {

        from: { transform: "translateX(0)" },
        enter: { transform: "translateX(75vw)" },
        leave: { transform: "translateX(0vw)" },
        delay: 500,

    })

    const touchstart = (e) => {

        let startX = e.changedTouches[0].clientX
        let startY = e.changedTouches[0].clientY
        setstartX(startX)
        setstartY(startY)

    }




    const touchhandler = (e) => {

        var xm = e.changedTouches[0].clientX;
        var ym = e.changedTouches[0].clientY;
        var el = document.getElementById('offcanvas')
        var total = el.clientWidth;
        var position = xm - total;
        var x = startX - xm
        var y = startY - ym

        if (x < 0 && y >= 0) {  // - + up
            if (y > -x) {
                return
            }
            if (y < -x) {
                return
            }

        }
        if (x >= 0 && y >= 0) { // + + down
            if (y > x) {
                return
            }

            if (y < x) {
                if (x > 20) {
                    if (position < 0) { el.style.transform = `translateX(${position}px)` }
                    else if (position >= 0) { el.style.transform = `translateX(0px)` }
                }
            }
        }
        if (x < 0 && y < 0) { // - - left
            console.log("hello")
            if (-y > -x) {
                return
            }
            if (-y < -x) {
                return
            }
        }
        if (x >= 0 && y < 0) { // + - right
            if (-y > x) {
                return
            }

            if (y < x) {
                if (x > 20) {
                    if (position < 0) { el.style.transform = `translateX(${position}px)` }
                    else if (position >= 0) { el.style.transform = `translateX(0px)` }
                }
            }
        }


    }

    const touchend = (e) => {
        var xm = e.changedTouches[0].clientX;
        var ym = e.changedTouches[0].clientY;
        var el = document.getElementById('offcanvas')
        var total = el.clientWidth;
        var position = xm - total;
        var x = startX - xm;
        var y = startY - ym
        console.log("x:", x)
        console.log("y:", y)
        console.log("P:", -position)
        if (x >= 0 && y >= 0) { // + + down
            if (x > 20 && x > y) {

                if (-position >= 60) {
                    el.style.display = `none`;
                    setShow(false)
                    setClass("hidden")
                } else {
                    el.style.transform = `translateX(0)`
                }

            }

        }
        if (x >= 0 && y < 0) { // + - right

            if (x > 20 && x > -y) {

                if (-position >= 60) {

                    el.style.display = `none`;
                    setShow(false)
                    setClass("hidden")
                } else {
                    el.style.transform = `translateX(0)`
                }
            }
        }
    }

    const logoutBTN = () =>{
        dispatch(logout())
        localStorage.removeItem('mobileno')
        dispatch(getuser())
        alert.show('Logout Successfully')
        dispatch(registermobile())
        dispatch(otpverifie())
      }

      const [serdiv, setserdiv] = useState('hidden')
      const [state, setstate] = useState("")

      function searchProducts() {
          const params = new URLSearchParams()
          if (state.trim()) params.set('keyword', state.trim())
          const query = params.toString()
          redirect(`/products${query ? `?${query}` : ''}`)
          setserdiv('hidden')
      }

      function searchenter(e) {
        if (e.key === 'Enter') searchProducts()
    }

    function searchenters() {
        searchProducts()
    }

    return (
        <Fragment>
            <div className='MNavbar hidden sticky top-0 bg-white/95 backdrop-blur overflow-x-hidden h-max z-10 shadow-sm' >
                <div className='relative w-full h-full'>
                <div className='border-b border-slate-100 h-14 px-3 py-2'>
                    <div className='flex h-full w-full items-center justify-between'>
                        <div className='flex items-center gap-3'>
                            <button type='button' aria-label='Open menu' className='text-2xl text-[#282c3f]' onClick={() => (handleShow(), classchange())}>
                                <AiOutlineMenu />
                            </button>
                           <Link to='/' className='flex items-center'>
                                <img src={`${process.env.PUBLIC_URL}/pgs-fashion-logo.svg`} alt="PG's Fashion" className='w-32 h-auto' />
                            </Link>
                        </div>

                        <div className='flex items-center gap-4 text-[#282c3f]'>
                            <GoDiffAdded className='text-xl' />
                            <FiSearch className='text-xl' onClick={()=>setserdiv('block')}/>
                            <Link to='/my_wishlist' aria-label='Wishlist'><BsHeart className='text-xl' /></Link>
                            <Link to='/bag' aria-label='Bag'><BsHandbag className='text-xl' /></Link>
                        </div>
                    </div>
                    
                </div>
                <div className={`${serdiv} z-20 absolute w-full h-full top-0 bg-white`}>
                    <div className='grid grid-cols-12 py-3 px-[6px]'>
                        <div className="col-span-1 align-middle text-center flex items-center text-2xl"onClick={()=>setserdiv('hidden')}><MdArrowBack/></div>
                        <div className="col-span-10">
                        <input type="text" placeholder='Search for brands & products' 
                        className=' msearch caret-[#ff2459] w-full h-full bg-white' onChange={(e)=>setstate(e.target.value)} onKeyUp={(e)=>searchenter(e)}/>
                        </div>
                        <div className="col-span-1 flex items-center text-center align-middle" onClick={()=>(searchenters())}><FiSearch className='text-2xl text-[#ff2459]' /></div>
                    </div>
                </div>
                </div>
            </div>


            <div className={`w-[100vw] ${Class} absolute top-0 z-10 overflow-y-scroll`}>
                <div className='overflow-y-scroll canvas'>
                    {transitions((styles, item) => item && <animated.div style={styles}>
                        <Offcanvas show={show} onHide={() => (loginClose(), loginunchange())} id="offcanvas"
                            className='absolute canvas  h-[100vh] top-0 z-20 translate-x-0 bg-white focus:outline-0 overflow-y-scroll'
                            onTouchEnd={touchend} onTouchMove={touchhandler} onTouchStart={touchstart}
                        >

                            <Offcanvas.Body className='border-none'>
                                <img src={Mbanner} alt="Banner" className='min-h-[150px]'/>
                               
                                    {
                                        user ?

                                        <div className='text-[#ee5f73] font1 text-xs font-bold absolute right-14 top-24 ' onClick={()=>(loginClose(), loginunchange(),logoutBTN())}>
                                        <span>LOGOUT</span>
                                
                                        </div>
                                        :
                                        <Link to='/Login'> <div className='text-[#ee5f73] font1 text-xs font-bold absolute right-14 top-24 'onClick={()=>(loginClose(), loginunchange())}>
                                                <span>SIGN UP.</span>
                                                <span>&nbsp;&nbsp;&nbsp;LOGIN</span>
                                            </div>  </Link>
                                            
                                
                                    }

                                
                                <ul>
                                    <Ripples color="#fb56c1" className='w-full'>
                                        <li className='text-[#282c3f] font1 px-5 py-4 relative w-full flex ' onClick={() => (setMen(Men ? (false) : (true)), setMenul(Menul === "hidden" ? "block" : "hidden"))}>
                                            <span className='float-left'>Men</span>
                                            <span className='absolute mx-5 right-0'>{Men ? <IoIosArrowDown /> : <IoIosArrowForward />}</span>
                                        </li>
                                    </Ripples>
                                    <MMen Men={Menul} fun1={handleClose} fun2={classunchange} />
                                    <Ripples color="#fb56c1" className='w-full'>
                                        <li className='text-[#282c3f] font1 px-5 py-4 relative w-full flex ' onClick={() => (setWomen(Women ? (false) : (true)), setMenu2(Menu2 === "hidden" ? "block" : "hidden"))}>
                                            <span className='float-left'>Women</span>
                                            <span className='absolute mx-5 right-0'>{Women ? <IoIosArrowDown /> : <IoIosArrowForward />}</span>
                                        </li>
                                    </Ripples>
                                    <MWoMen WoMen={Menu2} fun1={handleClose} fun2={classunchange} />
                                    <Ripples color="#fb56c1" className='w-full'>
                                        <li className='text-[#282c3f] font1 px-5 py-4 relative w-full flex ' onClick={() => (setKids(Kids ? (false) : (true)), setMenu3(Menu3 === "hidden" ? "block" : "hidden"))}>
                                            <span className='float-left'>Kids</span>
                                            <span className='absolute mx-5 right-0'>{Kids ? <IoIosArrowDown /> : <IoIosArrowForward />}</span>
                                        </li>
                                    </Ripples>
                                    <MKids MKids={Menu3} fun1={handleClose} fun2={classunchange} />
                                    <Ripples color="#fb56c1" className='w-full'>
                                        <li className='text-[#282c3f] font1 px-5 py-4 relative w-full flex ' onClick={() => (setHome(Home ? (false) : (true)), setMenu4(Menu4 === "hidden" ? "block" : "hidden"))}>
                                            <span className='float-left'>Home&nbsp;&&nbsp;Living</span>
                                            <span className='absolute mx-5 right-0'>{Home ? <IoIosArrowDown /> : <IoIosArrowForward />}</span>
                                        </li>
                                    </Ripples>
                                    <Mhome Mhome={Menu4} fun1={handleClose} fun2={classunchange}/>
                                    <Ripples color="#fb56c1" className='w-full'>
                                        <li className='text-[#282c3f] font1 px-5 py-4 relative w-full flex ' onClick={() => (setBeauty(Beauty ? (false) : (true)), setMenu5(Menu5 === "hidden" ? "block" : "hidden"))}>
                                            <span className='float-left'>Beauty</span>
                                            <span className='absolute mx-5 right-0'>{Beauty ? <IoIosArrowDown /> : <IoIosArrowForward />}</span>
                                        </li>
                                    </Ripples>
                                    <Mbeauty Mbeauty={Menu5} fun1={handleClose} fun2={classunchange}/>


                                </ul>
                                <hr />
                                <div className='px-5 text-[#282c3fd2] text-sm'>
                                    <Link to='/products' className='my-5 block'>PG's Fashion Studio</Link>
                                    <Link to='/products' className='my-5 block'>PG's Fashion Mall</Link>
                                    <Link to='/help/about' className='my-5 block'>PG's Fashion Insider</Link>
                                    <Link to='/products?keyword=gift%20card' className='my-5 block'>Gift Cards</Link>
                                    <Link to='/help/contact' className='my-5 block'>Contact Us</Link>
                                    <Link to='/help/faq' className='my-5 block'>FAQs</Link>
                                    <Link to='/help/terms' className='my-5 block'>Legal</Link>
                                </div>
                            </Offcanvas.Body>
                        </Offcanvas>
                    </animated.div>
                    )}
                </div>

                <div className='h-[100vh] bg-[#64646435] w-auto ' onClick={() => (loginClose(), loginunchange())}></div>
            </div>


        </Fragment >
    )
}

export default MNavbar