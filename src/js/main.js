// Progressive enhancement only: every section is readable without this file.

const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

// 1. Theme toggle: follows the system until the visitor picks one.
function initThemeToggle() {
    const button = document.getElementById('theme-toggle');
    if (!button) return;

    const current = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');
    const syncLabel = () => {
        const next = current() === 'dark' ? 'light' : 'dark';
        button.setAttribute('aria-label', `Switch to ${next} theme`);
    };

    button.addEventListener('click', () => {
        const next = current() === 'dark' ? 'light' : 'dark';
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch { /* private mode */ }
        syncLabel();
    });
    darkQuery.addEventListener('change', syncLabel);
    syncLabel();
}

// 2. Mark the nav link of the section in view.
function initActiveNav() {
    const links = [...document.querySelectorAll('.nav-list a[href^="#"]')];
    const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
                if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach((s) => observer.observe(s));
}

// 3. Skill filter: highlight experience points and projects that use a skill.
function initSkillFilter() {
    const chips = [...document.querySelectorAll('.chip[data-skill]')];
    const status = document.getElementById('filter-status');
    // every item that can match; items without data-skills simply dim
    const items = [...document.querySelectorAll('.role-points li, .mini-list li, .project-row, .project-card')];
    if (!chips.length) return;

    const apply = (skill, label) => {
        let count = 0;
        items.forEach((el) => {
            const skills = (el.dataset.skills || '').split(/\s+/);
            const match = skill && skills.includes(skill);
            el.classList.toggle('is-match', Boolean(match));
            el.classList.toggle('is-dim', Boolean(skill) && !match);
            if (match) count += 1;
        });
        status.textContent = skill
            ? `${count} ${count === 1 ? 'item uses' : 'items use'} ${label}. Press the chip again to clear.`
            : '';
    };

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const on = chip.getAttribute('aria-pressed') !== 'true';
            chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
            chip.setAttribute('aria-pressed', String(on));
            apply(on ? chip.dataset.skill : null, chip.textContent.trim());
        });
    });
}

// 4. Print / save as PDF (the print stylesheet turns the page into a CV).
function initPrint() {
    const button = document.getElementById('print-cv');
    if (button) button.addEventListener('click', () => window.print());
}

// 5. Copy email with visible and announced feedback.
function initCopyEmail() {
    const button = document.getElementById('copy-email');
    const status = document.getElementById('copy-status');
    if (!button) return;
    if (!navigator.clipboard) { button.hidden = true; return; }

    const label = button.querySelector('.copy-label');
    let timer;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.email);
            label.textContent = 'Copied';
            button.dataset.copied = 'true';
            status.textContent = 'Email address copied to clipboard';
        } catch {
            label.textContent = 'Copy failed';
            status.textContent = 'Could not copy. Use the email link instead.';
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
            label.textContent = 'Copy email';
            delete button.dataset.copied;
            status.textContent = '';
        }, 2000);
    });
}

function initYear() {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
}

initThemeToggle();
initActiveNav();
initSkillFilter();
initPrint();
initCopyEmail();
initYear();
