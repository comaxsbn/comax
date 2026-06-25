import { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Sparkles, 
  Bell, 
  Play, 
  MessageSquare, 
  MoreVertical, 
  ShieldCheck, 
  Layers, 
  CheckCheck,
  Volume2,
  X
} from 'lucide-react';
import { ChatGroup, ComaxOrder } from '../types';
import { RingtoneType, playRingtone } from '../audio';

interface SidebarProps {
  groups: ChatGroup[];
  activeGroupId: number;
  setActiveGroupId: (id: number) => void;
  selectedRingtone: RingtoneType;
  setSelectedRingtone: (ringtone: RingtoneType) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onSimulateOrder: () => void;
  onGroupClick?: () => void; // Mobile view switch trigger
  latestOrder: ComaxOrder | null;
}

export default function Sidebar({
  groups,
  activeGroupId,
  setActiveGroupId,
  selectedRingtone,
  setSelectedRingtone,
  theme,
  toggleTheme,
  onSimulateOrder,
  onGroupClick,
  latestOrder
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'groups' | 'unread' | 'system'>('all');

  // Filter groups based on search and selected filter tag
  const filteredGroups = groups.filter(g => {
    // Search query
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          g.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // Filters
    if (activeFilter === 'groups') return !g.isSystem;
    if (activeFilter === 'unread') return g.unreadCount > 0;
    if (activeFilter === 'system') return g.isSystem;
    return true;
  });

  return (
    <div className="w-full md:w-[400px] h-full flex flex-col border-e border-[#e9edef] dark:border-[#222d34] bg-white dark:bg-[#111b21] overflow-hidden select-none" id="whatsapp-sidebar">
      {/* 1. Header (User Profile & Actions) */}
      <header className="h-[60px] bg-[#f0f2f5] dark:bg-[#202c33] px-4 flex items-center justify-between flex-row-reverse" id="sidebar-header">
        {/* User avatar and identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80" 
              alt="User profile" 
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#00a884]"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#f0f2f5] dark:border-[#202c33]" />
          </div>
          <div className="flex flex-col text-start">
            <span className="text-sm font-semibold text-gray-800 dark:text-[#e9edef] leading-tight">קומאקס מנהל</span>
            <span className="text-[10px] text-gray-500 dark:text-[#8696a0] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#00a884]" />
              משתמש מורשה SBN
            </span>
          </div>
        </div>

        {/* Sidebar Header Action Icons */}
        <div className="flex items-center gap-2 md:gap-3" dir="ltr">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-[#e1e3e6] dark:hover:bg-[#374248] text-[#54656f] dark:text-[#aebac1] transition-all cursor-pointer"
            title={theme === 'light' ? 'מעבר למצב כהה' : 'מעבר למצב בהיר'}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
          </button>
          <button className="p-2 rounded-full hover:bg-[#e1e3e6] dark:hover:bg-[#374248] text-[#54656f] dark:text-[#aebac1] cursor-pointer" title="קהילות">
            <Layers className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-[#e1e3e6] dark:hover:bg-[#374248] text-[#54656f] dark:text-[#aebac1] cursor-pointer" title="צ'אט חדש">
            <MessageSquare className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-[#e1e3e6] dark:hover:bg-[#374248] text-[#54656f] dark:text-[#aebac1] cursor-pointer" title="תפריט">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* 2. Ringtone Dropdown & Settings Banner (Styled like standard WA blue alert) */}
      <section className="bg-[#53bdeb] dark:bg-[#182229] p-4 flex gap-3 text-start relative overflow-hidden" id="ringtone-banner">
        {/* Subtle decorative ringtone waves */}
        <div className="absolute top-0 left-0 w-24 h-24 bg-[#ffffff]/10 dark:bg-[#00a884]/5 rounded-full -translate-x-12 -translate-y-12 pointer-events-none" />

        <div className="w-10 h-10 rounded-full bg-[#e8f5fd] dark:bg-[#00a884]/20 flex items-center justify-center text-blue-500 dark:text-[#00a884] flex-shrink-0">
          <Bell className="w-5 h-5 animate-pulse" />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-[#e9edef]">צליל התראת הזמנה של קומאקס</h4>
          
          <div className="flex items-center gap-2 mt-1">
            <select
              value={selectedRingtone}
              onChange={(e) => {
                const rt = e.target.value as RingtoneType;
                setSelectedRingtone(rt);
                playRingtone(rt);
              }}
              className="text-xs bg-white dark:bg-[#202c33] text-gray-800 dark:text-[#e9edef] border border-gray-300 dark:border-[#374248] rounded px-2 py-1 outline-none font-sans font-medium cursor-pointer flex-1"
            >
              <option value="whatsapp">🔔 צליל WhatsApp Web</option>
              <option value="beep">⚡ ביפ קצר (Short Beep)</option>
              <option value="sonar">📡 סונאר צוללת (Sonar)</option>
            </select>

            <button
              onClick={() => playRingtone(selectedRingtone)}
              className="p-1 rounded bg-white/50 dark:bg-[#2a3942] hover:bg-white dark:hover:bg-[#374248] text-gray-700 dark:text-[#e9edef] transition cursor-pointer"
              title="שמע צליל לבדיקה"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <span className="text-[11px] text-gray-700 dark:text-[#8696a0] mt-0.5">
            הצליל יופעל אוטומטית בכל פעם שתדמה הזמנה.
          </span>
        </div>
      </section>

      {/* 3. SIMULATOR TRIGGER (Large WhatsApp Premium CTA) */}
      <section className="p-3 bg-white dark:bg-[#111b21] border-b border-[#e9edef] dark:border-[#222d34]" id="simulation-button-container">
        <button
          onClick={onSimulateOrder}
          className="w-full h-11 bg-[#00a884] hover:bg-[#008f72] active:scale-[0.98] text-white font-bold rounded-lg flex items-center justify-center gap-2 text-sm shadow-md transition-all cursor-pointer"
        >
          <Sparkles className="w-5 h-5 animate-bounce" />
          סימולציית הזמנת Comax חדשה
        </button>
      </section>

      {/* 4. Search Bar */}
      <section className="p-2 bg-white dark:bg-[#111b21]" id="sidebar-search">
        <div className="relative flex items-center bg-[#f0f2f5] dark:bg-[#202c33] rounded-lg px-3 py-1.5 gap-3">
          <Search className="w-4 h-4 text-gray-500 dark:text-[#aebac1] flex-shrink-0" />
          <input
            type="text"
            placeholder="חפש או התחל צ'אט חדש..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm text-gray-800 dark:text-[#e9edef] bg-transparent outline-none border-none placeholder-gray-500 dark:placeholder-[#8696a0]"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-gray-500 dark:text-[#aebac1] hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* 5. Filters Row */}
      <section className="px-3 py-1.5 flex gap-2 overflow-x-auto scrollbar-none text-xs" id="sidebar-filters">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium whitespace-nowrap ${
            activeFilter === 'all'
              ? 'bg-[#e0f6f0] text-[#008069] dark:bg-[#005c4b] dark:text-[#e9edef]'
              : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e1e3e6] dark:bg-[#202c33] dark:text-[#aebac1] dark:hover:bg-[#374248]'
          }`}
        >
          הכל
        </button>
        <button
          onClick={() => setActiveFilter('system')}
          className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium whitespace-nowrap ${
            activeFilter === 'system'
              ? 'bg-[#e0f6f0] text-[#008069] dark:bg-[#005c4b] dark:text-[#e9edef]'
              : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e1e3e6] dark:bg-[#202c33] dark:text-[#aebac1] dark:hover:bg-[#374248]'
          }`}
        >
          📊 לוח הזמנות (מערכת)
        </button>
        <button
          onClick={() => setActiveFilter('groups')}
          className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium whitespace-nowrap ${
            activeFilter === 'groups'
              ? 'bg-[#e0f6f0] text-[#008069] dark:bg-[#005c4b] dark:text-[#e9edef]'
              : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e1e3e6] dark:bg-[#202c33] dark:text-[#aebac1] dark:hover:bg-[#374248]'
          }`}
        >
          👥 קבוצות עבודה
        </button>
        <button
          onClick={() => setActiveFilter('unread')}
          className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium whitespace-nowrap ${
            activeFilter === 'unread'
              ? 'bg-[#e0f6f0] text-[#008069] dark:bg-[#005c4b] dark:text-[#e9edef]'
              : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e1e3e6] dark:bg-[#202c33] dark:text-[#aebac1] dark:hover:bg-[#374248]'
          }`}
        >
          📩 לא נקראו
        </button>
      </section>

      {/* 6. Chat Groups List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#f0f2f5] dark:divide-[#222d34]" id="sidebar-chats-list">
        {filteredGroups.length === 0 ? (
          <div className="py-8 px-4 text-center text-gray-500 dark:text-[#8696a0]">
            לא נמצאו צ'אטים או קבוצות תואמים
          </div>
        ) : (
          filteredGroups.map((g) => {
            const isActive = g.id === activeGroupId;
            
            // Format dynamic last message for the main systems chat
            let displayMessage = g.lastMessage;
            let displayTime = g.lastTime;
            if (g.isSystem && latestOrder) {
              displayMessage = `הזמנה חדשה #${latestOrder.id} - ${latestOrder.clientName}`;
              displayTime = latestOrder.time;
            }

            return (
              <div
                key={g.id}
                onClick={() => {
                  setActiveGroupId(g.id);
                  if (onGroupClick) onGroupClick();
                }}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors relative text-start ${
                  isActive 
                    ? 'bg-[#f0f2f5] dark:bg-[#2a3942]' 
                    : 'hover:bg-[#f5f6f6] dark:hover:bg-[#202c33]'
                }`}
              >
                {/* 1. Group avatar with distinct, circular profile picture */}
                <div className="relative flex-shrink-0">
                  <img
                    src={g.avatarUrl}
                    alt={g.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-800"
                    referrerPolicy="no-referrer"
                  />
                  {g.isSystem && (
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#00a884] rounded-full flex items-center justify-center text-[10px] text-white font-bold border-2 border-white dark:border-[#111b21]" title="מערכת רשמית">
                      ✓
                    </span>
                  )}
                </div>

                {/* 2. Group Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-[#e9edef] truncate">
                      {g.name}
                    </h3>
                    <span className={`text-[11px] font-normal ${
                      g.unreadCount > 0 ? 'text-[#00a884] font-semibold' : 'text-gray-500 dark:text-[#8696a0]'
                    }`}>
                      {displayTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-500 dark:text-[#8696a0] truncate flex-1 leading-normal">
                      {g.isSystem ? (
                        <span className="text-[#00a884] dark:text-[#00a884] font-medium flex items-center gap-1">
                          <CheckCheck className="w-3.5 h-3.5 inline" />
                          {displayMessage}
                        </span>
                      ) : (
                        displayMessage
                      )}
                    </p>

                    {/* Unread Badge / Pin Icon */}
                    {g.unreadCount > 0 && !isActive && (
                      <span className="bg-[#00a884] text-white text-[11px] font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                        {g.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
