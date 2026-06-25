import { ComaxOrder, ChatGroup } from './types';

export const CLIENTS = [
  "שופרסל דיל ירושלים",
  "רשת חצי חינם חולון",
  "יוחננוף אשדוד",
  "מינימרקט המושבה",
  "סופרמרקט הנשיא חיפה",
  "ויקטורי סניף באר שבע",
  "מעדניית גורמה תל אביב",
  "צרכניית אילת",
  "רשת דור אלון קבוצה",
  "מכולת פינתית אשקלון",
  "יינות ביתן פתח תקווה"
];

export const WAREHOUSES = [
  "מחסן מרכזי",
  "מחסן דרום",
  "מחסן צפון",
  "מחסן קירור",
  "מחסן שפלה"
];

export const ADDRESSES = [
  "דרך יפו 100, ירושלים",
  "המרכבה 12, חולון",
  "האורגים 4, אשדוד",
  "שדרות הנשיא 45, חיפה",
  "דרך חברון 8, באר שבע",
  "אבן גבירול 102, תל אביב",
  "העבודה 2, אילת",
  "ברקת 15, פתח תקווה",
  "דרך הים 30, אשקלון",
  "ז'בוטינסקי 120, רמת גן"
];

export const STATUSES = ["נקלט בהצלחה", "בטיפול", "נשלח", "בוטל"] as const;

export const PRODUCTS = [
  { name: 'קמח חיטה לבן 1 ק"ג קומאקס', price: 6.90 },
  { name: 'שמן קנולה מזוכך 1 ליטר', price: 11.90 },
  { name: 'סוכר לבן 1 ק"ג', price: 4.50 },
  { name: 'אורז יסמין פרימיום 1 ק"ג', price: 13.90 },
  { name: 'פסטה פניני אסם 500 גרם', price: 5.20 },
  { name: 'חלב תנובה 3% יתיר 1 ליטר', price: 6.40 },
  { name: 'גבינה צהובה עמק פרוס 200 גרם', price: 15.90 },
  { name: 'קפה נמס עלית 200 גרם', price: 18.90 },
  { name: 'שוקולד פרה חלב עלית 100 גרם', price: 5.50 }
];

export const INITIAL_ORDERS: ComaxOrder[] = [
  {
    id: 10245,
    clientName: "שופרסל דיל סניף קניון",
    warehouse: "מחסן מרכזי",
    address: "דרך רבין 12, פתח תקווה",
    status: "נשלח",
    time: "09:59",
    items: [
      { name: 'קמח חיטה לבן 1 ק"ג קומאקס', qty: 10, price: 6.90 },
      { name: 'שמן קנולה מזוכך 1 ליטר', qty: 5, price: 11.90 },
      { name: 'סוכר לבן 1 ק"ג', qty: 8, price: 4.50 }
    ]
  },
  {
    id: 10244,
    clientName: "יוחננוף רחובות",
    warehouse: "מחסן דרום",
    address: "דרך המשי 4, רחובות",
    status: "בטיפול",
    time: "09:42",
    items: [
      { name: 'אורז יסמין פרימיום 1 ק"ג', qty: 15, price: 13.90 },
      { name: 'פסטה פניני אסם 500 גרם', qty: 20, price: 5.20 }
    ]
  },
  {
    id: 10243,
    clientName: "מכולת השכונה של משה",
    warehouse: "מחסן מרכזי",
    address: "בן יהודה 85, תל אביב",
    status: "נקלט בהצלחה",
    time: "08:15",
    items: [
      { name: 'חלב תנובה 3% יתיר 1 ליטר', qty: 30, price: 6.40 },
      { name: 'גבינה צהובה עמק פרוס 200 גרם', qty: 10, price: 15.90 }
    ]
  },
  {
    id: 10242,
    clientName: "ויקטורי סניף מודיעין",
    warehouse: "מחסן מרכזי",
    address: "עמק האלה 120, מודיעין",
    status: "בטיפול",
    time: "אתמול 17:30",
    items: [
      { name: 'קפה נמס עלית 200 גרם', qty: 4, price: 18.90 },
      { name: 'שוקולד פרה חלב עלית 100 גרם', qty: 12, price: 5.50 }
    ]
  },
  {
    id: 10241,
    clientName: "טיב טעם נתניה",
    warehouse: "מחסן צפון",
    address: "שדרות גיבורי ישראל 5, נתניה",
    status: "בוטל",
    time: "אתמול 14:10",
    items: [
      { name: 'שמן קנולה מזוכך 1 ליטר', qty: 2, price: 11.90 },
      { name: 'אורז יסמין פרימיום 1 ק"ג', qty: 3, price: 13.90 }
    ]
  },
  {
    id: 10240,
    clientName: "מינימרקט השלום",
    warehouse: "מחסן קירור",
    address: "האורגים 15, אשדוד",
    status: "נקלט בהצלחה",
    time: "אתמול 11:24",
    items: [
      { name: 'גבינה צהובה עמק פרוס 200 גרם', qty: 25, price: 15.90 },
      { name: 'חלב תנובה 3% יתיר 1 ליטר', qty: 50, price: 6.40 }
    ]
  }
];

