'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface Appointment {
  id: number;
  client_name: string;
  client_phone: string;
  appointment_time: string;
  status: string;
  services: {
    name: string;
    duration_minutes: number;
    price: number;
  } | null;
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed'>('pending');
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        id,
        client_name,
        client_phone,
        appointment_time,
        status,
        services (name, duration_minutes, price)
      `)
      .order('appointment_time', { ascending: true });

    if (!error && data) {
      setAppointments(data as unknown as Appointment[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id: number, newStatus: string) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) fetchAppointments();
  };

  const getWhatsAppLink = (phone: string, name: string, time: string, serviceName: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const formattedDate = new Date(time).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
    const formattedTime = new Date(time).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    const text = encodeURIComponent(`Ciao ${name}! ✨ Ti confermiamo l'appuntamento da BLOOM per il trattamento "${serviceName}" previsto il ${formattedDate} alle ore ${formattedTime}. A presto!`);
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  const filteredAppointments = appointments.filter((app) => {
    if (filter === 'pending') return app.status === 'pending' || !app.status;
    if (filter === 'confirmed') return app.status === 'confirmed';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F5F2EC] text-[#2C2C2C] p-4 sm:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="bg-[#FAF8F5] border border-[#E5DFD5] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif tracking-[0.2em] text-[#22201D] uppercase">BLOOM</h1>
            <p className="text-xs text-[#8A7E72] uppercase tracking-wider">Gestione Prenotazioni</p>
          </div>
          <button onClick={fetchAppointments} className="text-xs bg-[#EFECE6] hover:bg-[#E5DFD5] text-[#22201D] px-4 py-2 rounded-xl border border-[#D8D0C5] transition">
            🔄 Aggiorna Elenco
          </button>
        </div>

        <div className="flex gap-2 border-b border-[#D8D0C5] pb-3">
          <button onClick={() => setFilter('pending')} className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition ${filter === 'pending' ? 'bg-[#2C2825] text-[#F5F2EC]' : 'bg-[#FAF8F5] text-[#8A7E72] border border-[#D8D0C5]'}`}>In Attesa</button>
          <button onClick={() => setFilter('confirmed')} className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition ${filter === 'confirmed' ? 'bg-[#2C2825] text-[#F5F2EC]' : 'bg-[#FAF8F5] text-[#8A7E72] border border-[#D8D0C5]'}`}>Confermate</button>
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition ${filter === 'all' ? 'bg-[#2C2825] text-[#F5F2EC]' : 'bg-[#FAF8F5] text-[#8A7E72] border border-[#D8D0C5]'}`}>Tutte</button>
        </div>

        {loading ? (
          <p className="text-center text-xs text-[#8A7E72] py-8">Caricamento in corso...</p>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-[#FAF8F5] border border-[#E5DFD5] rounded-2xl p-8 text-center text-xs text-[#8A7E72]">Nessuna prenotazione trovata.</div>
        ) : (
          <div className="grid gap-4">
            {filteredAppointments.map((app) => (
              <div key={app.id} className="bg-[#FAF8F5] border border-[#E5DFD5] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${app.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : app.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                      {app.status === 'confirmed' ? 'Confermata' : app.status === 'cancelled' ? 'Annullata' : 'In Attesa'}
                    </span>
                    <span className="text-xs text-[#8A7E72] capitalize">
                      📅 {new Date(app.appointment_time).toLocaleDateString('it-IT')} — 🕒 {new Date(app.appointment_time).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-[#22201D]">{app.client_name}</h3>
                  <p className="text-xs text-[#5A524A]">Trattamento: <strong className="text-[#22201D]">{app.services?.name || 'Generico'}</strong></p>
                  <p className="text-xs text-[#8A7E72]">📞 {app.client_phone}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href={getWhatsAppLink(app.client_phone, app.client_name, app.appointment_time, app.services?.name || 'Trattamento')} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold px-3 py-2 rounded-xl transition">💬 WhatsApp</a>
                  {app.status !== 'confirmed' && <button onClick={() => updateStatus(app.id, 'confirmed')} className="bg-[#2C2825] hover:bg-[#423C38] text-[#F5F2EC] text-xs font-medium px-3 py-2 rounded-xl transition">Conferma</button>}
                  {app.status !== 'cancelled' && <button onClick={() => updateStatus(app.id, 'cancelled')} className="bg-[#EFECE6] hover:bg-rose-100 hover:text-rose-700 text-[#8A7E72] text-xs font-medium px-3 py-2 rounded-xl border border-[#D8D0C5] transition">Annulla</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}