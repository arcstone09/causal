(() => {
  const dialog = document.getElementById('share-dialog');
  if (!dialog?.showModal) return;
  const address = dialog.querySelector('.share-url');
  const copy = dialog.querySelector('.share-copy');
  const label = copy.querySelector('span');
  const initial = label.textContent;
  const native = dialog.querySelector('.share-native');
  const data = {title: dialog.querySelector('#share-title').textContent, url: address.value};
  const korean = document.documentElement.lang.startsWith('ko');
  let reset;

  for (const button of document.querySelectorAll('.post-share')) {
    button.hidden = false;
    button.addEventListener('click', () => dialog.showModal());
  }
  dialog.querySelector('.share-dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(reset);
    label.textContent = initial;
    copy.classList.remove('copied');
    address.hidden = true;
  });

  function selectAddress() {
    address.hidden = false;
    address.focus();
    address.select();
  }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.url);
      if (!dialog.open) return;
      copy.classList.add('copied');
      label.textContent = korean ? '복사 완료' : 'Copied';
      clearTimeout(reset);
      reset = setTimeout(() => {
        label.textContent = initial;
        copy.classList.remove('copied');
      }, 1800);
    } catch {
      if (dialog.open) selectAddress();
    }
  });

  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    native.hidden = false;
    native.addEventListener('click', async () => {
      try {
        await navigator.share(data);
        dialog.close();
      } catch (error) {
        if (error.name !== 'AbortError' && dialog.open) selectAddress();
      }
    });
  }
})();
