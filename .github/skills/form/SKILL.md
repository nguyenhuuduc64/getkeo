---
name: form
description: Create, implement, improve, and standardize accessible responsive modal forms with consistent validation, keyboard behavior, and loading states.
argument-hint: "[modal or form to create or update]"
---

# Modal Form UI Generator

Use this skill when the user invokes `/form` or asks to create, update, standardize, or review a modal form.

## Goal

Build modal forms that are clean, minimal, accessible, responsive, and consistent with the existing application. Preserve business logic and established project conventions unless the user requests a behavior change.

## Before implementation

1. Inspect the repository structure, framework, styling system, and relevant pages/components.
2. Locate existing modal/dialog, form, input, button, validation, and focus-management implementations.
3. Reuse existing primitives, utilities, and design tokens. Do not add a UI library or dependency when the project already has a suitable pattern.
4. Identify the modal's create/update use case, fields, validation rules, submit lifecycle, dismissal rules, and API error handling before changing behavior.

For this workspace, prefer the existing React/Vite, JSX, and Tailwind conventions. Existing modal implementations use React portals and `lucide-react`; inspect them and improve or reuse their patterns instead of introducing another component system.

## Visual design

### Dialog

- Center the dialog in the viewport over a semi-transparent backdrop.
- Use a theme-compatible surface, subtle border, restrained shadow, and modest corner radius.
- Make both directions of the dialog motion visible but not distracting. Enter from about 24–32px above and settle downward over roughly 300–360ms; on close, fade and move upward toward the starting position over roughly 220–280ms. Keep the dialog mounted until its exit animation finishes. Respect `prefers-reduced-motion`.
- Keep the dialog within the viewport with a sensible maximum width and height; allow the dialog body to scroll when needed.
- Avoid unnecessary gradients, decoration, and oversized rounded corners.
- Use a consistent header, body, and footer. The header contains only the form title and close button; do not add a small subtitle beneath the title. Put necessary instructions with the relevant form fields in the body.
- Position the close button at the dialog's top-right corner with `top: 0` and `right: 0` (zero top/right offsets), without overlapping the title. Keep its hit area accessible.
- On small screens, use nearly the full available width with safe outer spacing. Ensure the footer actions fit or stack accessibly.

### Inputs and buttons

- Use consistent control height, padding, typography, spacing, and small corner radius.
- Use subtle, visible 1px borders for inputs and applicable button variants.
- `border-sm` is not a standard Tailwind utility. Express a subtle border with the project's existing border color and `border`; use `rounded-sm` for a small radius when it matches the design.
- Put clear, programmatically associated labels above form controls. Use concise, useful placeholders and suitable input types.
- Provide visible focus, invalid, disabled, and loading states with adequate contrast.
- Keep primary, secondary, and destructive actions visually distinct. Use clear labels such as Create, Save, Update, Cancel, and Delete.
- Prevent duplicate submissions while loading. Disable only actions that should not be available in the current state.
- Keep the close button flush to the dialog's top-right edge (`top: 0; right: 0`), with an accessible label, an adequate hit target, pointer cursor, and a subtle hover/focus state.

## Structure and form behavior

Use semantic structure:

1. Header: title and close action only. Keep descriptions or instructions in the body.
2. Body: logically grouped fields, help text, and field-level validation.
3. Footer: cancel/secondary action and primary submit action.

- Use `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` referencing the dialog title. Associate an optional description with `aria-describedby`.
- Use a semantic `<form>` and its `onSubmit` handler for create/update. Keep the footer's submit button inside the form or associate it with the form explicitly.
- Use native validation where appropriate and preserve entered values when validation or an API request fails.
- Display API and validation errors explicitly near the relevant field or in an accessible form-level alert.
- Close only after a successful submission unless the requested behavior says otherwise.
- Keep presentation separate from business logic when that matches the existing architecture; do not silently swallow errors or replace real failure states with success-shaped fallbacks.

## Keyboard, focus, and dismissal

- Handle keyboard behavior only while the dialog is open, and remove listeners/handlers when it closes or unmounts.
- `Escape` closes a dismissible dialog. Do not dismiss while a submission or confirmation state explicitly prevents closing.
- Let native form behavior submit on `Enter` where appropriate. Do not add a global Enter listener that overrides input, button, or browser behavior.
- If `Ctrl+Enter` is required, submit through `form.requestSubmit()` so native validation runs. Ignore the shortcut when focus is in a `textarea`, during IME composition, or when the form is invalid or submitting.
- Do not intercept Enter in multiline inputs; it must insert a newline.
- Move focus into the dialog when it opens, keep keyboard focus within it while open, and restore focus to the opener when it closes.
- Avoid duplicate event listeners and avoid preventing native input behavior unnecessarily.

Prefer an existing accessible dialog primitive that already provides focus trapping and restoration. If implementing these behaviors directly, cover the full open/close lifecycle rather than adding only an Escape handler.

## Implementation workflow

1. Inspect the relevant files and existing modal patterns before editing.
2. State assumptions only when needed; ask the user when behavior or dismissal rules have multiple reasonable interpretations.
3. Make the smallest cohesive change. Preserve existing API calls, state transitions, and user-facing behavior outside the requested scope.
4. Check keyboard navigation, focus behavior, validation, errors, loading/duplicate-submit prevention, Cancel, close, and successful submission.
5. Verify the responsive layout and run the smallest relevant existing lint, build, and test commands.
6. Report the changed files and validation results, including any relevant pre-existing warnings.

## Completion checklist

- [ ] Reused the project's existing component and styling conventions.
- [ ] Dialog has a title, accessible labeling, backdrop, sensible dimensions, and responsive scrolling.
- [ ] Header contains only the title and a close button flush to the top-right edge; the dialog enters from above and exits upward, respecting reduced-motion preferences.
- [ ] Inputs have associated labels, subtle borders, focus states, and clear validation/error states.
- [ ] Actions have consistent small-radius styling, clear hierarchy, and loading/disabled states.
- [ ] Escape and dismissal rules work only while open and respect in-progress confirmation/submission.
- [ ] Enter submits natively when appropriate; Ctrl+Enter, if implemented, respects validation, textarea, and IME behavior.
- [ ] Focus moves into the dialog, stays contained, and returns to the opener.
- [ ] Create/update, cancel, close, validation, loading, and API failure behavior are preserved and verified.
