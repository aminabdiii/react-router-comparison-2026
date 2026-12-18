export const isSignedIn = () =>
  typeof window !== "undefined" &&
  sessionStorage.getItem("demo-auth") === "yes";

export const signIn = () => sessionStorage.setItem("demo-auth", "yes");

export const signOut = () => sessionStorage.removeItem("demo-auth");
