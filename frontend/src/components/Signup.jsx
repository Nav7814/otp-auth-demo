import React, { useState } from 'react'
import { signup } from '../api'

export default function Signup({ onDone }){
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    setLoading(true)
    try {
      await signup({ email, name })
      onDone(email)
    } catch (err) { alert(err?.response?.data?.message || err.message) }
    setLoading(false)
  }

  return (
    <div>
      <h2>Sign Up</h2>
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <button onClick={handle} disabled={loading}>{loading? 'Creating...':'Create account'}</button>
    </div>
  )
}