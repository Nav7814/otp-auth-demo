import React, { useState } from 'react'
import { verifyOtp } from '../api'

export default function OtpVerify({ email, onSuccess, onBack }){
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async ()=>{
    setLoading(true)
    try{
      await verifyOtp({ email, otp })
      onSuccess()
    }catch(err){ alert(err?.response?.data?.message || err.message) }
    setLoading(false)
  }

  return (
    <div>
      <h2>Verify OTP for {email}</h2>
      <input placeholder="Enter OTP" value={otp} onChange={e=>setOtp(e.target.value)} />
      <button onClick={handle} disabled={loading}>{loading? 'Verifying...':'Verify'}</button>
      <div style={{marginTop:10}}><button onClick={onBack}>Back</button></div>
    </div>
  )
}