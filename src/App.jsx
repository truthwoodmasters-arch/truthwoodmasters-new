
import React, { useState, useEffect } from 'react'

const THEME = {
  primary: '#000000',
  accent: '#ff7a00',
  bg: '#faf9f6',
  card: '#ffffff'
}

function storageKey(key) { return 'twm_demo_' + key }
function useSessionState(key, initial) {
  const sk = storageKey(key)
  const [state, setState] = useState(() => {
    try {
      const raw = sessionStorage.getItem(sk)
      return raw ? JSON.parse(raw) : initial
    } catch (e) { return initial }
  })
  useEffect(() => {
    try { sessionStorage.setItem(sk, JSON.stringify(state)) } catch(e){}
  }, [sk, state])
  return [state, setState]
}

function formatKES(n) {
  if (!n && n !== 0) return 'KES 0'
  return 'KES ' + Number(n).toLocaleString()
}

function uid(prefix='id') { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7) }

function Dashboard({items, orders, expenses}) {
  const totalSales = orders.filter(o => o.status === 'Completed').reduce((s,o)=>s + (Number(o.price || 0) * Number(o.quantity || 1)), 0)
  const totalExpenses = expenses.reduce((s,e)=>s + Number(e.amount || 0), 0)
  const profit = totalSales - totalExpenses
  const counts = {
    totalItems: items.reduce((s,i)=>s + Number(i.quantity || 0), 0),
    ordersPending: orders.filter(o=>o.status==='Pending').length,
    ordersInProgress: orders.filter(o=>o.status==='In Progress').length,
    ordersCompleted: orders.filter(o=>o.status==='Completed').length,
  }
  return (
    <div>
      <h2>Dashboard</h2>
      <div className="grid">
        <div className="card">
          <div className="card-title">Items on Display</div>
          <div className="card-value">{counts.totalItems}</div>
        </div>
        <div className="card">
          <div className="card-title">Orders (Pending)</div>
          <div className="card-value">{counts.ordersPending}</div>
        </div>
        <div className="card">
          <div className="card-title">Orders (In Progress)</div>
          <div className="card-value">{counts.ordersInProgress}</div>
        </div>
        <div className="card">
          <div className="card-title">Orders (Completed)</div>
          <div className="card-value">{counts.ordersCompleted}</div>
        </div>
        <div className="card wide">
          <div className="card-title">Total Sales</div>
          <div className="card-value">{formatKES(totalSales)}</div>
        </div>
        <div className="card wide">
          <div className="card-title">Total Expenses</div>
          <div className="card-value">{formatKES(totalExpenses)}</div>
        </div>
        <div className="card profit">
          <div className="card-title">Profit</div>
          <div className="card-value">{formatKES(profit)}</div>
        </div>
      </div>
    </div>
  )
}

