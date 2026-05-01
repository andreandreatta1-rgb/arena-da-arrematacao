import { TRACKS, WEEK_PREVIEWS, getTrackWeek } from "./data.js";

const root = document.getElementById("materialView");

function buildList(items) {
  return `
    <ul class="material-section-list">
      ${(items || []).map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function buildResourceCards(resources) {
  if (!resources?.length) return "<p>Nenhum anexo extra para esta semana.</p>";

  return `
    <div class="resource-list">
      ${resources
        .map(
          (resource) => `
        <a
          class="resource-card"
          href="${resource.href}"
          target="${resource.newTab ? "_blank" : "_self"}"
          rel="${resource.newTab ? "noreferrer" : ""}"
          ${resource.download ? "download" : ""}
        >
          <span class="resource-kind">${resource.kind}</span>
          <strong>${resource.title}</strong>
          <small>${resource.description}</small>
          <span class="resource-cta">${resource.actionLabel}</span>
        </a>
      `,
        )
        .join("")}
    </div>
  `;
}

function buildSectionLink(trackId, week, section, label, currentSection) {
  const active = section === currentSection ? "active" : "";
  return `
    <a class="ghost-btn small material-nav-link ${active}" href="./material.html?track=${trackId}&week=${week}&section=${section}">
      ${label}
    </a>
  `;
}

function renderNotFound() {
  root.innerHTML = `
    <article class="card material-hero">
      <div class="material-hero-copy">
        <p class="eyebrow">Material nao encontrado</p>
        <h2>Esta combinacao de trilha e semana nao existe.</h2>
        <p>Volte para a jornada principal e escolha uma semana valida no mapa.</p>
      </div>
    </article>
  `;
}

function renderMaterialPage() {
  const params = new URLSearchParams(window.location.search);
  const trackId = params.get("track") || "leilao";
  const weekNumber = Number(params.get("week") || 1);
  const section = params.get("section") || "overview";
  const embed = params.get("embed") === "1";

  const track = TRACKS[trackId];
  const weekData = getTrackWeek(trackId, weekNumber);

  if (!track || !weekData) {
    renderNotFound();
    return;
  }

  document.body.classList.toggle("material-embed", embed);

  const study = weekData.study;
  const extraResources = (study.resources || []).filter(
    (resource) => !resource.href.startsWith("./material.html"),
  );

  document.title = `${track.title} - Semana ${weekNumber} | Arena da Arrematacao`;

  root.innerHTML = `
    <article class="card material-hero">
      <div class="material-hero-copy">
        <p class="eyebrow">${track.title} | semana ${weekNumber}</p>
        <h2>${weekData.title}</h2>
        <p>${weekData.focus}</p>
      </div>

      <div class="material-kpis">
        <article class="material-kpi">
          <p>Preview da jornada</p>
          <strong>${WEEK_PREVIEWS[weekNumber]}</strong>
        </article>
        <article class="material-kpi">
          <p>Deveria dominar</p>
          <strong>${weekData.shouldMaster.length} pontos</strong>
        </article>
        <article class="material-kpi">
          <p>Proximos passos</p>
          <strong>${weekData.nextSteps.length} acoes</strong>
        </article>
        <article class="material-kpi">
          <p>Quiz da semana</p>
          <strong>${weekData.quiz.length} perguntas</strong>
        </article>
      </div>

      <nav class="material-nav">
        ${buildSectionLink(trackId, weekNumber, "overview", "Visao geral", section)}
        ${buildSectionLink(trackId, weekNumber, "materials", "Materiais", section)}
        ${buildSectionLink(trackId, weekNumber, "summary", "Resumo", section)}
        ${buildSectionLink(trackId, weekNumber, "case", "Caso", section)}
        ${buildSectionLink(trackId, weekNumber, "test", "Teste", section)}
        ${buildSectionLink(trackId, weekNumber, "next", "Proximos passos", section)}
      </nav>
    </article>

    <div class="material-grid">
      <section class="card material-section ${section === "overview" ? "material-section-active" : ""}" data-section="overview">
        <p class="eyebrow">Conteudo central</p>
        <h3>Leitura orientadora</h3>
        <p>${study.lesson}</p>
        <p class="material-note">${track.title} nesta semana pede clareza antes de velocidade.</p>
        ${buildList(weekData.shouldMaster)}
      </section>

      <section class="card material-section ${section === "materials" ? "material-section-active" : ""}" data-section="materials">
        <p class="eyebrow">Materiais</p>
        <h3>O que abrir e consumir</h3>
        ${buildList(study.requiredMaterials)}
        ${buildResourceCards(extraResources)}
      </section>

      <section class="card material-section ${section === "summary" ? "material-section-active" : ""}" data-section="summary">
        <p class="eyebrow">Resumo para consolidar</p>
        <h3>O que precisa ficar claro</h3>
        ${buildList(study.summary)}
      </section>

      <section class="card material-section ${section === "case" ? "material-section-active" : ""}" data-section="case">
        <p class="eyebrow">Caso pratico</p>
        <h3>Aplicacao da semana</h3>
        <p>${study.caseStudy.scenario}</p>
        <p class="material-note">${study.caseStudy.deliverable}</p>
        ${buildList(study.caseStudy.checkpoints)}
      </section>

      <section class="card material-section ${section === "test" ? "material-section-active" : ""}" data-section="test">
        <p class="eyebrow">Teste de absorcao</p>
        <h3>Como provar que absorveu</h3>
        <p>${study.absorptionTest.prompt}</p>
        ${buildList(study.absorptionTest.evidence)}
        <p class="material-note">${study.absorptionTest.success}</p>
      </section>

      <section class="card material-section ${section === "next" ? "material-section-active" : ""}" data-section="next">
        <p class="eyebrow">Proximos passos</p>
        <h3>O que deveria estar encaminhado</h3>
        ${buildList(weekData.nextSteps)}
      </section>
    </div>
  `;

  const activeSection = root.querySelector(`[data-section="${section}"]`);
  if (activeSection) {
    requestAnimationFrame(() => {
      activeSection.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
}

renderMaterialPage();
