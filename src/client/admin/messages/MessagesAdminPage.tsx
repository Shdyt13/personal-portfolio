import { useEffect, useState } from "react";
import {
  RefreshCw,
  Mail,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import type { ContactMessage } from "../../../shared/types";
import { adminApi } from "../../lib/api";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

export function MessagesAdminPage() {
  const toast = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState<Record<number, MorphStatus>>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .listMessages()
      .then((res) => setMessages(res.messages))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat pesan"),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleResend = async (id: number) => {
    setResending((prev) => ({ ...prev, [id]: "loading" }));
    try {
      const res = await adminApi.resendMessage(id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                email_status: res.email_status,
                error_note: res.error_note,
              }
            : m,
        ),
      );
      setResending((prev) => ({
        ...prev,
        [id]: res.ok ? "success" : "error",
      }));
      if (res.ok) {
        toast.success("Email berhasil dikirim ulang");
      } else {
        toast.error(
          "Pengiriman ulang gagal",
          res.error_note || "Periksa konfigurasi RESEND_API_KEY.",
        );
      }
      setTimeout(
        () => setResending((prev) => ({ ...prev, [id]: "idle" })),
        2200,
      );
    } catch (err) {
      setResending((prev) => ({ ...prev, [id]: "error" }));
      toast.error(
        "Pengiriman ulang gagal",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
      setTimeout(
        () => setResending((prev) => ({ ...prev, [id]: "idle" })),
        2200,
      );
    }
  };

  const handleDelete = async (msg: ContactMessage) => {
    if (!window.confirm(`Hapus pesan dari "${msg.sender_name}"?`)) return;
    setDeletingId(msg.id);
    try {
      await adminApi.deleteMessage(msg.id);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      toast.success("Pesan dihapus", `Pesan dari ${msg.sender_name} telah dihapus.`);
    } catch (err) {
      toast.error(
        "Gagal menghapus pesan",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const renderStatusBadge = (status: ContactMessage["email_status"]) => {
    if (status === "sent") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono-data text-(--status-open)">
          <CheckCircle2 className="w-3.5 h-3.5" /> SENT
        </span>
      );
    }
    if (status === "failed") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono-data text-(--status-closed)">
          <AlertTriangle className="w-3.5 h-3.5" /> FAILED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-mono-data text-(--status-limited)">
        <Clock className="w-3.5 h-3.5" /> PENDING
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
          /admin/messages
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Kotak Masuk Pesan Kontak
        </h1>
      </div>

      {loading && (
        <NeumorphicCard className="p-6 text-xs font-mono-data text-(--text-muted)">
          Memuat pesan dari D1...
        </NeumorphicCard>
      )}

      {error && (
        <NeumorphicCard className="p-6 text-sm text-(--status-closed)">
          {error}
        </NeumorphicCard>
      )}

      <div className="space-y-4">
        {messages.map((msg) => (
          <NeumorphicCard key={msg.id} className="p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-semibold">
                    {msg.sender_name}
                  </h2>
                  <span className="font-mono-data text-[11px] px-2.5 py-0.5 rounded-full neu-card-inset text-(--accent)">
                    {msg.topic || "Lainnya"}
                  </span>
                  {renderStatusBadge(msg.email_status)}
                </div>
                <p className="text-xs font-mono-data text-(--text-muted) flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {msg.sender_email} · {msg.created_at}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {msg.email_status !== "sent" && (
                  <MorphButton
                    status={resending[msg.id] ?? "idle"}
                    onClick={() => handleResend(msg.id)}
                    idleLabel="Kirim Ulang Email"
                    loadingLabel="Mengirim..."
                    successLabel="Terkirim"
                    errorLabel="Masih Gagal"
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                  />
                )}

                <button
                  type="button"
                  disabled={deletingId === msg.id}
                  onClick={() => handleDelete(msg)}
                  title="Hapus pesan"
                  className="neu-button px-3 py-2 text-xs font-medium text-(--status-closed) inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deletingId === msg.id ? "Menghapus..." : "Hapus"}</span>
                </button>
              </div>
            </div>

            <div className="neu-card-inset p-4 text-sm text-(--text-secondary) whitespace-pre-wrap leading-relaxed">
              {msg.message}
            </div>

            {msg.error_note && (
              <p className="font-mono-data text-[11px] text-(--status-closed)">
                Catatan: {msg.error_note}
              </p>
            )}
          </NeumorphicCard>
        ))}

        {!loading && messages.length === 0 && (
          <NeumorphicCard inset className="p-10 text-center text-sm text-(--text-muted)">
            Belum ada pesan kontak yang masuk.
          </NeumorphicCard>
        )}
      </div>
    </div>
  );
}
