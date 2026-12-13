import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Upload,
  Trash2,
  Edit3,
  PlusCircle,
  ExternalLink,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

const EMPTY_FORM = {
  title: '',
  description: '',
  posterUrl: '',
  eventDate: '',
  eventTime: '',
  venue: '',
  additionalInfo: '',
  registrationLink: '',
};

async function resizePosterToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected poster image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxWidth = 1080;
        const maxHeight = 720;
        let { width, height } = img;
        const ratio = Math.min(1, maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatDateBadge(dateStr) {
  if (!dateStr) return 'Date TBA';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getTodayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CoordinatorEventsManager() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      const res = await apiRequest('/events');
      setEvents(res.events || []);
    } catch (err) {
      setFeedback({ ok: false, text: err.message || 'Unable to load events.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handlePosterUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    if (!file.type.startsWith('image/')) {
      setFeedback({ ok: false, text: 'Please select a valid PNG, JPG, or WEBP image.' });
      return;
    }
    try {
      const dataUrl = await resizePosterToDataUrl(file);
      updateField('posterUrl', dataUrl);
    } catch (err) {
      setFeedback({ ok: false, text: err.message });
    }
  }

  function handleStartEdit(ev) {
    setEditingId(ev.id);
    setConfirmDeleteId(null);
    setFeedback(null);
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      posterUrl: ev.posterUrl || '',
      eventDate: ev.eventDate || '',
      eventTime: ev.eventTime || '',
      venue: ev.venue || '',
      additionalInfo: ev.additionalInfo || '',
      registrationLink: ev.registrationLink || '',
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
  }

  const todayIso = getTodayLocalIso();

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    if (!form.title.trim() || !form.description.trim()) {
      setFeedback({ ok: false, text: 'Event Name and Event Description are required.' });
      return;
    }

    if (form.eventDate && form.eventDate < todayIso) {
      const existingEv = editingId ? events.find((item) => item.id === editingId) : null;
      if (!existingEv || existingEv.eventDate !== form.eventDate) {
        setFeedback({ ok: false, text: 'Event Date cannot be in the past.' });
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        posterUrl: form.posterUrl || null,
        eventDate: form.eventDate || null,
        eventTime: form.eventTime || null,
        venue: form.venue.trim() || null,
        additionalInfo: form.additionalInfo.trim() || null,
        registrationLink: form.registrationLink.trim() || null,
      };

      if (editingId) {
        await apiRequest(`/events/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback({ ok: true, text: `Updated event "${payload.title}".` });
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ ok: true, text: `Published event "${payload.title}" to the Student Portal.` });
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadEvents();
    } catch (err) {
      setFeedback({ ok: false, text: err.message || 'Failed to save event.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete(ev) {
    setDeletingId(ev.id);
    setFeedback(null);
    try {
      await apiRequest(`/events/${ev.id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      if (editingId === ev.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setFeedback({ ok: true, text: `Deleted event "${ev.title}".` });
      await loadEvents();
    } catch (err) {
      setFeedback({ ok: false, text: err.message || 'Failed to delete event.' });
    } finally {
      setDeletingId(null);
    }
  }

  const upcomingEvents = events.filter((e) => !e.isPast);
  const pastEvents = events.filter((e) => e.isPast);

  return (
    <section className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
      <div>
        <h3 className="vcc-heading-section text-base sm:text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <CalendarDays className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Events Management
        </h3>
        <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Publish upcoming workshops, coding contests, and club announcements. Published events automatically appear in the Student Portal.
        </p>
      </div>

      {/* Add / Edit Event Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {editingId ? 'Edit Published Event' : 'Add New Event'}
          </span>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label
              htmlFor="event-title-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Event Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="event-title-input"
              type="text"
              required
              minLength={2}
              maxLength={140}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Weekly DSA Contest & Code Review"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="event-description-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Event Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="event-description-input"
              required
              minLength={2}
              maxLength={3000}
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe the event agenda, eligibility, and key highlights..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="event-date-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Event Date <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              id="event-date-input"
              type="date"
              min={todayIso}
              value={form.eventDate}
              onChange={(e) => updateField('eventDate', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="event-time-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Event Time <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              id="event-time-input"
              type="time"
              value={form.eventTime}
              onChange={(e) => updateField('eventTime', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="event-venue-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Venue <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              id="event-venue-input"
              type="text"
              maxLength={200}
              value={form.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              placeholder="e.g. A-Block Seminar Hall or Online"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="event-reg-link-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Registration Link <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              id="event-reg-link-input"
              type="url"
              maxLength={500}
              value={form.registrationLink}
              onChange={(e) => updateField('registrationLink', e.target.value)}
              placeholder="https://forms.gle/..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="event-additional-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Additional Information <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="event-additional-input"
              rows={2}
              maxLength={2000}
              value={form.additionalInfo}
              onChange={(e) => updateField('additionalInfo', e.target.value)}
              placeholder="Optional prerequisites, instructions, or items to bring..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label className="block font-semibold text-slate-700 dark:text-slate-300">
              Event Poster <span className="text-slate-400 font-normal">(Optional Image Upload)</span>
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                {form.posterUrl ? 'Replace Poster' : 'Upload Poster'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePosterUpload}
                  className="hidden"
                />
              </label>
              {form.posterUrl && (
                <button
                  type="button"
                  onClick={() => updateField('posterUrl', '')}
                  className="px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Poster
                </button>
              )}
            </div>
            {form.posterUrl && (
              <div className="mt-2 w-48 h-28 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
                <img
                  src={form.posterUrl}
                  alt="Poster preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              disabled={saving}
              onClick={handleCancelEdit}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer transition"
          >
            {saving
              ? editingId
                ? 'Saving Changes...'
                : 'Publishing...'
              : editingId
              ? 'Save Event Changes'
              : 'Publish Event'}
          </button>
        </div>
      </form>

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Existing Published Events List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Published Events ({events.length})
          </h4>
          {events.length > 0 && (
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {upcomingEvents.length} Upcoming
              </span>
              {' • '}
              <span>{pastEvents.length} Past</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-6 text-center text-xs text-slate-500">Loading published events...</div>
        ) : events.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            No events published yet. Use the form above to publish your first event.
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3.5 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {ev.posterUrl && (
                      <img
                        src={ev.posterUrl}
                        alt={ev.title}
                        className="w-20 h-14 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {ev.title}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            ev.isPast
                              ? 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                          }`}
                        >
                          {ev.isPast ? 'Past Event' : 'Upcoming'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" /> {formatDateBadge(ev.eventDate)}
                        </span>
                        {ev.eventTime && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {ev.eventTime}
                          </span>
                        )}
                        {ev.venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {ev.venue}
                          </span>
                        )}
                        {ev.registrationLink && (
                          <a
                            href={ev.registrationLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Registration Link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(ev)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(ev.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>

                {confirmDeleteId === ev.id && (
                  <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Are you sure you want to delete <strong>&quot;{ev.title}&quot;</strong>? This removes it immediately from the Student Portal.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === ev.id}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-md border border-rose-300 dark:border-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === ev.id}
                        onClick={() => handleConfirmDelete(ev)}
                        className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {deletingId === ev.id ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
