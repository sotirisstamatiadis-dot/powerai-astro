import type { PublicConfig } from "./model";
const literal = (value: unknown) =>
  JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
export function makeEmbed(config: PublicConfig, script: string, css: string) {
  const source = script.replace(/^export function /gm, "function ");
  return `<!-- Halo support widget -->
<script>
(function(){
"use strict";
${source}
const host=document.createElement("div");
function start(){
  document.body.appendChild(host);
  mountHalo(host,${literal(config)},${literal(css)});
}
if(document.body)start();
else document.addEventListener("DOMContentLoaded",start,{once:true});
})();
</script>`;
}

export function downloadWidget(snippet: string) {
  const file = new Blob(
    [
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Halo widget preview</title><body style="font:16px system-ui;background:#f6f7fc;color:#41386a;margin:5vw"><p>Open the chat bubble to test your assistant.</p>',
      snippet,
      "</body>",
    ],
    { type: "text/html" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "halo-widget.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
