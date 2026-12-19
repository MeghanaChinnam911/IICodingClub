import { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Link2,
  Hash,
  Layers,
  Calendar,
  Edit3,
  Save,
  X,
  Camera,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
} from 'lucide-react';
import ProgressDoughnut from './shared/ProgressDoughnut';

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

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
      <dt className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0 sm:w-48">
        <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </dt>
      <dd className="text-sm font-medium text-slate-800 dark:text-slate-100 sm:text-right break-words min-w-0 flex-1 flex flex-wrap sm:justify-end items-center gap-2">
        {children}
      </dd>
    </div>
  );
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

  const solvedSubtext =
    summary?.beginner && summary.beginner.totalProblems > 0
      ? `Beg ${summary.beginner.solvedCount}/${summary.beginner.totalProblems} • Adv ${summary.advanced?.solvedCount ?? 0}/${summary.advanced?.totalProblems ?? 100}`
      : 'Verified Accepted';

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
    <div className="max-w-4xl mx-auto space-y-5 vcc-fade-in">
      {/* Compact Profile Header */}
      <section className="vcc-panel px-5 sm:px-6 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-[#D8DEE8] dark:border-[#293548] bg-[#EEF1F6] dark:bg-[#182235] flex items-center justify-center shrink-0">
              {(isEditing ? profilePicture : user?.profilePicture) ? (
                <img
                  src={isEditing ? profilePicture : user.profilePicture}
                  alt={user?.name || 'Member avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-lg sm:text-xl font-semibold text-[#101C3D] dark:text-[#F1F5F9]">
                  {getInitials(user?.name)}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="vcc-heading-main text-xl sm:text-[24px] font-semibold truncate">
                  {user?.name}
                </h1>
                <span
                  className={`text-[12px] font-medium ${
                    isCoordinator
                      ? 'text-[#4F46E5] dark:text-[#818CF8]'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {isCoordinator ? 'Coordinator' : 'Student Member'}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                  {user?.regNo}
                </span>
                {!isCoordinator && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>Batch {studentBatch}</span>
                    <span aria-hidden="true">•</span>
                    <span>Section {user?.section}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {!isEditing && (
            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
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
                className="px-3.5 py-2 rounded-[3px] bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-xs font-medium inline-flex items-center gap-1.5 vcc-interactive cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`mt-4 px-3.5 py-2 rounded-[3px] border text-xs font-medium vcc-fade-in ${
              feedback.type === 'ok'
                ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </section>

      {/* Consolidated Progress Visualization */}
      <section className="vcc-panel px-5 sm:px-6 py-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="vcc-heading-section text-base sm:text-[18px] font-semibold">
              Curriculum Progress
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white tabular-nums">{solvedCount}</strong>{' '}
              of{' '}
              <strong className="text-slate-900 dark:text-white tabular-nums">{totalProblems}</strong>{' '}
              curriculum problems solved.
            </p>
          </div>

          <ProgressDoughnut
            total={totalProblems}
            solved={solvedCount}
            review={reviewCount}
            notStarted={notStartedCount}
            size={136}
            strokeWidth={12}
            showSubtexts={true}
            solvedSubtext={solvedSubtext}
          />
        </div>
      </section>

      {/* Structured Member Information / Edit Form */}
      <section className="vcc-panel px-5 sm:px-6 py-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5EAF2] dark:border-[#293548]">
          <h2 className="vcc-heading-section text-base sm:text-[18px] font-semibold">
            {isEditing ? 'Edit Personal Information' : 'Member Information'}
          </h2>
          {!isEditing && hasLinkedLc && onSyncNow && (
            <button
              type="button"
              disabled={syncingLc}
              onClick={onSyncNow}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] hover:bg-[#F7F8FC] dark:hover:bg-[#182235] text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] vcc-interactive cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 ${
                  syncingLc ? 'animate-spin' : ''
                }`}
              />
              <span>{syncingLc ? 'Syncing...' : 'Sync LeetCode'}</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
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
                  className="vcc-input w-full px-3 py-2 text-sm"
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
                    className="vcc-input w-full px-3 py-2 text-sm"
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
                  className="vcc-input w-full px-3 py-2 text-sm"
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
                      className="vcc-input w-full px-3 py-2 text-sm"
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
                          className="w-9 h-9 rounded-full object-cover border border-[#D8DEE8] dark:border-[#293548] shrink-0"
                        />
                      )}
                      <label className="px-3 py-2 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235] hover:bg-[#EEF1F6] dark:hover:bg-[#1E2A40] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer vcc-interactive">
                        <Camera className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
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
                          className="px-3 py-2 rounded-[3px] border border-rose-300 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium inline-flex items-center gap-1 cursor-pointer vcc-interactive"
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
                  <div className="px-3 py-2 text-sm rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235] text-[#64748B] dark:text-[#94A3B8] break-all">
                    {user?.email}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Registration No:{' '}
                <strong className="font-mono text-slate-700 dark:text-slate-200">{user?.regNo}</strong>
              </span>
              <span>
                Role: <strong className="text-slate-700 dark:text-slate-200 capitalize">{user?.role}</strong>
              </span>
              {!isCoordinator && (
                <span>
                  Assigned Batch:{' '}
                  <strong className="text-slate-700 dark:text-slate-200">Batch {studentBatch}</strong>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelEdit}
                className="px-3.5 py-2 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] text-xs font-medium hover:bg-[#F7F8FC] dark:hover:bg-[#182235] inline-flex items-center gap-1.5 vcc-interactive cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-[3px] bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 vcc-interactive cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <InfoRow icon={UserIcon} label="Full Name">
              <span>{user?.name}</span>
            </InfoRow>

            <InfoRow icon={Mail} label="Registered Email">
              <span className="break-all">{user?.email}</span>
            </InfoRow>

            <InfoRow icon={Hash} label="Registration Number">
              <span className="font-mono">{user?.regNo}</span>
            </InfoRow>

            {!isCoordinator && (
              <>
                <InfoRow icon={Layers} label="Batch">
                  <span>Batch {studentBatch}</span>
                </InfoRow>

                <InfoRow icon={Layers} label="Section">
                  <span>Section {user?.section}</span>
                </InfoRow>
              </>
            )}

            <InfoRow icon={Link2} label="LeetCode Account">
              <span className="font-mono">
                {hasLinkedLc ? `@${user.leetcodeUsername}` : 'Not Connected'}
              </span>
              {hasLinkedLc && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    isLcUnavailable
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {isLcUnavailable ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" /> Sync Unavailable
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Connected
                    </>
                  )}
                </span>
              )}
            </InfoRow>

            <InfoRow icon={Calendar} label="Registered On">
              <span className="text-slate-600 dark:text-slate-300 font-normal">
                {formatDateTime(user?.createdAt)}
              </span>
            </InfoRow>

            <InfoRow icon={Clock} label="Last LeetCode Sync">
              <span className="text-slate-600 dark:text-slate-300 font-normal">
                {formatDateTime(syncInfo.lastSyncedAt)}
              </span>
            </InfoRow>
          </dl>
        )}
      </section>
    </div>
  );
}
