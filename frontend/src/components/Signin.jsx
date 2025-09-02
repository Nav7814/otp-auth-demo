import React, { useState } from 'react'
import { signin } from '../api'

export default function Signin({ onSent, onSwitch }){
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async()=>{
    setLoading(true)
    try{
      await signin({ email })
      onSent(email)
    }catch(err){ alert(err?.response?.data?.message || err.message) }
    setLoading(false)
  }

  return (
    <div>
      <h2>Sign In</h2>
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <button onClick={handle} disabled={loading}>{loading? 'Sending OTP...' : 'Send OTP'}</button>
      <div style={{marginTop:10}}>
        <small>Don't have account? <a onClick={onSwitch}>Sign up</a></small>
      </div>
    </div>
  )
}