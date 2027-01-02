import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server.browser';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';

const url = (Icon) => {
  let svg = renderToStaticMarkup(createElement(Icon));
  if (!svg.includes('xmlns=')) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
const style = document.createElement('style');
style.textContent = `
[data-auth]::before { content: ""; display: inline-block; width: 20px; height: 20px; margin-right: 10px; vertical-align: -4px; background: center / contain no-repeat; }
[data-auth="google"]::before { background-image: ${url(FcGoogle)}; }
[data-auth="github"]::before { background-image: ${url(FaGithub)}; }`;
document.head.appendChild(style);

const tag = () => document.querySelectorAll('button, a').forEach((el) => {
  const m = /^(continue|sign in|sign up) with (google|github)$/i.exec(el.textContent.trim());
  if (m) el.setAttribute('data-auth', m[2].toLowerCase());
});
new MutationObserver(tag).observe(document.documentElement, { childList: true, subtree: true });