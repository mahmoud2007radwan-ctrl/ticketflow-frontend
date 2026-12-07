# TicketFlow frontend (standalone)

Open `index.html` in a browser. No server, build step or backend needed. Fonts and icons load from a CDN, so you need an internet connection.

- Every page is rendered by `js/app.js` using a hash router (`#/dashboard`, `#/tickets/1`, ...).
- Data is sample data kept in memory. A page refresh resets it.
- Switch role from the user menu (top right): Admin, Support agent, User. Each role sees different navigation and actions.
- `css/` and `js/core.js`, `js/forms.js`, `js/theme-init.js` are the same files used by the ASP.NET Core project.

Pages: login, register, dashboard, all tickets, my tickets, assigned tickets, create/edit ticket, ticket details, users, support agents, categories, profile settings, access denied, not found.
