import express from 'express';
import Event from '../models/Event.js';
import { requireAuth, requireCoordinator } from '../middleware/auth.js';

const router = express.Router();

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}$/;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_POSTER_LENGTH = 900000;

function validatePosterUrl(raw) {
  if (raw === undefined) return { provided: false, value: undefined };
  if (raw === null || String(raw).trim() === '') return { provided: true, value: null };
  const val = String(raw).trim();
  if (DATA_IMAGE_REGEX.test(val)) {
    if (val.length > MAX_POSTER_LENGTH) {
      return {
        provided: true,
        error: 'Event poster image is too large. Please upload an image under 650 KB.',
      };
    }
    return { provided: true, value: val };
  }
  if (/^https?:\/\/\S+$/i.test(val) && val.length <= 500) {
    return { provided: true, value: val };
  }
  return {
    provided: true,
    error: 'Event poster must be a PNG, JPG, WEBP, or GIF image (or valid http/https image URL).',
  };
}

function validateOptionalUrl(raw) {
  if (raw === undefined) return { provided: false, value: undefined };
  if (raw === null || String(raw).trim() === '') return { provided: true, value: null };
  const val = String(raw).trim();
  if (!/^https?:\/\/\S+$/i.test(val) || val.length > 500) {
    return { provided: true, error: 'Registration link must start with http:// or https://.' };
  }
  return { provided: true, value: val };
}

function isEventPast(ev, now = new Date()) {
  if (!ev.eventDate || !DATE_REGEX.test(ev.eventDate)) return false;
  const timePart = ev.eventTime && TIME_REGEX.test(ev.eventTime) ? ev.eventTime : '23:59';
  const dt = new Date(`${ev.eventDate}T${timePart}:00`);
  if (Number.isNaN(dt.getTime())) return false;
  return dt.getTime() < now.getTime();
}

function serializeEvent(ev, now = new Date()) {
  const past = isEventPast(ev, now);
  return {
    id: ev._id,
    title: ev.title,
    description: ev.description,
    posterUrl: ev.posterUrl || null,
    eventDate: ev.eventDate || null,
    eventTime: ev.eventTime || null,
    venue: ev.venue || null,
    additionalInfo: ev.additionalInfo || null,
    registrationLink: ev.registrationLink || null,
    isPast: past,
    isUpcoming: !past,
    createdAt: ev.createdAt || null,
    updatedAt: ev.updatedAt || null,
  };
}

