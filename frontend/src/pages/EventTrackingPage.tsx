import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, CheckCircle, ArrowLeft, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { EventRequest } from '../types';

export const EventTrackingPage: React.FC = () => {
  const { requestCode } = useParams<{ requestCode: string }>();
  const [request, setRequest] = useState<EventRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRequest() {
      if (!requestCode) return;
      try {
        setLoading(true);
        setError(null);
        const res = await api.trackEventRequest(requestCode);
        if (res.success && res.data) {
          setRequest(res.data);
        } else {
          setError(res.message || 'No se encontró la solicitud.');
        }
      } catch (err: any) {
        setError(err.message || 'Error al consultar la solicitud');
      } finally {
        setLoading(false);
      }
    }
    fetchRequest();
  }, [requestCode]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-zinc-400">
        <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm">Consultando estado de solicitud...</p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Solicitud no encontrada</h2>
        <p className="text-xs text-zinc-400">{error || 'Verificá el código e intentá nuevamente.'}</p>
        <Link
          to="/eventos"
          className="inline-block px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition"
        >
          Solicitar Barra para Evento
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmado':
        return <span className="px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-xs">Confirmado en Agenda</span>;
      case 'presupuesto_enviado':
        return <span className="px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-xs">Presupuesto Enviado</span>;
      case 'contactado':
        return <span className="px-3 py-1 rounded-full bg-blue-950/80 border border-blue-500/40 text-blue-300 font-bold text-xs">En Contacto</span>;
      case 'cancelado':
        return <span className="px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 font-bold text-xs">Cancelado</span>;
      default:
        return <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold text-xs">Nueva / En Revisión</span>;
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-purple-300 transition mb-2">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Solicitud de Barra <span className="text-purple-400 font-mono">#{request.requestCode}</span>
            </h1>
            <span className="text-xs text-zinc-400">
              Registrada el {new Date(request.createdAt).toLocaleDateString('es-AR')}
            </span>
          </div>
          <div>{getStatusBadge(request.status)}</div>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#11111a] border border-zinc-800 space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
          Información del Evento
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <span className="text-zinc-500 block mb-1">Cliente Solicitante:</span>
            <span className="text-white font-semibold text-sm">{request.name}</span>
          </div>

          <div>
            <span className="text-zinc-500 block mb-1">Tipo de Evento:</span>
            <span className="text-white font-semibold text-sm">{request.eventType}</span>
          </div>

          <div>
            <span className="text-zinc-500 block mb-1">Fecha Programada:</span>
            <span className="text-purple-300 font-bold text-sm flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> {request.eventDate}
            </span>
          </div>

          <div>
            <span className="text-zinc-500 block mb-1">Horario:</span>
            <span className="text-white font-semibold text-sm flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-purple-400" /> {request.startTime} a {request.endTime} hs
            </span>
          </div>

          <div>
            <span className="text-zinc-500 block mb-1">Ubicación / Salón:</span>
            <span className="text-white font-semibold text-sm flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-purple-400" /> {request.location}
            </span>
          </div>

          <div>
            <span className="text-zinc-500 block mb-1">Invitados Estimados:</span>
            <span className="text-white font-semibold text-sm flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-400" /> {request.guestsCount} personas
            </span>
          </div>

          <div className="sm:col-span-2">
            <span className="text-zinc-500 block mb-1">Modalidad de Barra:</span>
            <span className="text-white font-bold">{request.serviceType}</span>
          </div>

          {request.notes && (
            <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#161622] border border-zinc-700/60">
              <span className="text-zinc-400 font-semibold block mb-1">Observaciones adicionales:</span>
              <p className="text-zinc-300">{request.notes}</p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <p className="text-xs text-zinc-400">
            ¿Tenés alguna modificación o consulta? Contactanos de inmediato:
          </p>
          <a
            href={`https://wa.me/5493571691305?text=${encodeURIComponent(`Hola! Quería consultar por la solicitud de evento ${request.requestCode}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs tracking-wide transition shadow-md"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Hablar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};
