# Technical Notes - Frontend

## Architecture Decisions

- **Native HTML5 Drag-and-Drop over heavy npm libraries**: To keep the application lightweight, fast, and free of version compatibility conflicts, we implemented list reordering using native HTML5 Drag and Drop events (`@dragstart`, `@dragover.prevent`, `@dragleave`, `@drop`, `@dragend`).
- **Separation of API and State Layers**: Component methods do not execute Axios calls directly. Instead, components invoke Pinia store actions, which delegate HTTP logic to modular API wrappers (`linkApi.js`, `authApi.js`). This ensures clean state transitions and predictable data flows.
- **Glassmorphism Design Tokens**: We declared CSS custom variables inside `src/main.css` using HSL color models. This provides a unified dark theme and glassy components across all pages.

---

## Engineering Tradeoffs

- **Swap-on-Drop vs. Live Splicing Reorders**:
  * *First Approach*: In our initial implementation, we reactively spliced the list array on `dragenter` so cards moved immediately as you dragged.
  * *The Issue*: Since shifting the cards in the DOM changes the layout, it dynamically alters the mouse cursor coordinates relative to the underlying elements. This triggered recursive hover events, causing the list to flicker and bounce rapidly.
  * *Tradeoff Decision*: We transitioned to a **Swap-on-Drop** approach. When dragging an item, the target card glows with active borders to confirm it is the target drop zone, and the actual reordering is executed *only when the mouse is released*. This completely eliminated flickering, resulting in a robust, high-performance UI.

---

## Scalability Considerations

- **Optimistic State Updates**: When reordering or editing, Pinia stores update the local Vue state *before* the backend API resolves. If the API fails, Pinia rolls back the local state. This keeps the application feeling instant and responsive.
- **Bundle Splitting**: Vue router routes are configured with lazy loading (`import('./views/LoginView.vue')`), splitting the compiled code into chunks so visitor pages load instantly without downloading the heavy dashboard code first.

---

## Security Considerations

- **Vue Template Compilers**: We avoided using `v-html` anywhere in our components. Instead, we use standard mustache braces (`{{ }}`), which compile text as plain text nodes, rendering any injected HTML tags inert and blocking Reflected XSS.
- **Protocol Whitelisting**: The validation composable (`useValidation.js`) strictly verifies URLs before sending request payloads. If a user enters `javascript:alert(1)` in the input, the form is blocked from submitting.

---

## Analytics Design Discussion

- **Asynchronous Fire-and-Forget Redirects**: When a visitor clicks a link on a creator's public profile, the frontend does not block the redirect page transition waiting for the tracking API to resolve. The API call is triggered asynchronously, and the redirect is fired immediately to avoid interrupting the visitor's experience.

---

## Production Improvements

- **Mobile Touch Handlers**: HTML5 Drag and Drop is not supported by default on mobile browsers. In production, we should map touch events (`touchstart`, `touchmove`, `touchend`) or install a lightweight wrapper (like `SortableJS`) to support mobile creator setups.
- **Chart Visualizations**: Render click history metrics over time using SVG or a charting library (like `Chart.js` or `ApexCharts`) in the analytics dashboard.

---

## What I Would Build Next

- **Interactive Profile Theme Editor**: Allow creators to choose custom gradients, fonts, and button card styles.
- **Custom Domain Mapping**: Add routing rules to map creator profiles to root subdomains (e.g. `kevin.holink.bio` instead of `/u/kevin`).

---

## Lessons Learned

- **HTML5 Drag Image Syncing**: When using native HTML5 dragging, the browser takes a visual snapshot of the element at `dragstart` to serve as the drag image. Changing the style of the dragged item during `dragstart` requires using a `setTimeout` hook, otherwise the browser will capture the updated transparent state as the drag image.