export const INITIAL_GROUPS: ChatGroup[] = [
  {
    id: 1,
    name: "זרם הזמנות Comax - ראשי",
    avatarUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=100&h=100&q=80",
    lastMessage: "מערכת: מחבר למאגר Firebase וממתין להזמנות...",
    lastTime: "פעיל",
    unreadCount: 0,
    isSystem: true,
    messages: []
  },
  {
    id: 2,
    name: "צוות הפצה ולוגיסטיקה - קומאקס",
    avatarUrl: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=100&h=100&q=80",
    lastMessage: "אני כרגע ברחובות, יוצא להפצה",
    lastTime: "09:42",
    unreadCount: 2,
    isSystem: false,
    messages: [
      { id: 1, senderName: "משה מנהל מחסן", text: "שלום לכולם, נא לשים לב להזמנות דחופות היום!", time: "09:10", isMe: false },
      { id: 2, senderName: "רוני מפקח", text: "האם הזמנה #10244 כבר בטיפול? הלקוח לוחץ לקבל אותה", time: "09:25", isMe: false },
      { id: 3, senderName: "מערכת קומאקס", text: "רוני, כן. עודכן לסטטוס 'בטיפול' ומיועד למחסן דרום.", time: "09:30", isMe: false },
      { id: 4, senderName: "דניאל נהג", text: "מעולה. אני כרגע ברחובות, מעמיס את הציוד ויוצא להפצה.", time: "09:42", isMe: false }
    ]
  },
  {
    id: 3,
    name: "תיאום נהגים ומשלוחים ארצי",
    avatarUrl: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=100&h=100&q=80",
    lastMessage: "מי פנוי למשלוח נוסף בפתח תקווה?",
    lastTime: "08:15",
    unreadCount: 0,
    isSystem: false,
    messages: [
      { id: 1, senderName: "אבי מנהל תנועה", text: "בוקר טוב לכל הנהגים. נא לאשר הגעה למחסנים.", time: "07:30", isMe: false },
      { id: 2, senderName: "אלון נהג ג'", text: "מאשר, יצאתי לכיוון פתח תקווה עם הזמנה #10245", time: "07:55", isMe: false },
      { id: 3, senderName: "אבי מנהל תנועה", text: "מצוין אלון. מי פנוי למשלוח נוסף בפתח תקווה?", time: "08:15", isMe: false }
    ]
  },
  {
    id: 4,
    name: "קבוצת עדכוני מלאי קומאקס",
    avatarUrl: "https://images.unsplash.com/photo-1553413719-87e07497fed4?auto=format&fit=crop&w=100&h=100&q=80",
    lastMessage: "עדכון: שמן קנולה חזר למלאי מלא",
    lastTime: "אתמול",
    unreadCount: 0,
    isSystem: false,
    messages: [
      { id: 1, senderName: "סבטלנה מלאי", text: "היה חסר קצת שמן קנולה במחסן מרכזי, פתרנו את זה.", time: "אתמול 15:30", isMe: false },
      { id: 2, senderName: "גיל רכש", text: "עדכון: שמן קנולה חזר למלאי מלא במחסן המרכזי והדרומי.", time: "אתמול 16:45", isMe: false }
    ]
  },
  {
    id: 5,
    name: "הנהלה וחשבונות Comax SBN",
    avatarUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=100&h=100&q=80",
    lastMessage: "דוחות כספיים נשלחו למייל המורשה",
    lastTime: "שלשום",
    unreadCount: 0,
    isSystem: false,
    messages: [
      { id: 1, senderName: "שרה כספים", text: "בוקר טוב, נא לוודא שכל הזמנה שמסומנת כ'נשלח' מפיקה חשבונית מס אוטומטית.", time: "שלשום 10:15", isMe: false },
      { id: 2, senderName: "מערכת בוט", text: "מאושר. סנכרון Comax SBN פועל כסדרו.", time: "שלשום 10:20", isMe: false }
    ]
  }
];
