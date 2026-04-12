# ARCHITECTURE — Text Share MVP (Android)

## 1. Purpose
This document defines the implementation shape for the Android MVP described in `PRD.md`.

## 2. Architectural Direction
- Platform target: Android
- App type: single activity
- UI toolkit: Jetpack Compose
- State management: MVI
- Backend: none
- OCR: on-device ML Kit Text Recognition for Korean

## 3. High-Level Module View
Recommended minimal structure:

```text
app/
  MainActivity
feature/share/
  ShareContract.kt
  ShareViewModel.kt
  ShareScreen.kt
  component/
core/share/
  ShareIntentFactory.kt
core/ocr/
  TextRecognitionClient.kt
core/ui/
  design tokens or reusable UI primitives
```

## 4. MVI Contract

### State
```kotlin
data class ShareState(
    val title: String = "",
    val body: String = "",
    val isShareEnabled: Boolean = false,
    val bodyLimit: Int = 500,
    val bodyCount: Int = 0,
    val isBodyLimitExceeded: Boolean = false,
)
```

### UiEvent
```kotlin
sealed interface ShareUiEvent {
    data class OnTitleChanged(val value: String) : ShareUiEvent
    data class OnBodyChanged(val value: String) : ShareUiEvent
    data object OnShareClicked : ShareUiEvent
    data object OnOcrImportClicked : ShareUiEvent
    data class OnOcrResultReceived(val value: String) : ShareUiEvent
}
```

### Side Effect
```kotlin
sealed interface ShareSideEffect {
    data class LaunchShareChooser(val intent: Intent) : ShareSideEffect
    data class ShowToast(val message: String) : ShareSideEffect
    data object LaunchImagePicker : ShareSideEffect
}
```

`OnShareClicked` should not mutate persistent state beyond what is needed for validation. It should emit a side effect that the Activity or Compose layer can execute.

## 5. State Rules
- `isShareEnabled = body.isNotBlank()`
- `bodyCount = body.length`
- `isBodyLimitExceeded = body.length >= 500` is used for UI warning color at limit edge
- Input must be clipped or blocked before state stores values over 500 characters

## 6. Share Flow
```text
User taps Share
  → ViewModel validates current state
  → ShareIntentFactory builds ACTION_SEND intent
  → Intent wrapped with createChooser()
  → UI layer launches chooser
  → if no target app exists, show toast
```

### Share Intent Spec
```kotlin
Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    if (title.isNotBlank()) putExtra(Intent.EXTRA_SUBJECT, title)
    putExtra(Intent.EXTRA_TEXT, body)
}
```

## 7. OCR Flow
```text
User taps OCR import
  → launch image input flow
  → convert image to InputImage
  → run TextRecognizer.process()
  → collect recognized text
  → append or replace body based on chosen UX rule
  → body field updates and share state recalculates
```

Recommended MVP rule: **replace empty body, append to non-empty body with line break**.

## 8. ML Kit Decision
For true offline-first MVP, prefer bundled dependency:

```gradle
implementation("com.google.mlkit:text-recognition-korean:16.0.1")
```

Reason:
- works offline immediately
- no backend needed
- Korean support available on-device

Tradeoff:
- larger app size than unbundled Play Services variant

## 9. UI Composition
Minimal screen sections:
- Top app title / screen label
- Optional title field
- Required body field
- Character counter aligned with body input state
- OCR import action
- Share button pinned clearly in visible primary action position

## 10. Error Handling Strategy
- Blank body: do not emit share side effect
- No share app installed: emit toast side effect
- OCR failure: emit user-friendly toast/snackbar side effect
- Over-limit input: prevent update and expose warning color state

## 11. Testing Strategy

### Unit
- reducer/state update tests
- share enabled/disabled logic tests
- title inclusion omission tests
- body length cap tests

### UI
- share button disabled when body blank
- share button enabled when body has content
- counter reflects current length
- warning color appears at limit

### Integration
- chooser intent built with correct extras
- OCR result updates state correctly

## 12. Open Decisions
- Camera capture vs gallery import first
- Append vs replace OCR text behavior finalization
- Whether OCR ships in MVP v1 or v1.1
