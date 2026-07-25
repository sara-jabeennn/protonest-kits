import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/store/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the ProtoNest Kits team.",
};

export default function ContactPage() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Get in touch</h1>
        <p className="mt-3 text-muted">
          Questions about a kit, bulk orders for a classroom, or feedback? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="font-medium text-foreground">Email</p>
                <p className="text-sm text-muted">support@protonestkits.com</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="font-medium text-foreground">Phone</p>
                <p className="text-sm text-muted">+92 300 0000000</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="font-medium text-foreground">Based in</p>
                <p className="text-sm text-muted">Lahore, Pakistan — shipping nationwide</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
