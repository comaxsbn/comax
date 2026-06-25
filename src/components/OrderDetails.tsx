import { useState, useMemo, FormEvent } from 'react';
import { 
  X, 
  MapPin, 
  Package, 
  Clock, 
  ChevronRight, 
  Send, 
  CheckCheck, 
  FileText, 
  TrendingUp,
  Truck
} from 'lucide-react';
import { ComaxOrder } from '../types';

interface OrderDetailsProps {
  order: ComaxOrder | null;
  onClose: () => void;
  onStatusChange: (orderId: number, newStatus: ComaxOrder['status']) => void;
}

export default function OrderDetails({
  order,
  onClose,
  onStatusChange
}: OrderDetailsProps) {
  const [chatMessage, setChatMessage] = useState('');
  const [sentMessages, setSentMessages] = useState<Array<{ text: string, time: string }>>([]);

  // Calculate order total
  const orderTotal = useMemo(() => {
    if (!order) return 0;
    return order.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  }, [order]);

  if (!order) return null;

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    
    setSentMessages(prev => [...prev, { text: chatMessage, time: timeStr }]);
    setChatMessage('');
  };

  return (
    <div className="w-full lg:w-[420px] h-full flex flex-col bg-white dark:bg-[#111b21] border-s border-[#e9edef] dark:border-[#222d34] z-20 flex-shrink-0 shadow-xl" id="order-details-sidebar">
      {/* 1. Drawer Header */}
      <header className="h-[60px] bg-[#f0f2f5] dark:bg-[#202c33] px-4 flex items-center gap-4 border-b border-[#e9edef] dark:border-[#222d34] flex-shrink-0 select-none">
        <button 
          onClick={onClose}
          className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-[#aebac1] transition cursor-pointer"
          title="סגור פרטים"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-[#e9edef]">פרטי הזמנה ומסמכי לקוח</h3>
      </header>

      {/* Drawer Body Scroll */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 text-start">
        
        {/* 2. Brand Identity Card */}
        <section className="bg-[#f0f2f5] dark:bg-[#202c33] p-4 rounded-xl flex flex-col items-center text-center relative overflow-hidden shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#00a884] flex items-center justify-center text-white text-3xl font-black mb-3 select-none shadow-md">
            💼
          </div>
          <h2 className="text-base font-bold text-gray-900 dark:text-[#e9edef] truncate max-w-full">
            {order.clientName}
          </h2>
          <span className="text-xs text-[#00a884] font-bold mt-1 bg-[#e0f6f0] dark:bg-[#005c4b]/30 px-3 py-1 rounded-full border border-[#00a884]/20">
            הזמנה #{order.id}
          </span>
          <span className="text-[11px] text-gray-500 dark:text-[#8696a0] mt-2 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            התקבלה בשעה {order.time}
          </span>
        </section>

        {/* 3. Interactive Status Upgrader */}
        <section className="border-b border-[#f0f2f5] dark:border-[#222d34] pb-4">
          <h4 className="text-xs font-bold text-gray-400 dark:text-[#8696a0] tracking-wide uppercase mb-2">ניהול סטטוס הזמנה (מנהל)</h4>
          <div className="flex items-center gap-3">
            <select
              value={order.status}
              onChange={(e) => onStatusChange(order.id, e.target.value as any)}
              className="text-xs w-full bg-[#f0f2f5] dark:bg-[#202c33] text-gray-800 dark:text-[#e9edef] border border-gray-300 dark:border-[#374248] rounded-lg p-2.5 outline-none font-sans font-bold cursor-pointer"
            >
              <option value="נקלט בהצלחה">🟢 נקלט בהצלחה</option>
              <option value="בטיפול">🟡 בטיפול</option>
              <option value="נשלח">🔵 נשלח ללקוח</option>
              <option value="בוטל">🔴 בוטל</option>
            </select>
          </div>
        </section>

        {/* 4. Ship Destination & Map indicator */}
        <section className="border-b border-[#f0f2f5] dark:border-[#222d34] pb-4">
          <h4 className="text-xs font-bold text-gray-400 dark:text-[#8696a0] tracking-wide uppercase mb-2">פרטי משלוח ויעד</h4>
          
          <div className="flex gap-2 items-start bg-gray-50 dark:bg-[#202c33]/30 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
            <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
            <div className="flex flex-col text-start">
              <span className="text-xs font-semibold text-gray-700 dark:text-[#e9edef]">מחסן מוצא: {order.warehouse}</span>
              <span className="text-xs text-gray-500 dark:text-[#8696a0] mt-1 leading-normal">{order.address}</span>
            </div>
          </div>
        </section>

        {/* 5. Custom Invoice Receipt (Item list) */}
        <section className="border-b border-[#f0f2f5] dark:border-[#222d34] pb-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-bold text-gray-400 dark:text-[#8696a0] tracking-wide uppercase">פרטי חשבונית ומוצרים</h4>
            <span className="text-[11px] text-gray-500 bg-gray-100 dark:bg-[#202c33] px-2 py-0.5 rounded font-mono font-medium">SBN-COMAX</span>
          </div>

          <div className="bg-gray-50 dark:bg-[#202c33]/20 rounded-lg p-3 border border-gray-100 dark:border-gray-800 flex flex-col gap-2.5">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-xs border-b border-gray-200/50 dark:border-gray-800 pb-2 last:border-none last:pb-0">
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-800 dark:text-[#e9edef]">{item.name}</span>
                  <span className="text-[10px] text-gray-500 dark:text-[#8696a0] mt-0.5">כמות: {item.qty} • מחיר יחידה: ₪{item.price.toFixed(2)}</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-[#e9edef]">₪{(item.qty * item.price).toFixed(2)}</span>
              </div>
            ))}

            {/* Total Block */}
            <div className="flex justify-between items-center pt-2.5 border-t border-dashed border-gray-300 dark:border-gray-700 mt-1">
              <span className="text-xs font-bold text-gray-700 dark:text-[#8696a0]">סה"כ לתשלום (כולל מע"מ):</span>
              <span className="text-sm font-black text-[#00a884] dark:text-[#00a884]">₪{orderTotal.toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* 6. Simulating Customer Chat Message updates (WA Integration visual) */}
        <section className="flex flex-col flex-1 min-h-[220px]">
          <h4 className="text-xs font-bold text-gray-400 dark:text-[#8696a0] tracking-wide uppercase mb-2">שלח עדכון WhatsApp ללקוח</h4>

          {/* Messages Stream screen */}
          <div className="flex-1 bg-[#efeae2] dark:bg-[#0b141a] rounded-lg p-3 relative flex flex-col gap-2 min-h-[140px] max-h-[200px] overflow-y-auto border border-gray-200 dark:border-gray-800">
            {/* Doodle background inside map */}
            <div 
              className="absolute inset-0 opacity-[0.05] pointer-events-none" 
              style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: '150px' }}
            />
            
            {/* Auto System initial text bubble */}
            <div className="bg-white dark:bg-[#202c33] rounded-lg p-2 text-xs shadow-sm max-w-[85%] self-start relative z-10 border border-gray-100 dark:border-transparent">
              <p className="text-gray-800 dark:text-[#e9edef]">שלום, ההזמנה שלך שמספרה <b>#{order.id}</b> התקבלה במחסני קומאקס והועברה לסטטוס <b>"{order.status}"</b>.</p>
              <span className="text-[9px] text-gray-400 dark:text-[#8696a0] block text-left mt-1">{order.time}</span>
            </div>

            {/* User sent custom message bubbles */}
            {sentMessages.map((msg, idx) => (
              <div 
                key={idx}
                className="bg-[#d9fdd3] dark:bg-[#005c4b] rounded-lg p-2 text-xs shadow-sm max-w-[85%] self-end relative z-10 text-right"
              >
                <p className="text-gray-800 dark:text-[#e9edef]">{msg.text}</p>
                <span className="text-[9px] text-gray-500 dark:text-[#b1eec1] flex items-center justify-end gap-1 mt-1">
                  {msg.time}
                  <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] dark:text-[#53bdeb]" />
                </span>
              </div>
            ))}
          </div>

          {/* Form sender */}
          <form onSubmit={handleSendMessage} className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="כתוב הודעת עדכון ללקוח..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="flex-1 text-xs bg-gray-100 dark:bg-[#202c33] text-gray-800 dark:text-[#e9edef] rounded-lg px-3 py-2 outline-none border border-gray-200 dark:border-transparent"
            />
            <button
              type="submit"
              disabled={!chatMessage.trim()}
              className={`p-2 rounded-lg text-white transition cursor-pointer flex items-center justify-center ${
                chatMessage.trim() ? 'bg-[#00a884] hover:bg-[#008f72]' : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
              title="שלח הודעה"
            >
              <Send className="w-4 h-4 transform rotate-180" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
