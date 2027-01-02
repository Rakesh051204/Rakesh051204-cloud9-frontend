import React from "react";
import { createRoot } from "react-dom/client";
import CallFeedback from "./CallFeedback";

let current = null;

export function showCallFeedback() {
  try {
    if (current) { current.root.unmount(); current.el.remove(); current = null; }
    const box = document.getElementById("search-box");
    const r = box ? box.getBoundingClientRect() : { left: 16, width: Math.min(760, window.innerWidth - 32), top: window.innerHeight - 90 };
    let bg = "#1a1a19", fg = "#f2f2f0";
    if (box) {
      const cs = getComputedStyle(box);
      if (cs.backgroundColor && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(cs.backgroundColor) && cs.backgroundColor !== "transparent") bg = cs.backgroundColor;
      if (cs.color) fg = cs.color;
    }
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;z-index:9100;left:" + r.left + "px;width:" + r.width + "px;bottom:" + (window.innerHeight - r.top + 8) + "px";
    document.body.appendChild(el);
    const root = createRoot(el);
    const close = () => { try { root.unmount(); } catch (e) {} el.remove(); if (current && current.el === el) current = null; };
    root.render(<CallFeedback bg={bg} fg={fg} border="rgba(255,255,255,0.12)" onClose={close} />);
    current = { root, el };
  } catch (e) { console.error("call feedback failed", e); }
}