import { Navigate, Route, Routes } from "react-router-dom";
import { SignIn, SignUp, useAuth } from "@clerk/react";
import { ShowcasePage } from "./pages/ShowcasePage";
import { WorkspacePage } from "./pages/WorkspacePage";

function ProtectedWorkspace() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <AuthLoading />;
  if (!isSignedIn) return <Navigate to="/sign-in" replace />;
  return <WorkspacePage />;
}

function AuthLoading() {
  return <div className="grid min-h-screen place-items-center bg-[#f8f7f4] text-sm text-[#647168]">Loading your session…</div>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ShowcasePage />} />
      <Route path="/sign-in/*" element={<AuthPage mode="sign-in" />} />
      <Route path="/sign-up/*" element={<AuthPage mode="sign-up" />} />
      <Route path="/workspace" element={<ProtectedWorkspace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AuthPage({ mode }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <AuthLoading />;
  if (isSignedIn) return <Navigate to="/workspace" replace />;

  const AuthComponent = mode === "sign-in" ? SignIn : SignUp;
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8f7f4] px-4 py-10">
      <AuthComponent routing="hash" signInUrl="/sign-in" signUpUrl="/sign-up" forceRedirectUrl="/workspace" />
    </main>
  );
}
