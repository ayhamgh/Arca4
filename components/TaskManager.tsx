
import React, { useState } from 'react';
import { Task, TaskStatus, ALL_TEAM_MEMBERS } from '../types';
import { Plus, Trash2, Calendar, Clock, CheckCircle, AlertCircle, X, Users, UserCheck } from 'lucide-react';

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => void;
  onDeleteTask: (id: string) => void;
  onUpdateStatus: (id: string, status: TaskStatus) => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks, onAddTask, onDeleteTask, onUpdateStatus }) => {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [assignedUsers, setAssignedUsers] = useState<string[]>(['الجميع']);

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pending') return t.status !== TaskStatus.COMPLETED;
    if (filter === 'completed') return t.status === TaskStatus.COMPLETED;
    return true;
  });

  const toggleUserSelection = (userName: string) => {
    if (userName === 'الجميع') {
      setAssignedUsers(['الجميع']);
      return;
    }
    setAssignedUsers(prev => {
      const filtered = prev.filter(u => u !== 'الجميع');
      if (filtered.includes(userName)) {
        const next = filtered.filter(u => u !== userName);
        return next.length === 0 ? ['الجميع'] : next;
      } else {
        return [...filtered, userName];
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && date && time) {
      onAddTask({ 
        title: title.trim(), 
        description: desc.trim(), 
        dueDate: date, 
        dueTime: time, 
        assignedTo: assignedUsers 
      });
      setShowModal(false);
      setTitle(''); setDesc(''); setDate(''); setTime(''); setAssignedUsers(['الجميع']);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 bg-slate-50 overflow-hidden relative">
      <div className="flex justify-between items-center mb-6 px-2">
        <div>
          <h2 className="text-xl font-black text-black">مهام فريق أركان</h2>
          <p className="text-[10px] text-black font-black opacity-60 uppercase tracking-widest">Team Command Control</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-black text-arkanGold w-14 h-14 rounded-[1.5rem] flex items-center justify-center shadow-xl border-b-4 border-arkanGold active:scale-95 transition-all">
          <Plus className="w-7 h-7" />
        </button>
      </div>

      <div className="flex gap-2 mb-6 bg-white p-1 rounded-2xl shadow-sm border border-black/5">
        {(['all', 'pending', 'completed'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all ${filter === f ? 'bg-black text-arkanGold shadow-md' : 'text-black/30 hover:text-black'}`}>
            {f === 'all' ? 'كافة المهام' : f === 'pending' ? 'نشطة' : 'مكتملة'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-24 px-1 custom-scrollbar">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-20 opacity-20">
            <AlertCircle className="w-12 h-12 mb-2 text-black" />
            <p className="font-black text-xs text-black uppercase tracking-[0.2em]">لا يوجد مهام</p>
          </div>
        ) : (
          filteredTasks.sort((a,b) => b.createdAt - a.createdAt).map(task => (
            <div key={task.id} className={`bg-white p-6 rounded-[2.5rem] shadow-sm border-r-[10px] transition-all hover:shadow-md ${task.status === TaskStatus.COMPLETED ? 'border-green-500 opacity-60' : 'border-arkanGold'}`}>
              <div className="flex items-start gap-4">
                <button onClick={() => onUpdateStatus(task.id, task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED)} className="mt-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${task.status === TaskStatus.COMPLETED ? 'bg-green-500 border-green-500' : 'border-black'}`}>
                    {task.status === TaskStatus.COMPLETED && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                </button>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-black text-base mb-1 truncate text-black ${task.status === TaskStatus.COMPLETED ? 'line-through' : ''}`}>
                    {task.title}
                  </h4>
                  {task.description && <p className="text-[11px] text-black mb-3 font-bold opacity-70 leading-relaxed">{task.description}</p>}
                  
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {task.assignedTo.map((user, idx) => (
                      <span key={idx} className="bg-black text-arkanGold px-3 py-1 rounded-lg text-[8px] font-black flex items-center gap-1 border border-arkanGold/20">
                        <UserCheck className="w-2.5 h-2.5" /> {user}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 border-t border-black/5 pt-3">
                    <div className="flex items-center gap-1.5 text-black font-black text-[10px]">
                      <Calendar className="w-3.5 h-3.5" /> {task.dueDate}
                    </div>
                    <div className="flex items-center gap-1.5 text-black font-black text-[10px]">
                      <Clock className="w-3.5 h-3.5" /> {task.dueTime}
                    </div>
                  </div>
                </div>
                <button onClick={() => confirm('حذف المهمة؟') && onDeleteTask(task.id)} className="text-black/10 hover:text-red-500 transition p-1">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl border-t-8 border-arkanGold max-h-[90vh] overflow-y-auto custom-scrollbar animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-black">إسناد مهمة جديدة</h3>
              <button onClick={()=>setShowModal(false)} className="text-black/20"><X className="w-6 h-6" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-black uppercase tracking-widest mr-2">العنوان</label>
                <input required value={title} onChange={e=>setTitle(e.target.value)} type="text" className="w-full bg-slate-50 p-4 rounded-2xl border border-black/10 font-black text-black outline-none" placeholder="مهمة الفريق..." />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-black uppercase text-center block tracking-widest">التاريخ</label>
                  <input required value={date} onChange={e=>setDate(e.target.value)} type="date" className="w-full bg-slate-50 p-3 rounded-2xl font-black text-xs text-black border border-black/10" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-black uppercase text-center block tracking-widest">الوقت</label>
                  <input required value={time} onChange={e=>setTime(e.target.value)} type="time" className="w-full bg-slate-50 p-3 rounded-2xl font-black text-xs text-black border border-black/10" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-black uppercase flex items-center gap-1 tracking-widest">
                  <Users className="w-3 h-3" /> الموكلون بالمهمة
                </label>
                <div className="flex flex-wrap gap-2">
                  {['الجميع', ...ALL_TEAM_MEMBERS.slice(1).map(u => u.name)].map(member => (
                    <button key={member} type="button" onClick={() => toggleUserSelection(member)} className={`px-4 py-2 rounded-xl text-[9px] font-black transition-all border ${assignedUsers.includes(member) ? 'bg-black text-arkanGold border-black' : 'bg-slate-50 text-black border-black/10'}`}>
                      {member}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full bg-black text-arkanGold p-5 rounded-3xl font-black text-lg border-b-4 border-arkanGold shadow-xl active:scale-95 transition-all">
                تأكيد الإسناد وإرسال تنبيه
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;
