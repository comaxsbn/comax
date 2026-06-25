import { useState, useRef, useEffect, FormEvent } from 'react';
import { 
  Smile, 
  Paperclip, 
  Mic, 
  Send, 
  Search, 
  MoreVertical, 
  CheckCheck, 
  ChevronLeft,
  X,
  LayoutDashboard
} from 'lucide-react';
import { ChatGroup } from '../types';

interface ChatWindowProps {
  group: ChatGroup;
  onSendMessage: (groupId: number, text: string) => void;
  onBackToSidebar?: () => void; // Mobile view trigger
  onNavigateToTable: () => void; // Link back to Comax table
}

export default function ChatWindow({
  group,
  onSendMessage,
  onBackToSidebar,
  onNavigateToTable
}: ChatWindowProps) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [group.messages]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(group.id, inputText);
    setInputText('');
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#efeae2]/85 dark:bg-[#0b141a]/95 relative overflow-hidden" id="chat-window-panel">
      {/* WhatsApp background doodle pattern */}
      <div 
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.02] pointer-events-none mix-blend-multiply dark:mix-blend-overlay"
        style={{ 
          backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
          backgroundSize: '400px'
        }}
      />

      {/* 1. Chat Window Header */}
      <header className="h-[60px] bg-[#f0f2f5] dark:bg-[#202c33] px-4 flex items-center justify-between border-b border-[#e9edef] dark:border-[#222d34] z-10" id="chat-window-header">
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

          <img
            src={group.avatarUrl}
            alt={group.name}
            className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-800"
            referrerPolicy="no-referrer"
          />

          <div className="flex flex-col text-start">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-[#e9edef] truncate max-w-[200px] sm:max-w-xs">{group.name}</h2>
            <span className="text-[11px] text-gray-500 dark:text-[#8696a0]">אתה, משה, רוני, דניאל ונוספים...</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-gray-600 dark:text-[#aebac1]" dir="ltr">
          <button className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="חפש בצ'אט">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="אפשרויות">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* 2. PERSISTENT SYSTEM CALL-TO-ACTION (Prompting return to orders board) */}
      <section className="bg-emerald-500 text-white px-4 py-2 flex items-center justify-between z-10 shadow-sm border-b border-emerald-600 select-none">
        <span className="text-xs font-bold">💬 אתה נמצא בצ'אט קבוצתי. לעדכון וניהול ההזמנות של קומאקס:</span>
        <button
          onClick={onNavigateToTable}
          className="bg-white hover:bg-gray-100 text-emerald-700 font-bold text-xs px-3 py-1 rounded transition flex items-center gap-1 cursor-pointer shadow-sm"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          מעבר ללוח ההזמנות
        </button>
      </section>

      {/* 3. Messages Chat Stream area */}
      <div className="flex-1 overflow-y-auto p-4 z-10 flex flex-col gap-3 min-h-[250px]">
        
        {/* System Encryption Note */}
        <div className="self-center bg-[#ffeecf] dark:bg-[#182229] border border-[#f2dede]/10 text-[#54656f] dark:text-[#f5c76c] text-[10.5px] px-3 py-1.5 rounded-lg shadow-sm max-w-sm text-center leading-normal">
          🔒 ההודעות והשיחות מוצפנות מקצה לקצה. אף אחד מחוץ לצ'אט זה, כולל קומאקס או מטא, אינו יכול לקרוא או להאזין להן.
        </div>

        {group.messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col rounded-lg p-2.5 max-w-[80%] shadow-sm relative text-start ${
              msg.isMe
                ? 'bg-[#d9fdd3] dark:bg-[#005c4b] self-end rounded-tr-none'
                : 'bg-white dark:bg-[#202c33] self-start rounded-tl-none border border-gray-100 dark:border-transparent'
            }`}
          >
            {/* Sender Name (only for others) */}
            {!msg.isMe && (
              <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 mb-0.5">
                {msg.senderName}
              </span>
            )}
            
            {/* Message Body */}
            <p className="text-xs sm:text-sm text-gray-800 dark:text-[#e9edef] leading-relaxed">
              {msg.text}
            </p>

            {/* Message Time / Read receipt ticks */}
            <span className={`text-[9px] flex items-center justify-end gap-1 mt-1 font-medium ${
              msg.isMe ? 'text-gray-500 dark:text-[#b1eec1]' : 'text-gray-400 dark:text-[#8696a0]'
            }`}>
              {msg.time}
              {msg.isMe && <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] dark:text-[#53bdeb]" />}
            </span>
          </div>
        ))}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 4. Footer Message Input bar */}
      <form onSubmit={handleSend} className="h-[62px] bg-[#f0f2f5] dark:bg-[#202c33] px-4 flex items-center gap-3 border-t border-[#e9edef] dark:border-[#222d34] z-10 flex-shrink-0" id="chat-input-container">
        <div className="flex items-center gap-2 text-[#54656f] dark:text-[#aebac1]">
          <button type="button" className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="אימוג'י">
            <Smile className="w-6 h-6" />
          </button>
          <button type="button" className="p-2 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] rounded-full cursor-pointer" title="צרף קובץ">
            <Paperclip className="w-6 h-6" />
          </button>
        </div>

        {/* Input box */}
        <input
          type="text"
          placeholder="הקלד הודעה..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 bg-white dark:bg-[#2a3942] text-sm text-gray-800 dark:text-[#e9edef] rounded-lg px-4 py-2.5 outline-none border-none placeholder-gray-500 dark:placeholder-[#8696a0]"
        />

        {/* Action button (Send/Microphone) */}
        <div>
          {inputText.trim() ? (
            <button
              type="submit"
              className="p-2.5 bg-[#00a884] hover:bg-[#008f72] text-white rounded-full flex items-center justify-center cursor-pointer transition-colors"
              title="שלח"
            >
              <Send className="w-5 h-5 transform rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              className="p-2.5 hover:bg-[#e1e3e6] dark:hover:bg-[#374248] text-[#54656f] dark:text-[#aebac1] rounded-full cursor-pointer flex items-center justify-center transition-colors"
              title="הקלט הודעה קולית"
            >
              <Mic className="w-6 h-6" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
