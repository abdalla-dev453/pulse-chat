# PULSE-CHAT: Debugging & Production Readiness Guide

## 🔍 DEBUGGING TECHNIQUES

### 1. **Hook Debugging**

#### Problem: State not updating

```javascript
// ❌ WRONG - Missing dependency
useEffect(() => {
  setUser(data);
  // Missing dependency array or incomplete dependencies
}, []);

// ✅ CORRECT
useEffect(() => {
  setUser(data);
}, [data]); // Include all dependencies
```

**Debug Strategy:**

- Add `console.log` before setState to see current state
- Check if dependencies array includes all used variables
- Use React DevTools Profiler to track renders

#### Problem: Infinite re-renders

```javascript
// ❌ WRONG - Function created on every render
const handleClick = () => {
  setUser(null);
};
useEffect(() => {
  window.addEventListener("click", handleClick);
}, []); // handleClick changes every render

// ✅ CORRECT
const handleClick = useCallback(() => {
  setUser(null);
}, []);

useEffect(() => {
  window.addEventListener("click", handleClick);
  return () => window.removeEventListener("click", handleClick);
}, [handleClick]);
```

---

### 2. **Props Inspection**

#### Debug Props Flow

```javascript
// Add a custom hook to debug props
function useDebugProps(props, componentName) {
  useEffect(() => {
    console.log(`[${componentName}] Props:`, props);
  }, [props, componentName]);
}

// Usage in component
function MyComponent(props) {
  useDebugProps(props, "MyComponent");
  // ...
}
```

#### Validate Props

```javascript
import PropTypes from "prop-types"; // Or use TypeScript

MyComponent.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};
```

---

### 3. **Rendering Issues**

#### Problem: Component not re-rendering after state change

```javascript
// ❌ WRONG - Mutating state directly
const [user, setUser] = useState({ name: "John" });
user.name = "Jane"; // Direct mutation doesn't trigger render
setUser(user);

// ✅ CORRECT - Create new object
setUser({ ...user, name: "Jane" });
```

#### Problem: Excessive re-renders

```javascript
// ✅ Use React.memo to prevent unnecessary renders
const Message = React.memo(({ message }) => {
  return <div>{message.content}</div>;
});

// ✅ Use useMemo for expensive calculations
const expensiveValue = useMemo(() => {
  return heavyComputation(data);
}, [data]);
```

---

### 4. **Context Debugging**

#### Problem: Context not updating

```javascript
// ✅ Ensure consumers are wrapped in provider
<AuthProvider>
  <ChatProvider>
    <App />
  </ChatProvider>
</AuthProvider>;

// ✅ Check context hook
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
```

---

## 🐛 COMMON BUGS & FIXES

### Bug 1: Stale Closures

```javascript
// ❌ WRONG - counter is stale in setTimeout
function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setTimeout(() => {
      console.log(count); // Always logs 0
    }, 1000);
  };
}

// ✅ CORRECT
function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setTimeout(() => {
      setCount((prevCount) => console.log(prevCount)); // Gets current count
    }, 1000);
  };
}
```

### Bug 2: Missing Cleanup

```javascript
// ❌ WRONG - Memory leak
useEffect(() => {
  window.addEventListener("resize", handleResize);
}, []); // No cleanup

// ✅ CORRECT
useEffect(() => {
  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, []);
```

### Bug 3: Race Conditions

```javascript
// ❌ WRONG - Race condition with async state
const [user, setUser] = useState(null);

useEffect(() => {
  fetchUser(1).then(setUser);
  fetchUser(2).then(setUser); // Last one wins
}, []);

// ✅ CORRECT - Cancel outdated requests
useEffect(() => {
  let isMounted = true;

  fetchUser(1).then((data) => {
    if (isMounted) setUser(data);
  });

  return () => {
    isMounted = false;
  };
}, []);
```

---

## ✅ DEBUGGING CHECKLIST

### Before Deployment

- [ ] No console errors or warnings
- [ ] All forms have validation
- [ ] All async operations have error handling
- [ ] Loading states work correctly
- [ ] Protected routes work correctly
- [ ] localStorage doesn't contain secrets
- [ ] API calls use proper error handling
- [ ] No unused variables or imports
- [ ] Performance optimized (memo, useMemo, useCallback)
- [ ] Mobile responsive design tested
- [ ] Accessibility checked (keyboard navigation, ARIA labels)

