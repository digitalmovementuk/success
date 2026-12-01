const callback = document.querySelector('form[data-callback]');
if (callback) {
  callback.addEventListener('submit', event => {
    event.preventDefault();
    const phone = callback.elements.telefon.value.trim();
    const name = callback.elements.name.value.trim();
    const message = ['Guten Tag,', '', 'bitte rufen Sie mich unter ' + phone + ' zurück.', name, '', 'Vielen Dank!'].filter((line, index) => index !== 3 || line).join('\n');
    const draft = 'mailto:info@bartels-und-bartels.de?subject=' + encodeURIComponent('Bitte um Rückruf') + '&body=' + encodeURIComponent(message);
    const contact = document.createElement('a');
    contact.href = 'https://bartels-und-bartels.de/terminvereinbarung/';
    contact.target = '_top';
    contact.textContent = 'Kontaktformular der Praxis';
    callback.querySelector('[role="status"]').replaceChildren('Bitte senden Sie die Nachricht in Ihrem E-Mail-Programm. Alternativ nutzen Sie das ', contact, '.');
    window.location.href = draft;
  });
}
