import React, { useState } from 'react'
import Signup from './components/Signup'
import Signin from './components/Signin'
import OtpVerify from './components/OtpVerify'

export default function App(){
  const [email, setEmail] = useState('')
  const [stage, setStage] = useState('signin')

  return (
    <div className="container">
      <h1>OTP Auth Demo</h1>
      {stage === 'signup' && <Signup onDone={(e)=>{ setEmail(e); setStage('verify'); }} />}
      {stage === 'signin' && <Signin onSent={(e)=>{ setEmail(e); setStage('verify'); }} onSwitch={()=>setStage('signup')} />}
      {stage === 'verify' && <OtpVerify email={email} onSuccess={()=>alert('Logged in!')} onBack={()=>setStage('signin')} />}
      <div style={{marginTop:20}}>
        <button onClick={()=>setStage('signin')}>Go to Signin</button>
        <button onClick={()=>setStage('signup')}>Go to Signup</button>
      </div>
    </div>
  )
}