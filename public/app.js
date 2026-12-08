// відкриття і закриття вікна коментарів
document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) document.getElementById(open.dataset.open).showModal();
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  if (e.target.tagName === 'DIALOG') e.target.close(); // клік поза вікном
});

// лайки, коментарі та підписки без перезавантаження сторінки
document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (!form.matches('[data-ajax]')) return;
  e.preventDefault();
  if (form.dataset.busy) return; // захист від подвійного натискання
  form.dataset.busy = '1';
  try {
    const response = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
    if (new URL(response.url).pathname === '/login') return location.assign('/login');
    if (!response.ok) throw new Error(response.status);

    // сервер повертає оновлену сторінку, а ми замінюємо лише потрібні шматки
    const fresh = new DOMParser().parseFromString(await response.text(), 'text/html');
    document.querySelectorAll('[data-part]').forEach((el) => {
      const next = fresh.querySelector(`[data-part="${el.dataset.part}"]`);
      if (next && next.innerHTML !== el.innerHTML) {
        el.innerHTML = next.innerHTML;
        if (el.matches('.comment-list')) el.scrollTop = el.scrollHeight;
      }
    });
    if (form.matches('.comment-form')) form.reset();
  } catch {
    alert('Не вдалося виконати дію. Оновіть сторінку.');
  } finally {
    delete form.dataset.busy;
  }
});
