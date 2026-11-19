import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Clock, MapPin, Users, CheckCircle, MessageSquare, AlertTriangle, Eye, X } from 'lucide-react';
import { api } from '../../services/api';
import { EventRequest } from '../../types';

export const AdminEventsPage: React.FC = () => {
  const [requests, setRequests] = useState<EventRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Confirmation Modal
  const [selectedReq, setSelectedReq] = useState<EventRequest | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmConflict, setConfirmConflict] = useState<string | null>(null);
  const [confirmNotes, setConfirmNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await api.getEventRequests({ status: statusFilter });
      if (res.success) setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const openReqModal = (r: EventRequest) => {
    setSelectedReq(r);
    setConfirmNotes(r.notes || '');
    setConfirmConflict(null);
    setModalOpen(true);
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      setActionLoading(true);
      await api.updateEventRequestStatus(id, { status: newStatus });
      await loadRequests();
      if (selectedReq && selectedReq.id === id) {
        setSelectedReq({ ...selectedReq, status: newStatus as any });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmReservation = async (force = false) => {
    if (!selectedReq) return;
    try {
      setActionLoading(true);
      setConfirmConflict(null);

      const res = await api.confirmEventReservation(selectedReq.id, {
        notes: confirmNotes,
        force,
      });

      if (res.success) {
        alert('¡Reserva confirmada e incorporada a la agenda de eventos exitosamente!');
        setModalOpen(false);
        loadRequests();
      }
    } catch (err: any) {
      if (err.message && err.message.includes('conflicto')) {
        setConfirmConflict(err.message);
      } else {
        alert(err.message || 'Error al confirmar la reserva');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmado':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">Confirmado</span>;
      case 'presupuesto_enviado':
        return <span className="px-2.5 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-[10px]">Presupuesto Enviado</span>;
      case 'contactado':
        return <span className="px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-500/40 text-blue-300 font-bold text-[10px]">Contactado</span>;
      case 'finalizado':
        return <span className="px-2.5 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold text-[10px]">Finalizado</span>;
      case 'cancelado':
        return <span className="px-2.5 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 font-bold text-[10px]">Cancelado</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold text-[10px]">Nueva Solicitud</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Solicitudes de Barra para Eventos</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Gestión comercial de presupuestos, cotizaciones y confirmaciones de reservas.
          </p>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
          >
            <option value="all">Todas las solicitudes</option>
            <option value="nueva">Nuevas</option>
            <option value="contactado">Contactados</option>
            <option value="presupuesto_enviado">Presupuesto enviado</option>
            <option value="confirmado">Confirmados</option>
            <option value="cancelado">Cancelados</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-[#11111a] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181824] text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-4">Anfitrión</th>
                <th className="py-3.5 px-4">Tipo de Evento</th>
                <th className="py-3.5 px-4">Fecha & Horario</th>
                <th className="py-3.5 px-4">Invitados</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    Cargando solicitudes...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    No se encontraron solicitudes.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-300">
                      #{r.requestCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{r.name}</div>
                      <div className="text-[11px] text-zinc-400">{r.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      {r.eventType}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{r.eventDate}</div>
                      <div className="text-[11px] text-zinc-500">{r.startTime} a {r.endTime} hs</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-purple-300">
                      {r.guestsCount} pers.
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(r.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openReqModal(r)}
                        className="px-3 py-1.5 rounded-lg bg-purple-950/50 hover:bg-purple-900 border border-purple-500/30 text-purple-300 hover:text-white transition font-medium text-xs flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Gestionar</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail / Confirmation Modal */}
      {modalOpen && selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121e] border border-purple-500/30 rounded-2xl w-full max-w-lg p-6 shadow-glow-lilac space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Solicitud de Barra #{selectedReq.requestCode}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conflict Alert Warning */}
            {confirmConflict && (
              <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Alerta de Conflicto Horario en Agenda
                </div>
                <p>{confirmConflict}</p>
                <button
                  onClick={() => handleConfirmReservation(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-black font-bold text-xs hover:bg-amber-500 transition"
                >
                  Confirmar de todos modos (Forzar sobrecupo)
                </button>
              </div>
            )}

            {/* Event Info */}
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-zinc-500 block">Cliente:</span>
                  <span className="text-white font-bold">{selectedReq.name}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Teléfono / WhatsApp:</span>
                  <a
                    href={`https://wa.me/${selectedReq.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> {selectedReq.phone}
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                <div>
                  <span className="text-zinc-500 block">Fecha del Evento:</span>
                  <span className="text-purple-300 font-bold">{selectedReq.eventDate}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Horario:</span>
                  <span className="text-white font-semibold">{selectedReq.startTime} a {selectedReq.endTime} hs</span>
                </div>
              </div>

              <div>
                <span className="text-zinc-500 block">Ubicación / Salón:</span>
                <span className="text-white font-semibold">{selectedReq.location}</span>
              </div>

              <div>
                <span className="text-zinc-500 block">Servicio Solicitado:</span>
                <span className="text-white font-bold">{selectedReq.serviceType} ({selectedReq.guestsCount} personas)</span>
              </div>

              {selectedReq.notes && (
                <div className="p-3 rounded-xl bg-[#181824] border border-zinc-700/60">
                  <span className="text-zinc-400 font-semibold block mb-0.5">Mensaje del cliente:</span>
                  <p className="text-zinc-300">{selectedReq.notes}</p>
                </div>
              )}
            </div>

            {/* Quick Status Change */}
            <div className="p-3.5 rounded-xl bg-[#181824] border border-zinc-700/60 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 block">
                Cambiar Estado Comercial
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'nueva', label: 'Nueva' },
                  { id: 'contactado', label: 'Contactado' },
                  { id: 'presupuesto_enviado', label: 'Presupuesto Enviado' },
                  { id: 'cancelado', label: 'Cancelar' },
                ].map((s) => (
                  <button
                    key={s.id}
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(selectedReq.id, s.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                      selectedReq.status === s.id
                        ? 'bg-purple-600 border-purple-400 text-white'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Confirm to Calendar Button */}
            {selectedReq.status !== 'confirmado' ? (
              <button
                onClick={() => handleConfirmReservation(false)}
                disabled={actionLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs tracking-wide shadow-glow-lilac transition flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Confirmar Reserva e Insertar en Agenda</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs text-center font-bold">
                ✓ Evento Confirmado en Agenda
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs font-semibold"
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