### Testing Steps

```javascript
// 1. Test authentication flow
// Login → Chat → Logout → Back to Login

// 2. Test message sending
// Type message → Send → Should appear in chat

// 3. Test conversation switching
// Click different conversation → Messages should change

// 4. Test error states
// Invalid password → Error message shows
// Network error → Graceful error handling

// 5. Test mobile
// Sidebar toggles on mobile
// Responsive layout works
```

---

## 🚀 PRODUCTION READINESS

### 1. **Error Handling**

```javascript
// Wrap all async operations
const login = async (email, password) => {
  try {
    setLoading(true);
    const response = await api.post("/login", { email, password });
    setUser(response.data);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Login failed";
    setError(message);
    throw error;
  } finally {
    setLoading(false);
  }
};
```

### 2. **Loading States**

```javascript
// Show loading indicator during async operations
{loading ? (
  <div className="flex items-center gap-2">
    <Spinner />
    <span>Loading...</span>
  </div>
) : (
  // Content
)}
```

### 3. **Input Validation**

```javascript
// Validate on client before sending
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePassword = (password) => {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) && // Uppercase
    /[0-9]/.test(password)
  ); // Number
};

// Validate before submit
if (!validateEmail(email)) {
  setError("Invalid email format");
  return;
}
```

### 4. **Security Best Practices**

```javascript
// ❌ DON'T store sensitive data in localStorage
localStorage.setItem("password", password); // NEVER DO THIS

// ✅ DO use secure HTTP-only cookies for tokens
// (Backend should set these)

// ✅ DO sanitize user input
const sanitizeInput = (input) => {
  return input.replace(/[<>]/g, ""); // Remove HTML tags
};
```

### 5. **Performance Optimization**

```javascript
// Use code splitting
const Chat = React.lazy(() => import("./pages/Chat"));
const Login = React.lazy(() => import("./pages/Login"));

// Use Suspense for lazy loading
<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/chat" element={<Chat />} />
  </Routes>
</Suspense>;
```

---

## 📊 MONITORING & LOGGING

### Development Logging

```javascript
// Create a logger utility
const logger = {
  info: (msg, data) => console.log("[INFO]", msg, data),
  warn: (msg, data) => console.warn("[WARN]", msg, data),
  error: (msg, error) => console.error("[ERROR]", msg, error),
};

// Usage
logger.info("User logged in", { userId: user.id });
logger.error("Failed to send message", error);
```

### Production Monitoring

```javascript
// Use a service like Sentry for production errors
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.REACT_APP_SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

// Errors are automatically captured
```

---

## 🔧 DEBUGGING TOOLS

### Chrome DevTools

1. **React DevTools**: Inspect component tree, state, props
2. **Network Tab**: Check API calls, responses
3. **Console**: View errors, logs
4. **Performance Tab**: Profile rendering

### VS Code Debugging

```javascript
// Add breakpoints and debug in VS Code
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src"
    }
  ]
}
```

---

## 📈 PERFORMANCE METRICS

### Core Web Vitals

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### React-Specific

- **Render time**: Monitor with React Profiler
- **Re-renders**: Minimize unnecessary re-renders with memo/useMemo
- **Bundle size**: Keep below 300KB (gzipped)

---

## 🎯 ROOT CAUSE ANALYSIS PROCESS

### Step 1: Reproduce the Issue

- Isolate the exact steps to reproduce
- Check if it's consistent or intermittent
- Identify the affected component

### Step 2: Inspect the Component

```javascript
// Add debug logging
useEffect(
  () => {
    console.log("Component mounted/updated");
    console.log("Props:", props);
    console.log("State:", state);
  },
  [
    /* dependencies */
  ],
);
```

### Step 3: Check State Management

- Are states updating correctly?
- Are context values being used properly?
- Are there any prop drilling issues?

### Step 4: Check API/Network

- Open DevTools Network tab
- Check if API calls are working
- Inspect response data

### Step 5: Fix & Verify

- Apply fix
- Test the scenario again
- Check for side effects
- Deploy with confidence

---

## 📚 RESOURCES

- [React Documentation](https://react.dev)
- [React DevTools](https://react-devtools-tutorial.vercel.app/)
- [Debugging React](https://kentcdodds.com/blog/debugging-react)
- [Common React Mistakes](https://www.robinwieruch.de/react-common-mistakes/)
