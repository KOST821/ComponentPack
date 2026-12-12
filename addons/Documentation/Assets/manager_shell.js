import { COMPONENTS } from "./component_data.js";
import {
  THEME_GROUPS,
  applyThemeColors,
  cssColorToHex,
  getActiveColors,
  parseAndApplyTresText,
  resetThemeColors,
} from "./godot_theme_colors.js";

const dom = {
  treeContent: document.getElementById("treeContent"),
  search: document.getElementById("search"),
  welcome: document.getElementById("welcome"),
  viewer: document.getElementById("viewer"),
  breadcrumb: document.getElementById("breadcrumb"),
};

const state = {
  selected: null,
  frame: null,
  headingItems: [],
  categoryOpen: new Set(),
  expandedComponents: new Set(),
  loadToken: 0,
};

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

function buildCategoryTree(items) {
  const root = {};

  items.forEach((component) => {
    const parts = (component.category || "Other")
      .split("/")
      .map((part) => part.trim())
      .filter(Boolean);

    let level = root;
    let currentNode = null;
    const path = [];

    parts.forEach((part) => {
      path.push(part);
      if (!level[part]) {
        level[part] = {
          name: part,
          path: path.join("/"),
          children: {},
          components: [],
        };
      }
      currentNode = level[part];
      level = currentNode.children;
    });

    currentNode.components.push(component);
  });

  return root;
}

function matchesComponent(component, term) {
  if (!term) return true;
  const haystack =
    `${component.name} ${component.category || ""} ${component.description || ""}`.toLowerCase();
  return haystack.includes(term);
}

function nodeHasMatches(node, term, inheritedMatch = false) {
  const categoryMatches =
    inheritedMatch || (!!term && node.path.toLowerCase().includes(term));
  if (!term || categoryMatches) return true;
  if (node.components.some((c) => matchesComponent(c, term))) return true;
  return Object.values(node.children).some((child) =>
    nodeHasMatches(child, term, categoryMatches),
  );
}

function setActiveToc(activeButton) {
  document
    .querySelectorAll(".toc-link")
    .forEach((el) => el.classList.remove("active"));
  if (activeButton) activeButton.classList.add("active");
}

function jumpToHeading(id, button) {
  try {
    const target = state.frame?.contentDocument?.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveToc(button);
    }
  } catch {
    if (state.frame) {
      state.frame.contentWindow.location.hash = encodeURIComponent(id);
    }
  }
}

function getTargetDocs() {
  const docs = [document];
  try {
    if (state.frame?.contentDocument) {
      docs.push(state.frame.contentDocument);
    }
  } catch {
    // Ignore cross-origin frame access errors
  }
  return docs;
}

function adaptEmbeddedDocument(doc) {
  const style = doc.createElement("style");
  style.textContent = `
    html { scroll-behavior: smooth; }
    body {
      display: block !important;
      min-height: 100vh;
    }
    body > .sidebar { display: none !important; }
    #docs-root.content {
      max-width: 100% !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 25px clamp(18px, 4vw, 48px) 70px !important;
    }
  `;
  doc.head.appendChild(style);
}

function extractHeadings(doc) {
  const seenIds = new Set();
  const nodes = [...doc.querySelectorAll("#docs-root h2.component-title")];

  return nodes
    .map((node, index) => {
      let id = node.id || `section-${index}`;
      if (seenIds.has(id)) {
        id = `${id}-${index}`;
        node.id = id;
      }
      seenIds.add(id);

      return {
        id,
        label: node.textContent.replace(/\s+/g, " ").trim(),
      };
    })
    .filter((item) => item.label);
}

function renderTree() {
  const term = dom.search.value.trim().toLowerCase();
  const groups = buildCategoryTree(COMPONENTS);
  dom.treeContent.innerHTML = "";

  function renderComponentRow(component, container) {
    const wrapper = document.createElement("div");
    const isSelected = state.selected?.name === component.name;
    const isExpanded =
      state.expandedComponents.has(component.name) || isSelected;

    const row = document.createElement("button");
    row.className = `component-row${isSelected ? " active" : ""}`;
    row.title = component.description || component.name;
    row.innerHTML = `
      <span class="chev">${isExpanded ? "▾" : "▸"}</span>
      <span class="component-name">${escapeHtml(component.name)}</span>
    `;

    row.addEventListener("click", () => {
      if (isSelected) {
        state.expandedComponents.has(component.name)
          ? state.expandedComponents.delete(component.name)
          : state.expandedComponents.add(component.name);
        renderTree();
      } else {
        state.expandedComponents.add(component.name);
        loadComponent(component);
      }
    });

    wrapper.appendChild(row);

    if (isExpanded && isSelected && state.headingItems.length) {
      const toc = document.createElement("div");
      toc.className = "component-toc";

      state.headingItems.forEach((heading) => {
        const link = document.createElement("button");
        link.className = "toc-link";
        link.textContent = heading.label;
        link.title = `${component.name} — ${heading.label}`;
        link.addEventListener("click", () => jumpToHeading(heading.id, link));
        toc.appendChild(link);
      });

      wrapper.appendChild(toc);
    }

    container.appendChild(wrapper);
  }

  function renderCategoryNodes(nodes, container, inheritedMatch = false) {
    Object.values(nodes).forEach((node) => {
      const categoryMatches =
        inheritedMatch || (!!term && node.path.toLowerCase().includes(term));
      if (!nodeHasMatches(node, term, inheritedMatch)) return;

      const wrapper = document.createElement("div");
      const isOpen = state.categoryOpen.has(node.path) || !!term;

      const categoryButton = document.createElement("button");
      categoryButton.className = "category-row";
      categoryButton.innerHTML = `
        <span class="chev">${isOpen ? "▾" : "▸"}</span>
        <span>${escapeHtml(node.name)}</span>
      `;

      categoryButton.addEventListener("click", () => {
        state.categoryOpen.has(node.path)
          ? state.categoryOpen.delete(node.path)
          : state.categoryOpen.add(node.path);
        renderTree();
      });

      wrapper.appendChild(categoryButton);

      if (isOpen) {
        const childrenContainer = document.createElement("div");
        childrenContainer.className = "category-children";

        node.components.forEach((component) => {
          if (categoryMatches || matchesComponent(component, term)) {
            renderComponentRow(component, childrenContainer);
          }
        });

        renderCategoryNodes(node.children, childrenContainer, categoryMatches);
        wrapper.appendChild(childrenContainer);
      }

      container.appendChild(wrapper);
    });
  }

  renderCategoryNodes(groups, dom.treeContent);
}

