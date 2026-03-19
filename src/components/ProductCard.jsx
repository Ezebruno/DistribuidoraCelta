import React from 'react';

const ProductCard = ({ product, onAddToCart }) => {
  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price);

  return (
    <div 
      onClick={() => onAddToCart(product)}
      className="bg-white p-4 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
        </div>
        <span className="text-xl font-bold text-green-600">
          {formatPrice(product.price)}
        </span>
      </div>
      <button className="mt-3 w-full bg-blue-100 text-blue-700 py-1.5 rounded hover:bg-blue-200 text-sm font-medium">
        Agregar
      </button>
    </div>
  );
};

export default ProductCard;
