import { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Bell, 
  X, 
  Check, 
  Layers, 
  Package, 
  UserCheck, 
  LayoutDashboard,
  Smartphone
} from 'lucide-react';
import { ComaxOrder, ChatGroup, ChatMessage } from './types';
import { 
  CLIENTS, 
  WAREHOUSES, 
  ADDRESSES, 
  STATUSES, 
  PRODUCTS, 
  INITIAL_ORDERS, 
  INITIAL_GROUPS 
} from './data';
import { RingtoneType, playRingtone } from './audio';
import { database } from './firebase';
import { ref, onChildAdded, onChildChanged, get, set, update } from 'firebase/database';

// Subcomponents
import Sidebar from './components/Sidebar';
import OrdersTable from './components/OrdersTable';
import OrderDetails from './components/OrderDetails';
import ChatWindow from './components/ChatWindow';

interface ToastAlert {
  id: number;
  message: string;
  orderId?: number;
  time: string;
}

export default function App() {
  // 1. Core Persistent States
  const [orders, setOrders] = useState<ComaxOrder[]>(() => {
    const saved = localStorage.getItem('comax_wa_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const unique: ComaxOrder[] = [];
          const seen = new Set<number>();
          for (const o of parsed) {
            if (o && typeof o.id === 'number' && !seen.has(o.id)) {
              // Filter out dummy orders (10240 to 10245)
              if (o.id >= 10240 && o.id <= 10245) {
                continue;
              }
              seen.add(o.id);
              unique.push(o);
            }
          }
          return unique;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const [groups, setGroups] = useState<ChatGroup[]>(() => {
    const saved = localStorage.getItem('comax_wa_groups');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    localStorage.setItem('comax_wa_groups', JSON.stringify(INITIAL_GROUPS));
    return INITIAL_GROUPS;
  });

  const [selectedRingtone, setSelectedRingtone] = useState<RingtoneType>(() => {
    const saved = localStorage.getItem('comax_wa_ringtone');
    if (saved && ['whatsapp', 'beep', 'sonar'].includes(saved)) {
      return saved as RingtoneType;
    }
    return 'whatsapp';
  });
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('comax_wa_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // 2. UI / Layout States
  const [activeGroupId, setActiveGroupId] = useState<number>(1);
  const [selectedOrder, setSelectedOrder] = useState<ComaxOrder | null>(null);
  const [highlightedOrderId, setHighlightedOrderId] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<'sidebar' | 'main'>('sidebar');
  const [toasts, setToasts] = useState<ToastAlert[]>([]);

  // 4. Handle Theme switching
  useEffect(() => {
    localStorage.setItem('comax_wa_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Keep selected ringtone in a ref so the Firebase listener doesn't need to rebuild/resubscribe on change
  const ringtoneRef = useRef<RingtoneType>(selectedRingtone);
  useEffect(() => {
    ringtoneRef.current = selectedRingtone;
  }, [selectedRingtone]);

  // Sync state with Firebase Realtime Database
  useEffect(() => {
    const comaxOrdersRef = ref(database, 'comax_orders');

    // 1. Fetch initial orders snapshot first
    get(comaxOrdersRef).then((snapshot) => {
      const initialKeys = new Set<string>();
      const initialOrdersList: ComaxOrder[] = [];

      if (snapshot.exists()) {
        snapshot.forEach((child) => {
          const key = child.key;
          if (key) {
            const childData = child.val();
            const orderId = childData.id ? Number(childData.id) : Number(key);
            
            // Filter out and remove dummy data from database
            if (orderId >= 10240 && orderId <= 10245) {
              set(ref(database, `comax_orders/${key}`), null);
              return;
            }

            initialKeys.add(key);
            initialOrdersList.push({
              id: orderId,
              clientName: childData.clientName || 'לקוח לא ידוע',
              warehouse: childData.warehouse || 'מחסן כללי',
              address: childData.address || '',
              status: childData.status || 'נקלט בהצלחה',
              time: childData.time || new Date().toTimeString().slice(0, 5),
              items: Array.isArray(childData.items) ? childData.items : []
            });
          }
        });
      }

      // Sort desc by id so newest is at the top
      initialOrdersList.sort((a, b) => b.id - a.id);

      // Deduplicate to avoid duplicate React keys
      const uniqueOrdersList: ComaxOrder[] = [];
      const seenIds = new Set<number>();
      for (const order of initialOrdersList) {
        if (!seenIds.has(order.id)) {
          seenIds.add(order.id);
          uniqueOrdersList.push(order);
        }
      }

      setOrders(uniqueOrdersList);
      localStorage.setItem('comax_wa_orders', JSON.stringify(uniqueOrdersList));

      // 2. Start listening for real-time additions (including new ones)
      const unsubscribeAdded = onChildAdded(comaxOrdersRef, (childSnapshot) => {
        const key = childSnapshot.key;
        if (!key) return;

        // Ignore dummy orders
        const childData = childSnapshot.val();
        const orderId = childData && childData.id ? Number(childData.id) : Number(key);
        if (orderId >= 10240 && orderId <= 10245) {
          return;
        }

        // Check if this key was already loaded in the initial set
        const isNew = !initialKeys.has(key);

        const incomingOrder: ComaxOrder = {
          id: orderId,
          clientName: childData.clientName || 'לקוח לא ידוע',
          warehouse: childData.warehouse || 'מחסן כללי',
          address: childData.address || '',
          status: childData.status || 'נקלט בהצלחה',
          time: childData.time || new Date().toTimeString().slice(0, 5),
          items: Array.isArray(childData.items) ? childData.items : []
        };

        if (isNew) {
          // It's a brand new live order!
          // Add it to our initialKeys set so we don't trigger it again
          initialKeys.add(key);

          // Update orders state: prepend the new order
          setOrders(prevOrders => {
            const filtered = prevOrders.filter(o => o.id !== incomingOrder.id);
            const updated = [incomingOrder, ...filtered];
            localStorage.setItem('comax_wa_orders', JSON.stringify(updated));
            return updated;
          });

          // Play Sound
          playRingtone(ringtoneRef.current);

          // Highlight the row
          setHighlightedOrderId(incomingOrder.id);
          setTimeout(() => {
            setHighlightedOrderId(null);
          }, 4000);

          // Update Sidebar System Chat Preview
          setGroups(prevGroups => {
            const updatedGroups = prevGroups.map(g => {
              if (g.isSystem) {
                return {
                  ...g,
                  lastMessage: `הזמנה חדשה #${incomingOrder.id} - ${incomingOrder.clientName}`,
                  lastTime: incomingOrder.time
                };
              }
              return g;
            });
            localStorage.setItem('comax_wa_groups', JSON.stringify(updatedGroups));
            return updatedGroups;
          });

          // Trigger Toast Alert
          const newToast: ToastAlert = {
            id: Date.now() + Math.floor(Math.random() * 100000),
            message: `הזמנה חדשה #${incomingOrder.id} התקבלה מ-${incomingOrder.clientName}!`,
            orderId: incomingOrder.id,
            time: incomingOrder.time
          };
          setToasts(prev => [newToast, ...prev].slice(0, 4));
        }
      });

      // 3. Listen for changes to order status (Child Changed)
      const unsubscribeChanged = onChildChanged(comaxOrdersRef, (childSnapshot) => {
        const key = childSnapshot.key;
        if (!key) return;
        const childData = childSnapshot.val();
        const updatedOrder: ComaxOrder = {
          id: childData.id ? Number(childData.id) : Number(key),
          clientName: childData.clientName || 'לקוח לא ידוע',
          warehouse: childData.warehouse || 'מחסן כללי',
          address: childData.address || '',
          status: childData.status || 'נקלט בהצלחה',
          time: childData.time || new Date().toTimeString().slice(0, 5),
          items: Array.isArray(childData.items) ? childData.items : []
        };

        // Update local state
        setOrders(prevOrders => {
          const updated = prevOrders.map(o => o.id === updatedOrder.id ? updatedOrder : o);
          localStorage.setItem('comax_wa_orders', JSON.stringify(updated));
          return updated;
        });

        // If the selected order is this one, update the active details view
        setSelectedOrder(prev => {
          if (prev && prev.id === updatedOrder.id) {
            return updatedOrder;
          }
          return prev;
        });

        // Trigger toast notification of status update
        const newToast: ToastAlert = {
          id: Date.now() + Math.floor(Math.random() * 100000),
          message: `הזמנה #${updatedOrder.id} עודכנה לסטטוס "${updatedOrder.status}"`,
          orderId: updatedOrder.id,
          time: updatedOrder.time
        };
        setToasts(prev => [newToast, ...prev].slice(0, 4));
      });

      return () => {
        unsubscribeAdded();
        unsubscribeChanged();
      };
    }).catch((err) => {
      console.error("Firebase connection error:", err);
    });
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleRingtoneChange = (rt: RingtoneType) => {
    setSelectedRingtone(rt);
    localStorage.setItem('comax_wa_ringtone', rt);
  };

  // 5. Active Chat group context
  const activeGroup = useMemo(() => {
    return groups.find(g => g.id === activeGroupId) || groups[0];
  }, [groups, activeGroupId]);

  // Compute latest simulated order for sidebar preview trigger
  const latestOrder = useMemo(() => {
    if (orders.length === 0) return null;
    return orders[0];
  }, [orders]);

  // 6. ORDER SIMULATOR CORE
  const handleSimulateNewOrder = () => {
    // Select random client, warehouse, address, and status
    const clientName = CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
    const warehouse = WAREHOUSES[Math.floor(Math.random() * WAREHOUSES.length)];
    const address = ADDRESSES[Math.floor(Math.random() * ADDRESSES.length)];
    // Weighted selection of status: 60% Received, 25% Processing, 10% Shipped, 5% Cancelled
    const rand = Math.random();
    let status: ComaxOrder['status'] = 'נקלט בהצלחה';
    if (rand > 0.95) status = 'בוטל';
    else if (rand > 0.85) status = 'נשלח';
    else if (rand > 0.6) status = 'בטיפול';

    // Generate random order invoice items
    const numItems = Math.floor(Math.random() * 3) + 2; // 2-4 items
    const items = [];
    const selectedIndices = new Set<number>();
    while (selectedIndices.size < numItems) {
      selectedIndices.add(Math.floor(Math.random() * PRODUCTS.length));
    }
    selectedIndices.forEach((idx) => {
      items.push({
        name: PRODUCTS[idx].name,
        qty: Math.floor(Math.random() * 15) + 1,
        price: PRODUCTS[idx].price
      });
    });

    // Compute order ID (Incremental)
    const nextId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 10246;

    // Get current time string
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);

    const newOrder: ComaxOrder = {
      id: nextId,
      clientName,
      warehouse,
      address,
      status,
      time: timeStr,
      items
    };

    // Save to Firebase Realtime Database
    set(ref(database, `comax_orders/${newOrder.id}`), newOrder)
      .catch((err) => console.error("Error writing simulated order to Firebase:", err));
  };

  // 7. ORDER STATUS UPDATER (From drawer controls)
  const handleOrderStatusChange = (orderId: number, newStatus: ComaxOrder['status']) => {
    // Update order status in Firebase Realtime Database
    update(ref(database, `comax_orders/${orderId}`), { status: newStatus })
      .catch((err) => console.error("Error updating order status in Firebase:", err));
  };

  // 8. SEND MESSAGES IN GROUP CHATS
  const handleSendChatMessage = (groupId: number, text: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);

    const updatedGroups = groups.map(g => {
      if (g.id === groupId) {
        const newMessage: ChatMessage = {
          id: Date.now() + Math.floor(Math.random() * 100000),
          senderName: "אתה",
          text: text,
          time: timeStr,
          isMe: true
        };
        return {
          ...g,
          lastMessage: text,
          lastTime: timeStr,
          messages: [...g.messages, newMessage]
        };
      }
      return g;
    });

    setGroups(updatedGroups);
    localStorage.setItem('comax_wa_groups', JSON.stringify(updatedGroups));
  };

  // Dismiss Toast helper
  const handleDismissToast = (toastId: number) => {
    setToasts(prev => prev.filter(t => t.id !== toastId));
  };

  // Toast Click: open order details
  const handleToastClick = (orderId?: number) => {
    if (!orderId) return;
    const target = orders.find(o => o.id === orderId);
    if (target) {
      // Force return to Comax Table group and show details drawer
      setActiveGroupId(1); 
      setSelectedOrder(target);
      setMobileView('main');
    }
  };

  return (
    <div className="w-screen h-screen bg-[#eae6df] dark:bg-[#0a1014] flex items-center justify-center overflow-hidden font-sans p-0 md:p-4 select-none transition-colors duration-300" id="wa-outer-container">
      {/* Visual background brand strip like real WhatsApp Web (Green header strip) */}
      <div className="absolute top-0 left-0 w-full h-[127px] bg-[#00a884] dark:bg-[#00a884]/20 -z-10 pointer-events-none" />

      {/* Main Workspace Frame */}
      <div className="w-full h-full max-w-[1600px] max-h-[950px] bg-[#f0f2f5] dark:bg-[#111b21] shadow-2xl flex relative overflow-hidden md:rounded-lg border border-gray-300/35 dark:border-gray-800/20" dir="rtl" id="whatsapp-workspace">
        
        {/* --- PORTRAIT RESPONSIVE FLUID VIEWPORTS --- */}
        <AnimatePresence mode="wait">
          {/* A. Sidebar Left Panel */}
          {(mobileView === 'sidebar' || window.innerWidth >= 768) && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`h-full flex-shrink-0 flex ${
                mobileView === 'sidebar' ? 'w-full' : 'w-[400px]'
              } md:block`}
            >
              <Sidebar
                groups={groups}
                activeGroupId={activeGroupId}
                setActiveGroupId={(id) => {
                  setActiveGroupId(id);
                  setMobileView('main'); // auto focus details on mobile
                }}
                selectedRingtone={selectedRingtone}
                setSelectedRingtone={handleRingtoneChange}
                theme={theme}
                toggleTheme={toggleTheme}
                onSimulateOrder={handleSimulateNewOrder}
                latestOrder={latestOrder}
              />
            </motion.div>
          )}

          {/* B. Main Area Viewports (Table or Group chat) */}
          {(mobileView === 'main' || window.innerWidth >= 768) && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-1 h-full flex overflow-hidden bg-[#efeae2] dark:bg-[#0b141a]"
            >
              {activeGroup.isSystem ? (
                // 1. SYSTEM COMAX CHAT: displays Comax Orders Data Table
                <OrdersTable
                  orders={orders}
                  onOrderClick={(order) => {
                    setSelectedOrder(order);
                  }}
                  selectedOrder={selectedOrder}
                  highlightedOrderId={highlightedOrderId}
                  selectedRingtone={selectedRingtone}
                  onBackToSidebar={() => setMobileView('sidebar')}
                />
              ) : (
                // 2. CONVERSATIONAL LOGISTICS GROUP: standard WhatsApp conversations
                <ChatWindow
                  group={activeGroup}
                  onSendMessage={handleSendChatMessage}
                  onBackToSidebar={() => setMobileView('sidebar')}
                  onNavigateToTable={() => {
                    setActiveGroupId(1); // Set system order channel
                  }}
                />
              )}

              {/* 3. Right Slide out detail drawer */}
              <AnimatePresence>
                {selectedOrder && (
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="absolute md:static top-0 right-0 h-full z-30 flex-shrink-0"
                  >
                    <OrderDetails
                      order={selectedOrder}
                      onClose={() => setSelectedOrder(null)}
                      onStatusChange={handleOrderStatusChange}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* --- IN-APP DESKTOP-NOTIFICATION TOAST POPUP WINDOWS --- */}
      <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none" id="desktop-toasts-portal">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ type: 'spring', damping: 20 }}
              onClick={() => {
                handleToastClick(toast.orderId);
                handleDismissToast(toast.id);
              }}
              className="bg-white dark:bg-[#202c33] text-gray-900 dark:text-[#e9edef] rounded-lg shadow-2xl p-4 border-r-4 border-r-[#00a884] flex items-start gap-3 pointer-events-auto cursor-pointer border border-gray-200/50 dark:border-gray-800 relative group overflow-hidden"
            >
              {/* Little soundwave background */}
              <div className="absolute top-0 right-0 w-2 h-full bg-[#00a884] opacity-80" />

              <div className="w-10 h-10 rounded-full bg-[#e0f6f0] dark:bg-[#005c4b]/30 flex items-center justify-center text-[#00a884] flex-shrink-0 font-bold select-none text-lg">
                📦
              </div>

              <div className="flex-1 min-w-0 flex flex-col text-start">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold text-gray-500 dark:text-[#8696a0] flex items-center gap-1">
                    <Bell className="w-3 h-3 text-[#00a884]" />
                    התראת מערכת Comax
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">{toast.time}</span>
                </div>
                
                <p className="text-xs font-semibold text-gray-800 dark:text-[#e9edef] leading-normal truncate-2-lines">
                  {toast.message}
                </p>

                <span className="text-[10px] text-[#00a884] font-bold mt-1 group-hover:underline flex items-center gap-1 select-none">
                  לחץ כאן לצפייה וניהול ➔
                </span>
              </div>

              {/* Close button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDismissToast(toast.id);
                }}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition cursor-pointer self-start"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
