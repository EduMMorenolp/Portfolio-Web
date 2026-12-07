// ./js/form.js

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  function showToast(message, isError = false) {
    const existing = document.getElementById('form-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'form-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      background-color: ${isError ? '#dc2626' : '#16a34a'};
      color: #ffffff;
      padding: 12px 22px;
      border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
      font-size: 0.95rem;
      font-weight: 600;
      z-index: 2000;
      max-width: 90vw;
      text-align: center;
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3500);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const encodedEmail = form.dataset.email;
    if (!encodedEmail) return;

    const email = atob(encodedEmail);
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : '';

    const name = form.querySelector('#name')?.value.trim() || '';
    const senderEmail = form.querySelector('#email')?.value.trim() || '';
    const message = form.querySelector('#message')?.value.trim() || '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = window.uiStrings?.formSending || 'Enviando...';
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name,
          email: senderEmail,
          message,
          _captcha: 'false',
          _subject: `Nuevo mensaje desde Portfolio Web - ${name}`
        })
      });

      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }

      form.reset();
      showToast(window.uiStrings?.formSuccess || '✅ ¡Mensaje enviado con éxito!', false);
    } catch (err) {
      console.error('Contact form submission failed:', err);
      showToast(
        window.uiStrings?.formError || '❌ Hubo un error al enviar el mensaje. Intentá nuevamente.',
        true
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
});
