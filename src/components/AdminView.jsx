import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const AdminView = () => {
  const [activeTab, setActiveTab] = useState('history'); // 'history' | 'charts'
  const [sales, setSales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', price: '' });
  


  // Edit Sale State
  const [editingSale, setEditingSale] = useState(null);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [saleFormData, setSaleFormData] = useState({ total: '', payment_method: '' });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    if (!window.electronAPI) return;

    if (activeTab === 'history') {
      const data = await window.electronAPI.getSales();
      setSales(data);
    } else if (activeTab === 'charts') {
      const top = await window.electronAPI.getTopProducts();
      setTopProducts(top);
      const trend = await window.electronAPI.getSalesTrend();
      setSalesTrend(trend);
    } else if (activeTab === 'products') {
      const data = await window.electronAPI.getProducts();
      setProducts(data);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    
    const productData = {
      ...formData,
      price: parseFloat(formData.price)
    };

    if (editingProduct) {
      await window.electronAPI.updateProduct({ ...productData, id: editingProduct.id });
    } else {
      await window.electronAPI.addProduct(productData);
    }
    
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({ name: '', price: '' });
    loadData();
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({ name: product.name, price: product.price });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      const result = await window.electronAPI.deleteProduct(id);
      if (result.success) {
        loadData();
      } else {
        alert(result.message);
      }
    }
  };

  const openNewModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', price: '' });
    setIsModalOpen(true);
  };

  const handleClearHistory = async () => {
    const message = "⚠️ ¿Estás seguro de que quieres BORRAR TODO el historial de ventas?\n\n📅 Se recomienda realizar esta acción al finalizar cada mes para mantener el sistema optimizado.\n\nEsta acción no se puede deshacer.";
    if (confirm(message)) {
      const result = await window.electronAPI.clearSales();
      if (result.success) {
        alert(result.message);
        loadData();
      } else {
        alert("Error: " + result.error);
      }
    }
  };

  const handleEditSale = (sale) => {
    setEditingSale(sale);
    setSaleFormData({ total: sale.total, payment_method: sale.payment_method });
    setIsSaleModalOpen(true);
  };

  const handleSaveSale = async (e) => {
    e.preventDefault();
    const updatedSale = {
      id: editingSale.id,
      total: parseFloat(saleFormData.total),
      payment_method: saleFormData.payment_method
    };

    const result = await window.electronAPI.updateSale(updatedSale);
    if (result.success) {
      setIsSaleModalOpen(false);
      setEditingSale(null);
      loadData();
    } else {
      alert("Error: " + result.error);
    }
  };

  const formatCurrency = (val) => 
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(val);

  const formatDate = (isoString) => 
    new Date(isoString).toLocaleString('es-AR');

  return (
    <div className="h-full flex flex-col p-4 bg-gray-50 overflow-hidden relative">
      <div className="flex gap-4 mb-6 justify-between items-center">
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded font-semibold ${
              activeTab === 'history' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Historial de Ventas
          </button>
          <button 
            onClick={() => setActiveTab('charts')}
            className={`px-4 py-2 rounded font-semibold ${
              activeTab === 'charts' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Análisis Gráfico
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded font-semibold ${
              activeTab === 'products' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Gestionar Productos
          </button>
        </div>
        <div className="flex gap-2">
          {activeTab === 'history' && (
            <button 
              onClick={handleClearHistory}
              className="bg-red-100 text-red-700 hover:bg-red-200 px-4 py-2 rounded font-medium flex items-center gap-2 border border-red-200"
            >
              🗑️ Limpiar Historial (Fin de Mes)
            </button>
          )}
          <button 
            onClick={loadData}
            className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 px-3"
          >
            🔄 Actualizar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white rounded shadow p-4 border border-gray-200">
        {activeTab === 'history' && (
          <div>
            <h2 className="text-xl font-bold mb-4">Historial de Ventas</h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="p-3">ID</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Productos</th>
                  <th className="p-3">Medio de Pago</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">#{sale.id}</td>
                    <td className="p-3">{formatDate(sale.date)}</td>
                    <td className="p-3 text-sm text-gray-600 max-w-xs">{sale.products_summary}</td>
                    <td className="p-3">{sale.payment_method}</td>
                    <td className="p-3 text-right font-bold text-gray-800">
                      {formatCurrency(sale.total)}
                    </td>
                    <td className="p-3 text-center">
                      <button 
                        onClick={() => handleEditSale(sale)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar Venta"
                      >
                        ✏️
                      </button>
                    </td>
                  </tr>
                ))}
                {sales.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">
                      No hay ventas registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="h-full flex flex-col">
            <h2 className="text-xl font-bold mb-4">Productos Más Vendidos</h2>
            <div className="flex-1 w-full min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(value) => [value, 'Cantidad Vendida']} />
                  <Legend />
                  <Bar dataKey="total_sold" fill="#8884d8" name="Unidades Vendidas" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <h2 className="text-xl font-bold mb-4 mt-8">Tendencia de Ventas (Últimos 30 días)</h2>
            <div className="flex-1 w-full min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sale_date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Total Vendido']} />
                  <Legend />
                  <Line type="monotone" dataKey="daily_total" stroke="#82ca9d" name="Total Diario" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Lista de Productos</h2>
              <button 
                onClick={openNewModal}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow flex items-center gap-2"
              >
                + Nuevo Producto
              </button>
            </div>
            


            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="p-3">ID</th>
                  <th className="p-3">Producto</th>
                  <th className="p-3 text-right">Precio</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 w-16">#{product.id}</td>
                    <td className="p-3 font-medium">{product.name}</td>
                    <td className="p-3 text-right font-bold text-gray-700">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="p-3 text-center">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded mr-2 hover:bg-yellow-200"
                      >
                        ✏️ Editar
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
                      >
                        🗑️ Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Add/Edit Product */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="text-xl font-bold mb-4">
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </h3>
            <form onSubmit={handleSaveProduct}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Nombre</label>
                <input 
                  type="text" 
                  className="w-full border p-2 rounded focus:border-blue-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Precio</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="w-full border p-2 rounded focus:border-blue-500 outline-none"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Modal for Editing Sale */}
      {isSaleModalOpen && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="text-xl font-bold mb-4">Editar Venta #{editingSale?.id}</h3>
            <form onSubmit={handleSaveSale}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Total ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="w-full border p-2 rounded focus:border-blue-500 outline-none"
                  value={saleFormData.total}
                  onChange={e => setSaleFormData({...saleFormData, total: e.target.value})}
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Método de Pago</label>
                <select 
                  className="w-full border p-2 rounded focus:border-blue-500 outline-none"
                  value={saleFormData.payment_method}
                  onChange={e => setSaleFormData({...saleFormData, payment_method: e.target.value})}
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Tarjeta">Tarjeta</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsSaleModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
