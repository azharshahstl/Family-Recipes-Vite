import Home from "./components/home/Home";
import { Navigate, Route, Routes } from "react-router-dom";
import SignInWithEmail from "./components/login-and-signup/SignInWithEmail";
import SignUpWithEmail from "./components/login-and-signup/SignUpWithEmail";
import ResetPassword from "./components/login-and-signup/ResetPassword";
import PasswordResetModal from "./components/login-and-signup/PasswordResetModal";
import NotFound from "./components/not-found/NotFound";
import Personal from "./components/recipes/personal/Personal";
import Public from "./components/recipes/public/Public";
import RecipeLayout from "./components/Layouts/RecipeLayout";
import Single from "./components/recipes/Single";
import New from "./components/recipes/New";
import Edit from "./components/recipes/Edit";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/recipes" element={<RecipeLayout />}>
        <Route path="private" element={<Personal />} />
        <Route path=":id/edit" element={<Edit />} />
        <Route path=":id" element={<Single />} />
        <Route path="public" element={<Public />} />
        <Route path="new" element={<New />} />
      </Route>
      <Route path="/sign-in-with-email" element={<SignInWithEmail />} />
      <Route path="/create-account" element={<SignUpWithEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/password-reset-modal" element={<PasswordResetModal />} />
      <Route
        path="/sign-in-error"
        element={
          <NotFound message="Sorry, but I was unable to log you in. Please check to make sure your email and password are entered correctly." />
        }
      />
      <Route
        path="/reset-password-error"
        element={
          <NotFound message="Sorry, but I couldn't send a password reset email. Please check the address and try again." />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
