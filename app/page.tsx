'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Service {
  id: number;
  name: string;
  category: string;
  duration_minutes: number;
  price: number;
}

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [message, setMessage] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function fetchServices() {
      const { data } = await supabase.from('services').select('*');
      if (data) setServices(data);
    }
    fetchServices();
  }, []);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 10; hour <= 19; hour++) {
      for (let min = 0; min < 60; min += 15) {
        if (hour === 19 && min > 0) break;
        const h = hour.toString().padStart(2, '0');
        const m = min.toString().padStart(2, '0');
        slots.push(`${h}:${m}`);
      }
    }
    return slots;
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedTime || !clientName || !clientPhone) {
      setMessage('⚠️ Per favore, compila tutti i campi prima di inviare.');
      return;
    }

    const fullAppointmentTime = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();

    const { error } = await supabase.from('appointments').insert([
      {
        service_id: selectedService,
        client_name: clientName,
        client_phone: clientPhone,
        appointment_time: fullAppointmentTime,
      },
    ]);

    if (error) {
      setMessage('❌ Errore durante l\'invio: ' + error.message);
    } else {
      setMessage('✨ Grazie per aver prenotato! Riceverai una notifica di conferma entro 30 minuti.');
      setClientName('');
      setClientPhone('');
      setSelectedDate('');
      setSelectedTime('');
      setSelectedService(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EC] text-[#2C2C2C] p-4 sm:p-8 flex flex-col items-center justify-center font-serif">
      {/* Container Principale */}
      <div className="max-w-md w-full bg-[#FAF8F5] border border-[#E5DFD5] rounded-3xl shadow-2xl p-8 space-y-6">
        
        {/* LOGO E INTESTAZIONE CON LISTINO CANVA */}
        <div className="text-center space-y-2 border-b border-[#E5DFD5] pb-5">
          <h1 className="text-4xl font-light tracking-[0.25em] text-[#22201D] uppercase">
            BLOOM
          </h1>
          <p className="text-xs tracking-widest text-[#8A7E72] uppercase font-sans font-medium">
            Istituto di Bellezza
          </p>

          {/* PULSANTE LINK LISTINO CANVA */}
          <div className="pt-3 font-sans">
            <a
              href="https://www.canva.com/design/DAG_JwVGnm4/tyCtyFmzxka1rKuTBQVgsA/view?utm_content=DAG_JwVGnm4&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hce5d352b23#3"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#8A7E72] hover:text-[#22201D] underline underline-offset-4 transition"
            >
              <span>📖</span> Consulta il Listino Completo su Canva
            </a>
          </div>
        </div>

        <form onSubmit={handleBooking} className="space-y-5 font-sans">
          {/* 1. SELEZIONE SERVIZIO */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#5A524A] uppercase mb-2">
              1. Trattamento
            </label>
            <select
              className="w-full border border-[#D8D0C5] rounded-xl p-3.5 text-sm text-[#22201D] bg-[#FFF] shadow-sm focus:ring-1 focus:ring-[#8A7E72] focus:border-[#8A7E72] focus:outline-none transition"
              onChange={(e) => setSelectedService(Number(e.target.value))}
              value={selectedService || ''}
            >
              <option value="" disabled>Seleziona un servizio...</option>
              {Array.from(new Set(services.map((s) => s.category))).map((cat) => (
                <optgroup key={cat} label={cat} className="font-semibold text-[#8A7E72]">
                  {services
                    .filter((s) => s.category === cat)
                    .map((s) => (
                      <option key={s.id} value={s.id} className="text-[#22201D] font-normal">
                        {s.name} {s.duration_minutes > 0 ? `(${s.duration_minutes} min)` : ''} — €{s.price}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* 2. DATA E ORA */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#5A524A] uppercase mb-2">
                2. Data
              </label>
              <input
                type="date"
                min={todayStr}
                className="w-full border border-[#D8D0C5] rounded-xl p-3 text-sm text-[#22201D] bg-[#FFF] shadow-sm focus:ring-1 focus:ring-[#8A7E72] focus:outline-none transition"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#5A524A] uppercase mb-2">
                Ora (10-19)
              </label>
              <select
                className="w-full border border-[#D8D0C5] rounded-xl p-3 text-sm text-[#22201D] bg-[#FFF] shadow-sm focus:ring-1 focus:ring-[#8A7E72] focus:outline-none transition"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
              >
                <option value="" disabled>Orario...</option>
                {generateTimeSlots().map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. DATI CLIENTE */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#5A524A] uppercase mb-2">
              3. I Tuoi Dati
            </label>
            <input
              type="text"
              placeholder="Nome e Cognome"
              className="w-full border border-[#D8D0C5] rounded-xl p-3 text-sm text-[#22201D] mb-3 bg-[#FFF] shadow-sm focus:ring-1 focus:ring-[#8A7E72] focus:outline-none transition"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
            <input
              type="tel"
              placeholder="Numero di Telefono"
              className="w-full border border-[#D8D0C5] rounded-xl p-3 text-sm text-[#22201D] bg-[#FFF] shadow-sm focus:ring-1 focus:ring-[#8A7E72] focus:outline-none transition"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
            />
          </div>

          {/* PULSANTE INVIA PRENOTAZIONE */}
          <button
            type="submit"
            className="w-full bg-[#2C2825] hover:bg-[#423C38] text-[#F5F2EC] font-serif tracking-widest text-sm uppercase py-4 rounded-xl shadow-md transition duration-200 active:scale-[0.99] mt-2"
          >
            Invia Prenotazione
          </button>
        </form>

        {/* MESSAGGIO DI CONFERMA */}
        {message && (
          <div className="text-center text-xs font-medium text-[#4A423B] bg-[#EFECE6] p-4 rounded-xl border border-[#D8D0C5] font-sans">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}