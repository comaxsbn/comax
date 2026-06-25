export interface ProductItem {
  name: string;
  qty: number;
  price: number;
}

export interface ComaxOrder {
  id: number;
  clientName: string;
  warehouse: string;
  address: string;
  status: 'נקלט בהצלחה' | 'בטיפול' | 'נשלח' | 'בוטל';
  time: string;
  items: ProductItem[];
}

export interface ChatMessage {
  id: number;
  senderName: string;
  text: string;
  time: string;
  isMe: boolean;
}

export interface ChatGroup {
  id: number;
  name: string;
  avatarUrl: string;
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  isSystem: boolean;
  messages: ChatMessage[];
}
