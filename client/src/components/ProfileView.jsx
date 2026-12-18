import { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Link2,
  ShieldCheck,
  Calendar,
  Edit3,
  Save,
  X,
  Camera,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

const ALL_SECTIONS = Array.from({ length: 18 }, (_, i) => i + 1);

const BATCH_SECTIONS = {
  1: [1, 2, 4, 8, 14, 15, 17],
  2: [3, 6, 7, 11, 18],
  3: [5, 9, 10, 12, 13, 16],
};

function getBatchFromSection(section) {
  const sec = Number(section);
  for (const [b, list] of Object.entries(BATCH_SECTIONS)) {
    if (list.includes(sec)) return Number(b);
  }
  return 1;
}

function getInitials(name) {
  const parts = String(name || 'VCC')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDateTime(value) {
  if (!value) return 'Never';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return 'Never';
  return dt.toLocaleString();
}

async function resizeImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 256;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height / width) * maxDim);
            width = maxDim;
          } else {
            width = Math.round((width / height) * maxDim);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfileView({
  user,
  summary,
  syncingLc,
  onUpdateProfile,
  onSyncNow,
}) {
  const isCoordinator = user?.role === 'coordinator';
  const studentBatch = user?.batch || getBatchFromSection(user?.section);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [section, setSection] = useState(Number(user?.section) || 1);
  const [leetcodeUsername, setLeetcodeUsername] = useState(user?.leetcodeUsername || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (isEditing) return;
    setName(user?.name || '');
    setEmail(user?.email || '');
    setSection(Number(user?.section) || 1);
    setLeetcodeUsername(user?.leetcodeUsername || '');
    setProfilePicture(user?.profilePicture || '');
  }, [user, isEditing]);

  const totalProblems = summary?.totalProblems ?? 100;
  const solvedCount = summary?.solvedCount ?? user?.progressCount?.solved ?? 0;
  const reviewCount = summary?.reviewCount ?? user?.progressCount?.review ?? 0;
  const notStartedCount =
    summary?.notStartedCount ?? Math.max(0, totalProblems - solvedCount - reviewCount);
  const completionPct = totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0;

  const syncInfo = user?.leetcodeSync || {};
  const hasLinkedLc = Boolean(user?.leetcodeUsername);
  const isLcUnavailable = hasLinkedLc && syncInfo.status === 'unavailable';

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Please select a valid image file (PNG, JPG, WEBP).' });
      return;
    }
    try {
      const resized = await resizeImageToDataUrl(file);
      setProfilePicture(resized);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  function handleCancelEdit() {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setSection(Number(user?.section) || 1);
    setLeetcodeUsername(user?.leetcodeUsername || '');
    setProfilePicture(user?.profilePicture || '');
    setFeedback(null);
    setIsEditing(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanLc = leetcodeUsername.trim();

    if (cleanName.length < 2) {
      setFeedback({ type: 'error', text: 'Full Name must be at least 2 characters.' });
      return;
    }
    if (isCoordinator && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (!isCoordinator && !ALL_SECTIONS.includes(Number(section))) {
      setFeedback({
        type: 'error',
        text: 'Please select a valid section (1 to 18).',
      });
      return;
    }
    if (cleanLc && !/^[A-Za-z0-9_-]{1,30}$/.test(cleanLc)) {
      setFeedback({
        type: 'error',
        text: 'LeetCode username may only contain letters, numbers, hyphens, or underscores.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = isCoordinator
        ? {
            name: cleanName,
            email: cleanEmail,
            leetcodeUsername: cleanLc,
            profilePicture: profilePicture.trim() || null,
          }
        : {
            name: cleanName,
            section: Number(section),
            leetcodeUsername: cleanLc,
          };

      await onUpdateProfile(payload);
      setFeedback({ type: 'ok', text: 'Profile updated successfully.' });
      setIsEditing(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save profile changes.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-indigo-200 dark:border-indigo-800 bg-indigo-100 dark:bg-indigo-950/70 flex items-center justify-center shrink-0">
              {(isEditing ? profilePicture : user?.profilePicture) ? (
                <img
                  src={isEditing ? profilePicture : user.profilePicture}
                  alt={user?.name || 'Member avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                  {getInitials(user?.name)}
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="vcc-heading-main text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {user?.name}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    isCoordinator
                      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {isCoordinator ? 'Coordinator' : 'Student Member'}
                </span>
              </div>
              <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Reg No: <span className="font-mono font-semibold">{user?.regNo}</span>
                {!isCoordinator && ` • Batch ${studentBatch} • Section ${user?.section}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                  setSection(Number(user?.section) || 1);
                  setLeetcodeUsername(user?.leetcodeUsername || '');
                  setProfilePicture(user?.profilePicture || '');
                  setFeedback(null);
                  setIsEditing(true);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 px-3.5 py-2.5 rounded-xl border text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Personal Progress Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="vcc-text-secondary text-xs text-slate-500">Completion</div>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {completionPct}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{totalProblems} Curriculum</div>
        </div>
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 p-4 shadow-sm">
          <div className="text-xs text-emerald-700 dark:text-emerald-400">Solved</div>
          <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
            {solvedCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {summary?.beginner && summary.beginner.totalProblems > 0
              ? `Beg ${summary.beginner.solvedCount}/${summary.beginner.totalProblems} • Adv ${summary.advanced?.solvedCount ?? 0}/${summary.advanced?.totalProblems ?? 100}`
              : 'Verified Accepted'}
          </div>
        </div>
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-orange-200 dark:border-orange-900/60 p-4 shadow-sm">
          <div className="text-xs text-orange-700 dark:text-orange-400">Need Review</div>
          <div className="text-2xl font-extrabold text-orange-700 dark:text-orange-300 mt-1">
            {reviewCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">In Progress</div>
        </div>
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="vcc-text-secondary text-xs text-slate-500">Not Started</div>
          <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">
            {notStartedCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Remaining</div>
        </div>
      </div>

      {/* View or Edit Details Card */}
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h3 className="vcc-heading-section text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          {isEditing ? 'Edit Personal Information' : 'Member Profile & Registration Details'}
        </h3>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-edit-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="profile-edit-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {!isCoordinator && (
                <div>
                  <label
                    htmlFor="profile-edit-section"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Section (1 to 18)
                  </label>
                  <select
                    id="profile-edit-section"
                    value={section}
                    onChange={(e) => setSection(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {ALL_SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="profile-edit-leetcode"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  LeetCode Username
                </label>
                <input
                  id="profile-edit-leetcode"
                  type="text"
                  value={leetcodeUsername}
                  onChange={(e) => setLeetcodeUsername(e.target.value)}
                  placeholder="Enter public LeetCode username (leave blank to unlink)"
                  pattern="[A-Za-z0-9_\-]{1,30}"
                  title="Public LeetCode username (letters, numbers, _ or -)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Must be unique. Saving rebuilds and syncs progress from the newly entered account.
                </p>
              </div>

              {isCoordinator ? (
                <>
                  <div>
                    <label
                      htmlFor="profile-edit-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Registered Email Address
                    </label>
                    <input
                      id="profile-edit-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Profile Picture
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {profilePicture && (
                        <img
                          src={profilePicture}
                          alt="Selected profile preview"
                          className="w-9 h-9 rounded-lg object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                        />
                      )}
                      <label className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition">
                        <Camera className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </label>
                      {profilePicture && (
                        <button
                          type="button"
                          onClick={() => setProfilePicture('')}
                          className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Registered Email Address (Read-Only)
                  </label>
                  <div className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 break-all">
                    {user?.email}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-3 gap-3 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-semibold">Registration No:</span>{' '}
                <span className="font-mono">{user?.regNo}</span>
              </div>
              <div>
                <span className="font-semibold">Account Role:</span> {user?.role}
              </div>
              <div>
                <span className="font-semibold">Assigned Batch:</span> Batch {studentBatch}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5" /> Full Name
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-1">{user?.name}</div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Registered Email
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-1 break-all">
                {user?.email}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" /> LeetCode Username
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {hasLinkedLc ? `@${user.leetcodeUsername}` : 'Not Connected'}
                </span>
                {hasLinkedLc && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isLcUnavailable
                        ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                    }`}
                  >
                    {isLcUnavailable ? (
                      <>
                        <AlertTriangle className="w-3 h-3" /> Sync Unavailable
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Active Sync
                      </>
                    )}
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Registration Details
              </div>
              <div className="font-semibold text-slate-900 dark:text-white mt-1">
                {user?.regNo} •{' '}
                {isCoordinator
                  ? 'Program Coordinator'
                  : `Batch ${studentBatch} • Section ${user?.section}`}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 sm:col-span-2">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Activity &amp; Sync Timestamps
              </div>
              <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  Registered: <strong>{formatDateTime(user?.createdAt)}</strong>
                </span>
                <span>
                  Last LeetCode Sync: <strong>{formatDateTime(syncInfo.lastSyncedAt)}</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
