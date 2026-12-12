// Color-only theme config, .tres parser, and live UI controller.

// Separated UI Theme & GDScript Code Theme customizer + Godot .tres parser

export const DEFAULT_THEME = {
  // --- UI & Documentation Shell Colors ---
  "ui/bg": "#232629",
  "ui/surface": "#1b1d20",
  "ui/card": "#2c2e2f",
  "ui/card_alt": "#25282c",
  "ui/border": "#383e45",
  "ui/text": "#e6e9ef",
  "ui/text_muted": "#9aa3ad",
  "ui/accent": "#68b0ff",
  "ui/accent_hover": "#8cc4ff",
  "ui/type": "#8ce0b8",
  "ui/default": "#d4554c",

  // --- GDScript Code Block Colors (Godot .tres keys) ---
  "text_editor/theme/highlighting/background_color": "#141618",
  "text_editor/theme/highlighting/line_length_guideline_color": "#30343a",
  "text_editor/theme/highlighting/text_color": "rgba(255, 255, 255, 0.82)",
  "text_editor/theme/highlighting/selection_color": "rgba(86, 158, 255, 0.4)",
  "text_editor/theme/highlighting/symbol_color": "rgba(171, 201, 255, 1)",
  "text_editor/theme/highlighting/keyword_color": "rgba(255, 119, 0, 1)",
  "text_editor/theme/highlighting/control_flow_keyword_color":
    "rgba(255, 140, 204, 1)",
  "text_editor/theme/highlighting/base_type_color": "rgba(66, 255, 194, 1)",
  "text_editor/theme/highlighting/engine_type_color": "rgba(143, 255, 219, 1)",
  "text_editor/theme/highlighting/user_type_color": "rgba(199, 255, 237, 1)",
  "text_editor/theme/highlighting/comment_color": "rgba(255, 255, 255, 0.5)",
  "text_editor/theme/highlighting/doc_comment_color":
    "rgba(153, 179, 204, 0.8)",
  "text_editor/theme/highlighting/string_color": "rgba(255, 237, 161, 1)",
  "text_editor/theme/highlighting/string_placeholder_color":
    "rgba(255, 191, 102, 1)",
  "text_editor/theme/highlighting/gdscript/string_name_color":
    "rgba(255, 194, 166, 1)",
  "text_editor/theme/highlighting/number_color": "rgba(161, 255, 224, 1)",
  "text_editor/theme/highlighting/function_color": "rgba(255, 172, 28, 1)",
  "text_editor/theme/highlighting/gdscript/global_function_color":
    "rgba(163, 163, 245, 1)",
  "text_editor/theme/highlighting/member_variable_color":
    "rgba(188, 224, 255, 1)",
  "text_editor/theme/highlighting/gdscript/annotation_color":
    "rgba(255, 179, 115, 1)",
  "text_editor/theme/highlighting/gdscript/node_path_color":
    "rgba(184, 196, 125, 1)",
  "text_editor/theme/highlighting/gdscript/node_reference_color":
    "rgba(99, 194, 89, 1)",
};

// Maps theme keys -> CSS variables (UI and Code surfaces stay strictly separate)
const CSS_VAR_MAP = {
  // UI variables
  "ui/bg": ["--ui-bg", "--bg-main"],
  "ui/surface": ["--ui-surface", "--bg-sidebar", "--toc-bg"],
  "ui/card": ["--ui-card", "--bg-card"],
  "ui/card_alt": ["--ui-card-alt", "--bg-pill"],
  "ui/border": ["--ui-border", "--border"],
  "ui/text": ["--ui-text", "--text-main"],
  "ui/text_muted": ["--ui-text-muted", "--text-muted"],
  "ui/accent": ["--ui-accent", "--accent"],
  "ui/accent_hover": ["--ui-accent-hover", "--accent-hover"],
  "ui/type": ["--ui-type", "--type-color"],
  "ui/default": ["--ui-default", "--default-value-color"],

  // Code variables (NEVER mapped to --ui-bg or --bg-main)
  "text_editor/theme/highlighting/background_color": [
    "--gd-code-bg",
    "--bg-code",
  ],
  "text_editor/theme/highlighting/line_length_guideline_color": [
    "--gd-code-border",
  ],
  "text_editor/theme/highlighting/text_color": ["--gd-text-code"],
  "text_editor/theme/highlighting/selection_color": ["--gd-selection"],
  "text_editor/theme/highlighting/symbol_color": ["--gd-symbol"],
  "text_editor/theme/highlighting/keyword_color": ["--gd-keyword"],
  "text_editor/theme/highlighting/control_flow_keyword_color": [
    "--gd-control-flow",
  ],
  "text_editor/theme/highlighting/base_type_color": ["--gd-base-type"],
  "text_editor/theme/highlighting/engine_type_color": ["--gd-engine-type"],
  "text_editor/theme/highlighting/user_type_color": ["--gd-user-type"],
  "text_editor/theme/highlighting/comment_color": ["--gd-comment"],
  "text_editor/theme/highlighting/doc_comment_color": ["--gd-doc-comment"],
  "text_editor/theme/highlighting/string_color": ["--gd-string"],
  "text_editor/theme/highlighting/string_placeholder_color": [
    "--gd-string-placeholder",
  ],
  "text_editor/theme/highlighting/gdscript/string_name_color": [
    "--gd-string-name",
  ],
  "text_editor/theme/highlighting/number_color": ["--gd-number"],
  "text_editor/theme/highlighting/function_color": ["--gd-function"],
  "text_editor/theme/highlighting/gdscript/global_function_color": [
    "--gd-global-func",
  ],
  "text_editor/theme/highlighting/member_variable_color": ["--gd-member-var"],
  "text_editor/theme/highlighting/gdscript/annotation_color": [
    "--gd-annotation",
  ],
  "text_editor/theme/highlighting/gdscript/node_path_color": ["--gd-node-path"],
  "text_editor/theme/highlighting/gdscript/node_reference_color": [
    "--gd-node-ref",
  ],
};

