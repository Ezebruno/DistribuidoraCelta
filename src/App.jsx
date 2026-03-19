import React, { useState, useEffect } from 'react'
import ProductCard from './components/ProductCard'
import Cart from './components/Cart'
import AdminView from './components/AdminView'




function App() {
  const [currentView, setCurrentView] = useState('pos') // 'pos' | 'admin'
  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const loadProducts = async () => {
    if (window.electronAPI) {
      const prods = await window.electronAPI.getProducts()
      setProducts(prods)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [currentView])



  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const updateQuantity = (id, delta) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta
        return newQty > 0 ? { ...item, quantity: newQty } : item
      }
      return item
    }))
  }

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id))
  }

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
  }

  const handleCheckout = () => {
    setShowPaymentModal(true)
  }

  const confirmSale = async (method) => {
    setIsProcessing(true)
    const saleData = {
      total: calculateTotal(),
      payment_method: method,
      items: cartItems.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        price: item.price
      }))
    }

    try {
      const result = await window.electronAPI.createSale(saleData)
      if (result.success) {
        alert('Venta realizada con éxito!')
        setCartItems([])
        setShowPaymentModal(false)
        loadProducts() // Refresh stock
      } else {
        alert('Error: ' + result.error)
      }
    } catch (err) {
      console.error(err)
      alert('Error de comunicación')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100 text-gray-800">
      {/* Header */}
      <header className="bg-slate-800 text-white p-4 shadow-md flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Distribuidora Celta</h1>
        </div>
        <div className="flex gap-4 items-center">
          <nav className="flex gap-2">
            <button 
              onClick={() => setCurrentView('pos')}
              className={`px-3 py-1 rounded transition-colors ${currentView === 'pos' ? 'bg-slate-600 text-white font-bold' : 'text-slate-300 hover:text-white'}`}
            >
              Punto de Venta
            </button>
            <button 
              onClick={() => setCurrentView('admin')}
              className={`px-3 py-1 rounded transition-colors ${currentView === 'admin' ? 'bg-slate-600 text-white font-bold' : 'text-slate-300 hover:text-white'}`}
            >
              Administración
            </button>
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {currentView === 'pos' ? (
          <div className="h-full flex p-4 gap-4 flex-col">
            {/* Search Bar */}
            <div className="bg-white p-4 rounded shadow-sm border border-gray-200">
              <input 
                type="text" 
                placeholder="🔍 Buscar producto..." 
                className="w-full text-lg p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex-1 flex gap-4 overflow-hidden">
              {/* Left: Product Grid */}
              <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products
                    .filter(p => {
                      if (!p.name) return false;
                      const normalizeText = (text) => 
                        (text || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
                      return normalizeText(p.name).includes(normalizeText(searchTerm));
                    })
                    .map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onAddToCart={addToCart} 
                    />
                  ))}
                </div>
                {products.length === 0 && (
                <div className="text-center mt-20 text-gray-500">
                  <p>No hay productos cargados.</p>

                </div>
              )}
            </div>

              {/* Right: Cart */}
              <div className="w-1/3 min-w-[350px]">
                <Cart 
                  items={cartItems}
                  total={calculateTotal()}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onCheckout={handleCheckout}
                />
              </div>
            </div>
          </div>
        ) : (
          <AdminView />
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-2xl max-w-md w-full">
            <h2 className="text-2xl font-bold mb-6 text-center">Confirmar Pago</h2>
            <div className="text-center mb-8">
              <p className="text-gray-600 mb-2">Total a Pagar</p>
              <p className="text-4xl font-bold text-green-600">
                {new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(calculateTotal())}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => confirmSale('Efectivo')}
                disabled={isProcessing}
                className="bg-green-100 hover:bg-green-200 text-green-800 py-4 rounded-lg flex flex-col items-center justify-center border-2 border-green-200 transition-all font-semibold"
              >
                <span className="text-2xl mb-2">💵</span>
                Efectivo
              </button>
              <button 
                onClick={() => confirmSale('Transferencia')}
                disabled={isProcessing}
                className="bg-blue-100 hover:bg-blue-200 text-blue-800 py-4 rounded-lg flex flex-col items-center justify-center border-2 border-blue-200 transition-all font-semibold"
              >
                <span className="text-2xl mb-2">🏦</span>
                Transferencia
              </button>
            </div>

            <button 
              onClick={() => setShowPaymentModal(false)}
              className="mt-6 w-full py-2 text-gray-500 hover:text-gray-700 font-medium"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
