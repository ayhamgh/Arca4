
import React, { useState } from 'react';
import { ChatGroup, Message, GroupType, ALL_TEAM_MEMBERS } from '../types';
import { ChevronLeft, Plus, X, Search, CheckCircle2 } from 'lucide-react';

interface ChatListProps {
  groups: ChatGroup[];
  onSelectGroup: (id: string) => void;
  lastMessages: Message[];
  onAddGroup: (name: string, type: GroupType, members: string[]) => void;
}

const ChatList: React.FC<ChatListProps> = ({ groups, onSelectGroup, lastMessages, onAddGroup }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim() && selectedMembers.length > 0) {
      onAddGroup(newGroupName, GroupType.GROUP, selectedMembers);
      setNewGroupName('');
      setSelectedMembers([]);
      setShowAddModal(false);
    }
  };

  const toggleMember = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const filteredMembers = ALL_TEAM_MEMBERS.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-5 flex justify-between items-center border-b border-black/5">
        <div>
          <h2 className="text-[11px] font-black text-black uppercase tracking-[0.2em]">قنوات التواصل</h2>
          <p className="text-[8px] text-green-600 font-bold uppercase mt-0.5 tracking-widest">Team Channels Active</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="w-12 h-12 bg-black text-arkanGold rounded-2xl flex items-center justify-center border-b-4 border-arkanGold shadow-lg active:scale-90 transition-all">
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {groups.map(group => {
          const groupLastMsg = lastMessages.filter(m => m.groupId === group.id).pop();
          return (
            <div key={group.id} onClick={() => onSelectGroup(group.id)} className="flex items-center gap-5 p-6 bg-white rounded-[2.8rem] border border-black/5 hover:border-arkanGold transition-all cursor-pointer shadow-sm group relative overflow-hidden">
              <div className="w-16 h-16 bg-black text-arkanGold rounded-2xl flex items-center justify-center font-black rotate-45 group-hover:rotate-0 transition-all border border-arkanGold/20 shrink-0">
                <span className="-rotate-45 group-hover:rotate-0 transition-all text-2xl">{group.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-black text-base truncate">{group.name}</h3>
                <p className="text-xs text-black/40 truncate font-bold mt-1">
                  {groupLastMsg ? `${groupLastMsg.senderName}: ${groupLastMsg.text}` : group.lastMessage}
                </p>
              </div>
              <ChevronLeft className="text-black/10 group-hover:text-black transition shrink-0" />
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-6 backdrop-blur-lg animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3.5rem] p-8 shadow-2xl relative border-t-8 border-arkanGold animate-in zoom-in-95 duration-300 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <button onClick={() => setShowAddModal(false)} className="absolute top-8 left-8 text-black/20 hover:text-black transition">
               <X className="w-7 h-7" />
            </button>
            
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-black text-black">إنشاء مجموعة</h3>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-black uppercase tracking-widest mr-2">تسمية المجموعة</label>
                <input required autoFocus placeholder="مثال: فريق الاستجابة" value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} className="w-full bg-slate-50 p-5 rounded-2xl border border-black/10 font-black text-black outline-none" />
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center mr-2">
                  <label className="text-[10px] font-black text-black uppercase tracking-widest">إضافة الأعضاء</label>
                  <span className="text-[10px] font-black text-arkanGold bg-black px-2 py-0.5 rounded-full">{selectedMembers.length} مختار</span>
                </div>
                
                <div className="relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                  <input placeholder="بحث عن عضو..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="w-full bg-slate-50 p-3 pr-10 rounded-xl border border-black/5 font-black text-black text-xs outline-none" />
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {filteredMembers.map(user => (
                    <button key={user.id} type="button" onClick={() => toggleMember(user.id)} className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all border ${selectedMembers.includes(user.id) ? 'bg-black text-arkanGold border-black shadow-lg' : 'bg-slate-50 text-black border-black/5'}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-black text-xs border border-black/10">
                          {user.name[0]}
                        </div>
                        <span className="text-xs font-black">{user.name}</span>
                      </div>
                      {selectedMembers.includes(user.id) && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full bg-black text-arkanGold p-6 rounded-3xl font-black text-lg border-b-4 border-arkanGold shadow-xl active:scale-95 transition-all">
                تأكيد وبدء التواصل
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatList;
