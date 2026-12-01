(() => {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  const logo = new URL("assets/doctolib.png", document.currentScript.src);
  const dialog = document.createElement("dialog");
  dialog.className = "doctolib-dialog";
  dialog.id = "doctolib-preview";
  dialog.setAttribute("aria-labelledby", "doctolib-title");
  dialog.setAttribute("aria-describedby", "doctolib-note");
  dialog.innerHTML = `
    <div class="doctolib-bar">
      <img width="101" height="26" alt="Doctolib">
      <button class="doctolib-close" type="button" aria-label="Buchungsvorschau schließen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <div class="doctolib-content">
      <p class="doctolib-preview-label">Vorschau</p>
      <h2 id="doctolib-title" tabindex="-1">Termin online vereinbaren</h2>
      <p class="doctolib-practice">Bartels &amp; Bartels · Bonn</p>
      <fieldset>
        <legend>Fachgebiet wählen</legend>
        <label class="doctolib-choice"><input type="radio" name="doctolib-fachgebiet" value="1285" required>Zahnarzt</label>
        <label class="doctolib-choice"><input type="radio" name="doctolib-fachgebiet" value="1131" required>Zahnmedizinischer Prophylaxeassistent (ZMP)</label>
      </fieldset>
      <p class="doctolib-validation" role="alert" hidden>Bitte wählen Sie ein Fachgebiet.</p>
      <p class="doctolib-note" id="doctolib-note">Mit Ihrer Auswahl geht es bei Doctolib weiter. Dort geben Sie an, ob Sie schon einmal in der Praxis waren.</p>
      <a class="doctolib-continue" target="_top" rel="noreferrer">Bei Doctolib fortfahren</a>
    </div>`;
  dialog.querySelector("img").src = logo.href;
  document.body.append(dialog);

  let opener;
  const proceed = dialog.querySelector(".doctolib-continue");
  const validation = dialog.querySelector(".doctolib-validation");
  document.querySelectorAll("a[data-doctolib]").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
  });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-doctolib]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    proceed.href = link.href;
    validation.hidden = true;
    dialog.querySelectorAll("input").forEach(input => { input.checked = false; });
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector("h2").focus({ preventScroll: true });
  });

  dialog.addEventListener("change", event => {
    if (!event.target.matches("input[name=doctolib-fachgebiet]")) return;
    const destination = new URL(opener.href);
    destination.pathname = destination.pathname.replace(/\/$/, "") + "/new-patient";
    destination.search = new URLSearchParams({ specialityId: event.target.value, source: "profile" });
    proceed.href = destination.href;
    validation.hidden = true;
  });
  proceed.addEventListener("click", event => {
    if (dialog.querySelector("input:checked")) return;
    event.preventDefault();
    validation.hidden = false;
    dialog.querySelector("input").focus();
  });
  dialog.querySelector(".doctolib-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    dialog.querySelectorAll("input").forEach(input => { input.checked = false; });
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });
})();

/* Let the hero action reopen the inline card after it has been collapsed. */
document.querySelectorAll('a[href="#doctolib-inline"]').forEach(link => {
  link.addEventListener("click", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const card = document.getElementById("doctolib-inline");
    if (!card) return;
    event.preventDefault();
    card.open = true;
    card.scrollIntoView({ behavior: "instant", block: "nearest" });
    card.querySelector("input[type=radio]")?.focus({ preventScroll: true });
  });
});
