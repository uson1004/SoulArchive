# PRD — Text Share MVP (Android)

## 1. Goal
- Build a single-screen Android MVP that lets the user enter text and share it to external apps such as KakaoTalk, SMS, and email.
- The MVP must work without any backend.
- Optional OCR input should allow users to extract text from a photo and insert it into the input form.

## 2. Product Scope

### In Scope
- Single-activity Android app
- Title input (optional, single line)
- Body input (required, multiline)
- Body length limit: 500 characters
- Character counter (`current/500`)
- Share button enabled only when body is not blank
- Android share sheet via chooser
- Error handling when no share target exists
- OCR-based text extraction using on-device ML Kit (optional feature within MVP scope)

### Out of Scope
- User accounts
- Cloud sync
- Backend or database integration
- Saved drafts/history
- Rich text formatting
- Multi-language translation
- Server-side OCR

## 3. User Story
- As a user, I want to quickly type or extract text and share it to another app without creating an account or connecting to a server.

## 4. Main User Flow
1. User opens the app.
2. User enters an optional title.
3. User enters or OCR-imports body text.
4. App shows current character count.
5. If body is blank, share button remains disabled.
6. If body is valid, user taps Share.
7. App opens the Android system share sheet.
8. User selects an external app and completes sharing.

## 5. Functional Requirements

### 5.1 Input Area
- Title field is optional.
- Title field accepts one line of text.
- Body field is required.
- Body field supports multiple lines.
- Body field must reject input beyond 500 characters.
- Character counter is always visible.

### 5.2 Share Action
- Share button is disabled when `body.isBlank()`.
- Share button is enabled when `body.isNotBlank()`.
- Share action uses Android `Intent.ACTION_SEND`.
- Intent MIME type must be `text/plain`.
- `Intent.EXTRA_SUBJECT` is included only when title is not blank.
- `Intent.EXTRA_TEXT` always contains the body text.
- Sharing must be wrapped with `Intent.createChooser()`.

### 5.3 OCR Input
- User can trigger image-based text extraction from a photo source defined during implementation.
- Extracted text is inserted into the body field.
- OCR must work without backend dependency.
- Korean OCR should be supported.

## 6. State Definition
```kotlin
State
  title: String
  body: String
  isShareEnabled: Boolean // body.isNotBlank()
```

## 7. UI Event Definition
```kotlin
UiEvent
  OnTitleChanged(value: String)
  OnBodyChanged(value: String)
  OnShareClicked
```

## 8. Exception Handling
| Situation | Expected behavior |
|---|---|
| Body is empty | Share button disabled |
| No app available for share intent | Show toast: `공유할 수 있는 앱이 없습니다` |
| Input exceeds 500 chars | Block additional input |
| Input reaches/exceeds limit state | Counter uses red color |
| OCR fails | Keep existing input, surface retry-friendly error message during implementation |

## 9. Non-Functional Requirements
- App should be usable offline for manual text input and sharing.
- OCR should use on-device processing.
- UI should remain simple and immediate for MVP.
- Architecture should stay small and implementation-friendly.

## 10. MVP Success Criteria
- User can enter body text and share it through the chooser.
- Share button correctly reflects valid/invalid input state.
- Character limit works exactly at 500.
- No backend is required for core use.
- OCR can populate text locally if included in the first MVP cut.

## 11. Assumptions
- These docs target an Android MVP plan.
- Current repository contents may not yet match Android project structure.
- Migration from the existing web stack is not part of this initial documentation set.
