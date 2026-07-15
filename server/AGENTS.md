# server/AGENTS.md - Backend API Layer

## Module Context

Bun-based HTTP server providing AI-powered component generation. Accepts prompts + API keys, calls external AI services (Anthropic or Google), and returns executable React component code. Must enforce strict output format (no TypeScript, no markdown, plain JavaScript only).

## Tech Stack & Constraints

- **Runtime:** Bun (not Node.js). Use `bun --watch run server/index.ts` for development.
- **HTTP:** Bun's native `Bun.serve()` (no Express, no Hono).
- **AI Providers:** Anthropic Claude API, Google Gemini API.
- **Fallback Strategy:** If primary model fails, retry with secondary model from GOOGLE_MODELS fallback list.
- **Output Format:** Plain JavaScript (no TypeScript syntax). Each component must end with `render(<ComponentName />)` call.

## Implementation Patterns

### API Endpoints

All routes respond with JSON:

```
POST /api/generate
{
  "prompt": "string (user description)",
  "apiKey": "string (optional, if not in .env)",
  "provider": "anthropic" | "google"
}

Response: 200 OK
{
  "code": "string (executable JavaScript)",
  "provider": "string (which API was used)"
}

Response: 400/500
{
  "error": "string (error message)"
}
```

### Code Output Rules

Components returned must follow:
1. No TypeScript syntax (no type annotations, no interfaces, no `as` casts, no generics).
2. No import statements.
3. All styling must be inline `style={{ ... }}`.
4. React available globally: `React.useState`, `React.useEffect`.
5. End with `render(<ComponentName />)`.
6. Use functional components only.

### Utility Functions

- `stripCodeFences()`: Remove markdown fences (if AI returns them).
- `ensureRenderCall()`: Verify render call exists; inject if missing.
- `withModelFallback()`: Wrap API call to retry with secondary model on failure.

## Testing Strategy

- **Unit tests:** generator.test.ts, fallback.test.ts in the same directory.
- **Command:** `bun test` (includes server/**/*.test.ts).
- Test each utility separately: stripCodeFences, ensureRenderCall, fallback logic.
- Mock external API calls (use vitest mocking, not actual API keys).

## Local Golden Rules

**Do:**
- Validate API key presence before calling external AI service.
- Strip markdown fences from AI responses (models often wrap code in ``\`\`\`javascript```).
- Always include render call in final output.
- Log errors to stderr; return user-friendly messages in JSON.
- Handle both Anthropic and Google API formats correctly (different response shapes).

**Don't:**
- Hard-code API keys (use .env).
- Return partial or malformed JavaScript.
- Call AI synchronously in request handler (use async/await).
- Cache AI responses across requests (each prompt generates fresh code).
- Add TypeScript syntax to generated code, even if it seems cleaner.

