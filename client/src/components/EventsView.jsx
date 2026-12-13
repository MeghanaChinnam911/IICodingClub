import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Info,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

function formatEventDate(dateStr) {
  if (!dateStr) return null;
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatEventTime(timeStr) {
  if (!timeStr) return null;
  const parts = String(timeStr).split(':');
  if (parts.length < 2) return timeStr;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function EventCard({ ev }) {
  const dateLabel = formatEventDate(ev.eventDate);
  const timeLabel = formatEventTime(ev.eventTime);

  return (
    <article className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col transition hover:border-indigo-300 dark:hover:border-indigo-700">
      {ev.posterUrl && (
        <div className="w-full h-48 sm:h-52 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 overflow-hidden">
          <img
            src={ev.posterUrl}
            alt={`${ev.title} poster`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="vcc-heading-module text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {ev.title}
          </h3>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
              ev.isPast
                ? 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
            }`}
          >
            {ev.isPast ? 'Past Event' : 'Upcoming'}
          </span>
        </div>

        {(dateLabel || timeLabel || ev.venue) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {dateLabel && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                {dateLabel}
              </span>
            )}
            {timeLabel && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                {timeLabel}
              </span>
            )}
            {ev.venue && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                {ev.venue}
              </span>
            )}
          </div>
        )}

        <p className="vcc-text-primary text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {ev.description}
        </p>

        {ev.additionalInfo && (
          <div className="p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <span className="whitespace-pre-line">{ev.additionalInfo}</span>
          </div>
        )}

        {ev.registrationLink && (
          <div className="pt-2 mt-auto">
            <a
              href={ev.registrationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              Register Now
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export default function EventsView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/events');
      setEvents(res.events || []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load events.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadEvents({ silent: true });
      }
    }, 30000);
    const onFocus = () => loadEvents({ silent: true });
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadEvents]);

  const upcomingEvents = events.filter((e) => !e.isPast);
  const pastEvents = events.filter((e) => e.isPast);

  return (
    <div className="space-y-6">
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Vignan Coding Club Events
        </h2>
        <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Explore upcoming coding contests, workshops, hackathons, and club sessions.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs sm:text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-14 text-center text-sm text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2 shadow-sm">
          <Sparkles className="w-8 h-8 text-indigo-500 mx-auto" />
          <p className="vcc-heading-section text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-200">
            No events available right now. Stay tuned for upcoming events!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {upcomingEvents.length > 0 && (
            <section className="space-y-3">
              <h3 className="vcc-heading-section text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                Upcoming Events ({upcomingEvents.length})
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {upcomingEvents.map((ev) => (
                  <EventCard key={ev.id} ev={ev} />
                ))}
              </div>
            </section>
          )}

          {pastEvents.length > 0 && (
            <section className="space-y-3">
              <h3 className="vcc-heading-section text-sm sm:text-base font-bold text-slate-700 dark:text-slate-300">
                Past Events ({pastEvents.length})
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 opacity-90">
                {pastEvents.map((ev) => (
                  <EventCard key={ev.id} ev={ev} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
