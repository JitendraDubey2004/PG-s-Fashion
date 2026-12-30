import React,{Fragment} from 'react'
import { useTransition, animated } from 'react-spring'
import { FiArrowUpRight, FiCamera } from 'react-icons/fi'
import { Link } from 'react-router-dom'


const Studio = ({show, CMenu, parentCallback}) => {

  const transitions = useTransition(show, {
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0 },
    delay: 300,
    
  })
  return (
   <Fragment>
       <div className={`studio-menu-overlay ${CMenu}`}>
       { transitions((styles, item) => item && <animated.div style={styles}>
        <section className='studio-menu-panel Mmenu'
          onMouseEnter={() => parentCallback('block', true)} onMouseLeave={() => parentCallback('hidden', false)}
        >
          <div className='studio-menu-panel__heading'>
            <p className='studio-menu-panel__eyebrow'>PG'S FASHION STUDIO</p>
            <h2>Find a look that feels like you.</h2>
            <p>Explore fresh ideas, thoughtful details, and pieces to make your own.</p>
          </div>
          <div className='studio-menu-panel__tiles'>
            <Link to='/products' className='studio-menu-tile studio-menu-tile--pink'>
              <span>THE STYLE EDIT</span>
              <strong>Everyday<br />favorites</strong>
              <FiArrowUpRight aria-hidden='true' />
            </Link>
            <Link to='/visual-search' className='studio-menu-tile studio-menu-tile--mint'>
              <span>FIND YOUR MATCH</span>
              <strong>Search with<br />a photo</strong>
              <FiCamera aria-hidden='true' />
            </Link>
          </div>
          <Link to='/products' className='studio-menu-panel__link'>
            Explore the collection <FiArrowUpRight aria-hidden='true' />
          </Link>
        </section>
        </animated.div>
      )}
      </div>
   </Fragment>
  )
}

export default Studio