# src/AGENTS.md - Frontend UI & Component Layer

## Module Context

React 19 + TypeScript UI layer rendering dynamically generated components via react-live. Manages user input (prompts + API keys), state (generated components), and displays real-time preview + code inspection. Current design theme is retro 80s/90s (warm vintage palette, monospace headers, 3D button effects).

## Tech Stack & Constraints

- **Framework:** React 19 with TypeScript (strict mode enabled).
- **Build:** Vite (configuration in root vite.config.ts).
- **Rendering:** react-live (provides Editor, Preview, Error components).
- **Styling:** App.css (retro theme with inline styles in components, no CSS modules).
- **No External UI Libraries:** Build components from scratch or use react-live primitives only.

## Implementation Patterns

### Component Structure

All UI components are function-based, use React hooks, and import types from src/types/index.ts:

```typescript
import { useState } from 'react';
import type { Provider } from '../types';

export const MyComponent = () => {
  const [state, setState] = useState('');

  return (
    <div className="component-class">
      {/* content */}
    </div>
  );
};
```

### Styling Decisions

- **Global theme:** src/index.css (retro palette, Georgia serif, grid background).
- **Component styles:** src/App.css (all UI component styling).
- **Inline styles:** Use only when component-specific (e.g., dynamic positioning).
- **Color palette (retro):** --retro-cream (#fffdfb), --retro-coral (#ff7f50), --retro-purple (#5b3fa0), --retro-cyan (#00d4ff), --retro-brown (#2d1b0f).
- **Typography:** Headings use 'Courier New' (monospace, uppercase, retro feel); body text uses Georgia serif.
- **Borders:** 2-3px solid with border-radius: 0 (no rounded corners, retro aesthetic).
- **3D Effects:** Use box-shadow (4px 4px 0 for depth) + transform: translate(-2px, -2px) on hover.

### Data Flow

- **API Communication:** useComponentGenerator hook wraps fetch calls to `/api/generate`.
- **State Management:** Local state only (useState). No Redux, no Context for app-level state.
- **Error Display:** error-banner section (red-tinted retro styling).
- **Loading State:** loading-card with pulse animation.

### react-live Integration

ComponentCard component uses react-live's Editor + Preview + Error:

```typescript
import { LiveProvider, LiveEditor, LivePreview, LiveError } from 'react-live';

<LiveProvider code={component.code} scope={{ React }}>
  <LiveEditor />
  <LivePreview />
  <LiveError />
</LiveProvider>
```

- **Scope:** React is injected globally for generated components.
- **Code Display:** CodeView component shows syntax-highlighted code.
- **Preview:** Renders component inline with error handling.

## Testing Strategy

- **Unit tests:** Component render tests using @testing-library/react.
- **Integration tests:** Test hook (useComponentGenerator) with mocked fetch.
- **Command:** `bun test` (includes src/**/*.test.tsx).
- Mock API responses; test both success and error states.
- Use vitest's `it()` and `expect()` (no other assertion libraries).

## Local Golden Rules

**Do:**
- Use controlled input fields (state-driven values).
- Always show loading state during API requests.
- Validate user input before sending to backend (non-empty prompt, valid API key if not in .env).
- Use semantic HTML (button, label, input, section, aside, header, main).
- Keep component props minimal; derive state locally.
- Follow retro design guidelines: warm colors, monospace headers, 3D button effects, grid backgrounds.

**Don't:**
- Add new fonts without embedding as @font-face data: URI (web fonts will fail offline).
- Use CSS modules or PostCSS (CSS files only).
- Add UI libraries (no shadcn, no MUI, no Tailwind).
- Create nested context providers (keep state flat).
- Import components from react-live in non-preview contexts (only in ComponentCard).
- Deviate from retro theme without explicit user request (maintain consistency).

