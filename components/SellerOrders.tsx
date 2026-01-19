
import React, { useState, useMemo } from 'react';
import { Order } from '../types';
import { 
  Search, Filter, ArrowUpDown, ChevronRight, 
  Package, Truck, CheckCircle, Clock, MoreVertical,
  ExternalLink, Download
} from 'lucide-react';

interface SellerOrdersProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
}

export const SellerOrders: React.FC<SellerOrdersProps> = ({ orders, onUpdateStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Order['status'] | 'All'>('All');
  const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'total'; direction: 'asc' | 'desc' }>({
    key: 'date',
    direction: 'desc'
  });

  const filteredAndSortedOrders = useMemo(() => {
    return orders
      .filter(order => {
        const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortConfig.key === 'date') {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return sortConfig.direction === 'desc' ? dateB - dateA : dateA - dateB;
        } else {
          return sortConfig.direction === 'desc' ? b.total - a.total : a.total - b.total;
        }
      });
  }, [orders, searchTerm, statusFilter, sortConfig]);

  const stats = useMemo(() => ({
    totalRevenue: orders.reduce((acc, curr) => acc + curr.total, 0),
    pendingOrders: orders.filter(o => o.status === 'Processing').length,
    completedOrders: orders.filter(o => o.status === 'Delivered').length,
  }), [orders]);

  const getStatusStyle = (status: Order['status']) => {
    switch (status) {
      case 'Processing': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Shipped': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Delivered': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-stone-50 text-stone-700 border-stone-200';
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'Processing': return <Clock size={12} />;
      case 'Shipped': return <Truck size={12} />;
      case 'Delivered': return <CheckCircle size={12} />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-stone-200 p-6 rounded-sm shadow-sm">
          <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Total Workshop Revenue</p>
          <p className="text-2xl font-black text-[#2d241e]">₹{stats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white border border-stone-200 p-6 rounded-sm shadow-sm">
          <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Awaiting Fulfillment</p>
          <p className="text-2xl font-black text-amber-600">{stats.pendingOrders}</p>
        </div>
        <div className="bg-white border border-stone-200 p-6 rounded-sm shadow-sm">
          <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Successful Deliveries</p>
          <p className="text-2xl font-black text-green-600">{stats.completedOrders}</p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="bg-white border border-stone-200 rounded-sm p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
          <input 
            type="text" 
            placeholder="Search Order ID or Artisan Client..."
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-sm text-sm outline-none focus:border-[#d4a373] transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          {(['All', 'Processing', 'Shipped', 'Delivered'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                statusFilter === status 
                  ? 'bg-[#2d241e] text-white border-[#2d241e]' 
                  : 'bg-white text-stone-500 border-stone-200 hover:border-stone-400'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setSortConfig({
              key: sortConfig.key === 'date' ? 'total' : 'date',
              direction: sortConfig.direction === 'desc' ? 'asc' : 'desc'
            })}
            className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-sm text-[10px] font-black uppercase tracking-widest text-stone-600 hover:bg-stone-50"
          >
            <ArrowUpDown size={14} /> Sort: {sortConfig.key === 'date' ? 'Date' : 'Value'}
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-stone-200 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Order Details</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Artisan Client</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Amount</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredAndSortedOrders.map((order) => (
                <tr key={order.id} className="hover:bg-stone-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-[#2d241e] mb-0.5">{order.id}</p>
                    <p className="text-[10px] text-stone-400 font-bold uppercase">{order.date}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-[10px] font-black text-stone-400">
                        {order.customerName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-stone-800">{order.customerName}</p>
                        <p className="text-[10px] text-stone-400 truncate max-w-[150px]">{order.shippingAddress || 'Address on file'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-[#2d241e]">₹{order.total.toLocaleString()}</p>
                    <p className="text-[10px] text-stone-400 font-bold uppercase">{order.items.length} Items</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase ${getStatusStyle(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <select 
                        className="text-[10px] font-black uppercase tracking-widest border border-stone-200 rounded px-2 py-1 bg-transparent outline-none focus:border-[#d4a373]"
                        value={order.status}
                        onChange={(e) => onUpdateStatus(order.id, e.target.value as Order['status'])}
                      >
                        <option value="Processing">Process</option>
                        <option value="Shipped">Ship</option>
                        <option value="Delivered">Deliver</option>
                      </select>
                      <button className="p-1.5 text-stone-400 hover:text-[#d4a373] transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredAndSortedOrders.length === 0 && (
            <div className="py-20 text-center">
              <Package className="mx-auto text-stone-200 mb-4" size={48} />
              <p className="text-sm text-stone-400 font-bold uppercase tracking-widest">No order logs found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
