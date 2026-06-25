import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  MapPin, 
  Package, 
  FileSpreadsheet, 
  RefreshCw, 
  Info, 
  Play, 
  CheckCheck,
  ChevronLeft,
  X,
  Volume2,
  CheckCircle,
  Clock,
  Truck,
  AlertCircle
} from 'lucide-react';
import { ComaxOrder } from '../types';
import { RingtoneType, playRingtone } from '../audio';

interface OrdersTableProps {
  orders: ComaxOrder[];
  onOrderClick: (order: ComaxOrder) => void;
  selectedOrder: ComaxOrder | null;
  highlightedOrderId: number | null;
  selectedRingtone: RingtoneType;
  onBackToSidebar?: () => void; // For mobile toggle
}

export default function OrdersTable({
  orders,
  onOrderClick,
  selectedOrder,
  highlightedOrderId,
  selectedRingtone,
  onBackToSidebar
}: OrdersTableProps) {
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all');

  // Compute unique warehouses for the filter dropdown
  const uniqueWarehouses = useMemo(() => {
    const list = orders.map(o => o.warehouse);
    return ['all', ...Array.from(new Set(list))];
  }, [orders]);

  // Compute current stats
  const stats = useMemo(() => {
    return {
      total: orders.length,
      received: orders.filter(o => o.status === 'נקלט בהצלחה').length,
      processing: orders.filter(o => o.status === 'בטיפול').length,
      shipped: orders.filter(o => o.status === 'נשלח').length,
      cancelled: orders.filter(o => o.status === 'בוטל').length,
    };
  }, [orders]);

  // Filter orders based on search, status, and warehouse
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = 
        o.id.toString().includes(tableSearch) ||
        o.clientName.toLowerCase().includes(tableSearch.toLowerCase()) ||
        o.address.toLowerCase().includes(tableSearch.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchesWarehouse = warehouseFilter === 'all' || o.warehouse === warehouseFilter;

      return matchesSearch && matchesStatus && matchesWarehouse;
    });
  }, [orders, tableSearch, statusFilter, warehouseFilter]);

  // Status badges color definitions
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'נקלט בהצלחה':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50';
      case 'בטיפול':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50';
      case 'נשלח':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-850/50';
      case 'בוטל':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'נקלט בהצלחה':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'בטיפול':
        return <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case 'נשלח':
        return <Truck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />;
      case 'בוטל':
        return <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#efeae2]/80 dark:bg-[#0b141a]/95 relative overflow-hidden" id="comax-table-panel">
      {/* Dynamic WhatsApp Doodle background layer */}
      <div 
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.02] pointer-events-none mix-blend-multiply dark:mix-blend-overlay"
        style={{ 
          backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
          backgroundSize: '400px'
        }}
      />

      {/* 1. Header (System Info Chat Header) */}
      <header className="h-[60px] bg-[#f0f2f5] dark:bg-[#202c33] px-4 flex items-center justify-between border-b border-[#e9edef] dark:border-[#222d34] z-10" id="table-panel-header">
        <div className="flex items-center gap-3">
          {/* Mobile Back Button */}
          {onBackToSidebar && (
            <button 
              onClick={onBackToSidebar}
              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 md:hidden text-gray-700 dark:text-gray-300 ml-1 cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center text-white text-lg font-bold shadow-sm">
            📊
          </div>

          <div className="flex flex-col text-start">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-[#e9edef]">שירות הזמנות Comax (ראשי)</h2>
            <span className="text-xs text-[#00a884] font-medium flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#00a884] animate-ping" />
              מחובר לערוץ קומאקס • פועל ברקע בזמן אמת
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-gray-600 dark:text-[#aebac1]" dir="ltr">
          <button className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="חיפוש">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="מבט מלא">
            <FileSpreadsheet className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Scroll Wrapper */}
      <div className="flex-1 overflow-y-auto p-4 z-10 flex flex-col gap-4">
        
        {/* 2. Responsive Bento-style Stats Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3" id="stats-bento">
          <div className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-[#e9edef] dark:border-[#222d34] flex flex-col text-start">
            <span className="text-[11px] font-semibold text-gray-500 dark:text-[#8696a0]">סה"כ הזמנות</span>
            <span className="text-2xl font-black text-gray-800 dark:text-[#e9edef] mt-1">{stats.total}</span>
          </div>
          <div className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-emerald-100 dark:border-[#222d34] flex flex-col text-start border-r-4 border-r-emerald-500">
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">נקלטו בהצלחה</span>
            <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1">{stats.received}</span>
          </div>
          <div className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-amber-100 dark:border-[#222d34] flex flex-col text-start border-r-4 border-r-amber-500">
            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">בטיפול</span>
            <span className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">{stats.processing}</span>
          </div>
          <div className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-blue-100 dark:border-[#222d34] flex flex-col text-start border-r-4 border-r-blue-500">
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">נשלחו</span>
            <span className="text-2xl font-black text-blue-700 dark:text-blue-300 mt-1">{stats.shipped}</span>
          </div>
          <div className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-rose-100 dark:border-[#222d34] flex flex-col text-start border-r-4 border-r-rose-500 col-span-2 lg:col-span-1">
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">בוטלו</span>
            <span className="text-2xl font-black text-rose-700 dark:text-rose-300 mt-1">{stats.cancelled}</span>
          </div>
        </section>

        {/* 3. Table Filters, Warehouse Selection & Search Row */}
        <section className="bg-white dark:bg-[#111b21] p-3 rounded-lg shadow-sm border border-[#e9edef] dark:border-[#222d34] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between" id="table-controls">
          {/* Keyword Search inside table */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 dark:text-[#aebac1] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="חפש לפי מספר הזמנה, שם לקוח או כתובת..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="w-full text-xs bg-gray-100 dark:bg-[#202c33] text-gray-800 dark:text-[#e9edef] rounded-lg pr-9 pl-3 py-2 outline-none border-none placeholder-gray-500 dark:placeholder-[#8696a0]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Warehouse Filter Dropdown */}
            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className="text-xs bg-gray-100 dark:bg-[#202c33] text-gray-800 dark:text-[#e9edef] border-none rounded-lg px-3 py-2 outline-none font-sans font-medium cursor-pointer"
            >
              <option value="all">🏢 כל המחסנים</option>
              {uniqueWarehouses.filter(w => w !== 'all').map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>

            {/* Clear Filters Indicator */}
            {(tableSearch || statusFilter !== 'all' || warehouseFilter !== 'all') && (
              <button
                onClick={() => {
                  setTableSearch('');
                  setStatusFilter('all');
                  setWarehouseFilter('all');
                }}
                className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 py-1 px-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                נקה סינונים
              </button>
            )}
          </div>
        </section>

        {/* Status Tab Chips */}
        <section className="flex gap-1 overflow-x-auto scrollbar-none text-xs" id="status-chips">
          {[
            { value: 'all', label: 'כל ההזמנות' },
            { value: 'נקלט בהצלחה', label: 'נקלט בהצלחה' },
            { value: 'בטיפול', label: 'בטיפול' },
            { value: 'נשלח', label: 'נשלח' },
            { value: 'בוטל', label: 'בוטל' }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-md font-medium transition whitespace-nowrap cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-[#00a884] text-white shadow-sm'
                  : 'bg-white hover:bg-gray-50 text-gray-700 dark:bg-[#111b21] dark:text-[#aebac1] dark:hover:bg-[#202c33]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </section>

        {/* 4. Elegant, readable Comax Data Table Card */}
        <section className="bg-white dark:bg-[#111b21] rounded-lg shadow-sm border border-[#e9edef] dark:border-[#222d34] overflow-hidden flex-1 flex flex-col" id="data-table-container">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-right border-collapse text-xs md:text-sm" id="comax-orders-table">
              <thead className="bg-[#f0f2f5] dark:bg-[#202c33] text-gray-700 dark:text-[#aebac1] font-semibold sticky top-0 z-10 select-none">
                <tr className="border-b border-[#e9edef] dark:border-[#222d34]">
                  <th className="py-3 px-4 text-center w-24">מספר הזמנה</th>
                  <th className="py-3 px-4">שם לקוח</th>
                  <th className="py-3 px-4 w-28">מחסן יוצא</th>
                  <th className="py-3 px-4">כתובת משלוח</th>
                  <th className="py-3 px-4 text-center w-32">סטטוס</th>
                  <th className="py-3 px-4 text-center w-20">שעה</th>
                  <th className="py-3 px-4 text-center w-24">פעולות</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 px-4 text-center text-gray-500 dark:text-[#8696a0]">
                        לא נמצאו הזמנות קומאקס העונות על תנאי הסינון.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order, index) => {
                      const isHighlighted = highlightedOrderId === order.id;
                      const isSelected = selectedOrder?.id === order.id;

                      return (
                        <motion.tr
                          key={order.id}
                          initial={{ opacity: 0, y: -30 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            backgroundColor: isHighlighted 
                              ? 'rgba(0, 168, 132, 0.25)' 
                              : isSelected
                                ? 'rgba(0, 168, 132, 0.08)'
                                : index % 2 === 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.015)'
                          }}
                          exit={{ opacity: 0, y: 30 }}
                          transition={{ 
                            type: 'spring',
                            stiffness: 100,
                            damping: 15,
                            opacity: { duration: 0.3 }
                          }}
                          onClick={() => onOrderClick(order)}
                          className={`border-b border-[#f0f2f5] dark:border-[#222d34] hover:bg-[#f5f6f6]/80 dark:hover:bg-[#202c33]/50 cursor-pointer transition-colors`}
                        >
                          {/* Order ID */}
                          <td className="py-3 px-4 text-center font-bold text-[#00a884] dark:text-[#00a884] whitespace-nowrap">
                            #{order.id}
                          </td>
                          {/* Client Name */}
                          <td className="py-3 px-4 font-semibold text-gray-900 dark:text-[#e9edef] truncate max-w-[150px]">
                            {order.clientName}
                          </td>
                          {/* Warehouse */}
                          <td className="py-3 px-4 text-gray-700 dark:text-[#e9edef]">
                            <span className="inline-flex items-center gap-1 bg-gray-100 dark:bg-[#2a3942] px-2 py-0.5 rounded text-[11px] font-medium border border-gray-200 dark:border-gray-700">
                              🏢 {order.warehouse}
                            </span>
                          </td>
                          {/* Address */}
                          <td className="py-3 px-4 text-gray-600 dark:text-[#8696a0] truncate max-w-[200px]" title={order.address}>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                              {order.address}
                            </span>
                          </td>
                          {/* Status Badge */}
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${getStatusStyle(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {order.status}
                            </span>
                          </td>
                          {/* Time */}
                          <td className="py-3 px-4 text-center text-gray-500 dark:text-[#8696a0] font-medium whitespace-nowrap">
                            {order.time}
                          </td>
                          {/* Actions button */}
                          <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1.5" dir="ltr">
                              <button
                                onClick={() => playRingtone(selectedRingtone)}
                                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-[#aebac1] transition cursor-pointer"
                                title="השמע צליל התראה"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onOrderClick(order)}
                                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#00a884] transition cursor-pointer"
                                title="פרטי הזמנה מלאים"
                              >
                                <Info className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Table Footer / Counter */}
          <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-2 flex items-center justify-between text-xs text-gray-500 dark:text-[#8696a0] select-none border-t border-[#e9edef] dark:border-[#222d34]">
            <span>מציג {filteredOrders.length} הזמנות מתוך {orders.length} סה"כ</span>
            <span className="flex items-center gap-1">
              <CheckCheck className="w-3.5 h-3.5 text-[#00a884]" />
              מסונכרן עם שרת Comax SBN
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
