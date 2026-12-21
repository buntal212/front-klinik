# Component Import Conventions

## Async Component Imports

All Vue components must be imported using `defineAsyncComponent`:

```javascript
const ComponentName = defineAsyncComponent(() => import('./path/to/Component.vue'))
```

## Exceptions

1. Layout components imported via router (already async)
2. Module imports (non-component files)

## Benefits

- Lazy loading
- Better performance
- Consistent codebase

## Enforcement

- All new component imports must use `defineAsyncComponent`
- Existing direct imports will be gradually converted
- ESLint will enforce this convention
