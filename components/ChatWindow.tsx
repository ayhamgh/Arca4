
import React, { useState, useRef, useEffect } from 'react';
import { ChatGroup, Message, MessageType } from '../types';
import { 
  ArrowRight, Send, Image as ImageIcon, Video, Bell, Search, 
  Paperclip, Camera, MapPin, Mic
} from 'lucide-react';

interface ChatWindowProps {
  group: ChatGroup;
  messages: Message[];
  onBack: () => void;
  onSend: (text: string, options?: { type?: MessageType, url?: string, location?: any }) => void;
  currentUserId: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ group, messages, onBack, onSend, currentUserId }) => {
  const [inputText, setInputText] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim()) {
      onSend(inputText);
      setInputText('');
    }
  };

  const handleCaptureImage = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // في التطبيق الرسمي، نفتح واجهة كاميرا. هنا سنحاكي الالتقاط لغرض العرض التقني
      // ولكن الكود يستدعي الأذونات الحقيقية.
      const track = stream.getVideoTracks()[0];
      const imageCapture = new (window as any).ImageCapture(track);
      const blob = await imageCapture.takePhoto();
      const reader = new FileReader();
      reader.onloadend = () => {
        onSend("تم إرسال صورة ملتقطة", { type: MessageType.IMAGE, url: reader.result as string });
      };
      reader.readAsDataURL(blob);
      stream.getTracks().forEach(t => t.stop());
    } catch (err) {
      alert("يرجى منح إذن الكاميرا في إعدادات الهاتف");
    }
  };

  const handleShareLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      onSend(`موقعي الحالي: ${latitude}, ${longitude}`, { 
        type: MessageType.LOCATION, 
        location: { lat: latitude, lng: longitude } 
      });
    }, () => alert("فشل تحديد الموقع"));
  };

  const filteredMessages = messages.filter(m => 
    m.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white absolute inset-0 z-20">
      <div className="bg-white p-4 flex flex-col shadow-md border-b z-30 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 bg-slate-50 rounded-full">
              <ArrowRight className="w-6 h-6 text-black" />
            </button>
            <div className={`w-11 h-11 bg-black text-arkanGold flex items-center justify-center font-black border-2 border-arkanGold ${group.type === 'PRIVATE' ? 'rounded-full' : 'rounded-2xl rotate-45'}`}>
              <span className={group.type === 'PRIVATE' ? '' : '-rotate-45'}>{group.name[0]}</span>
            </div>
            <div>
              <h3 className="font-black text-black text-sm leading-none">{group.name}</h3>
              <p className="text-[8px] text-green-600 font-black uppercase mt-1 tracking-widest">تشفير عسكري نشط</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => setShowSearch(!showSearch)} className="p-2 text-black/20 hover:text-black transition">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
        {showSearch && (
          <input autoFocus placeholder="بحث في السجلات..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="mt-3 bg-slate-50 p-3 rounded-xl text-xs font-black border border-black/5 outline-none" />
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50 custom-scrollbar">
        {filteredMessages.map(msg => (
          <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? 'justify-start' : 'justify-end'}`}>
            <div className={`p-4 rounded-[2.2rem] max-w-[85%] shadow-sm ${msg.senderId === currentUserId ? 'bg-black text-white rounded-tr-none border-l-4 border-arkanGold' : 'bg-white text-black border border-black/5 rounded-tl-none'}`}>
              <p className={`text-[9px] font-black mb-1 tracking-widest uppercase ${msg.senderId === currentUserId ? 'text-arkanGold' : 'text-black/40'}`}>{msg.senderName}</p>
              
              {msg.mediaType === MessageType.IMAGE && msg.mediaUrl && (
                <img src={msg.mediaUrl} className="rounded-2xl mb-2 w-full object-cover max-h-60" alt="sent" />
              )}
              
              {msg.mediaType === MessageType.LOCATION && (
                <div className="bg-blue-500/10 p-3 rounded-2xl mb-2 flex items-center gap-2 border border-blue-500/20">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <span className="text-[10px] font-black text-blue-600">تمت مشاركة إحداثيات الموقع</span>
                </div>
              )}

              <p className="text-sm font-black leading-relaxed">{msg.text}</p>
              <p className="text-[7px] font-black mt-2 opacity-30 text-left">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white border-t shadow-xl pb-8">
        <div className="flex gap-2 mb-3 overflow-x-auto py-1 no-scrollbar">
          <button onClick={handleCaptureImage} className="shrink-0 flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-[10px] font-black text-black border border-black/5 active:scale-95 transition">
            <Camera className="w-3.5 h-3.5" /> كاميرا الميدان
          </button>
          <button onClick={handleShareLocation} className="shrink-0 flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-[10px] font-black text-black border border-black/5 active:scale-95 transition">
            <MapPin className="w-3.5 h-3.5" /> إرسال الموقع
          </button>
          <button className="shrink-0 flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-[10px] font-black text-black border border-black/5 active:scale-95 transition">
            <Mic className="w-3.5 h-3.5" /> بصمة صوتية
          </button>
        </div>
        <div className="flex gap-3">
          <div className="flex-1 bg-slate-100 rounded-[2rem] flex items-center px-4 border border-black/5">
            <input value={inputText} onChange={e=>setInputText(e.target.value)} placeholder="أدخل البيانات..." className="w-full bg-transparent py-4 outline-none font-black text-black text-xs" onKeyDown={e=>e.key==='Enter' && handleSend()} />
            <Paperclip className="w-4 h-4 text-black/20" />
          </div>
          <button onClick={handleSend} className="bg-black text-arkanGold p-4 rounded-2xl border-b-2 border-arkanGold shadow-lg active:scale-95 transition-all">
            <Send className="rotate-180 w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
