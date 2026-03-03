"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-sand-200 bg-white p-6">
        <div className="py-12 text-center">
          <h3 className="text-xl font-semibold text-foreground">
            Takk for din henvendelse!
          </h3>
          <p className="mt-2 text-muted-foreground">
            Vi har mottatt meldingen din og svarer deg så snart som mulig.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-sand-200 bg-white p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">Navn</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Ditt fulle navn"
            required
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">E-post</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="din@epost.no"
            required
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject">Emne</Label>
          <Input
            id="subject"
            name="subject"
            type="text"
            placeholder="Hva gjelder henvendelsen?"
            required
            value={formData.subject}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Melding</Label>
          <Textarea
            id="message"
            name="message"
            placeholder="Skriv meldingen din her..."
            required
            rows={5}
            value={formData.message}
            onChange={handleChange}
          />
        </div>

        <Button type="submit" variant="cta" size="lg" className="w-full">
          Send melding
        </Button>
      </form>
    </div>
  );
}
