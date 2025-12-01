import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { MockBackend } from '../services/mockBackend';
import { GeminiService } from '../services/geminiService';
import { SlidersHorizontal, MoreHorizontal, Sparkles, X } from 'lucide-react';

export const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Active Filter Values
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [aiFilters, setAiFilters] = useState<{ minAmount?: number; customerName?: string } | null>(null);

  useEffect(() => {
    MockBackend.getOrders().then(data => {
      setOrders(data);
    });
  }, []);

  // Centralized Filtering Logic: Runs whenever any filter criteria changes
  useEffect(() => {
    let result = [...orders];

    // 1. Apply Status Filter (Manual or AI-set)
    if (statusFilter !== 'ALL') {
      result = result.filter(o => o.status === statusFilter);
    }

    // 2. Apply AI/Search Filters
    if (aiFilters) {
      if (aiFilters.minAmount) {
        result = result.filter(o => o.total >= aiFilters.minAmount!);
      }
      if (aiFilters.customerName) {
        const lowerQuery = aiFilters.customerName.toLowerCase();
        result = result.filter(o => 
          o.customerName.toLowerCase().includes(lowerQuery) || 
          o.id.toLowerCase().includes(lowerQuery)
        );
      }
    }

    setFilteredOrders(result);
  }, [orders, statusFilter, aiFilters]);

  const handleNaturalLanguageSearch = async () => {
    if (!searchQuery.trim()) {
      setAiFilters(null);
      // We do not reset statusFilter here to allow users to keep their manual selection
      return;
    }

    setIsSearchingAI(true);
    try {
      const filters = await GeminiService.parseOrderSearchQuery(searchQuery);
      
      // Smartly update Status if AI detected one
      if (filters.status) {
        const upperStatus = filters.status.toUpperCase();
        // Check if it's a valid status
        if (Object.values(OrderStatus).includes(upperStatus as OrderStatus)) {
           setStatusFilter(upperStatus);
           setShowFilters(true); // Auto-reveal filters to show user what happened
        }
      }

      setAiFilters({
        minAmount: filters.minAmount,
        customerName: filters.customerName
      });

    } catch (e) {
      // Fallback: If AI fails, treat query as a simple name/ID search
      setAiFilters({ customerName: searchQuery });
    } finally {
      setIsSearchingAI(false);
    }
  };

  const clearAllFilters = () => {
    setStatusFilter('ALL');
    setAiFilters(null);
    setSearchQuery('');
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED: return 'bg-green-100 text-green-700';
      case OrderStatus.PROCESSING: return 'bg-blue-100 text-blue-700';
      case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-700';
      case OrderStatus.CANCELLED: return 'bg-red-100 text-red-700';
      case OrderStatus.RETURNED: return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
        <p className="text-slate-500">View and manage customer orders.</p>
      </div>

      {/* Advanced Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 text-slate-400">
              <Sparkles size={16} className="text-purple-500" />
            </div>
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNaturalLanguageSearch()}
              placeholder="Ask AI: 'Returns over R500' or search name..."
              className="w-full pl-10 pr-24 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-purple-500 transition-colors"
            />
            <button 
              onClick={handleNaturalLanguageSearch}
              disabled={isSearchingAI}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-purple-600 text-white text-xs font-medium rounded-md hover:bg-purple-700 transition-colors disabled:opacity-70"
            >
              {isSearchingAI ? 'Thinking...' : 'Search'}
            </button>
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 border rounded-lg text-sm font-medium transition-colors ${
              showFilters || statusFilter !== 'ALL' 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
        </div>
        
        {/* Expandable Filter Row */}
        {showFilters && (
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-end gap-6 animate-fade-in">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status</label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg block w-48 p-2.5 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              >
                <option value="ALL">All Statuses</option>
                {Object.values(OrderStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* AI Active Filters Display */}
            {aiFilters && (
               <div className="flex flex-col gap-1.5 h-full justify-end pb-1">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Active Criteria</label>
                 <div className="flex items-center gap-2">
                   {aiFilters.minAmount && (
                     <span className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-medium rounded-full border border-purple-100 shadow-sm">
                       Min: R{aiFilters.minAmount}
                     </span>
                   )}
                   {aiFilters.customerName && (
                     <span className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-medium rounded-full border border-purple-100 shadow-sm">
                       "{aiFilters.customerName}"
                     </span>
                   )}
                 </div>
               </div>
            )}

            <div className="flex-1"></div>
            
            {(statusFilter !== 'ALL' || aiFilters) && (
              <button 
                onClick={clearAllFilters}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-red-600 font-medium px-4 py-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X size={16} />
                Clear All
              </button>
            )}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
                        <Sparkles className="text-slate-300" size={24} />
                      </div>
                      <p>No orders found matching your filters.</p>
                      <button onClick={clearAllFilters} className="text-blue-600 hover:underline">Clear filters</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-blue-600 cursor-pointer">{order.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{order.customerName}</div>
                      <div className="text-xs text-slate-400">ID: {order.customerId}</div>
                    </td>
                    <td className="px-6 py-4">{new Date(order.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{order.items} items</td>
                    <td className="px-6 py-4 font-medium text-slate-800">R{order.total.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-slate-400 hover:text-blue-600 rounded-full hover:bg-white transition-colors opacity-0 group-hover:opacity-100">
                        <MoreHorizontal size={18} />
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