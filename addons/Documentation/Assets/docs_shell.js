/* =========================================================================
   COMPONENT PACK DOCUMENTATION SHELL

   Runs after the component page's DOM is ready to enhance hand-written
   documentation pages inside #docs-root:
     1. Builds and prepends the left <aside class="sidebar"> navigation from
        the page's <h1> title and section/detail headings that have an id.
     2. Wires up clipboard copy buttons (.copy-btn) on every .code-block,
        replacing the need for a separate docs_actions.js file.
     3. Audits internal #anchor links inside #docs-root and logs a warning
        in the browser console if a target element id does not exist.
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // Look up the main documentation container that holds the component's HTML.
  const root = document.getElementById("docs-root");

  // If this page does not have #docs-root, do nothing instead of throwing errors.
  if (!root) return;

  /* -----------------------------------------------------------------------
     1. AUTO-GENERATE LEFT SIDEBAR
     ----------------------------------------------------------------------- */

  /*
   Grab the first <h1> text as the class/component name; fall back to
   "Component" if no <h1> is present.
*/
  const classTitle =
    root.querySelector("h1")?.textContent.trim() || "Component";

  // Collect headings that represent major sections or documented items.
  // Only headings with an `id` attribute can be linked via #hash anchors.
  const headings = [...root.querySelectorAll("h2.component-title[id]")];

  /*
   Build the sidebar element using the same structure/classes expected by
   docs_theme_revise.css (and hidden automatically by index.html when
   loaded inside the manager iframe).
*/
  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";
  sidebar.setAttribute("aria-label", "Class Sections");

  // Turn each heading into an <li><a href="#id">...</a></li> entry.
  const navItemsHtml = headings
    .map((heading) => {
      // Trim extra whitespace/newlines inside headings so sidebar labels stay clean.
      const label = heading.textContent.replace(/\s+/g, " ").trim();
      return `<li><a href="#${heading.id}">${label}</a></li>`;
    })
    .join("");

  sidebar.innerHTML = `
    <div class="brand">Component Pack Docs</div>
    <div id="sidebar-class-name" class="sidebar-class">${classTitle}</div>
    <div class="nav-group-title">Sections</div>
    <ul id="sidebar-nav" class="nav-list">${navItemsHtml}</ul>
  `;

  // Insert the sidebar at the start of <body> so it sits beside <main>.
  document.body.prepend(sidebar);

  /* -----------------------------------------------------------------------
     2. WIRE UP CODE SNIPPET COPY BUTTONS
     ----------------------------------------------------------------------- */

  // Find every code block container inside the documentation content.
  root.querySelectorAll(".code-block").forEach((block) => {
    const button = block.querySelector(".copy-btn");
    const code = block.querySelector("code");

    // Skip code blocks that are missing either a button or a <code> element.
    if (!button || !code) return;

    button.addEventListener("click", async () => {
      try {
        // Copy the code snippet text to the user's clipboard.
        // Note: textContent preserves exact code formatting cleanly.
        await navigator.clipboard.writeText(code.textContent);

        // Temporarily show "Copied!" so the user gets visual confirmation.
        const originalText = button.textContent;
        button.textContent = "Copied!";

        setTimeout(() => {
          button.textContent = originalText;
        }, 1500);
      } catch {
        // Clipboard access can fail on non-secure origins or blocked permissions.
        button.textContent = "Failed";
      }
    });
  });

  /* -----------------------------------------------------------------------
     3. VALIDATE INTERNAL #ANCHOR LINKS
     ----------------------------------------------------------------------- */

  // Check every link inside #docs-root whose href starts with "#".
  root.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute("href");

    // Ignore bare "#" links, and strip the leading "#" to get the element ID.
    if (!href || href.length === 1) return;
    const targetId = href.slice(1);

    // If no element on the page has this ID, warn in DevTools so broken
    // links are caught early while writing docs.
    if (!document.getElementById(targetId)) {
      console.warn(`Broken internal doc link: #${targetId}`, link);
    }
  });
});
