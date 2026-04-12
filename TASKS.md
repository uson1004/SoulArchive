# TASKS — Text Share MVP (Android)

## 1. Planning Assumption
- This backlog assumes Android MVP planning work only.
- It does not include migrating the current web repository into Android code yet.

## 2. MVP Milestones

### Milestone 1 — Project Foundation
- [ ] Decide Android project creation strategy
- [ ] Define package name and module structure
- [ ] Establish Compose + MVI conventions
- [ ] Confirm whether OCR is included in first delivery

### Milestone 2 — Core Share Screen
- [ ] Create single-activity app shell
- [ ] Create `ShareState`, `ShareUiEvent`, and side-effect contract
- [ ] Implement title input field
- [ ] Implement body input field
- [ ] Implement 500-char input blocking
- [ ] Implement character counter UI
- [ ] Implement share button enable/disable logic

### Milestone 3 — Share Intent Integration
- [ ] Implement `ACTION_SEND` builder
- [ ] Add conditional `EXTRA_SUBJECT`
- [ ] Add mandatory `EXTRA_TEXT`
- [ ] Wrap intent with `Intent.createChooser()`
- [ ] Handle no-share-app case with toast

### Milestone 4 — OCR Integration
- [ ] Add ML Kit Korean text recognition dependency
- [ ] Define image import entry point
- [ ] Convert selected image to `InputImage`
- [ ] Process recognized text with `TextRecognizer`
- [ ] Insert OCR result into body field
- [ ] Handle OCR failure state gracefully

### Milestone 5 — Validation
- [ ] Unit test state transitions
- [ ] Unit test share intent payload rules
- [ ] UI test button enabled/disabled behavior
- [ ] UI test character count and limit handling
- [ ] Manual test share sheet with at least 2 external apps
- [ ] Manual test offline behavior

## 3. Recommended Build Order
1. Foundation
2. Manual text input + sharing
3. Validation of share flow
4. OCR import
5. Polish and QA

## 4. Risks
- Current repo is not yet an Android project
- OCR adds APK size when using bundled Korean model
- Image import UX choice can affect scope
- Some Android devices may behave differently around chooser availability

## 5. Definition of Done
- User can type text and share it externally
- Share button state matches spec
- Body limit is enforced at 500 characters
- No backend dependency exists for core functionality
- OCR path works locally if included
- Main failure states are handled with user feedback
