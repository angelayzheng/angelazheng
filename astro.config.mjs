// @ts-check
import { execFileSync } from "node:child_process";
import { defineConfig, passthroughImageService } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import icon from "astro-icon";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

const lastCommitDate = execFileSync("git", ["log", "-1", "--format=%cs"], {
  cwd: new URL(".", import.meta.url),
  encoding: "utf8",
}).trim();

function formatMarkdownHtml() {
  return (/** @type {any} */ tree) => {
    const visit = (/** @type {any} */ node) => {
      if (node && node.type === "element" && node.tagName === "a") {
        node.properties = node.properties || {};
        node.properties.target = "_blank";
        node.properties.rel = "noopener noreferrer";
      }

      if (node?.type === "element" && node.tagName === "blockquote") {
        const paragraph = node.children.find(
          (/** @type {any} */ child) => child.type === "element",
        );
        const [first, second] = paragraph?.children ?? [];
        if (paragraph?.tagName === "p" && first?.type === "text") {
          const marker = /^\[!IMPORTANT\][\t ]*(\r?\n|$)/.exec(first.value);
          const hasBreak =
            second?.type === "element" && second.tagName === "br";

          if (marker && (marker[1] || !second || hasBreak)) {
            node.tagName = "div";
            node.properties = {
              ...node.properties,
              className: ["callout", "markdown-callout"],
            };
            first.value = first.value.slice(marker[0].length);

            if (!first.value) paragraph.children.shift();
            if (!marker[1] && hasBreak) paragraph.children.shift();
            if (!paragraph.children.length) {
              node.children.splice(node.children.indexOf(paragraph), 1);
            }

            const attribution = node.children.findLast(
              (/** @type {any} */ child) => child.type === "element",
            );
            const prefix = attribution?.children?.[0];
            if (
              attribution?.tagName === "p" &&
              attribution !== paragraph &&
              prefix?.type === "text" &&
              /^—[\t ]+/.test(prefix.value)
            ) {
              attribution.tagName = "footer";
              attribution.properties.className = ["callout-attribution"];
            }
          }
        }
      }

      if (node && Array.isArray(node.children)) {
        node.children.forEach(visit);
      }
    };

    visit(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  image: {
    service: passthroughImageService(),
  },

  markdown: {
    processor: unified({
      rehypePlugins: [formatMarkdownHtml],
    }),
  },

  integrations: [
    icon(),
    mdx({
      rehypePlugins: [formatMarkdownHtml],
    }),
  ],

  vite: {
    define: {
      "import.meta.env.LAST_COMMIT_DATE": JSON.stringify(lastCommitDate),
    },
    plugins: [tailwindcss()],
  },

  redirects: {
    "/publications": "/research",
  },

  site: "https://angelazheng.ca",
});
