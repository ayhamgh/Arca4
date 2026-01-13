
import React from 'react';
import { MessageSquare, CheckSquare, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'chats' | 'tasks' | 'profile';
  setActiveTab: (tab: 'chats' | 'tasks' | 'profile') => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="bg-white border-t flex justify-around p-3 z-10 shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
      <button 
        onClick={() => setActiveTab('chats')}
        className={`flex flex-col items-center transition-all duration-300 ${activeTab === 'chats' ? 'text-arkanGold scale-110' : 'text-slate-400'}`}
      >
        <MessageSquare className={`w-6 h-6 ${activeTab === 'chats' ? 'fill-arkanGold/10' : ''}`} />
        <span className="text-[10px] font-bold mt-1">المحادثات</span>
      </button>
      <button 
        onClick={() => setActiveTab('tasks')}
        className={`flex flex-col items-center transition-all duration-300 ${activeTab === 'tasks' ? 'text-arkanGold scale-110' : 'text-slate-400'}`}
      >
        <CheckSquare className={`w-6 h-6 ${activeTab === 'tasks' ? 'fill-arkanGold/10' : ''}`} />
        <span className="text-[10px] font-bold mt-1">المهام</span>
      </button>
      <button 
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center transition-all duration-300 ${activeTab === 'profile' ? 'text-arkanGold scale-110' : 'text-slate-400'}`}
      >
        <User className={`w-6 h-6 ${activeTab === 'profile' ? 'fill-arkanGold/10' : ''}`} />
        <span className="text-[10px] font-bold mt-1">حسابي</span>
      </button>
    </nav>
  );
};

export default BottomNav;
