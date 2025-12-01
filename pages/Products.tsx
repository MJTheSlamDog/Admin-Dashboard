import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { MockBackend } from '../services/mockBackend';
import { GeminiService } from '../services/geminiService';
import { Edit2, Plus, Sparkles, Trash2, Search, Filter, X } from 'lucide-react';

export const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  
  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showFilters, setShowFilters] = useState(false);

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  // Filtering Logic
  useEffect(() => {
    let result = [...products];

    // Status Filter
    if (statusFilter !== 'ALL') {
      result = result.filter(p => p.status === statusFilter);
    }

    // Search Query
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(lowerQuery) || 
        p.sku.toLowerCase().includes(lowerQuery) ||
        p.category.toLowerCase().includes(lowerQuery)
      );
    }

    setFilteredProducts(result);
  }, [products, statusFilter, searchQuery]);

  const loadProducts = async () => {
    const data = await MockBackend.getProducts();
    setProducts(data);
  };

  const handleEdit = (product: Product) => {
    setCurrentProduct(product);
    setIsEditing(true);
  };

  const handleNew = () => {
    setCurrentProduct({ name: '', category: '', price: 0, stock: 0, description: '', status: 'draft', sku: '' });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (currentProduct.name) {
      await MockBackend.updateProduct(currentProduct as Product);
      setIsEditing(false);
      loadProducts();
    }
  };

  const handleAIGenerate = async () => {
    if (!currentProduct.name || !currentProduct.category) {
      alert("Please enter a Name and Category first.");
      return;
    }
    setLoadingAI(true);
    try {
      const desc = await GeminiService.generateProductDescription(currentProduct.name, currentProduct.category);
      setCurrentProduct(prev => ({ ...prev, description: desc }));
    } catch (e) {
      alert("AI Generation failed.");
    } finally {
      setLoadingAI(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': 
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">Active</span>;
      case 'draft': 
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">Draft</span>;
      case 'archived': 
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">Archived</span>;
      default: 
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-50 text-slate-600">Unknown</span>;
    }
  };

  if (isEditing) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8 animate-fade-in">
        <h2 className="text-xl font-bold text-slate-800 mb-6">{currentProduct.id ? 'Edit Product' : 'New Product'}</h2>
        
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">Product Name</label>
            <input 
              type="text" 
              value={currentProduct.name} 
              onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Vintage Leather Jacket"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">SKU</label>
            <input 
              type="text" 
              value={currentProduct.sku} 
              onChange={e => setCurrentProduct({...currentProduct, sku: e.target.value})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
            <input 
              type="text" 
              value={currentProduct.category} 
              onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Clothing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Price (R)</label>
            <input 
              type="number" 
              value={currentProduct.price} 
              onChange={e => setCurrentProduct({...currentProduct, price: Number(e.target.value)})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Stock</label>
            <input 
              type="number" 
              value={currentProduct.stock} 
              onChange={e => setCurrentProduct({...currentProduct, stock: Number(e.target.value)})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="col-span-2">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <button 
                onClick={handleAIGenerate}
                disabled={loadingAI}
                className="flex items-center gap-1 text-xs font-medium text-purple-600 bg-purple-50 px-3 py-1 rounded hover:bg-purple-100 transition-colors disabled:opacity-50"
              >
                <Sparkles size={14} />
                {loadingAI ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>
            <textarea 
              value={currentProduct.description} 
              onChange={e => setCurrentProduct({...currentProduct, description: e.target.value})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 h-32 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
            <p className="text-xs text-slate-400 mt-1">Use AI to generate SEO-optimized descriptions automatically.</p>
          </div>

          <div className="col-span-2">
             <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
             <select 
               value={currentProduct.status}
               onChange={e => setCurrentProduct({...currentProduct, status: e.target.value as any})}
               className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
             >
               <option value="active">Active</option>
               <option value="draft">Draft</option>
               <option value="archived">Archived</option>
             </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
          <button 
            onClick={() => setIsEditing(false)}
            className="px-6 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            Save Product
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-500">Manage your product catalog and inventory.</p>
        </div>
        <button 
          onClick={handleNew}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by name, SKU, or category..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
              showFilters || statusFilter !== 'ALL' 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Filter size={16} />
            Filter
          </button>
        </div>

        {/* Filter Row */}
        {showFilters && (
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-4 animate-fade-in">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status</label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg block w-40 p-2 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            
            <div className="flex-1"></div>

            {(statusFilter !== 'ALL' || searchQuery) && (
              <button 
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 font-medium px-3 py-1.5 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <p>No products found matching your filters.</p>
                    <button onClick={clearFilters} className="text-blue-600 hover:underline mt-2">Clear filters</button>
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{product.name}</td>
                    <td className="px-6 py-4 text-slate-500">{product.sku}</td>
                    <td className="px-6 py-4">R{product.price.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        product.stock < 10 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${product.stock < 10 ? 'bg-red-500' : 'bg-green-500'}`} />
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(product.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};