export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startLeadResend } = await import("@/lib/lead-resend-timer");
    startLeadResend();
  }
}
