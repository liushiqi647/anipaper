import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <section className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Email OTP Login</h1>
      <label className="block text-sm">Email</label>
      <Input aria-label="email" type="email" placeholder="you@example.com" />
      <Button type="button">Send code</Button>
      <label className="block text-sm">Code</label>
      <Input aria-label="code" maxLength={6} placeholder="6-digit code" />
      <Button type="button">Verify</Button>
    </section>
  );
}
