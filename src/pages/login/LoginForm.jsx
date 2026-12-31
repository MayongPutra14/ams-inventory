import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/form/FormField";
import { loginDefaultValues, loginSchema } from "./loginSchema";
import {
  IconCircleAlert,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
} from "@/components/icons";

const CREDENTIALS_FALLBACK =
  "Email atau password yang Anda masukkan tidak sesuai. Silakan periksa kembali.";
const GENERIC_FALLBACK = "Gagal masuk. Silakan coba lagi.";

/** Login form: react-hook-form + zod, envelope errors mapped to fields/banner. */
export function LoginForm() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
    mode: "onSubmit",
  });

  const from = location.state?.from?.pathname;
  const redirectTarget =
    typeof from === "string" && from.startsWith("/") && from !== "/login"
      ? from
      : "/dashboard";

  const onSubmit = async (values) => {
    if (isSubmitting) return;
    setFormError(null);

    try {
      await signIn({ email: values.email.trim(), password: values.password });
      navigate(redirectTarget, { replace: true, state: null });
    } catch (error) {
      const fieldErrors =
        error?.code === "VALIDATION_ERROR" && Array.isArray(error.errors)
          ? error.errors
          : null;

      if (fieldErrors?.length) {
        let mapped = false;
        for (const fieldError of fieldErrors) {
          if (
            fieldError?.field === "email" ||
            fieldError?.field === "password"
          ) {
            setError(fieldError.field, {
              type: "server",
              message: fieldError.message,
            });
            mapped = true;
          }
        }
        if (!mapped) setFormError(error.message || GENERIC_FALLBACK);
        return;
      }

      if (error?.httpStatus === 401) {
        setFormError(error.message || CREDENTIALS_FALLBACK);
      } else {
        setFormError(error?.message || GENERIC_FALLBACK);
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-brand-coral/40 bg-destructive/20 px-4 py-3"
        >
          <IconCircleAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-coral"
            aria-hidden="true"
          />
          <p className="text-sm text-pretty text-white">{formError}</p>
        </div>
      ) : null}

      <FormField
        id="login-email"
        label="Email"
        required
        error={errors.email}
        variant="dark"
      >
        <div className="relative">
          <IconMail
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/60"
            aria-hidden="true"
          />
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="Masukkan alamat email"
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            disabled={isSubmitting}
            className={`h-10 pl-10 text-base text-white placeholder:text-white/50 focus-visible:border-ring! focus-visible:ring-2! focus-visible:ring-ring! focus-visible:ring-offset-0! ${
              errors.email ? "border-brand-coral!" : "border-white/20!"
            } bg-brand-black/50!`}
            {...register("email")}
          />
        </div>
      </FormField>

      <FormField
        id="login-password"
        label="Password"
        required
        error={errors.password}
        variant="dark"
      >
        <div className="relative">
          <IconLock
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/60"
            aria-hidden="true"
          />
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Masukkan password"
            invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            disabled={isSubmitting}
            className={`h-10 pl-10 text-base text-white placeholder:text-white/50 focus-visible:border-ring! focus-visible:ring-2! focus-visible:ring-ring! focus-visible:ring-offset-0! ${
              errors.password ? "border-brand-coral!" : "border-white/20!"
            } bg-brand-black/50!`}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Sembunyikan password" : "Tampilkan password"
            }
            aria-pressed={showPassword}
            disabled={isSubmitting}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-white/60 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none disabled:opacity-50"
          >
            {showPassword ? (
              <IconEyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <IconEye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </FormField>

      <label
        htmlFor="login-remember"
        className="flex cursor-pointer items-center gap-2 text-sm text-white select-none"
      >
        <Checkbox
          id="login-remember"
          variant="dark"
          disabled={isSubmitting}
          {...register("remember")}
        />
        Ingat saya
      </label>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full"
        loading={isSubmitting}
        disabled={isSubmitting}
      >
        <span className="text-base">
          {isSubmitting ? "Memproses..." : "Masuk"}
        </span>
      </Button>
    </form>
  );
}

export default LoginForm;
