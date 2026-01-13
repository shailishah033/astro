// src/pages/api/contact.ts
import type { APIRoute } from "astro";

export const POST: APIRoute = async ({ request }) => {
  const formData = await request.formData();
  const name = formData.get("name")?.toString() ?? "";
  const firstName = formData.get("firstName")?.toString() ?? "";
  const lastName = formData.get("lastName")?.toString() ?? "";
  const email = formData.get("email")?.toString() ?? "";
  const organization = formData.get("organization")?.toString() ?? "";
  const subject = formData.get("subject")?.toString() ?? "";
  const message = formData.get("message")?.toString() ?? "";
  const website = formData.get("website")?.toString() ?? "";
  const recaptchaToken = formData.get("recaptcha_token")?.toString() ?? "";
if (website) {
  return new Response("Spam detected", { status: 400 });
}
  if (!name || !email || !message) {
    return new Response("Missing required fields", { status: 400 });
  }

  if (!recaptchaToken) {
    return new Response("Missing reCAPTCHA token", { status: 400 });
  }

  const secretKey = import.meta.env.PUBLIC_RECAPTCHA_SECRET_KEY;

  const verifyResponse = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: secretKey,
        response: recaptchaToken,
      }),
    }
  );

  const verifyResult = await verifyResponse.json();
  console.log("reCAPTCHA result:", verifyResult);

  if (!verifyResult.success || verifyResult.action !== "contact" || verifyResult.score < 0.5) {
    return new Response("reCAPTCHA verification failed", { status: 400 });
  }


  // Human enough – do your real processing here
  // Only include user fields in the email body, exclude recaptcha_token
  const emailBody = `
    First Name: ${firstName}
    Last Name: ${lastName}
    Email: ${email}
    Organization: ${organization}
    Subject: ${subject}
    Message: ${message}
  `;
  console.log(emailBody);

  return new Response("OK", {
  status: 200,
  headers: { "Access-Control-Allow-Origin": import.meta.env.CORS_ALLOWED_DOMAIN }
});
};