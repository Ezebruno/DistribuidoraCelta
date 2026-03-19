import React from 'react';

const Cart = ({ items, onUpdateQuantity, onRemove, onCheckout, total }) => {
  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price);

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-xl font-bold text-gray-800">Orden Actual</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">El carrito está vacío</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded">
              <div className="flex-1">
                <h4 className="font-medium text-gray-800">{item.name}</h4>
                <div className="text-sm text-gray-500">
                  {formatPrice(item.price)} x {item.quantity}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onUpdateQuantity(item.id, -1)}
                  className="w-8 h-8 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold"
                >
                  -
                </button>
                <span className="w-8 text-center font-bold">{item.quantity}</span>
                <button 
                  onClick={() => onUpdateQuantity(item.id, 1)}
                  className="w-8 h-8 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold"
                >
                  +
                </button>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="ml-2 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg text-gray-600">Total</span>
          <span className="text-3xl font-bold text-gray-900">{formatPrice(total)}</span>
        </div>
        
        <button 
          onClick={onCheckout}
          disabled={items.length === 0}
          className={`w-full py-4 text-xl font-bold rounded shadow-md transition-colors ${
            items.length === 0 
              ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          COBRAR
        </button>
      </div>
    </div>
  );
};

export default Cart;
