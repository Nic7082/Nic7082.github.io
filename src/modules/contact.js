import siteConfig from '../config/site.json';

const COPY_RESET_DELAY_MS = 1800;

/**
 * Binds contact links from centralized site configuration and wires the
 * primary email copy-to-clipboard button.
 */
export function initContact() {
  const emailLink = document.getElementById('contactEmailLink');
  const universityEmailLink = document.getElementById('contactUniversityEmailLink');
  const githubLink = document.getElementById('contactGithubLink');
  const linkedinLink = document.getElementById('contactLinkedinLink');
  const phoneLink = document.getElementById('contactPhoneLink');
  const locationEl = document.getElementById('contactLocation');
  const resumeLink = document.getElementById('contactResumeLink');
  const copyEmailBtn = document.getElementById('copyEmailBtn');

  if (emailLink) {
    emailLink.href = `mailto:${siteConfig.email}`;
    emailLink.textContent = siteConfig.email;
  }
  if (universityEmailLink) {
    universityEmailLink.href = `mailto:${siteConfig.universityEmail}`;
    universityEmailLink.textContent = siteConfig.universityEmail;
  }
  if (githubLink) {
    githubLink.href = siteConfig.github;
    githubLink.textContent = `${siteConfig.githubLabel} ↗`;
  }
  if (linkedinLink) {
    linkedinLink.href = siteConfig.linkedin;
    linkedinLink.textContent = `${siteConfig.linkedinLabel} ↗`;
  }
  if (phoneLink) {
    phoneLink.href = siteConfig.phoneHref;
    phoneLink.textContent = siteConfig.phone;
  }
  if (locationEl) {
    locationEl.textContent = siteConfig.location;
  }
  if (resumeLink) {
    resumeLink.href = siteConfig.resumePath;
  }

  if (!copyEmailBtn) return;

  const targetEmail = siteConfig.email || copyEmailBtn.dataset.copy;
  if (targetEmail) {
    copyEmailBtn.dataset.copy = targetEmail;
  }

  let resetTimer = null;
  const defaultLabel = copyEmailBtn.textContent || 'Copy';

  copyEmailBtn.addEventListener('click', async () => {
    const value = copyEmailBtn.dataset.copy;
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      copyEmailBtn.textContent = 'Copied ✓';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyEmailBtn.textContent = defaultLabel;
        resetTimer = null;
      }, COPY_RESET_DELAY_MS);
    } catch {
      copyEmailBtn.textContent = value;
    }
  });
}
