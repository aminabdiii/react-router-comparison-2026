export function SignIn({ action }: { action: () => void }) {
  return (
    <>
      <h1>Sign in</h1>
      <p>This is a demo session for the protected admin screen.</p>
      <button onClick={action}>Sign in</button>
    </>
  );
}

export function Admin({ action }: { action: () => void }) {
  return (
    <>
      <h1>Admin</h1>
      <p>Protected inventory settings.</p>
      <button onClick={action}>Sign out</button>
    </>
  );
}
