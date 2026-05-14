import type { Dispatch, FormEvent, SetStateAction } from "react";
import type { AuthView, LoginFormState, RegisterFormState } from "../../types/store";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface AuthDialogProps {
  authLoading: boolean;
  authView: AuthView;
  loginForm: LoginFormState;
  onLoginSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onOpenChange: (open: boolean) => void;
  onRegisterSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  registerForm: RegisterFormState;
  setAuthView: Dispatch<SetStateAction<AuthView>>;
  setLoginForm: Dispatch<SetStateAction<LoginFormState>>;
  setRegisterForm: Dispatch<SetStateAction<RegisterFormState>>;
}

export function AuthDialog({
  authLoading,
  authView,
  loginForm,
  onLoginSubmit,
  onOpenChange,
  onRegisterSubmit,
  registerForm,
  setAuthView,
  setLoginForm,
  setRegisterForm
}: AuthDialogProps) {
  return (
    <Dialog open={Boolean(authView)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="auth-dialog">
        <DialogHeader>
          <DialogTitle>{authView === "register" ? "Create your account" : "Sign in to eKart"}</DialogTitle>
          <DialogDescription>
            {authView === "register"
              ? "Save your cart, track your orders, and check out faster."
              : "Access your saved cart and recent orders."}
          </DialogDescription>
        </DialogHeader>

        {authView === "register" ? (
          <form className="grid gap-4" onSubmit={onRegisterSubmit} aria-label="Create account form" data-testid="register-form">
            <div className="grid gap-2">
              <Label htmlFor="register-name">Full name</Label>
              <Input
                id="register-name"
                value={registerForm.name}
                onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Alex Carter"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                type="email"
                value={registerForm.email}
                onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="alex@example.com"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="register-password">Password</Label>
              <Input
                id="register-password"
                type="password"
                value={registerForm.password}
                onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Create a password"
              />
            </div>
            <Button type="submit" disabled={authLoading} data-testid="register-submit">{authLoading ? "Creating..." : "Create account"}</Button>
            <Button variant="ghost" type="button" onClick={() => setAuthView("login")} data-testid="switch-to-login">Already have an account? Sign in</Button>
          </form>
        ) : (
          <form className="grid gap-4" onSubmit={onLoginSubmit} aria-label="Sign in form" data-testid="login-form">
            <div className="grid gap-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="alex@example.com"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Enter your password"
              />
            </div>
            <Button type="submit" disabled={authLoading} data-testid="login-submit">{authLoading ? "Signing in..." : "Sign in"}</Button>
            <Button variant="ghost" type="button" onClick={() => setAuthView("register")} data-testid="switch-to-register">New here? Create account</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