export const THEME_GROUPS = [
  {
    title: "UI & Documentation Shell",
    fields: [
      { key: "ui/bg", label: "Page Background" },
      { key: "ui/surface", label: "Sidebar & Topbar" },
      { key: "ui/card", label: "Table & Note Cards" },
      { key: "ui/card_alt", label: "Alternate Table Row" },
      { key: "ui/border", label: "Borders & Dividers" },
      { key: "ui/text", label: "Body Text" },
      { key: "ui/text_muted", label: "Muted Text" },
      { key: "ui/accent", label: "Primary Accent & Links" },
      { key: "ui/accent_hover", label: "Accent Hover" },
      { key: "ui/type", label: "Doc Type Links" },
      { key: "ui/default", label: "Default Values / Alerts" },
    ],
  },
  {
    title: "GDScript Code Blocks",
    fields: [
      {
        key: "text_editor/theme/highlighting/background_color",
        label: "Code Background",
      },
      {
        key: "text_editor/theme/highlighting/line_length_guideline_color",
        label: "Code Border",
      },
      {
        key: "text_editor/theme/highlighting/text_color",
        label: "Plain Code Text",
      },
      {
        key: "text_editor/theme/highlighting/keyword_color",
        label: "Keywords",
      },
      {
        key: "text_editor/theme/highlighting/control_flow_keyword_color",
        label: "Control Flow",
      },
      {
        key: "text_editor/theme/highlighting/function_color",
        label: "Functions",
      },
      {
        key: "text_editor/theme/highlighting/gdscript/global_function_color",
        label: "Built-in Functions",
      },
      {
        key: "text_editor/theme/highlighting/engine_type_color",
        label: "Engine Types",
      },
      {
        key: "text_editor/theme/highlighting/base_type_color",
        label: "Base Types",
      },
      {
        key: "text_editor/theme/highlighting/user_type_color",
        label: "User Types",
      },
      {
        key: "text_editor/theme/highlighting/member_variable_color",
        label: "Member Variables",
      },
      {
        key: "text_editor/theme/highlighting/gdscript/annotation_color",
        label: "Annotations",
      },
      { key: "text_editor/theme/highlighting/string_color", label: "Strings" },
      {
        key: "text_editor/theme/highlighting/gdscript/string_name_color",
        label: 'StringNames (&"")',
      },
      { key: "text_editor/theme/highlighting/number_color", label: "Numbers" },
      {
        key: "text_editor/theme/highlighting/symbol_color",
        label: "Symbols & Operators",
      },
      {
        key: "text_editor/theme/highlighting/comment_color",
        label: "Comments",
      },
      {
        key: "text_editor/theme/highlighting/doc_comment_color",
        label: "Doc Comments (##)",
      },
    ],
  },
];

const STORAGE_KEY = "component_pack_custom_colors_v2";
const clamp01 = (n) => Math.min(1, Math.max(0, Number(n)));

export function godotColorToCss(colorStr) {
  const match = String(colorStr).match(
    /Color\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*(?:,\s*([+-]?\d*\.?\d+)\s*)?\)/i,
  );
  if (!match) return colorStr;

  const r = Math.round(clamp01(match[1]) * 255);
  const g = Math.round(clamp01(match[2]) * 255);
  const b = Math.round(clamp01(match[3]) * 255);
  const a = match[4] !== undefined ? clamp01(match[4]) : 1;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function cssColorToHex(cssColor) {
  const str = String(cssColor).trim();
  if (str.startsWith("#")) return str.slice(0, 7);

  const match = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!match) return "#ffffff";

  return (
    "#" +
    [match[1], match[2], match[3]]
      .map((n) =>
        Math.min(255, Math.max(0, Number(n)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export function parseGodotColorsFromTres(tresText) {
  const parsed = {};
  for (const line of String(tresText).split(/\r?\n/)) {
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    const rawValue = line.slice(eqIndex + 1).trim();
    if (rawValue.startsWith("Color(") && CSS_VAR_MAP[key]) {
      parsed[key] = godotColorToCss(rawValue);
    }
  }
  return parsed;
}

function loadSavedColors() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

let activeColors = { ...DEFAULT_THEME, ...loadSavedColors() };

export function getActiveColors() {
  return { ...activeColors };
}

export function applyThemeColors(
  overrides = {},
  targetDocs = [document],
  persist = true,
) {
  activeColors = { ...activeColors, ...overrides };

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeColors));
    } catch {}
  }

  for (const doc of targetDocs) {
    if (!doc?.documentElement) continue;
    const rootStyle = doc.documentElement.style;

    for (const [key, cssColor] of Object.entries(activeColors)) {
      const vars = CSS_VAR_MAP[key];
      if (!vars) continue;
      for (const cssVar of vars) {
        rootStyle.setProperty(cssVar, cssColor);
      }
    }
  }
}

export function resetThemeColors(targetDocs = [document]) {
  activeColors = { ...DEFAULT_THEME };
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  applyThemeColors({}, targetDocs, false);
}

export function parseAndApplyTresText(tresText, targetDocs = [document]) {
  const parsedColors = parseGodotColorsFromTres(tresText);
  if (Object.keys(parsedColors).length === 0) {
    throw new Error(
      "No matching text_editor Color(...) entries found in that .tres file.",
    );
  }
  // Only overrides code block colors; keeps UI colors distinct
  applyThemeColors(parsedColors, targetDocs, true);
  return parsedColors;
}
