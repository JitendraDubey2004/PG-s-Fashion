import { BrowserRouter as Router, Route, Routes, Navigate, Link } from "react-router-dom"
import React, {useState} from 'react';
import { useSelector, useDispatch} from 'react-redux'
import './App.css';
import Navbar from './components/Navbar/Navbar.js'
import Home from "./components/Home/Home.js";
import MNavbar from "./components/Navbar/MobileNav/MNavbar.js";
import Login from "./components/Login/Login";
import Otpverify from "./components/Login/otpverify";
import Registeruser  from "./components/Login/Registeruser";
import { getuser } from "./action/useraction";
import Overview from "./components/Login/Dashboard/overview";
import Allproductpage from "./components/Product/Allproduct";
import Ppage from "./components/Productpage/Ppage";
import MPpage from "./components/Productpage/MPpage";
import Coupon from "./components/Coupon/Coupon";
import Wishlist from "./components/Wishlist/Wishlist";
import Bag from './components/Bag/Bag'
import Address from "./components/Bag/Address";
import Payment from "./components/Bag/Payment";
import OrderSuccess from "./components/Bag/OrderSuccess";
import Chatbot from "./components/Chatbot/Chatbot";
import MyOrders from "./components/Orders/MyOrders";
import Account from "./components/Login/Account";
import VisualSearchPage from "./components/VisualSearch/VisualSearchPage";
import Dashboard from "./components/Admin/Dashboard";
import 'react-lazy-load-image-component/src/effects/blur.css';
import HelpPage from './components/Footer/HelpPage';

const ResponsiveProductPage = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024)

  React.useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth <= 1024)
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  return isMobile ? <MPpage /> : <Ppage />
}

const NotFound = () => (
  <main className='mx-auto max-w-3xl px-6 py-20 text-center'>
    <h1 className='font1 text-3xl font-semibold'>Page not found</h1>
    <p className='mt-3 text-slate-600'>The page may have moved or the link may be incorrect.</p>
    <Link to='/' className='mt-6 inline-block text-[#ff3f6c] underline'>Return to PG's Fashion</Link>
  </main>
)

function App() {
  const dispatch = useDispatch()
  const {loading, user, isAuthentication} = useSelector(state => state.user)

  React.useEffect(() => {
     dispatch(getuser())
   }, [dispatch])

   React.useEffect(() => {
    let url = document.URL
    if (url.includes('&')) {
      if (!url.includes('?')) {
      let url1=  url.replace('&','?')
        window.location = url1
      }
    }

    if(isAuthentication === true){
      console.log(url)
        if (url === window.location.protocol+"//" + window.location.host + '/Login') {
          
           window.location.href = window.location.protocol + "//"+window.location.host
        }
        if (url === window.location.protocol+"//" + window.location.host + '/verifying') {
          
           window.location.href = window.location.protocol + "//"+window.location.host
        }
        if (url === window.location.protocol+"//" + window.location.host + '/registeruser') {
          
           window.location.href = window.location.protocol + "//"+window.location.host
        }
    }
    
   }, [isAuthentication]);
 
  return (
    <Router>
      <Navbar user={user}/>
      <MNavbar user={user}/>

      <Coupon />
      <Chatbot />
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/Login" element={<Login/>}/>
        <Route path="/verifying" element={<Otpverify/>}/>
        <Route path='/registeruser' element={<Registeruser/>}/>
        {loading === false && (isAuthentication && <Route path='/dashboard' element={<Overview user={user}/>}/>)}
        {loading === false && (isAuthentication === false &&<Route path="/dashboard" element={<Navigate to="/" />} />)}
        <Route path='/products' element={<Allproductpage/>}/>
      <Route path='/products/:id' element={<ResponsiveProductPage />}/>
      <Route path='/my_wishlist' element={<Wishlist user={isAuthentication}/>}/>
      <Route path='/bag' element={<Bag user={user}/>}/>
      <Route path='/address/bag' element={<Address user={user}/>}/>
      <Route path='/payment/bag' element={<Payment />}/>
      <Route path='/success' element={<OrderSuccess />}/>
      <Route path='/my_orders' element={<MyOrders />}/>
      <Route path='/me' element={<Account />}/>
      <Route path='/visual-search' element={<VisualSearchPage />}/>
      <Route path='/admin/dashboard' element={<Dashboard />}/>
      <Route path='/help/:topic' element={<HelpPage />}/>
      <Route path='*' element={<NotFound />}/>
      </Routes>
      
      
    </Router>
  );
}

export default App;