function Inventory({items, setItems}) {
  const empty = { id: '', name:'', type:'', material:'', size:'', quantity:1, price:0, dateAdded:'', status:'On Display' }
  const [form, setForm] = useState(empty)
  useEffect(()=> setForm(empty), []) // initial

  function handleAdd(e){
    e.preventDefault()
    const it = {...form}
    it.id = uid('item')
    if(!it.dateAdded) it.dateAdded = new Date().toISOString().slice(0,10)
    setItems([it, ...items])
    setForm(empty)
  }

  function handleDelete(id){
    if(!confirm('Delete this item?')) return
    setItems(items.filter(i=>i.id!==id))
  }

  function handleEdit(id){
    const it = items.find(i=>i.id===id)
    if(it) setForm(it)
    // delete the old one (will be re-added on save)
    setItems(items.filter(i=>i.id!==id))
  }

  return (
    <div>
      <h2>Display Inventory</h2>
      <form className="form-row" onSubmit={handleAdd}>
        <input placeholder="Item name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <input placeholder="Type (e.g., Table)" value={form.type} onChange={e=>setForm({...form,type:e.target.value})} />
        <input placeholder="Material" value={form.material} onChange={e=>setForm({...form,material:e.target.value})} />
        <input placeholder="Size (e.g., 4x6 ft)" value={form.size} onChange={e=>setForm({...form,size:e.target.value})} />
        <input type="number" min="0" placeholder="Quantity" value={form.quantity} onChange={e=>setForm({...form,quantity:Number(e.target.value)})} />
        <input type="number" min="0" placeholder="Price (KES)" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})} />
        <input type="date" value={form.dateAdded} onChange={e=>setForm({...form,dateAdded:e.target.value})} />
        <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
          <option>On Display</option>
          <option>Sold</option>
          <option>Reserved</option>
        </select>
        <button type="submit" className="btn">Save Item</button>
      </form>

      <table className="table">
        <thead><tr><th>Name</th><th>Type</th><th>Material</th><th>Size</th><th>Qty</th><th>Price</th><th>Date</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map(it=>(
            <tr key={it.id}>
              <td>{it.name}</td>
              <td>{it.type}</td>
              <td>{it.material}</td>
              <td>{it.size}</td>
              <td>{it.quantity}</td>
              <td>{formatKES(it.price)}</td>
              <td>{it.dateAdded}</td>
              <td>{it.status}</td>
              <td>
                <button className="small" onClick={()=>handleEdit(it.id)}>Edit</button>
                <button className="small danger" onClick={()=>handleDelete(it.id)}>Del</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Orders({orders, setOrders, items}) {
  const empty = { id:'', customer:'', itemOrdered:'', quantity:1, price:0, orderDate:'', dueDate:'', status:'Pending', notes:'' }
  const [form, setForm] = useState(empty)

  useEffect(()=> setForm(empty), [])

  function handleAdd(e){
    e.preventDefault()
    const o = {...form}
    o.id = uid('ord')
    if(!o.orderDate) o.orderDate = new Date().toISOString().slice(0,10)
    setOrders([o, ...orders])
    setForm(empty)
  }

  function handleDelete(id){
    if(!confirm('Delete this order?')) return
    setOrders(orders.filter(o=>o.id!==id))
  }

  function handleEdit(id){
    const o = orders.find(x=>x.id===id)
    if(o) setForm(o)
    setOrders(orders.filter(x=>x.id!==id))
  }

  return (
    <div>
      <h2>Orders</h2>
      <form className="form-row" onSubmit={handleAdd}>
        <input placeholder="Customer name" required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})} />
        <select value={form.itemOrdered} onChange={e=>setForm({...form,itemOrdered:e.target.value})}>
          <option value="">-- Select item --</option>
          {items.map(it=><option key={it.id} value={it.name}>{it.name}</option>)}
        </select>
        <input type="number" min="1" placeholder="Quantity" value={form.quantity} onChange={e=>setForm({...form,quantity:Number(e.target.value)})} />
        <input type="number" min="0" placeholder="Price (KES)" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})} />
        <input type="date" value={form.orderDate} onChange={e=>setForm({...form,orderDate:e.target.value})} />
        <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} />
        <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <input placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
        <button type="submit" className="btn">Save Order</button>
      </form>

      <table className="table">
        <thead><tr><th>Customer</th><th>Item</th><th>Qty</th><th>Price</th><th>Order</th><th>Due</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {orders.map(o=>(
            <tr key={o.id}>
              <td>{o.customer}</td>
              <td>{o.itemOrdered}</td>
              <td>{o.quantity}</td>
              <td>{formatKES(o.price)}</td>
              <td>{o.orderDate}</td>
              <td>{o.dueDate}</td>
              <td>{o.status}</td>
              <td>
                <button className="small" onClick={()=>handleEdit(o.id)}>Edit</button>
                <button className="small danger" onClick={()=>handleDelete(o.id)}>Del</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Expenses({expenses, setExpenses}) {
  const empty = { id:'', type:'', amount:0, date:'', notes:'' }
  const [form, setForm] = useState(empty)
  useEffect(()=> setForm(empty), [])

  function handleAdd(e){
    e.preventDefault()
    const ex = {...form}
    ex.id = uid('exp')
    if(!ex.date) ex.date = new Date().toISOString().slice(0,10)
    setExpenses([ex, ...expenses])
    setForm(empty)
  }

  function handleDelete(id){
    if(!confirm('Delete this expense?')) return
    setExpenses(expenses.filter(e=>e.id!==id))
  }

  function handleEdit(id){
    const ex = expenses.find(x=>x.id===id)
    if(ex) setForm(ex)
    setExpenses(expenses.filter(x=>x.id!==id))
  }

  return (
    <div>
      <h2>Expenses</h2>
      <form className="form-row" onSubmit={handleAdd}>
        <input placeholder="Expense type (wood, varnish...)" required value={form.type} onChange={e=>setForm({...form,type:e.target.value})} />
        <input type="number" min="0" placeholder="Amount (KES)" value={form.amount} onChange={e=>setForm({...form,amount:Number(e.target.value)})} />
        <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
        <input placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
        <button type="submit" className="btn">Save Expense</button>
      </form>

      <table className="table">
        <thead><tr><th>Type</th><th>Amount</th><th>Date</th><th>Notes</th><th></th></tr></thead>
        <tbody>
          {expenses.map(ex=>(
            <tr key={ex.id}>
              <td>{ex.type}</td>
              <td>{formatKES(ex.amount)}</td>
              <td>{ex.date}</td>
              <td>{ex.notes}</td>
              <td>
                <button className="small" onClick={()=>handleEdit(ex.id)}>Edit</button>
                <button className="small danger" onClick={()=>handleDelete(ex.id)}>Del</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function App(){
  const [items, setItems] = useSessionState('items', [])
  const [orders, setOrders] = useSessionState('orders', [])
  const [expenses, setExpenses] = useSessionState('expenses', [])
  const [route, setRoute] = useState('dashboard')

  useEffect(()=> {
    document.title = 'Truth Wood Masters — Demo'
  }, [])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">TWM</div>
          <div>
            <div className="brand-name">Truth Wood Masters</div>
            <div className="brand-sub">Demo — KES</div>
          </div>
        </div>
        <nav className="nav">
          <button className={route==='dashboard'?'active':''} onClick={()=>setRoute('dashboard')}>Dashboard</button>
          <button className={route==='inventory'?'active':''} onClick={()=>setRoute('inventory')}>Display</button>
          <button className={route==='orders'?'active':''} onClick={()=>setRoute('orders')}>Orders</button>
          <button className={route==='expenses'?'active':''} onClick={()=>setRoute('expenses')}>Expenses</button>
        </nav>
      </header>

      <main className="container">
        {route==='dashboard' && <Dashboard items={items} orders={orders} expenses={expenses} />}
        {route==='inventory' && <Inventory items={items} setItems={setItems} />}
        {route==='orders' && <Orders orders={orders} setOrders={setOrders} items={items} />}
        {route==='expenses' && <Expenses expenses={expenses} setExpenses={setExpenses} />}
      </main>

      <footer className="footer">Open demo — data saved to <code>sessionStorage</code>. Close tab to reset.</footer>
    </div>
  )
}
