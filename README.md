# react-storage-hooks

Lightweight React hooks for `localStorage` and `sessionStorage` with full TypeScript support and automatic cross-tab sync.

- **< 1kb gzipped**
- TypeScript-first
- SSR-safe (Next.js compatible)
- Cross-tab sync (localStorage)
- Handles corrupted data gracefully
- No dependencies (only React as peer dep)

## Installation

```bash
npm install react-storage-hooks
```

## Usage

### `useLocalStorage`

```tsx
import { useLocalStorage } from 'react-storage-hooks'

function App() {
  const [name, setName, removeName] = useLocalStorage('name', 'Juan')

  return (
    <>
      <p>Hello, {name}!</p>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={removeName}>Reset</button>
    </>
  )
}
```

### `useSessionStorage`

```tsx
import { useSessionStorage } from 'react-storage-hooks'

function App() {
  const [token, setToken, removeToken] = useSessionStorage('token', null)

  return <button onClick={() => setToken('abc123')}>Login</button>
}
```

## API

Both hooks share the same signature:

```ts
useLocalStorage<T>(key: string, initialValue: T, options?: Options): [T, SetValue<T>, () => void]
useSessionStorage<T>(key: string, initialValue: T, options?: Options): [T, SetValue<T>, () => void]
```

| Parameter      | Type                     | Description                         |
|----------------|--------------------------|-------------------------------------|
| `key`          | `string`                 | Storage key                         |
| `initialValue` | `T`                      | Returned when key doesn't exist     |
| `options`      | `Options`                | Optional custom serialization       |

**Returns:** `[value, setValue, removeValue]`

- `setValue(value | (prev) => value)` — supports functional updates, just like `useState`
- `removeValue()` — deletes from storage and resets to `initialValue`

### Options

```ts
interface Options<T> {
  serialize?: (value: T) => string    // default: JSON.stringify
  deserialize?: (value: string) => T  // default: JSON.parse
}
```

### Custom serialization example

```tsx
const [date, setDate] = useLocalStorage('date', new Date(), {
  serialize: (d) => d.toISOString(),
  deserialize: (s) => new Date(s),
})
```

## Cross-tab sync

`useLocalStorage` automatically syncs state across browser tabs using the native `storage` event. Open the same app in two tabs — changes in one reflect instantly in the other.

`useSessionStorage` does **not** sync across tabs (that's how `sessionStorage` works by design).

## SSR / Next.js

Both hooks are SSR-safe. On the server, they return `initialValue` without accessing `window`.

## License

MIT
