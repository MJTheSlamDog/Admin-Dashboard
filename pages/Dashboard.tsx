import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ArrowUpRight, TrendingUp, DollarSign, Users, ShoppingBag, Sparkles } from 'lucide-react';
import { MockBackend } from '../services/mockBackend';
import { GeminiService } from '../services/geminiService';
import { SalesDataPoint } from '../types';

const KPICard = ({ title, value, change, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
        <Icon size={24} />
      </div>
      <span className={`flex items-center text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'} bg-green-50 px-2 py-1 rounded-full`}>
        {change}
        <ArrowUpRight size={14} className="ml-1" />
      </span>
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-slate-800">{value}</p>
  </div>
);

export const Dashboard = () => {
  const [data, setData] = useState<SalesDataPoint[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    MockBackend.getSalesData().then(setData);
  }, []);

  const handleGenerateInsights = async () => {
    setLoadingInsights(true);
    try {
      const result = await GeminiService.generateSalesInsights(data);
      setInsights(result);
    } catch (e) {
      alert("Failed to generate insights. Check API Key.");
    } finally {
      setLoadingInsights(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-slate-500">Welcome back! Here's what's happening with your store today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Revenue" value="R48,290" change="+12.5%" icon={DollarSign} trend="up" />
        <KPICard title="Total Orders" value="1,240" change="+8.2%" icon={ShoppingBag} trend="up" />
        <KPICard title="New Customers" value="340" change="+2.1%" icon={Users} trend="up" />
        <KPICard title="Avg. Order Value" value="R84.20" change="+4.3%" icon={TrendingUp} trend="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Revenue Analytics</h2>
            <select className="bg-slate-50 border border-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500">
              <option>Last 7 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `R${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1e293b' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="text-purple-500" size={20} />
              AI Insights
            </h2>
            <button 
              onClick={handleGenerateInsights}
              disabled={loadingInsights}
              className="text-xs font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
            >
              {loadingInsights ? 'Analyzing...' : 'Refresh'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {insights.length === 0 && !loadingInsights && (
              <div className="text-center py-10 text-slate-400">
                <p>Click "Refresh" to analyze sales trends using Gemini.</p>
              </div>
            )}
            
            {loadingInsights && (
               <div className="space-y-3">
                 {[1,2,3].map(i => (
                   <div key={i} className="animate-pulse flex flex-col gap-2">
                     <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                     <div className="h-16 bg-slate-100 rounded w-full"></div>
                   </div>
                 ))}
               </div>
            )}

            {insights.map((insight, idx) => (
              <div key={idx} className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                <h3 className="font-semibold text-purple-900 text-sm mb-1">{insight.title}</h3>
                <p className="text-slate-600 text-xs mb-3 leading-relaxed">{insight.insight}</p>
                <div className="text-xs font-medium text-purple-700 bg-white bg-opacity-50 p-2 rounded">
                  💡 Recommendation: {insight.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};