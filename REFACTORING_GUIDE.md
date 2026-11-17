# Refactoring Guide

This document outlines the refactoring work completed and patterns to follow for remaining components.

## Completed Work

### 1. Theme Colors System ✅
- **Location**: `src/lib/theme/colors.ts`
- **Purpose**: Centralized color definitions
- **Usage**: Import colors from `@/lib/theme/colors` when needed
- **Note**: Colors are defined but not yet integrated into CSS variables. This can be done in a future step.

### 2. i18n System ✅
- **Location**: `src/lib/i18n/`
- **Structure**:
  - `types.ts` - Type definitions
  - `index.ts` - Core i18n functions
  - `useTranslation.ts` - React hooks
  - `translations/uk.ts` - Ukrainian translations
- **Usage**:
  ```tsx
  import { useTranslation } from "@/lib/i18n/useTranslation"
  
  function MyComponent() {
    const t = useTranslation()
    return <div>{t.common.save}</div>
  }
  ```

### 3. Refactored Components ✅
- ✅ `Navbar.tsx` - Uses i18n for all text
- ✅ `ProfileMenu.tsx` - Uses i18n for all text
- ✅ `page.tsx` (Home) - Uses i18n for all text

## Remaining Work

### Components to Refactor

1. **Auth Pages** (`src/app/auth/`)
   - `login/page.tsx` - Replace hardcoded Ukrainian text with `t.auth.*`
   - `register/page.tsx` - Replace hardcoded Ukrainian text with `t.auth.*`
   - `forgot/page.tsx` - Add translations and refactor
   - `reset/page.tsx` - Add translations and refactor

2. **Advisor Page** (`src/app/protected/advisor/page.tsx`)
   - Large file (~1200 lines)
   - Replace all hardcoded text with `t.advisor.*`
   - Key strings to replace:
     - "Новий чат" → `t.advisor.newChat`
     - "Порадь мені!" → `t.advisor.adviceMe`
     - "Редагувати" → `t.common.edit`
     - "Видалити" → `t.common.delete`
     - All tone labels and hints
     - All modal titles and messages

3. **Practice Page** (`src/app/protected/practice/page.tsx`)
   - Replace all hardcoded text with `t.practice.*`
   - Similar pattern to advisor page

4. **Compliments Page** (`src/app/protected/compliments/page.tsx`)
   - Replace all hardcoded text with `t.compliments.*`
   - Large file with many strings

5. **Other Protected Pages**
   - Account pages, admin page, etc.

## Refactoring Pattern

### Step 1: Import the hook
```tsx
import { useTranslation } from "@/lib/i18n/useTranslation"
```

### Step 2: Use in component
```tsx
function MyComponent() {
  const t = useTranslation()
  
  return (
    <div>
      <h1>{t.common.appName}</h1>
      <button>{t.common.save}</button>
    </div>
  )
}
```

### Step 3: For interpolated strings
```tsx
import { useTranslate } from "@/lib/i18n/useTranslation"

function MyComponent() {
  const translate = useTranslate()
  const title = "My Chat"
  
  return (
    <div>{translate("advisor.deleteChatConfirm", { title })}</div>
  )
}
```

## Adding New Translations

1. Add the key to `src/lib/i18n/types.ts` in the appropriate interface
2. Add the Ukrainian translation to `src/lib/i18n/translations/uk.ts`
3. Use in components with `t.category.key`

## Color System Integration (Future)

The colors are defined but not yet used in CSS. To integrate:

1. Create CSS variables from the color definitions
2. Update `globals.css` to use these variables
3. Optionally create a Tailwind plugin to use theme colors

## Notes

- All translations are currently in Ukrainian
- English translations can be added later by creating `translations/en.ts`
- The i18n system supports locale switching via `setLocale()` and `getLocale()`
- Component styles remain in Tailwind classes for now (can be extracted to separate files if needed)

