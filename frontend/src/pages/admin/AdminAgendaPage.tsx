import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import esLocale from '@fullcalendar/core/locales/es';
import { Calendar as CalendarIcon, Clock, Users, MapPin, Sparkles, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { api } from '../../services/api';

export const AdminAgendaPage: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadCalendarEvents = async () => {
    try {
      setLoading(true);
      const res = await api.getCalendarEvents();
      if (res.success) {
        setEvents(res.events || []);
      }
    } catch (err) {
      console.error('Error cargando calendario:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarEvents();
  }, []);

  const handleEventClick = (info: any) => {
    setSelectedEvent({
      id: info.event.id,
      title: info.event.title,
      start: info.event.startStr,
      end: info.event.endStr,
      ...info.event.extendedProps,
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Agenda Dinámica de Barras</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Calendario visual de eventos y reservas confirmadas para logística y bartenders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-purple-600 shadow-glow-lilac" />
            <span className="text-zinc-300">Reserva Confirmada</span>
          </div>
          <button
            onClick={loadCalendarEvents}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-purple-500/40 text-xs font-semibold text-zinc-300 transition"
          >
            Actualizar
          </button>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="p-6 rounded-3xl bg-[#11111a] border border-zinc-800 shadow-xl">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
          initialView="dayGridMonth"
          locale={esLocale}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth',
          }}
          buttonText={{
            today: 'Hoy',
            month: 'Mes',
            week: 'Semana',
            day: 'Día',
            list: 'Agenda',
          }}
          events={events}
          eventClick={handleEventClick}
          height="auto"
          aspectRatio={1.6}
          dayMaxEvents={3}
          eventTimeFormat={{
            hour: '2-digit',
            minute: '2-digit',
            meridiem: false,
            hour12: false,
          }}
        />
      </div>

      {/* Event Details Modal */}
      {modalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121e] border border-purple-500/30 rounded-2xl w-full max-w-md p-6 shadow-glow-lilac space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Detalle del Evento Agendado
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-zinc-500 block">Cliente Anfitrión:</span>
                <span className="text-white font-bold text-sm">{selectedEvent.customerName}</span>
                <span className="text-purple-300 block">{selectedEvent.customerPhone}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                <div>
                  <span className="text-zinc-500 block">Fecha y Hora:</span>
                  <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    {selectedEvent.start.split('T')[1]?.substring(0, 5)} a {selectedEvent.end.split('T')[1]?.substring(0, 5)} hs
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Invitados:</span>
                  <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    {selectedEvent.guestsCount} personas
                  </span>
                </div>
              </div>

              <div>
                <span className="text-zinc-500 block">Ubicación / Salón:</span>
                <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-400" />
                  {selectedEvent.location}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block">Tipo de Servicio:</span>
                <span className="text-purple-300 font-bold block mt-0.5">{selectedEvent.serviceType}</span>
              </div>

              {selectedEvent.notes && (
                <div className="p-3 rounded-xl bg-[#181826] border border-zinc-700/60">
                  <span className="text-zinc-400 font-semibold block mb-1">Notas internas:</span>
                  <p className="text-zinc-300">{selectedEvent.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-lilac transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
