import React from 'react'
import CoFoundrySpaces from '../../cofoundry-form/CoFoundrySpaces'
import './Home.css' // <-- Import the new CSS file
import CookieConsent from '../../components/CookieConsent'

const Homeco = () => {
  return (
    // Added a className for targeting in CSS
    <div className='cf-wrapper'> 
        <CoFoundrySpaces/>
        <CookieConsent/>
    </div>
  )
}

export default Homeco