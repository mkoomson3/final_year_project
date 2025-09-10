import React from'react'
import './Hero.css'
import hand_icon from '../Assets/Gucci Cotton Black GG Blade T-Shirt.jpg'
import hero_image from '../Assets/ronaldo.jpg'

const Hero =() => { 
  return (
    <div className='hero'>
      <div className="hero-left">
        <h2>NEW ARRIVALS ONLY</h2>
        <div>
         <div className="hand-hand-icon">
            <p>new</p>
            <img src={hand_icon} alt="" />
        </div>
        <p>collections</p>
        <p>for everyone</p>
       </div>
       <div className="hero-latest-btn">
        <button>Latest Collection</button>
       </div>
      </div>
      <div className="hero-right">
        <img src={hero_image} alt="" />
      </div>
    </div>
  )
}

export default Hero
