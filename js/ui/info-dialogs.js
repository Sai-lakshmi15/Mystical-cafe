document.querySelectorAll("[data-info-dialog]").forEach((link) => {
  const dialog = document.getElementById(link.dataset.infoDialog);
  const closeButton = dialog.querySelector(".info-close");

  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (!dialog.open) dialog.showModal();
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
