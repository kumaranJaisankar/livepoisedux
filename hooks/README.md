# React Query + Zustand Integration Pattern

## Overview
This pattern combines React Query for server state management with Zustand for client state, providing the best of both worlds.

## How It Works

### 1. **useUserQueries Hook** (`userQueryHooks.ts`)
The main hook that fetches user data from the backend API.

```typescript
useUserQueries({
  preferred_username: "user@example.com",
  autoSync: true, // Automatically sync to Zustand store
})
```

**Features:**
- Fetches user profile data
- Fetches user image
- Handles image upload mutation
- Optional auto-sync to Zustand store
- Built-in caching (5 minutes stale time)
- Automatic retries on failure

### 2. **useUserSync Hook** (Simplified)
A simplified version that just syncs data to the store.

```typescript
useUserSync(session?.preferred_username)
```

**What it does:**
- Fetches user profile and image
- Automatically updates Zustand store
- Sets loading state in store
- Returns loading status for UI feedback

### 3. **Zustand Store** (`useUserStore.ts`)
Global state management for user data.

```typescript
const { user, userImage, loading, setUser, setUserImage, setLoading } = useUserStore()
```

## Usage Examples

### In Layout (Auto-sync)
```typescript
// app/(main)/layout.tsx
import { useUserSync } from "@/hooks/userQueryHooks";
import useUserStore from "@/store/useUserStore";

function MainLayout() {
  const { data: session } = useSession();
  
  // Automatically fetch and sync to store
  useUserSync(session?.preferred_username);
  
  // Access data from store anywhere in the component tree
  const { user, userImage, loading } = useUserStore();
  
  return <div>...</div>
}
```

### In Components (Manual control)
```typescript
import { useUserQueries } from "@/hooks/userQueryHooks";

function ProfilePage() {
  const { data: session } = useSession();
  
  const {
    userProfile,
    userImage,
    isLoading,
    uploadProfileImage,
  } = useUserQueries({
    preferred_username: session?.preferred_username,
    autoSync: false, // Manual control
  });
  
  const handleUpload = (file: File) => {
    uploadProfileImage(file);
  };
  
  return <div>...</div>
}
```

### Access Store Data Anywhere
```typescript
import useUserStore from "@/store/useUserStore";

function AnyComponent() {
  // Access the synced data from any component
  const { user, userImage } = useUserStore();
  
  return (
    <div>
      <h1>{user?.userProfile.username}</h1>
      <img src={userImage} alt="profile" />
    </div>
  );
}
```

## Benefits

1. **Automatic Caching**: React Query handles caching, refetching, and background updates
2. **Global Access**: Zustand makes data accessible anywhere without prop drilling
3. **Type Safety**: Full TypeScript support with proper types
4. **Loading States**: Centralized loading state management
5. **Optimistic Updates**: Built-in support for mutations with cache invalidation
6. **Flexible**: Use auto-sync or manual control based on your needs

## Data Flow

```
Backend API
    ↓
React Query (fetch, cache, retry)
    ↓
useUserSync (auto-sync enabled)
    ↓
Zustand Store (setUser, setUserImage, setLoading)
    ↓
Components (access via useUserStore)
```

## Best Practices

1. **Use `useUserSync` in layouts** - Fetches once and makes data available to all children
2. **Use `useUserQueries` in components** - When you need fine-grained control or mutations
3. **Access store directly** - When you just need to read the cached data
4. **Invalidate queries** - After mutations to refresh data
5. **Set staleTime** - Adjust based on how often data changes

## Cache Keys

- `["userprofile", preferred_username]` - User profile data
- `["userImage", preferred_username]` - User profile image

## Environment Variables Required

```env
NEXT_PUBLIC_SPRING_API_BASE_URL=http://localhost:8080
```
