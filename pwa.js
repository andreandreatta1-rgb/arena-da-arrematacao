(function () {
  const installButton = document.getElementById("pwaInstallBtn");
  let deferredInstallPrompt = null;

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
  const canUseServiceWorker =
    "serviceWorker" in navigator && (window.location.protocol === "https:" || isLocalhost);
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  function showInstallButton(label) {
    if (!installButton || isStandalone) return;
    installButton.textContent = label;
    installButton.classList.remove("hidden");
  }

  function hideInstallButton() {
    if (!installButton) return;
    installButton.classList.add("hidden");
  }

  if (canUseServiceWorker) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // A versao web continua funcionando mesmo se o registro PWA falhar.
      });
    });
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallButton("Instalar app");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    hideInstallButton();
  });

  if (installButton) {
    installButton.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        hideInstallButton();
        return;
      }

      if (isIos && !isStandalone) {
        window.alert("No iPhone: toque em Compartilhar e escolha Adicionar a Tela de Inicio.");
      }
    });
  }

  if (isIos && !isStandalone) {
    showInstallButton("Instalar no iPhone");
  }
})();
