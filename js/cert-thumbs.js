/**
 * CERTIFICATE PDF THUMBNAIL RENDERER
 * Renders page 1 of each official PDF certificate onto its <canvas> card thumbnail.
 */
(function () {
  'use strict';

  const canvases = document.querySelectorAll('canvas.cert-pdf-canvas[data-pdf]');
  if (!canvases.length) return;

  function renderAll() {
    if (!window.pdfjsLib) return;
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    canvases.forEach(async (canvas) => {
      if (canvas.dataset.rendered) return;
      canvas.dataset.rendered = '1';
      const url = canvas.dataset.pdf;
      const wrap = canvas.parentElement;

      try {
        const pdf = await window.pdfjsLib.getDocument(url).promise;
        const page = await pdf.getPage(1);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 720;
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale: scale });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport: viewport }).promise;
        canvas.classList.add('is-loaded');
        if (wrap) wrap.classList.add('is-loaded');
      } catch (err) {
        if (wrap) wrap.classList.add('is-error');
      }
    });
  }

  if (window.pdfjsLib) {
    renderAll();
  } else {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    script.onload = renderAll;
    document.head.appendChild(script);
  }
})();
