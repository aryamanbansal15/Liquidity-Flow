import { useEffect, useState } from 'react'

const API = 'http://localhost:8000'

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
const S = {
  page: { width: '100vw', minHeight: '100vh', backgroundColor: '#0f172a', boxSizing: 'border-box', color: '#e2e8f0' },
  card: { backgroundColor: '#1e293b', borderRadius: '20px', border: '1px solid #334155', padding: '24px' },
  cardSm: { backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155', padding: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 48px', backgroundColor: '#0f172a', borderBottom: '1px solid #1e293b' },
  main: { padding: '36px 48px' },
  label: { fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px', display: 'block' },
  teal: { color: '#2dd4bf' },
  amber: { color: '#f59e0b' },
  red: { color: '#ef4444' },
  green: { color: '#10b981' },
  muted: { color: '#64748b' },
  input: { width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155', backgroundColor: '#0f172a', color: '#fff', boxSizing: 'border-box', fontSize: '14px', outline: 'none' },
  btn: (bg, color = '#0f172a') => ({ padding: '12px 24px', borderRadius: '12px', border: 'none', backgroundColor: bg, color, fontWeight: '700', cursor: 'pointer', fontSize: '14px' }),
  btnSm: (bg, color = '#0f172a') => ({ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: bg, color, fontWeight: '700', cursor: 'pointer', fontSize: '12px' }),
  navBtn: (active) => ({ padding: '9px 18px', borderRadius: '10px', border: 'none', backgroundColor: active ? '#2dd4bf' : 'transparent', color: active ? '#0f172a' : '#94a3b8', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }),
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  gap: (n) => ({ display: 'flex', flexDirection: 'column', gap: `${n}px` }),
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  successBox: { padding: '14px 20px', backgroundColor: '#064e3b', color: '#5eead4', borderRadius: '12px', marginBottom: '24px', textAlign: 'center', fontWeight: '600', border: '1px solid #0d9488' },
  errorBox: { padding: '14px 20px', backgroundColor: '#450a0a', color: '#f87171', borderRadius: '12px', marginBottom: '24px', textAlign: 'center', fontWeight: '600', border: '1px solid #7f1d1d' },
  badge: (color) => ({ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: '800', backgroundColor: color + '22', color, border: `1px solid ${color}44` }),
  emptyState: { textAlign: 'center', padding: '80px 20px', color: '#475569', border: '2px dashed #1e293b', borderRadius: '24px', fontWeight: '600' },
}

function statusColor(status) {
  const map = { 'OPEN_BID': '#2dd4bf', 'FINANCED': '#3b82f6', 'SETTLED': '#10b981', 'PENDING_VERIFICATION': '#f59e0b', 'REJECTED': '#ef4444', 'PENDING': '#f59e0b', 'ACCEPTED': '#10b981', 'WITHDRAWN': '#64748b', 'PAID': '#10b981', 'LATE': '#ef4444', 'APPROVED': '#10b981' }
  return map[status] || '#94a3b8'
}

// ─── REUSABLE COMPONENTS ─────────────────────────────────────────────────────
function StatCard({ label, value, color = '#2dd4bf' }) {
  return (
    <div style={{ ...S.card, padding: '22px' }}>
      <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', marginBottom: '8px' }}>{label}</div>
      <div style={{ fontSize: '26px', fontWeight: '800', color }}>{value}</div>
    </div>
  )
}

function SectionTitle({ children, color = '#475569' }) {
  return <div style={{ fontSize: '11px', color, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px' }}>{children}</div>
}

function Toast({ message, type }) {
  if (!message) return null
  return <div style={type === 'error' ? S.errorBox : S.successBox}>{message}</div>
}

// ─── LOGIN / REGISTER ─────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [regRole, setRegRole] = useState('supplier')
  const [regData, setRegData] = useState({})
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [buyers, setBuyers] = useState([])

  useEffect(() => {
    fetch(`${API}/buyers`).then(r => r.json()).then(setBuyers).catch(() => {})
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    fetch(`${API}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginData) })
      .then(r => r.json())
      .then(data => {
        if (data.status === 'success') onLogin({ ...data.user, role: data.role })
        else setMsg({ text: data.message, type: 'error' })
      })
  }

  const handleRegister = (e) => {
    e.preventDefault()
    const urls = { supplier: '/register/supplier', buyer: '/register/buyer', financier: '/register/financier' }
    fetch(`${API}${urls[regRole]}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(regData) })
      .then(r => r.json())
      .then(data => {
        setMsg({ text: data.message, type: data.status === 'success' ? 'success' : 'error' })
        if (data.status === 'success') setTimeout(() => setMode('login'), 2000)
      })
  }

  const inputStyle = { ...S.input, marginBottom: '14px' }
  const set = (k) => (e) => setRegData(d => ({ ...d, [k]: e.target.value }))

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100vw', backgroundColor: '#0f172a' }}>
      <div style={{ backgroundColor: '#1e293b', padding: '44px', borderRadius: '32px', width: '420px', textAlign: 'center', border: '1px solid #334155', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
        <h1 style={{ color: '#2dd4bf', margin: 0, fontSize: '30px', fontWeight: '800', letterSpacing: '-1px' }}>LiquidityFlow</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '28px', fontWeight: '500' }}>Institutional Terminal</p>

        {/* Tab Toggle */}
        <div style={{ display: 'flex', backgroundColor: '#0f172a', borderRadius: '12px', padding: '4px', marginBottom: '28px' }}>
          {['login', 'register'].map(m => (
            <button key={m} onClick={() => { setMode(m); setMsg({ text: '', type: '' }) }} style={{ flex: 1, padding: '10px', borderRadius: '9px', border: 'none', backgroundColor: mode === m ? '#2dd4bf' : 'transparent', color: mode === m ? '#0f172a' : '#94a3b8', fontWeight: '700', cursor: 'pointer', fontSize: '13px', textTransform: 'capitalize' }}>{m}</button>
          ))}
        </div>

        <Toast message={msg.text} type={msg.type} />

        {mode === 'login' ? (
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="Email" required style={inputStyle} onChange={e => setLoginData(d => ({ ...d, email: e.target.value }))} />
            <input type="password" placeholder="Password" required style={{ ...inputStyle, marginBottom: '28px' }} onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))} />
            <button type="submit" style={{ ...S.btn('#2dd4bf'), width: '100%', padding: '15px', fontSize: '15px' }}>Sign In</button>
            <div style={{ marginTop: '28px', textAlign: 'left', fontSize: '10px', color: '#475569', lineHeight: '1.8' }}>
              <b>DEMO CREDENTIALS:</b><br />
              Admin: admin@liquidityflow.com / admin123<br />
              Financier: bank@fincorp.com / bank123<br />
              Supplier: abc@traders.com / supplier123<br />
              Buyer: contact@megamart.com / buyer123
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            {/* Role Selector */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {['supplier', 'buyer', 'financier'].map(r => (
                <button key={r} type="button" onClick={() => { setRegRole(r); setRegData({}) }} style={{ flex: 1, padding: '9px', borderRadius: '9px', border: `1px solid ${regRole === r ? '#2dd4bf' : '#334155'}`, backgroundColor: regRole === r ? '#0d3d38' : 'transparent', color: regRole === r ? '#2dd4bf' : '#64748b', fontWeight: '700', cursor: 'pointer', fontSize: '12px', textTransform: 'capitalize' }}>{r}</button>
              ))}
            </div>

            <input type="email" placeholder="Email *" required style={inputStyle} onChange={set('email')} />
            <input type="password" placeholder="Password *" required style={inputStyle} onChange={set('password')} />

            {regRole === 'supplier' && <>
              <input placeholder="Full Name *" required style={inputStyle} onChange={set('name')} />
              <input placeholder="Bank Account Number *" required style={inputStyle} onChange={set('bank_account')} />
            </>}

            {regRole === 'buyer' && <>
              <input placeholder="Company Name *" required style={inputStyle} onChange={set('company_name')} />
              <select style={{ ...inputStyle, marginBottom: '14px' }} onChange={set('credit_rating')} defaultValue="B">
                <option value="">Credit Rating</option>
                {['AAA', 'AA', 'A+', 'A', 'B+', 'B', 'C'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </>}

            {regRole === 'financier' && <>
              <input placeholder="Organization Name *" required style={inputStyle} onChange={set('organization_name')} />
              <select style={{ ...inputStyle, marginBottom: '14px' }} onChange={set('financier_type')} defaultValue="">
                <option value="" disabled>Financier Type *</option>
                {['BANK', 'NBFC', 'FUND', 'OTHER'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <input type="number" placeholder="Capital Limit (₹) *" required style={inputStyle} onChange={set('capital_limit')} />
              <p style={{ fontSize: '11px', color: '#f59e0b', textAlign: 'left', margin: '0 0 14px' }}>⚠ Account requires admin approval before login.</p>
            </>}

            <button type="submit" style={{ ...S.btn('#2dd4bf'), width: '100%', padding: '14px', fontSize: '14px' }}>Create Account</button>
          </form>
        )}
      </div>
    </div>
  )
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header({ user, view, setView, navItems }) {
  return (
    <header style={S.header}>
      <div>
        <h1 style={{ color: '#2dd4bf', margin: 0, fontSize: '22px', fontWeight: '800', letterSpacing: '-1px' }}>LiquidityFlow</h1>
        <p style={{ margin: 0, fontSize: '10px', color: '#475569', fontWeight: '700', textTransform: 'uppercase' }}>{user.name} // {user.role}</p>
      </div>
      <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setView(item.key)} style={S.navBtn(view === item.key)}>{item.label}</button>
        ))}
      </nav>
    </header>
  )
}

// ─── SUPPLIER PORTAL ──────────────────────────────────────────────────────────
function SupplierPortal({ user, onLogout }) {
  const [view, setView] = useState('invoices')
  const [invoices, setInvoices] = useState([])
  const [bids, setBids] = useState([])
  const [deals, setDeals] = useState([])
  const [buyers, setBuyers] = useState([])
  const [profile, setProfile] = useState({})
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [newInvoice, setNewInvoice] = useState({ invoice_number: '', due_date: '', invoice_amount: '', buyer_id: '' })
  const [editProfile, setEditProfile] = useState({ name: '', bank_account: '' })

  useEffect(() => { fetchAll() }, [view])

  const fetchAll = () => {
    fetch(`${API}/invoices/supplier/${user.id}`).then(r => r.json()).then(setInvoices)
    fetch(`${API}/bids`).then(r => r.json()).then(d => setBids(Array.isArray(d) ? d.filter(b => b.supplier_id === user.id) : []))
    fetch(`${API}/deals/supplier/${user.id}`).then(r => r.json()).then(setDeals)
    fetch(`${API}/buyers`).then(r => r.json()).then(setBuyers)
    fetch(`${API}/supplier/${user.id}/profile`).then(r => r.json()).then(p => { setProfile(p || {}); setEditProfile({ name: p?.name || '', bank_account: p?.bank_account || '' }) })
  }

  const action = (url, body = null, method = 'POST') => {
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : null })
      .then(r => r.json()).then(d => { setMsg({ text: d.message, type: d.status }); fetchAll(); setTimeout(() => setMsg({ text: '', type: '' }), 4000) })
  }

  const submitInvoice = (e) => {
    e.preventDefault()
    if (!newInvoice.buyer_id) { setMsg({ text: 'Please select a buyer.', type: 'error' }); return }
    action(`${API}/invoices/create`, { ...newInvoice, supplier_id: user.id, invoice_amount: parseFloat(newInvoice.invoice_amount) })
    setNewInvoice({ invoice_number: '', due_date: '', invoice_amount: '', buyer_id: '' })
  }

  const navItems = [
    { key: 'invoices', label: 'My Invoices' },
    { key: 'upload', label: 'Upload Invoice' },
    { key: 'bids', label: 'Bids Received' },
    { key: 'deals', label: 'Active Deals' },
    { key: 'profile', label: 'Profile' },
  ]

  return (
    <div style={S.page}>
      <Header user={user} view={view} setView={setView} navItems={navItems} />
      <div style={{ ...S.header, justifyContent: 'flex-end', borderBottom: 'none', padding: '12px 48px 0' }}>
        <button onClick={onLogout} style={{ ...S.btnSm('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>Logout</button>
      </div>
      <main style={S.main}>
        <Toast message={msg.text} type={msg.type} />

        {/* MY INVOICES */}
        {view === 'invoices' && (
          <div style={S.gap(12)}>
            <SectionTitle>My Invoices</SectionTitle>
            {invoices.length === 0 && <div style={S.emptyState}>No invoices uploaded yet.</div>}
            {invoices.map(inv => (
              <div key={inv.invoice_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b style={{ fontSize: '17px' }}>{inv.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Buyer: {inv.buyer_name} | Due: {inv.due_date}</div>
                  {inv.verification_remark && <div style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px' }}>Remark: {inv.verification_remark}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#2dd4bf' }}>${Number(inv.invoice_amount).toLocaleString()}</div>
                  <span style={S.badge(statusColor(inv.status))}>{inv.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* UPLOAD INVOICE */}
        {view === 'upload' && (
          <div style={{ maxWidth: '520px' }}>
            <SectionTitle>Upload New Invoice</SectionTitle>
            <form onSubmit={submitInvoice} style={{ ...S.card, ...S.gap(14) }}>
              <input placeholder="Invoice Number *" required value={newInvoice.invoice_number} style={S.input} onChange={e => setNewInvoice(d => ({ ...d, invoice_number: e.target.value }))} />
              <div style={{ fontSize: '12px', color: '#64748b' }}>Invoice Date: Today ({new Date().toLocaleDateString()})</div>
              <div>
                <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '6px' }}>Due Date *</label>
                <input type="date" required value={newInvoice.due_date} style={S.input} onChange={e => setNewInvoice(d => ({ ...d, due_date: e.target.value }))} />
              </div>
              <input type="number" placeholder="Invoice Amount ($) *" required value={newInvoice.invoice_amount} style={S.input} onChange={e => setNewInvoice(d => ({ ...d, invoice_amount: e.target.value }))} />
              <select required value={newInvoice.buyer_id} style={{ ...S.input }} onChange={e => setNewInvoice(d => ({ ...d, buyer_id: e.target.value }))}>
                <option value="">Select Buyer * (Required)</option>
                {buyers.map(b => <option key={b.buyer_id} value={b.buyer_id}>{b.company_name}</option>)}
              </select>
              <button type="submit" style={{ ...S.btn('#2dd4bf'), marginTop: '8px' }}>Upload Invoice</button>
            </form>
          </div>
        )}

        {/* BIDS RECEIVED */}
        {view === 'bids' && (
          <div style={S.gap(12)}>
            <SectionTitle>Bids Received on Your Invoices</SectionTitle>
            {bids.length === 0 && <div style={S.emptyState}>No bids received yet.</div>}
            {/* Group by invoice */}
            {invoices.filter(inv => bids.some(b => b.invoice_id === inv.invoice_id)).map(inv => (
              <div key={inv.invoice_id} style={{ ...S.card, marginBottom: '8px' }}>
                <div style={{ ...S.row, marginBottom: '14px' }}>
                  <b style={{ fontSize: '16px' }}>{inv.invoice_number}</b>
                  <span style={S.badge(statusColor(inv.status))}>{inv.status}</span>
                </div>
                {bids.filter(b => b.invoice_id === inv.invoice_id).map(bid => (
                  <div key={bid.bid_id} style={{ ...S.cardSm, backgroundColor: '#0f172a', ...S.row, marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontWeight: '700' }}>{bid.financier_name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Rate: {bid.discount_rate}% | Offer: <b style={S.teal}>${Number(bid.offered_amount).toLocaleString()}</b></div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={S.badge(statusColor(bid.bid_status))}>{bid.bid_status}</span>
                      {bid.bid_status === 'PENDING' && inv.status === 'OPEN_BID' && (
                        <>
                          <button onClick={() => action(`${API}/accept-bid/${bid.bid_id}`)} style={S.btnSm('#2dd4bf')}>Accept</button>
                          <button onClick={() => action(`${API}/reject-bid/${bid.bid_id}`)} style={S.btnSm('#7f1d1d22', '#ef4444')}>Reject</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* DEALS */}
        {view === 'deals' && (
          <div style={S.gap(12)}>
            <SectionTitle>Active Financing Deals</SectionTitle>
            {deals.length === 0 && <div style={S.emptyState}>No deals yet.</div>}
            {deals.map(d => (
              <div key={d.deal_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b style={{ fontSize: '16px' }}>{d.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Financier: {d.financier_name} | Deal Date: {d.deal_date}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Settlement Due: {d.settlement_due} | Paid: {d.payment_date || '—'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '19px', fontWeight: '800', color: '#2dd4bf' }}>${Number(d.financed_amount).toLocaleString()}</div>
                  <span style={S.badge(statusColor(d.settlement_status || 'PENDING'))}>{d.settlement_status || 'PENDING'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PROFILE */}
        {view === 'profile' && (
          <div style={{ maxWidth: '480px' }}>
            <SectionTitle>Profile & Bank Details</SectionTitle>
            <div style={S.card}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Current Name</div>
                <div style={{ fontWeight: '700' }}>{profile.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '10px' }}>Email</div>
                <div style={{ fontWeight: '700' }}>{profile.email}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '10px' }}>Bank Account</div>
                <div style={{ fontWeight: '700' }}>{profile.bank_account}</div>
              </div>
              <div style={{ borderTop: '1px solid #334155', paddingTop: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>Update Details</div>
                <input placeholder="New Name" value={editProfile.name} style={{ ...S.input, marginBottom: '12px' }} onChange={e => setEditProfile(d => ({ ...d, name: e.target.value }))} />
                <input placeholder="New Bank Account" value={editProfile.bank_account} style={{ ...S.input, marginBottom: '16px' }} onChange={e => setEditProfile(d => ({ ...d, bank_account: e.target.value }))} />
                <button onClick={() => action(`${API}/supplier/${user.id}/profile`, editProfile, 'PUT')} style={S.btn('#2dd4bf')}>Save Changes</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ─── BUYER PORTAL ─────────────────────────────────────────────────────────────
function BuyerPortal({ user, onLogout }) {
  const [view, setView] = useState('invoices')
  const [invoices, setInvoices] = useState([])
  const [debts, setDebts] = useState([])
  const [remark, setRemark] = useState({})
  const [msg, setMsg] = useState({ text: '', type: '' })

  useEffect(() => { fetchAll() }, [view])

  const fetchAll = () => {
    fetch(`${API}/invoices/buyer/${user.id}`).then(r => r.json()).then(setInvoices)
    fetch(`${API}/buyer-debts/${user.id}`).then(r => r.json()).then(setDebts)
  }

  const action = (url, body = null) => {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : null })
      .then(r => r.json()).then(d => { setMsg({ text: d.message, type: d.status }); fetchAll(); setTimeout(() => setMsg({ text: '', type: '' }), 4000) })
  }

  const navItems = [
    { key: 'invoices', label: 'Invoices' },
    { key: 'payments', label: 'Payments' },
    { key: 'history', label: 'Payment History' },
  ]

  return (
    <div style={S.page}>
      <Header user={user} view={view} setView={setView} navItems={navItems} />
      <div style={{ ...S.header, justifyContent: 'flex-end', borderBottom: 'none', padding: '12px 48px 0' }}>
        <button onClick={onLogout} style={{ ...S.btnSm('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>Logout</button>
      </div>
      <main style={S.main}>
        <Toast message={msg.text} type={msg.type} />

        {/* INVOICES — VERIFY / REJECT */}
        {view === 'invoices' && (
          <div style={S.gap(12)}>
            <SectionTitle color="#f59e0b">Invoices Assigned to You</SectionTitle>
            {invoices.filter(i => i.status === 'PENDING_VERIFICATION').length > 0 && (
              <>
                <div style={{ fontSize: '12px', color: '#f59e0b', marginBottom: '4px' }}>⏳ Awaiting Your Verification</div>
                {invoices.filter(i => i.status === 'PENDING_VERIFICATION').map(inv => (
                  <div key={inv.invoice_id} style={{ ...S.card, marginBottom: '8px' }}>
                    <div style={{ ...S.row, marginBottom: '14px' }}>
                      <div>
                        <b style={{ fontSize: '16px' }}>{inv.invoice_number}</b>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Supplier: {inv.supplier_name} | Amount: <b style={S.teal}>${Number(inv.invoice_amount).toLocaleString()}</b> | Due: {inv.due_date}</div>
                      </div>
                      <span style={S.badge(statusColor(inv.status))}>{inv.status}</span>
                    </div>
                    <input placeholder="Verification remark (optional)" style={{ ...S.input, marginBottom: '12px' }} value={remark[inv.invoice_id] || ''} onChange={e => setRemark(r => ({ ...r, [inv.invoice_id]: e.target.value }))} />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => action(`${API}/invoices/verify/${inv.invoice_id}`, { remark: remark[inv.invoice_id] || '' })} style={S.btn('#2dd4bf')}>✓ Verify Invoice</button>
                      <button onClick={() => action(`${API}/invoices/reject/${inv.invoice_id}`, { remark: remark[inv.invoice_id] || '' })} style={{ ...S.btn('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>✗ Reject Invoice</button>
                    </div>
                  </div>
                ))}
              </>
            )}
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>All Invoices</div>
            {invoices.filter(i => i.status !== 'PENDING_VERIFICATION').map(inv => (
              <div key={inv.invoice_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b>{inv.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Supplier: {inv.supplier_name} | Due: {inv.due_date}</div>
                  {inv.verification_remark && <div style={{ fontSize: '11px', color: '#f59e0b' }}>Remark: {inv.verification_remark}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700', color: '#2dd4bf' }}>${Number(inv.invoice_amount).toLocaleString()}</div>
                  <span style={S.badge(statusColor(inv.status))}>{inv.status}</span>
                </div>
              </div>
            ))}
            {invoices.length === 0 && <div style={S.emptyState}>No invoices assigned to you.</div>}
          </div>
        )}

        {/* PENDING PAYMENTS */}
        {view === 'payments' && (
          <div style={S.gap(12)}>
            <SectionTitle color="#f59e0b">Accounts Payable</SectionTitle>
            {debts.filter(d => d.settlement_status === 'PENDING').length === 0 && <div style={S.emptyState}>No pending payments.</div>}
            {debts.filter(d => d.settlement_status === 'PENDING').map(debt => (
              <div key={debt.settlement_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b style={{ fontSize: '16px' }}>{debt.invoice_number}</b>
                  <div style={{ color: '#f59e0b', fontWeight: '800', fontSize: '18px' }}>${Number(debt.settlement_amount).toLocaleString()}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Due: {debt.due_date}</div>
                </div>
                <button onClick={() => action(`${API}/settle-invoice/${debt.settlement_id}`)} style={S.btn('#f59e0b')}>PAY NOW</button>
              </div>
            ))}
          </div>
        )}

        {/* PAYMENT HISTORY */}
        {view === 'history' && (
          <div style={S.gap(12)}>
            <SectionTitle>Payment History</SectionTitle>
            {debts.filter(d => d.settlement_status !== 'PENDING').length === 0 && <div style={S.emptyState}>No payment history yet.</div>}
            {debts.filter(d => d.settlement_status !== 'PENDING').map(debt => (
              <div key={debt.settlement_id} style={{ ...S.cardSm, ...S.row, opacity: 0.7 }}>
                <div>
                  <b>{debt.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Paid on: {debt.payment_date} | Due was: {debt.due_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700' }}>${Number(debt.settlement_amount).toLocaleString()}</div>
                  <span style={S.badge(statusColor(debt.settlement_status))}>{debt.settlement_status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

// ─── FINANCIER PORTAL ─────────────────────────────────────────────────────────
function FinancierPortal({ user, onLogout }) {
  const [view, setView] = useState('market')
  const [invoices, setInvoices] = useState([])
  const [myBids, setMyBids] = useState([])
  const [portfolio, setPortfolio] = useState([])
  const [settlements, setSettlements] = useState([])
  const [capital, setCapital] = useState({ capital_limit: 0, available_capital: 0 })
  const [stats, setStats] = useState({ total_volume: 0, avg_discount: 0, active_count: 0 })
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [discount, setDiscount] = useState(2.0)
  const [addCapAmount, setAddCapAmount] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [filters, setFilters] = useState({ minAmount: '', maxAmount: '', buyerRating: '', dueBefore: '' })

  useEffect(() => { fetchAll() }, [view])

  const fetchAll = () => {
    fetch(`${API}/invoices`).then(r => r.json()).then(setInvoices)
    fetch(`${API}/bids/financier/${user.id}`).then(r => r.json()).then(setMyBids)
    fetch(`${API}/portfolio/financier/${user.id}`).then(r => r.json()).then(setPortfolio)
    fetch(`${API}/stats`).then(r => r.json()).then(setStats)
    fetch(`${API}/financier/${user.id}/capital`).then(r => r.json()).then(d => d && setCapital(d))
    fetch(`${API}/buyer-debts/0`).catch(() => {}) // warm up
  }

  const action = (url, body = null) => {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : null })
      .then(r => r.json()).then(d => { setMsg({ text: d.message, type: d.status }); fetchAll(); setTimeout(() => setMsg({ text: '', type: '' }), 4000) })
  }

  const filteredInvoices = invoices.filter(inv => {
    if (inv.status !== 'OPEN_BID') return false
    if (filters.minAmount && inv.invoice_amount < parseFloat(filters.minAmount)) return false
    if (filters.maxAmount && inv.invoice_amount > parseFloat(filters.maxAmount)) return false
    if (filters.dueBefore && inv.due_date > filters.dueBefore) return false
    return true
  })

  const usedCapital = parseFloat(capital.capital_limit) - parseFloat(capital.available_capital)

  const navItems = [
    { key: 'market', label: 'Market' },
    { key: 'mybids', label: 'My Bids' },
    { key: 'portfolio', label: 'Portfolio' },
    { key: 'capital', label: 'Capital' },
  ]

  return (
    <div style={S.page}>
      <Header user={user} view={view} setView={setView} navItems={navItems} />
      <div style={{ ...S.header, justifyContent: 'flex-end', borderBottom: 'none', padding: '12px 48px 0' }}>
        <button onClick={onLogout} style={{ ...S.btnSm('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>Logout</button>
      </div>
      <main style={S.main}>
        <Toast message={msg.text} type={msg.type} />

        {/* MARKET */}
        {view === 'market' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '48px' }}>
            <div>
              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                <StatCard label="TOTAL VOLUME" value={`$${Number(stats.total_volume).toLocaleString()}`} />
                <StatCard label="AVG YIELD" value={`${Number(stats.avg_discount).toFixed(2)}%`} />
                <StatCard label="OPEN INVOICES" value={stats.active_count} />
              </div>

              {/* Filters */}
              <div style={{ ...S.card, marginBottom: '24px' }}>
                <SectionTitle>Filters</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input placeholder="Min Amount" style={S.input} value={filters.minAmount} onChange={e => setFilters(f => ({ ...f, minAmount: e.target.value }))} />
                  <input placeholder="Max Amount" style={S.input} value={filters.maxAmount} onChange={e => setFilters(f => ({ ...f, maxAmount: e.target.value }))} />
                  <div style={{ gridColumn: '1/-1' }}>
                    <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Due Before</label>
                    <input type="date" style={S.input} value={filters.dueBefore} onChange={e => setFilters(f => ({ ...f, dueBefore: e.target.value }))} />
                  </div>
                </div>
              </div>

              <SectionTitle>Open Receivables</SectionTitle>
              <div style={S.gap(12)}>
                {filteredInvoices.map(inv => (
                  <div key={inv.invoice_id} onClick={() => setSelectedInvoice(inv)} style={{ ...S.cardSm, cursor: 'pointer', border: selectedInvoice?.invoice_id === inv.invoice_id ? '2px solid #2dd4bf' : '1px solid #334155' }}>
                    <div style={S.row}>
                      <div>
                        <b style={{ fontSize: '17px' }}>{inv.invoice_number}</b>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Buyer: {inv.buyer_name} | Due: {inv.due_date}</div>
                      </div>
                      <span style={{ color: '#2dd4bf', fontSize: '20px', fontWeight: '800' }}>${Number(inv.invoice_amount).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {filteredInvoices.length === 0 && <div style={S.emptyState}>No open invoices matching filters.</div>}
              </div>
            </div>

            {/* BID PANEL */}
            <div style={{ ...S.card, height: 'fit-content', position: 'sticky', top: '40px' }}>
              {selectedInvoice ? (
                <>
                  <h3 style={{ marginTop: 0, fontSize: '18px', fontWeight: '700' }}>Place Bid</h3>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '24px' }}>{selectedInvoice.invoice_number} — ${Number(selectedInvoice.invoice_amount).toLocaleString()}</p>
                  <input type="range" min="1" max="15" step="0.1" value={discount} onChange={e => setDiscount(e.target.value)} style={{ width: '100%', accentColor: '#2dd4bf' }} />
                  <div style={{ fontSize: '44px', textAlign: 'center', fontWeight: '800', color: '#2dd4bf', margin: '20px 0' }}>{discount}%</div>
                  <div style={{ backgroundColor: '#0f172a', padding: '18px', borderRadius: '14px', marginBottom: '24px' }}>
                    <div style={{ ...S.row, color: '#64748b', fontSize: '12px', marginBottom: '10px', fontWeight: '600' }}>
                      <span>Principal Value</span><span>${Number(selectedInvoice.invoice_amount).toLocaleString()}</span>
                    </div>
                    <div style={{ ...S.row, fontSize: '15px', fontWeight: '700' }}>
                      <span>Price to Pay</span>
                      <span style={S.teal}>${(selectedInvoice.invoice_amount * (1 - discount / 100)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div style={{ ...S.row, fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
                      <span>Your Available Capital</span>
                      <span style={{ color: parseFloat(capital.available_capital) >= selectedInvoice.invoice_amount * (1 - discount / 100) ? '#10b981' : '#ef4444' }}>${Number(capital.available_capital).toLocaleString()}</span>
                    </div>
                  </div>
                  <button onClick={() => action(`${API}/place-bid`, { invoice_id: selectedInvoice.invoice_id, discount_rate: parseFloat(discount), financier_id: user.id })} style={{ ...S.btn('#2dd4bf'), width: '100%', padding: '16px' }}>CONFIRM FUNDING</button>
                </>
              ) : (
                <div style={S.emptyState}>Select an invoice to place a bid</div>
              )}
            </div>
          </div>
        )}

        {/* MY BIDS */}
        {view === 'mybids' && (
          <div style={S.gap(12)}>
            <SectionTitle>My Bids</SectionTitle>
            {myBids.length === 0 && <div style={S.emptyState}>No bids placed yet.</div>}
            {myBids.map(bid => (
              <div key={bid.bid_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b style={{ fontSize: '16px' }}>{bid.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Rate: {bid.discount_rate}% | Offered: <b style={S.teal}>${Number(bid.offered_amount).toLocaleString()}</b></div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Placed: {new Date(bid.bid_time).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={S.badge(statusColor(bid.bid_status))}>{bid.bid_status}</span>
                  {bid.bid_status === 'PENDING' && (
                    <button onClick={() => action(`${API}/withdraw-bid/${bid.bid_id}`)} style={S.btnSm('#334155', '#94a3b8')}>Withdraw</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PORTFOLIO */}
        {view === 'portfolio' && (
          <div style={S.gap(32)}>
            <div>
              <SectionTitle>Active Deployments</SectionTitle>
              <div style={S.gap(12)}>
                {portfolio.filter(d => d.settlement_status === 'PENDING').map(deal => (
                  <div key={deal.deal_id} style={{ ...S.cardSm, ...S.row }}>
                    <div>
                      <b style={{ fontSize: '16px' }}>{deal.invoice_number}</b>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Cost Basis: ${Number(deal.price_paid).toLocaleString()} | Yield: {deal.yield_percent}%</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#2dd4bf', fontWeight: '800', fontSize: '18px' }}>+${Number(deal.gross_profit).toLocaleString()}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>EXPECTED PROFIT</div>
                    </div>
                  </div>
                ))}
                {portfolio.filter(d => d.settlement_status === 'PENDING').length === 0 && <div style={S.emptyState}>No active deployments.</div>}
              </div>
            </div>
            <div>
              <SectionTitle color="#059669">Realized Yield</SectionTitle>
              <div style={S.gap(12)}>
                {portfolio.filter(d => d.settlement_status !== 'PENDING').map(deal => (
                  <div key={deal.deal_id} style={{ backgroundColor: '#064e3b', padding: '20px', borderRadius: '16px', ...S.row, border: '1px solid #059669' }}>
                    <div>
                      <b style={{ fontSize: '16px', color: '#6ee7b7' }}>{deal.invoice_number}</b>
                      <div style={{ fontSize: '12px', color: '#34d399' }}>Closed: {deal.deal_date}</div>
                    </div>
                    <div style={{ color: '#fff', fontWeight: '900', fontSize: '20px' }}>💰 +${Number(deal.gross_profit).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CAPITAL */}
        {view === 'capital' && (
          <div style={{ maxWidth: '500px' }}>
            <SectionTitle>Capital Management</SectionTitle>
            <div style={{ ...S.card, marginBottom: '20px' }}>
              <div style={S.grid2}>
                <StatCard label="TOTAL CAPITAL LIMIT" value={`$${Number(capital.capital_limit).toLocaleString()}`} />
                <StatCard label="AVAILABLE CAPITAL" value={`$${Number(capital.available_capital).toLocaleString()}`} color="#10b981" />
              </div>
              <div style={{ marginTop: '20px' }}>
                <div style={{ ...S.row, marginBottom: '8px', fontSize: '12px', color: '#64748b' }}>
                  <span>Capital Utilized</span>
                  <span>${usedCapital.toLocaleString()}</span>
                </div>
                <div style={{ backgroundColor: '#0f172a', borderRadius: '8px', height: '10px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${capital.capital_limit > 0 ? (usedCapital / capital.capital_limit) * 100 : 0}%`, backgroundColor: '#2dd4bf', borderRadius: '8px', transition: '0.3s' }} />
                </div>
              </div>
            </div>
            <div style={S.card}>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>Add Capital</div>
              <input type="number" placeholder="Amount to add ($)" value={addCapAmount} style={{ ...S.input, marginBottom: '14px' }} onChange={e => setAddCapAmount(e.target.value)} />
              <button onClick={() => { if (addCapAmount) { action(`${API}/financier/${user.id}/add-capital`, { amount: parseFloat(addCapAmount) }); setAddCapAmount('') } }} style={S.btn('#2dd4bf')}>Add Capital</button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ─── ADMIN PORTAL ─────────────────────────────────────────────────────────────
function AdminPortal({ user, onLogout }) {
  const [view, setView] = useState('approvals')
  const [pending, setPending] = useState([])
  const [users, setUsers] = useState({ suppliers: [], buyers: [], financiers: [] })
  const [invoices, setInvoices] = useState([])
  const [allBids, setAllBids] = useState([])
  const [deals, setDeals] = useState([])
  const [analytics, setAnalytics] = useState({})
  const [msg, setMsg] = useState({ text: '', type: '' })

  useEffect(() => { fetchAll() }, [view])

  const fetchAll = () => {
    fetch(`${API}/admin/pending-financiers`).then(r => r.json()).then(setPending)
    fetch(`${API}/admin/users`).then(r => r.json()).then(setUsers)
    fetch(`${API}/invoices`).then(r => r.json()).then(setInvoices)
    fetch(`${API}/bids`).then(r => r.json()).then(d => setAllBids(Array.isArray(d) ? d : []))
    fetch(`${API}/portfolio`).then(r => r.json()).then(setDeals)
    fetch(`${API}/admin/analytics`).then(r => r.json()).then(setAnalytics)
  }

  const action = (url) => {
    fetch(url, { method: 'POST' }).then(r => r.json()).then(d => { setMsg({ text: d.message, type: d.status }); fetchAll(); setTimeout(() => setMsg({ text: '', type: '' }), 4000) })
  }

  const navItems = [
    { key: 'approvals', label: `Approvals${pending.length > 0 ? ` (${pending.length})` : ''}` },
    { key: 'users', label: 'Users' },
    { key: 'invoices', label: 'Invoices' },
    { key: 'bids', label: 'Bids' },
    { key: 'deals', label: 'Deals' },
    { key: 'analytics', label: 'Analytics' },
  ]

  return (
    <div style={S.page}>
      <Header user={user} view={view} setView={setView} navItems={navItems} />
      <div style={{ ...S.header, justifyContent: 'flex-end', borderBottom: 'none', padding: '12px 48px 0' }}>
        <button onClick={onLogout} style={{ ...S.btnSm('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>Logout</button>
      </div>
      <main style={S.main}>
        <Toast message={msg.text} type={msg.type} />

        {/* APPROVALS */}
        {view === 'approvals' && (
          <div style={S.gap(12)}>
            <SectionTitle>Pending Financier Approvals</SectionTitle>
            {pending.length === 0 && <div style={S.emptyState}>No pending approvals. ✓</div>}
            {pending.map(f => (
              <div key={f.financier_id} style={{ ...S.card, ...S.row }}>
                <div>
                  <b style={{ fontSize: '17px' }}>{f.organization_name}</b>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Email: {f.email} | Type: {f.financier_type}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Capital Limit: <b style={S.teal}>${Number(f.capital_limit).toLocaleString()}</b> | Applied: {new Date(f.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => action(`${API}/admin/approve-financier/${f.financier_id}`)} style={S.btn('#2dd4bf')}>Approve</button>
                  <button onClick={() => action(`${API}/admin/reject-financier/${f.financier_id}`)} style={{ ...S.btn('#7f1d1d22', '#ef4444'), border: '1px solid #7f1d1d' }}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* USERS */}
        {view === 'users' && (
          <div style={S.gap(32)}>
            {[
              { title: 'Suppliers', data: users.suppliers || [], role: 'supplier' },
              { title: 'Buyers', data: users.buyers || [], role: 'buyer' },
              { title: 'Financiers', data: users.financiers || [], role: 'financier' },
            ].map(({ title, data, role }) => (
              <div key={role}>
                <SectionTitle>{title} ({data.length})</SectionTitle>
                <div style={S.gap(10)}>
                  {data.map(u => (
                    <div key={u.id} style={{ ...S.cardSm, ...S.row }}>
                      <div>
                        <b>{u.name}</b>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{u.email}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {role === 'financier' && <span style={S.badge(statusColor(u.approval_status))}>{u.approval_status}</span>}
                        <span style={S.badge('#94a3b8')}>{role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INVOICES */}
        {view === 'invoices' && (
          <div style={S.gap(10)}>
            <SectionTitle>All Invoices</SectionTitle>
            {invoices.map(inv => (
              <div key={inv.invoice_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b>{inv.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Supplier: {inv.supplier_name} | Buyer: {inv.buyer_name} | Due: {inv.due_date}</div>
                  {inv.verification_remark && <div style={{ fontSize: '11px', color: '#f59e0b' }}>Remark: {inv.verification_remark}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <b style={S.teal}>${Number(inv.invoice_amount).toLocaleString()}</b>
                  <div><span style={S.badge(statusColor(inv.status))}>{inv.status}</span></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* BIDS */}
        {view === 'bids' && (
          <div style={S.gap(10)}>
            <SectionTitle>All Bids</SectionTitle>
            {allBids.map(bid => (
              <div key={bid.bid_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b>{bid.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Financier: {bid.financier_name} | Rate: {bid.discount_rate}% | Offer: ${Number(bid.offered_amount).toLocaleString()}</div>
                </div>
                <span style={S.badge(statusColor(bid.bid_status))}>{bid.bid_status}</span>
              </div>
            ))}
          </div>
        )}

        {/* DEALS */}
        {view === 'deals' && (
          <div style={S.gap(10)}>
            <SectionTitle>All Financing Deals</SectionTitle>
            {deals.map(d => (
              <div key={d.deal_id} style={{ ...S.cardSm, ...S.row }}>
                <div>
                  <b>{d.invoice_number}</b>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Financed: ${Number(d.price_paid).toLocaleString()} | Yield: {d.yield_percent}% | Date: {d.deal_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#2dd4bf', fontWeight: '700' }}>+${Number(d.gross_profit).toLocaleString()}</div>
                  <span style={S.badge(statusColor(d.settlement_status))}>{d.settlement_status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ANALYTICS */}
        {view === 'analytics' && (
          <div>
            <SectionTitle>System Analytics</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <StatCard label="TOTAL INVOICES" value={analytics.total_invoices || 0} color="#94a3b8" />
              <StatCard label="OPEN FOR BIDDING" value={analytics.open_invoices || 0} color="#2dd4bf" />
              <StatCard label="FINANCED" value={analytics.financed_invoices || 0} color="#3b82f6" />
              <StatCard label="SETTLED" value={analytics.settled_invoices || 0} color="#10b981" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <StatCard label="TOTAL BIDS" value={analytics.total_bids || 0} color="#f59e0b" />
              <StatCard label="TOTAL DEALS" value={analytics.total_deals || 0} color="#8b5cf6" />
              <StatCard label="TOTAL VOLUME" value={`$${Number(analytics.total_volume || 0).toLocaleString()}`} color="#2dd4bf" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              <StatCard label="AVG YIELD" value={`${Number(analytics.avg_yield || 0).toFixed(2)}%`} />
              <StatCard label="PENDING SETTLEMENTS" value={analytics.pending_settlements || 0} color="#f59e0b" />
              <StatCard label="LATE SETTLEMENTS" value={analytics.late_settlements || 0} color="#ef4444" />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null)

  const handleLogout = () => setUser(null)

  if (!user) return <AuthPage onLogin={setUser} />
  if (user.role === 'supplier') return <SupplierPortal user={user} onLogout={handleLogout} />
  if (user.role === 'buyer') return <BuyerPortal user={user} onLogout={handleLogout} />
  if (user.role === 'financier') return <FinancierPortal user={user} onLogout={handleLogout} />
  if (user.role === 'admin') return <AdminPortal user={user} onLogout={handleLogout} />
  return <div style={{ color: '#fff', padding: '40px' }}>Unknown role.</div>
}