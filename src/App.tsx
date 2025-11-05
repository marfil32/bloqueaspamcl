import { useState } from 'react'

export default function App() {
  const [email, setEmail] = useState('test@dominio.cl')
  const [plan, setPlan] = useState<'basic_monthly'|'basic_yearly'>('basic_monthly')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function pagar() {
    try {
      setLoading(true); setMsg(null)
      const res = await fetch('/api/checkout/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, provider: 'mercadopago', email })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Error iniciando pago')
      window.location.href = data.url
    } catch (e:any) {
      setMsg(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{maxWidth: 420, margin: '40px auto', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto'}}>
      <h1 style={{marginBottom: 8}}>BloqueaSpamCL</h1>
      <p style={{marginTop: 0, color: '#555'}}>Activación de cuenta — demo rápida</p>

      <label>Email</label>
      <input
        value={email}
        onChange={e=>setEmail(e.target.value)}
        style={{width:'100%', padding:10, margin: '6px 0 12px', borderRadius: 8, border: '1px solid #ccc'}}
      />

      <label>Plan</label>
      <select value={plan} onChange={e=>setPlan(e.target.value as any)} style={{width:'100%', padding:10, borderRadius:8, border:'1px solid #ccc'}}>
        <option value="basic_monthly">Mensual (CLP 990 promo)</option>
        <option value="basic_yearly">Anual (CLP 6990 promo)</option>
      </select>

      <button onClick={pagar} disabled={loading} style={{marginTop:12, width:'100%', padding:12, borderRadius:10, background:'#111', color:'#fff'}}>
        {loading ? 'Creando pago…' : 'Pagar y continuar'}
      </button>

      {msg && <p style={{color:'#b00', marginTop: 10}}>{msg}</p>}
      <hr style={{margin:'20px 0'}}/>
      <small>Al continuar aceptas los Términos y la Política de Privacidad.</small>
    </div>
  )
}
