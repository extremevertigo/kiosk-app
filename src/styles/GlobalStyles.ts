import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  * {
    box-sizing: border-box;
  }

  html {
    font-size: var(--a11y-font-scale, 100%);
  }

  html, body, #root {
    margin: 0;
    min-height: 100%;
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.text};
    font-family: Inter, Arial, sans-serif;
  }

  body {
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button, input, textarea {
    font: inherit;
  }

  img {
    max-width: 100%;
    display: block;
  }

  :focus-visible {
    outline: 3px solid #facc15;
    outline-offset: 3px;
    box-shadow: 0 0 0 2px #111827, 0 0 0 6px rgba(250, 204, 21, 0.45);
  }

  html[data-a11y-motion="reduced"] *,
  html[data-a11y-motion="reduced"] *::before,
  html[data-a11y-motion="reduced"] *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
`;