function sortEvents(list) {
  return [...list].sort((a, b) => {
    if (a.isUpcoming !== b.isUpcoming) return a.isUpcoming ? -1 : 1;
    if (a.isUpcoming) {
      if (a.eventDate && b.eventDate) {
        const cmp = a.eventDate.localeCompare(b.eventDate);
        if (cmp !== 0) return cmp;
        return (a.eventTime || '').localeCompare(b.eventTime || '');
      }
      if (a.eventDate && !b.eventDate) return -1;
      if (!a.eventDate && b.eventDate) return 1;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
    const cmp = (b.eventDate || '').localeCompare(a.eventDate || '');
    if (cmp !== 0) return cmp;
    return (b.eventTime || '').localeCompare(a.eventTime || '');
  });
}

// Authenticated students & coordinators can view published events
router.get('/', requireAuth, async (_req, res) => {
  try {
    const rawEvents = await Event.find({}).sort({ createdAt: -1 }).lean();
    const now = new Date();
    const events = sortEvents(rawEvents.map((ev) => serializeEvent(ev, now)));
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load events' });
  }
});

// Coordinator-only: Create & publish new event
router.post('/', requireAuth, requireCoordinator, async (req, res) => {
  try {
    const {
      title,
      description,
      posterUrl,
      eventDate,
      eventTime,
      venue,
      additionalInfo,
      registrationLink,
    } = req.body || {};

    const cleanTitle = String(title || '').trim();
    const cleanDesc = String(description || '').trim();
    if (cleanTitle.length < 2 || cleanTitle.length > 140) {
      return res.status(400).json({ error: 'Event Name is required (2–140 characters).' });
    }
    if (cleanDesc.length < 2 || cleanDesc.length > 3000) {
      return res.status(400).json({ error: 'Event Description is required (2–3000 characters).' });
    }

    const posterCheck = validatePosterUrl(posterUrl);
    if (posterCheck.provided && posterCheck.error) {
      return res.status(400).json({ error: posterCheck.error });
    }

    const linkCheck = validateOptionalUrl(registrationLink);
    if (linkCheck.provided && linkCheck.error) {
      return res.status(400).json({ error: linkCheck.error });
    }

    const cleanDate = eventDate ? String(eventDate).trim() : null;
    if (cleanDate && !DATE_REGEX.test(cleanDate)) {
      return res.status(400).json({ error: 'Event Date must follow YYYY-MM-DD format.' });
    }
    const minAllowedDate = new Date(Date.now() - 12 * 3600 * 1000).toISOString().slice(0, 10);
    if (cleanDate && cleanDate < minAllowedDate) {
      return res.status(400).json({ error: 'Event Date cannot be in the past.' });
    }

    const cleanTime = eventTime ? String(eventTime).trim() : null;
    if (cleanTime && !TIME_REGEX.test(cleanTime)) {
      return res.status(400).json({ error: 'Event Time must follow HH:MM format.' });
    }

    const created = await Event.create({
      title: cleanTitle,
      description: cleanDesc,
      posterUrl: posterCheck.provided ? posterCheck.value : null,
      eventDate: cleanDate,
      eventTime: cleanTime,
      venue: venue ? String(venue).trim() || null : null,
      additionalInfo: additionalInfo ? String(additionalInfo).trim() || null : null,
      registrationLink: linkCheck.provided ? linkCheck.value : null,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    res.status(201).json({ event: serializeEvent(created) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to publish event' });
  }
});

// Coordinator-only: Edit existing event
async function handleUpdateEvent(req, res) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const {
      title,
      description,
      posterUrl,
      eventDate,
      eventTime,
      venue,
      additionalInfo,
      registrationLink,
    } = req.body || {};

    if (title !== undefined) {
      const cleanTitle = String(title).trim();
      if (cleanTitle.length < 2 || cleanTitle.length > 140) {
        return res.status(400).json({ error: 'Event Name is required (2–140 characters).' });
      }
      ev.title = cleanTitle;
    }

    if (description !== undefined) {
      const cleanDesc = String(description).trim();
      if (cleanDesc.length < 2 || cleanDesc.length > 3000) {
        return res.status(400).json({ error: 'Event Description is required (2–3000 characters).' });
      }
      ev.description = cleanDesc;
    }

    const posterCheck = validatePosterUrl(posterUrl);
    if (posterCheck.provided) {
      if (posterCheck.error) {
        return res.status(400).json({ error: posterCheck.error });
      }
      ev.posterUrl = posterCheck.value;
    }

    const linkCheck = validateOptionalUrl(registrationLink);
    if (linkCheck.provided) {
      if (linkCheck.error) {
        return res.status(400).json({ error: linkCheck.error });
      }
      ev.registrationLink = linkCheck.value;
    }

    if (eventDate !== undefined) {
      const cleanDate = eventDate ? String(eventDate).trim() : null;
      if (cleanDate && !DATE_REGEX.test(cleanDate)) {
        return res.status(400).json({ error: 'Event Date must follow YYYY-MM-DD format.' });
      }
      const minAllowedDate = new Date(Date.now() - 12 * 3600 * 1000).toISOString().slice(0, 10);
      if (cleanDate && cleanDate !== ev.eventDate && cleanDate < minAllowedDate) {
        return res.status(400).json({ error: 'Event Date cannot be in the past.' });
      }
      ev.eventDate = cleanDate;
    }

    if (eventTime !== undefined) {
      const cleanTime = eventTime ? String(eventTime).trim() : null;
      if (cleanTime && !TIME_REGEX.test(cleanTime)) {
        return res.status(400).json({ error: 'Event Time must follow HH:MM format.' });
      }
      ev.eventTime = cleanTime;
    }

    if (venue !== undefined) {
      ev.venue = venue ? String(venue).trim() || null : null;
    }

    if (additionalInfo !== undefined) {
      ev.additionalInfo = additionalInfo ? String(additionalInfo).trim() || null : null;
    }

    ev.updatedBy = req.user._id;
    await ev.save();

    res.json({ event: serializeEvent(ev) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update event' });
  }
}

router.patch('/:id', requireAuth, requireCoordinator, handleUpdateEvent);
router.put('/:id', requireAuth, requireCoordinator, handleUpdateEvent);

// Coordinator-only: Delete event
router.delete('/:id', requireAuth, requireCoordinator, async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to delete event' });
  }
});

export default router;
