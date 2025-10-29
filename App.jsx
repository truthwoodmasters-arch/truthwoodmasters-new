 async function handleAdd(e) {
    e.preventDefault()
    const o = { ...form }
    o.id = uid('order')
    if (!o.dateOrdered) o.dateOrdered = new Date().toISOString().slice(0, 10)

    try {
      const res = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(o)
      })

      if (!res.ok) throw new Error('Failed to submit order')

      alert('✅ Order submitted successfully!')
      setOrders([o, ...orders])
      setForm(empty)
    } catch (err) {
      console.error(err)
      alert('❌ Error submitting order: ' + err.message)
    }
  }