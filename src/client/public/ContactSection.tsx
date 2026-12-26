import { useCallback, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import type { ContactTopic } from "../../shared/types";
import { ApiValidationError } from "../lib/api";
import { publicApi } from "../lib/publicApi";
import { DICTIONARY, type Lang } from "../lib/i18n";
import { NeumorphicCard } from "../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../components/MorphButton";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { useToast } from "../components/ToastProvider";

interface ContactSectionProps {
  lang: Lang;
  turnstileSiteKey: string | null;
}

interface FieldErrors {
  sender_name?: string;
  sender_email?: string;
  message?: string;
  turnstile?: string;
}

const TOPICS: ContactTopic[] = ["Rekrutmen", "Riset", "Proyek", "Lainnya"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ lang, turnstileSiteKey }: ContactSectionProps) {
  const t = DICTIONARY[lang].contact;
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>("Rekrutmen");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [status, setStatus] = useState<MorphStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleToken = useCallback((token: string) => {
    setTurnstileToken(token);
    if (token) {
      setFieldErrors((prev) => ({ ...prev, turnstile: undefined }));
    }
  }, []);

  const validateClient = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (name.trim().length < 2) {
      errs.sender_name =
        lang === "id"
          ? "Nama minimal 2 karakter."
          : "Name must be at least 2 characters.";
    }
    if (!EMAIL_RE.test(email.trim())) {
      errs.sender_email =
        lang === "id"
          ? "Format alamat email tidak valid."
          : "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      errs.message =
        lang === "id"
          ? "Pesan minimal 10 karakter agar konteks jelas."
          : "Message must be at least 10 characters.";
    }
    if (turnstileSiteKey && !turnstileToken) {
      errs.turnstile =
        lang === "id"
          ? "Selesaikan verifikasi keamanan Turnstile terlebih dahulu."
          : "Please complete the Turnstile security check first.";
    }
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);

    const clientErrs = validateClient();
    if (Object.keys(clientErrs).length > 0) {
      setFieldErrors(clientErrs);
      toast.error(
        lang === "id" ? "Periksa kembali isian formulir" : "Check form fields",
        Object.values(clientErrs)[0],
      );
      return;
    }

    setFieldErrors({});
    setStatus("loading");

    try {
      const res = await publicApi.sendContact({
        sender_name: name.trim(),
        sender_email: email.trim(),
        topic,
        message: message.trim(),
        turnstile_token: turnstileToken || undefined,
        website: honeypot,
      });
      const successText = res.message || t.sent;
      setStatus("success");
      setBanner({ type: "success", text: successText });
      toast.success(t.sent, successText);
      setName("");
      setEmail("");
      setMessage("");
      setTurnstileReset((n) => n + 1);
      setTimeout(() => setStatus("idle"), 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.failed;
      if (err instanceof ApiValidationError && err.fieldErrors) {
        setFieldErrors({
          sender_name: err.fieldErrors.sender_name?.[0],
          sender_email: err.fieldErrors.sender_email?.[0],
          message: err.fieldErrors.message?.[0],
        });
      }
      setStatus("error");
      setBanner({ type: "error", text: msg });
      toast.error(t.failed, msg);
      setTurnstileReset((n) => n + 1);
      setTimeout(() => setStatus("idle"), 2800);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-8 lg:pt-8 lg:pb-14 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center"
    >
      <NeumorphicCard className="p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-2 space-y-3">
          <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
            {t.eyebrow}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {t.title}
          </h2>
          <p className="text-sm text-(--text-secondary) leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="lg:col-span-3 space-y-4">
          {/* Honeypot field hidden from human users */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                {t.name}
              </span>
              <input
                type="text"
                value={name}
                placeholder="Your Name"
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.sender_name) {
                    setFieldErrors((p) => ({ ...p, sender_name: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.sender_name)}
                className={`neu-input ${fieldErrors.sender_name ? "border-(--status-closed)!" : ""}`}
              />
              {fieldErrors.sender_name && (
                <span className="text-[11px] text-(--status-closed) block">
                  {fieldErrors.sender_name}
                </span>
              )}
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                {t.email}
              </span>
              <input
                type="email"
                value={email}
                placeholder="your_name@example.com"
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.sender_email) {
                    setFieldErrors((p) => ({ ...p, sender_email: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.sender_email)}
                className={`neu-input ${fieldErrors.sender_email ? "border-(--status-closed)!" : ""}`}
              />
              {fieldErrors.sender_email && (
                <span className="text-[11px] text-(--status-closed) block">
                  {fieldErrors.sender_email}
                </span>
              )}
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-(--text-secondary) block">
              {t.topic}
            </span>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono-data cursor-pointer transition-all ${
                    topic === item
                      ? "neu-card-inset text-(--accent) font-semibold"
                      : "neu-button text-(--text-secondary)"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <label className="space-y-1.5 block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-(--text-secondary)">
                {t.message}
              </span>
              <span className="font-mono-data text-[10px] text-(--text-muted)">
                {message.trim().length} / 10+
              </span>
            </div>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (fieldErrors.message) {
                  setFieldErrors((p) => ({ ...p, message: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.message)}
              placeholder={t.messagePlaceholder}
              className={`neu-input resize-y ${fieldErrors.message ? "border-(--status-closed)!" : ""}`}
            />
            {fieldErrors.message && (
              <span className="text-[11px] text-(--status-closed) block">
                {fieldErrors.message}
              </span>
            )}
          </label>

          <div className="space-y-1">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              resetSignal={turnstileReset}
              onToken={handleToken}
            />
            {fieldErrors.turnstile && (
              <span className="text-[11px] text-(--status-closed) block">
                {fieldErrors.turnstile}
              </span>
            )}
          </div>

          {banner && (
            <div
              role="status"
              className={`neu-card-inset px-4 py-3 text-xs flex items-center gap-2.5 ${
                banner.type === "error"
                  ? "text-(--status-closed)"
                  : "text-(--status-open)"
              }`}
            >
              {banner.type === "error" ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <MorphButton
              type="submit"
              status={status}
              idleLabel={t.send}
              loadingLabel={t.sending}
              successLabel={t.sent}
              errorLabel={t.failed}
              icon={<Send className="w-4 h-4" />}
            />
          </div>
        </form>
      </NeumorphicCard>
    </section>
  );
}