function loadComponent(component) {
  state.selected = component;
  state.headingItems = [];
  const token = ++state.loadToken;

  dom.welcome.hidden = true;
  dom.viewer.hidden = false;
  dom.viewer.innerHTML = `<div class="loading">Loading ${escapeHtml(component.name)} documentation…</div>`;
  dom.breadcrumb.textContent = component.name;

  const frame = document.createElement("iframe");
  frame.className = "doc-frame";
  frame.title = `${component.name} documentation`;
  state.frame = frame;

  frame.onload = () => {
    if (token !== state.loadToken) return;

    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.querySelector("#docs-root")) {
        throw new Error(
          "The selected file does not look like a component documentation page.",
        );
      }

      adaptEmbeddedDocument(doc);
      applyThemeColors({}, [document, doc], false);
      state.headingItems = extractHeadings(doc);
      state.expandedComponents.add(component.name);
      renderTree();
    } catch (error) {
      dom.viewer.innerHTML = `
        <div class="error">
          <strong>Couldn't load ${escapeHtml(component.name)}.</strong>
          <p>${escapeHtml(error.message)}</p>
          <p>Serve the documentation folder from a local web server so the manager and component pages share the same origin.</p>
        </div>
      `;
    }
  };

  frame.onerror = () => {
    if (token !== state.loadToken) return;
    dom.viewer.innerHTML = `
      <div class="error">
        Unable to load <code>${escapeHtml(component.file)}</code>. Check the file path in <code>component_data_2.js</code>.
      </div>
    `;
  };

  frame.src = component.file;
  dom.viewer.replaceChildren(frame);
  renderTree();
}

function renderThemeControls() {
  const list = document.getElementById("themeColorList");
  if (!list) return;

  const current = getActiveColors();
  list.innerHTML = "";

  THEME_GROUPS.forEach((group) => {
    const heading = document.createElement("div");
    heading.className = "theme-group-title";
    heading.textContent = group.title;
    list.appendChild(heading);

    group.fields.forEach(({ key, label }) => {
      const row = document.createElement("label");
      row.className = "theme-color-row";

      const name = document.createElement("span");
      name.textContent = label;

      const picker = document.createElement("input");
      picker.type = "color";
      picker.value = cssColorToHex(current[key]);

      picker.addEventListener("input", () => {
        applyThemeColors({ [key]: picker.value }, getTargetDocs(), true);
      });

      row.append(name, picker);
      list.appendChild(row);
    });
  });
}

function initThemeCustomizer() {
  const drawer = document.getElementById("themeDrawer");
  const toggleBtn = document.getElementById("themeToggleBtn");
  const closeBtn = document.getElementById("themeCloseBtn");
  const fileInput = document.getElementById("tresFileInput");
  const resetBtn = document.getElementById("themeResetBtn");
  const status = document.getElementById("themeStatus");

  applyThemeColors({}, getTargetDocs(), false);
  renderThemeControls();

  toggleBtn?.addEventListener("click", () => {
    if (drawer) drawer.hidden = !drawer.hidden;
  });

  closeBtn?.addEventListener("click", () => {
    if (drawer) drawer.hidden = true;
  });

  fileInput?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseAndApplyTresText(text, getTargetDocs());
      renderThemeControls();
      if (status) {
        status.textContent = `Loaded ${Object.keys(parsed).length} colors from ${file.name}.`;
      }
    } catch (err) {
      if (status) status.textContent = err.message;
    } finally {
      fileInput.value = "";
    }
  });

  resetBtn?.addEventListener("click", () => {
    resetThemeColors(getTargetDocs());
    renderThemeControls();
    if (status) status.textContent = "Reset to default Godot editor colors.";
  });
}

function init() {
  COMPONENTS.forEach((component) => {
    const parts = (component.category || "Other")
      .split("/")
      .map((part) => part.trim())
      .filter(Boolean);

    parts.forEach((_, index) => {
      state.categoryOpen.add(parts.slice(0, index + 1).join("/"));
    });
  });

  dom.search.addEventListener("input", renderTree);
  initThemeCustomizer();
  renderTree();
}

init();
