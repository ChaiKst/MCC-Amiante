document.addEventListener('DOMContentLoaded', () => {
  const cfg = window.SITE_CONFIG || {};

  document.querySelectorAll('[data-config="company-name"]').forEach(el => {
    el.textContent = cfg.companyName;
  });
  document.querySelectorAll('[data-config="contact-email"]').forEach(el => {
    el.textContent = cfg.contactEmail;
    if (el.tagName === 'A') el.href = `mailto:${cfg.contactEmail}`;
  });

  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      mainNav.classList.toggle('is-open');
      navToggle.textContent = isExpanded ? 'Menu' : 'Fermer';
    });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const motifParam = urlParams.get('element');
  if (motifParam) {
    const selectSituation = document.getElementById('type-materiau');
    if (selectSituation) {
      Array.from(selectSituation.options).forEach(opt => {
        if (opt.value === motifParam) opt.selected = true;
      });
    }
  }

  const form = document.getElementById('diagnostic-form');
  const previewPanel = document.getElementById('dossier-preview-panel');
  const previewText = document.getElementById('dossier-pre-content');
  const mailtoDirectLink = document.getElementById('direct-mailto-trigger');
  const copyDossierBtn = document.getElementById('copy-dossier-btn');
  const downloadDossierBtn = document.getElementById('download-dossier-btn');

  if (form) {
    const buildStructuredDossier = (formData) => [
      `=============================================================`,
      `DEMANDE DE DEVIS DÉSAMIANTAGE — ${cfg.companyFullName || 'MCC Amiante'}`,
      `=============================================================`,
      `Date : ${new Date().toLocaleDateString('fr-FR')}`,
      ``,
      `Nom / Société       : ${formData.get('nom') || 'Non renseigné'}`,
      `Téléphone           : ${formData.get('telephone') || 'Non renseigné'}`,
      `E-mail              : ${formData.get('email') || 'Non renseigné'}`,
      `Commune du chantier : ${formData.get('commune') || 'Haute-Garonne'}`,
      `Matériau amianté    : ${formData.get('materiau') || 'Fibrociment / Amiante solide'}`,
      `Surface / Quantité  : ${formData.get('quantite') || 'À estimer'}`,
      ``,
      `DÉTAILS DU CHANTIER (accès, hauteur, diagnostic disponible) :`,
      `${formData.get('description') || 'Aucune précision complémentaire.'}`,
      `=============================================================`
    ].join('\n');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const dossierContent = buildStructuredDossier(formData);
      const subject = `[Devis Désamiantage - ${formData.get('commune') || '31'}] ${formData.get('materiau') || 'Amiante solide'}`;

      if (cfg.formEndpointUrl && cfg.formEndpointUrl.startsWith('http')) {
        try {
          const response = await fetch(cfg.formEndpointUrl, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: formData
          });
          if (response.ok) {
            previewText.textContent = dossierContent;
            previewPanel.classList.add('is-visible');
            return;
          }
        } catch (err) {
          console.warn('Bascule sur mailto direct.', err);
        }
      }

      if (previewText && previewPanel) {
        previewText.textContent = dossierContent;
        previewPanel.classList.add('is-visible');
      }

      const mailtoHref = `mailto:${encodeURIComponent(cfg.contactEmail || 'tps.toulouse31@gmail.com')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(dossierContent)}`;
      if (mailtoDirectLink) mailtoDirectLink.href = mailtoHref;
      window.location.href = mailtoHref;
    });

    if (copyDossierBtn && previewText) {
      copyDossierBtn.addEventListener('click', async () => {
        await navigator.clipboard.writeText(previewText.textContent);
        const orig = copyDossierBtn.textContent;
        copyDossierBtn.textContent = 'Texte copié';
        setTimeout(() => { copyDossierBtn.textContent = orig; }, 2500);
      });
    }

    if (downloadDossierBtn && previewText) {
      downloadDossierBtn.addEventListener('click', () => {
        const blob = new Blob([previewText.textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'devis-desamiantage-fibrociment.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  }
});