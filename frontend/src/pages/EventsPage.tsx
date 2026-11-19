import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import confetti from 'canvas-confetti';
import { Sparkles, Calendar, Clock, MapPin, Users, GlassWater, CheckCircle, ArrowRight, Phone, MessageSquare } from 'lucide-react';
import { api } from '../services/api';

const eventFormSchema = z.object({
  name: z.string().min(2, 'Ingresá tu nombre y apellido'),
  phone: z.string().min(6, 'Ingresá un número de teléfono válido'),
  email: z.string().email('Ingresá un correo electrónico válido'),
  eventType: z.string().min(2, 'Seleccioná el tipo de evento'),
  eventDate: z.string().min(10, 'Seleccioná una fecha válida'),
  startTime: z.string().min(4, 'Hora de inicio requerida'),
  endTime: z.string().min(4, 'Hora de finalización requerida'),
  location: z.string().min(3, 'Ingresá la ubicación o salón del evento'),
  guestsCount: z.coerce.number().int().min(10, 'Mínimo 10 invitados'),
  serviceType: z.string().min(2, 'Seleccioná la modalidad de barra'),
  notes: z.string().optional(),
});

type EventFormData = z.infer<typeof eventFormSchema>;

export const EventsPage: React.FC = () => {
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [conflictNotice, setConflictNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      eventType: 'Cumpleaños',
      serviceType: 'Barra Libre Premium con Bartenders y Cristalería',
      guestsCount: 50,
      startTime: '21:00',
      endTime: '03:00',
    },
  });

  const onSubmit = async (data: EventFormData) => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const res = await api.createEventRequest(data);
      if (res.success) {
        setSubmittedCode(res.requestCode);
        setConflictNotice(res.hasConflictNotice || null);
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#A855F7', '#C084FC', '#7E22CE', '#ffffff'],
        });
        reset();
      } else {
        setSubmitError(res.message || 'Error al enviar la solicitud');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Error de conexión al enviar la solicitud.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          Servicio Integral para Fiestas & Eventos
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          BAR PARA EVENTOS
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
          Convertí tu fiesta en una noche inolvidable. Armamos la barra en tu locación con carta de tragos de autor, insumos de primeras marcas, hielo macizo, cristalería y bartenders profesionales.
        </p>
      </div>

      {/* Form or Confirmation Card */}
      <div className="max-w-4xl mx-auto">
        {submittedCode ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-[#12121e] border border-purple-500/40 shadow-glow-lilac-lg text-center space-y-6 animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-purple-600/20 border border-purple-400 flex items-center justify-center mx-auto text-purple-300">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">
                ¡Solicitud Recibida con Éxito!
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Código de Solicitud: <span className="text-purple-300 font-mono">{submittedCode}</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 max-w-lg mx-auto">
                Hemos registrado tus datos en nuestro sistema. Nuestro equipo comercial revisará la fecha y te enviará un presupuesto a medida vía WhatsApp y correo electrónico.
              </p>
            </div>

            {conflictNotice && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs max-w-md mx-auto">
                {conflictNotice}
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={`https://wa.me/5493512345678?text=${encodeURIComponent(`Hola Tragos Corralito! Envié la solicitud de barra con código ${submittedCode}. Quería consultar por el presupuesto.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs tracking-wide transition shadow-lg flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Contactar por WhatsApp Ahora
              </a>

              <button
                onClick={() => setSubmittedCode(null)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition"
              >
                Enviar otra solicitud
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 sm:p-10 rounded-3xl bg-[#11111a] border border-zinc-800/90 shadow-2xl space-y-8"
          >
            {submitError && (
              <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/50 text-red-200 text-xs">
                {submitError}
              </div>
            )}

            {/* Section 1: Contact details */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
                1. Datos de Contacto
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre y Apellido *</label>
                  <input
                    {...register('name')}
                    placeholder="Ej: Sofía Pérez"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                  />
                  {errors.name && <span className="text-[11px] text-red-400 mt-1 block">{errors.name.message}</span>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Teléfono / WhatsApp *</label>
                  <input
                    {...register('phone')}
                    placeholder="Ej: +54 9 351 123-4567"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                  />
                  {errors.phone && <span className="text-[11px] text-red-400 mt-1 block">{errors.phone.message}</span>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Correo Electrónico *</label>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="sofia@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                  />
                  {errors.email && <span className="text-[11px] text-red-400 mt-1 block">{errors.email.message}</span>}
                </div>
              </div>
            </div>

            {/* Section 2: Event Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
                2. Detalles de la Celebración
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Tipo de Evento *</label>
                  <select
                    {...register('eventType')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none transition"
                  >
                    <option value="Cumpleaños">Cumpleaños / Aniversario</option>
                    <option value="Casamiento">Casamiento / Boda</option>
                    <option value="Fiesta Privada">Fiesta Privada</option>
                    <option value="Evento Empresarial">Evento Empresarial / Corporativo</option>
                    <option value="Graduación">Graduación / Fiesta de Egresados</option>
                    <option value="Otro">Otro acontecimiento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Fecha del Evento *</label>
                  <input
                    {...register('eventDate')}
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none transition"
                  />
                  {errors.eventDate && <span className="text-[11px] text-red-400 mt-1 block">{errors.eventDate.message}</span>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Cantidad Estimada de Invitados *</label>
                  <input
                    {...register('guestsCount')}
                    type="number"
                    min={10}
                    placeholder="Ej: 80"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                  />
                  {errors.guestsCount && <span className="text-[11px] text-red-400 mt-1 block">{errors.guestsCount.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Hora de Inicio Estimada *</label>
                  <input
                    {...register('startTime')}
                    type="time"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Hora de Cierre Estimada *</label>
                  <input
                    {...register('endTime')}
                    type="time"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Ubicación / Salón / Barrio *</label>
                  <input
                    {...register('location')}
                    placeholder="Ej: Salón en Villa Allende, Córdoba"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                  />
                  {errors.location && <span className="text-[11px] text-red-400 mt-1 block">{errors.location.message}</span>}
                </div>
              </div>
            </div>

            {/* Section 3: Service Type */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
                3. Modalidad del Servicio
              </h3>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Tipo de Servicio Solicitado *</label>
                <select
                  {...register('serviceType')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none transition"
                >
                  <option value="Barra Libre Premium con Bartenders y Cristalería">
                    Barra Libre Premium (Tragos de autor + Clásicos + Cristalería + Bartenders)
                  </option>
                  <option value="Barra Libre Clásica (Fernet, Gin Tonic, Vodka, Mojitos)">
                    Barra Libre Clásica (Fernet Branca, Gin Tonics, Vodka con Energizantes, Mojitos)
                  </option>
                  <option value="Barra Móvil Personalizada con Carta Temática">
                    Barra Móvil Personalizada (Tragos temáticos elegidos por los anfitriones)
                  </option>
                  <option value="Barra Sin Alcohol / Mocktails & Frutales">
                    Barra 0% Alcohol (Coctelería frutal sofisticada, mocktails y licuados)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Observaciones o Requerimientos Especiales</label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Contanos si querés alguna marca específica, preferencias de los invitados o características del lugar..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-zinc-400 text-center sm:text-left">
                ⚠️ El envío de esta solicitud es informativo y no compromete el pago ni bloquea definitivamente la fecha hasta la confirmación de la reserva.
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide shadow-glow-lilac hover:shadow-glow-lilac-lg transition duration-200 disabled:opacity-60 shrink-0"
              >
                {isSubmitting ? 'Procesando...' : 'Solicitar Presupuesto para Evento'}
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  );
};
