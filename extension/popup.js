async function renderPopup() {
  const authEl = document.getElementById('authStatus');
  const syncEl = document.getElementById('lastSync');
  const { vccToken, vccUser, vccApiBase, lastSync } = await chrome.storage.local.get([
    'vccToken',
    'vccUser',
    'vccApiBase',
    'lastSync',
  ]);

  if (vccToken) {
    const roleLabel = vccUser?.role === 'coordinator' ? 'Coordinator' : 'Student';
    const accountLabel = vccUser?.label ? ` (${vccUser.label} • ${roleLabel})` : '';
    authEl.textContent = `Account Linked${accountLabel}`;
    authEl.className = 'badge linked';
  } else {
    authEl.textContent = 'Sign in to Portal to Link';
    authEl.className = 'badge unlinked';
  }

  const apiLine = vccApiBase ? `\nBackend: ${vccApiBase}` : '';

  if (!lastSync) {
    syncEl.textContent = `Waiting for an Accepted submission on LeetCode.${apiLine}`;
    syncEl.style.whiteSpace = 'pre-line';
    return;
  }

  if (lastSync.ok) {
    syncEl.textContent = `Last verified: LC ${lastSync.lcNumber} (${lastSync.slug}) — Solved${apiLine}`;
  } else {
    syncEl.textContent = `Last event (${lastSync.slug || 'problem'}): ${lastSync.reason}${apiLine}`;
  }
  syncEl.style.whiteSpace = 'pre-line';
}

document.addEventListener('DOMContentLoaded', renderPopup);
