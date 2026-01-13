
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Task, Message, ChatGroup, TaskStatus, User, GroupType, MessageType, ALL_TEAM_MEMBERS 
} from './types.ts';
import { 
  Bell, LogOut, Wifi, BellRing, Download 
} from 'lucide-react';
import { dbService, SyncEvent } from './db.ts';
import ChatList from './components/ChatList.tsx';
import TaskManager from './components/TaskManager.tsx';
import ChatWindow from './components/ChatWindow.tsx';
import BottomNav from './components/BottomNav.tsx';
import Login from './components/Login.tsx';

const ARKAN_LOGO = () => (
  <div className="relative w-10 h-10 flex items-center justify-center">
    <div className="absolute w-8 h-8 border-2 border-arkanGold bg-white rotate-45 rounded-sm shadow-sm"></div>
    <div className="relative z-10 text-[10px] font-bold text-black leading-none flex flex-col items-center">
      <span className="mb-[-2px]">ARKAN</span>
      <span className="text-[8px] font-black">أركان</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'chats' | 'tasks' | 'profile'>('chats');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [notifications, setNotifications] = useState<{id: string, text: string}[]>([]);
  const [dbReady, setDbReady] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      alert("لتحميل التطبيق: اضغط على النقاط الثلاث في المتصفح ثم اختر 'Add to Home Screen'");
    }
  };

  const addNotification = useCallback((text: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [{id, text}, ...prev]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 6000);
  }, []);

  const handleSyncEvent = useCallback((event: SyncEvent) => {
    switch (event.type) {
      case 'NEW_MESSAGE':
        setMessages(prev => {
          if (prev.find(m => m.id === event.payload.id)) return prev;
          return [...prev, event.payload];
        });
        setGroups(prev => prev.map(g => g.id === event.payload.groupId ? {...g, lastMessage: event.payload.text} : g));
        if (selectedGroupId !== event.payload.groupId) {
          addNotification(`رسالة جديدة من ${event.payload.senderName}`);
        }
        break;
      case 'NEW_TASK':
        setTasks(prev => {
          if (prev.find(t => t.id === event.payload.id)) return prev;
          return [event.payload, ...prev];
        });
        addNotification(`مهمة جديدة: ${event.payload.title}`);
        break;
      case 'UPDATE_TASK':
        setTasks(prev => prev.map(t => t.id === event.payload.id ? {...t, status: event.payload.status} : t));
        break;
      case 'DELETE_TASK':
        setTasks(prev => prev.filter(t => t.id !== event.payload));
        break;
      case 'NEW_GROUP':
        setGroups(prev => {
          if (prev.find(g => g.id === event.payload.id)) return prev;
          return [...prev, event.payload];
        });
        addNotification(`أضيفت مجموعة: ${event.payload.name}`);
        break;
    }
  }, [selectedGroupId, addNotification]);

  useEffect(() => {
    const startDb = async () => {
      try {
        await dbService.init();
        dbService.setSyncListener(handleSyncEvent);
        const savedUser = localStorage.getItem('arkan_active_user');
        if (savedUser) setCurrentUser(JSON.parse(savedUser));
        const [g, t, m] = await Promise.all([
          dbService.getAll<ChatGroup>('groups'),
          dbService.getAll<Task>('tasks'),
          dbService.getAll<Message>('messages')
        ]);
        if (g.length === 0) {
          const defaultGroup = { id: 'g1', name: 'غرفة العمليات المركزية', type: GroupType.GROUP, memberIds: ALL_TEAM_MEMBERS.map(u => u.id), lastMessage: 'نظام أركان نشط ومؤمن' };
          await dbService.save('groups', defaultGroup, false);
          setGroups([defaultGroup]);
        } else {
          setGroups(g);
        }
        setTasks(t);
        setMessages(m);
        setDbReady(true);
      } catch (err) {
        setDbReady(true);
      }
    };
    startDb();
  }, [handleSyncEvent]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('arkan_active_user', JSON.stringify(user));
    addNotification(`مرحباً بك في أركان يا ${user.name}`);
  };

  const onSend = async (text: string, options: any = {}) => {
    if (!selectedGroupId || !currentUser) return;
    const msg: Message = { id: Date.now().toString(), senderId: currentUser.id, senderName: currentUser.name, text, mediaType: options.type || MessageType.TEXT, mediaUrl: options.url, timestamp: Date.now(), groupId: selectedGroupId };
    setMessages(prev => [...prev, msg]);
    await dbService.save('messages', msg);
    setGroups(prev => prev.map(g => g.id === selectedGroupId ? {...g, lastMessage: text} : g));
  };

  const handleAddTask = async (taskData: any) => {
    const newTask: Task = { ...taskData, id: 't' + Date.now(), status: TaskStatus.PENDING, createdAt: Date.now() };
    setTasks(prev => [newTask, ...prev]);
    await dbService.save('tasks', newTask);
    addNotification(`تم إسناد المهمة بنجاح`);
  };

  const handleUpdateTaskStatus = async (id: string, status: TaskStatus) => {
    const updated = tasks.map(t => t.id === id ? {...t, status} : t);
    setTasks(updated);
    const task = updated.find(x => x.id === id);
    if (task) { 
      await dbService.save('tasks', task, false); 
      await dbService.broadcastUpdate({ type: 'UPDATE_TASK', payload: { id, status } }); 
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    await dbService.delete('tasks', id);
  };

  const handleCreateGroup = async (name: string, type: GroupType, members: string[]) => {
    const newGroup: ChatGroup = { id: 'g' + Date.now(), name, type, memberIds: members, lastMessage: 'قناة تواصل مشفرة جديدة' };
    setGroups(prev => [...prev, newGroup]);
    await dbService.save('groups', newGroup);
    addNotification(`تم إنشاء مجموعة "${name}"`);
  };

  if (!dbReady) return <div className="h-screen flex items-center justify-center bg-black text-arkanGold font-black">جاري مزامنة بيانات أركان...</div>;
  if (!currentUser) return <Login onLogin={handleLogin} />;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden border-x border-black/5" dir="rtl">
      
      <div className="absolute top-16 right-4 z-[60] flex items-center gap-1.5 bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
        <Wifi className="w-3 h-3 text-green-500 animate-pulse" />
        <span className="text-[8px] font-black text-green-600 uppercase">تزامن نشط</span>
      </div>

      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-full max-w-[340px] pointer-events-none space-y-3">
        {notifications.map(n => (
          <div key={n.id} className="bg-black text-arkanGold p-5 rounded-2xl shadow-2xl border-r-8 border-arkanGold animate-fade-in flex items-center gap-4">
            <BellRing className="w-6 h-6 animate-pulse" />
            <p className="text-xs font-black leading-relaxed">{n.text}</p>
          </div>
        ))}
      </div>

      <header className="bg-black text-white p-5 shadow-xl flex justify-between items-center z-10 border-b border-arkanGold/40 shrink-0">
        <div className="flex items-center gap-3">
          <ARKAN_LOGO />
          <div>
            <h1 className="text-xl font-black text-white leading-none">أركان</h1>
            <p className="text-[8px] text-arkanGold font-black uppercase tracking-[0.2em] mt-1">Operational Center</p>
          </div>
        </div>
        <button onClick={() => { if(confirm("تأكيد الخروج الآمن؟")) { localStorage.removeItem('arkan_active_user'); setCurrentUser(null); } }} className="text-white/30 hover:text-white transition">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-hidden relative bg-white">
        {selectedGroupId && activeTab === 'chats' ? (
          <ChatWindow group={groups.find(g => g.id === selectedGroupId)!} messages={messages.filter(m => m.groupId === selectedGroupId)} onBack={() => setSelectedGroupId(null)} onSend={onSend} currentUserId={currentUser.id} />
        ) : activeTab === 'chats' ? (
          <ChatList groups={groups} onSelectGroup={setSelectedGroupId} lastMessages={messages} onAddGroup={handleCreateGroup} />
        ) : activeTab === 'tasks' ? (
          <TaskManager tasks={tasks} onAddTask={handleAddTask} onDeleteTask={handleDeleteTask} onUpdateStatus={handleUpdateTaskStatus} />
        ) : (
          <div className="p-10 flex flex-col items-center justify-center h-full space-y-6 overflow-y-auto">
            <div className="w-44 h-44 border-8 border-arkanGold rotate-45 overflow-hidden shadow-2xl bg-white shrink-0">
              <img src={currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}`} className="-rotate-45 w-full h-full object-cover" />
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-black text-black">{currentUser.name}</h2>
              <p className="text-arkanGold font-black uppercase tracking-widest text-[10px] mt-2 bg-black px-4 py-1 rounded-full inline-block">{currentUser.email}</p>
            </div>
            
            <button 
              onClick={handleInstall}
              className="w-full p-5 bg-arkanGold text-black rounded-[2rem] font-black shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all border-b-4 border-black/20"
            >
              <Download className="w-5 h-5" /> تحميل التطبيق على هاتفك
            </button>

            <div className="grid grid-cols-2 gap-4 w-full">
               <div className="bg-slate-50 p-4 rounded-3xl border border-black/5 text-center">
                 <p className="text-[10px] font-black text-black/40 uppercase mb-1">المهام المنجزة</p>
                 <p className="text-2xl font-black text-black">{tasks.filter(t=>t.status===TaskStatus.COMPLETED).length}</p>
               </div>
               <div className="bg-slate-50 p-4 rounded-3xl border border-black/5 text-center">
                 <p className="text-[10px] font-black text-black/40 uppercase mb-1">المجموعات</p>
                 <p className="text-2xl font-black text-black">{groups.length}</p>
               </div>
            </div>
            <button onClick={() => { if(confirm("تأكيد الخروج الآمن؟")) { localStorage.removeItem('arkan_active_user'); setCurrentUser(null); } }} className="w-full p-5 bg-black text-arkanGold rounded-[2rem] font-black border-b-4 border-arkanGold shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
              <LogOut className="w-5 h-5" /> تسجيل الخروج المشفر
            </button>
          </div>
        )}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
