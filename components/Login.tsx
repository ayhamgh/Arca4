
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { Mail, User as UserIcon, ShieldCheck, ArrowRight, RefreshCcw, Camera, Phone } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<'info' | 'verify'>('info');
  const [contact, setContact] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatar(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (contact && name) {
      setLoading(true);
      // في التطبيق الرسمي، يتم ربط Firebase Auth أو SMS Gateway هنا
      setTimeout(() => {
        setLoading(false);
        setStep('verify');
      }, 1200);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '123456') {
      setLoading(true);
      setTimeout(() => {
        onLogin({
          id: 'u' + Date.now(),
          name,
          email: contact,
          avatar: avatar,
        });
      }, 800);
    } else {
      alert("رمز التحقق الرسمي للفريق هو 123456");
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-black items-center justify-center p-6" dir="rtl">
      <div className="w-full bg-white rounded-[3.5rem] p-10 shadow-2xl border-t-[12px] border-arkanGold">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 border-4 border-arkanGold rotate-45 flex items-center justify-center bg-black mb-6 shadow-2xl">
            <span className="-rotate-45 text-arkanGold text-4xl font-black">A</span>
          </div>
          <h1 className="text-3xl font-black text-black mb-1">نظام أركان</h1>
          <p className="text-black/40 text-[10px] font-black uppercase tracking-[0.3em]">Official Secure Portal</p>
        </div>

        {step === 'info' ? (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div className="flex flex-col items-center mb-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="relative w-28 h-28 border-4 border-arkanGold/20 rounded-full flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50 hover:border-arkanGold transition-all"
              >
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-8 h-8 text-black/10" />
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </div>

            <div className="space-y-4">
              <div className="relative">
                <UserIcon className="absolute right-4 top-1/2 -translate-y-1/2 text-black w-5 h-5 opacity-20" />
                <input required placeholder="الاسم الكامل للضابط" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-50 border border-black/5 p-5 pr-12 rounded-2xl outline-none font-black text-black placeholder-black/20" />
              </div>

              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-black w-5 h-5 opacity-20" />
                <input required placeholder="رقم الهاتف المسجل" value={contact} onChange={(e) => setContact(e.target.value)} className="w-full bg-slate-50 border border-black/5 p-5 pr-12 rounded-2xl outline-none font-black text-black placeholder-black/20" />
              </div>
            </div>

            <button disabled={loading} type="submit" className="w-full bg-black text-arkanGold p-5 rounded-2xl font-black text-lg shadow-xl border-b-4 border-arkanGold active:scale-95 transition-all mt-4 flex items-center justify-center gap-2">
              {loading ? <RefreshCcw className="w-6 h-6 animate-spin" /> : 'طلب تصريح الدخول'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-8">
            <div className="text-center">
              <p className="text-xs text-black font-black mb-2 opacity-60">أدخل رمز التحقق الأمني</p>
              <p className="text-[10px] text-arkanGold bg-black inline-block px-3 py-1 rounded-full font-black tracking-widest">{contact}</p>
            </div>

            <div className="relative">
              <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 text-black w-5 h-5 opacity-20" />
              <input required autoFocus maxLength={6} placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full bg-slate-50 border border-black/5 p-6 pr-12 rounded-2xl outline-none font-black text-black text-center tracking-[0.6em] text-2xl shadow-inner" />
            </div>

            <button disabled={loading} type="submit" className="w-full bg-black text-arkanGold p-6 rounded-3xl font-black text-xl border-b-4 border-arkanGold shadow-2xl flex items-center justify-center gap-2">
              {loading ? <RefreshCcw className="w-6 h-6 animate-spin" /> : 'فتح النظام المشفر'}
            </button>
            
            <button type="button" onClick={() => setStep('info')} className="w-full text-black/40 text-[10px] font-black uppercase tracking-widest hover:text-black transition flex items-center justify-center gap-2">
              <ArrowRight className="w-4 h-4" /> العودة لتعديل البيانات
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
