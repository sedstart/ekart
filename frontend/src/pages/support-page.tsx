import { useEffect, useState } from "react";
import { api } from "../api";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import type { AuthState, SupportTicket } from "../types/store";

interface SupportPageProps {
  auth: AuthState;
}

interface SupportFormState {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function SupportPage({ auth }: SupportPageProps) {
  const [form, setForm] = useState<SupportFormState>({
    name: auth.user?.name ?? "",
    email: auth.user?.email ?? "",
    topic: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [ticket, setTicket] = useState<SupportTicket | null>(null);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      name: auth.user?.name ?? current.name,
      email: auth.user?.email ?? current.email
    }));
  }, [auth.user?.email, auth.user?.name]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const result = await api.createSupportRequest(form);
      setTicket(result.ticket);
      setSuccessMessage(`${result.message}. We’ll get back to you shortly.`);
      setForm({
        name: auth.user?.name ?? form.name,
        email: auth.user?.email ?? form.email,
        topic: "",
        message: ""
      });
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]" aria-label="Support page" data-testid="support-page">
      <Card role="region" aria-labelledby="support-info-heading">
        <CardHeader>
          <CardTitle id="support-info-heading">Talk to support</CardTitle>
          <CardDescription>Reach our team for order updates, product questions, setup guidance, or shipping issues.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600">
          <div className="rounded-2xl bg-slate-100 p-4">
            <p className="font-medium text-slate-950">Fastest response</p>
            <p className="mt-1">Use this form and we’ll create a support ticket right away.</p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="font-medium text-slate-950">What to include</p>
            <p className="mt-1">Mention your order number if it’s about shipping, or the product name if you need setup help.</p>
          </div>
          {ticket ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4" role="status" aria-live="polite" data-testid="support-ticket-success">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-emerald-900">Ticket created</p>
                <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">{ticket.id}</Badge>
              </div>
              <p className="mt-2 text-emerald-800">Status: {ticket.status}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card id="support" role="region" aria-labelledby="contact-support-heading">
        <CardHeader>
          <CardTitle id="contact-support-heading">Contact support</CardTitle>
          <CardDescription>Send us the details and we’ll follow up by email.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)} aria-label="Support request form" data-testid="support-form">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="support-name">Name</Label>
                <Input
                  id="support-name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="support-email">Email</Label>
                <Input
                  id="support-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-topic">Topic</Label>
              <Input
                id="support-topic"
                value={form.topic}
                onChange={(event) => setForm((current) => ({ ...current, topic: event.target.value }))}
                placeholder="Order delay, damaged item, setup help..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-message">Message</Label>
              <Textarea
                id="support-message"
                value={form.message}
                onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                placeholder="Tell us what happened and how we can help."
              />
            </div>

            {error ? <p className="text-sm text-red-600" role="alert" data-testid="support-form-error">{error}</p> : null}
            {successMessage ? <p className="text-sm text-emerald-700" role="status" aria-live="polite" data-testid="support-form-success">{successMessage}</p> : null}

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-500">Typical response time: within one business day.</p>
              <Button type="submit" data-testid="support-submit">{loading ? "Sending..." : "Submit request"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
