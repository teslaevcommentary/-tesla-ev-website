
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

export default async function submitEnquiry(request) {
  if (request.method !== "POST") {
    return Response.json({ message: "Method not allowed." }, { status: 405, headers: { Allow: "POST" } });
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ message: "Invalid enquiry data." }, { status: 400 });
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return Response.json({ message: "Invalid enquiry data." }, { status: 400 });
  }

  const field = (name) => typeof data[name] === "string" ? data[name].trim() : "";
  const name = field("full_name");
  const email = field("email");
  const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;
  if (!name || !emailPattern.test(email)) {
    return Response.json({ message: "Please provide your name and a valid email address." }, { status: 400 });
  }
  if (field("website")) {
    return Response.json({ message: "Please leave the website field empty and try again." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.FROM_EMAIL?.trim();
  const businessEmail = process.env.BUSINESS_EMAIL?.trim() || "Teslaevcomentry@gmail.com";
  if (!apiKey || !from) {
    return Response.json({ message: "Enquiries are temporarily unavailable because the email service is not configured. Your enquiry was not sent." }, { status: 503 });
  }

  const model = field("vehicle_model");
  const details = {
    "Customer": name,
    "Email": email,
    "Phone": field("phone"),
    "Vehicle": model,
    "Trim": field("trim"),
    "Condition": field("condition"),
    "Exterior colour": field("exterior_colour"),
    "Interior colour": field("interior_colour"),
    "Wheel / accessory preference": field("accessories"),
    "Country": field("country"),
    "Region": field("region"),
    "City": field("city"),
    "Address": field("delivery_address"),
    "Preferred delivery date": field("preferred_delivery_date"),
    "Delivery method": field("delivery_method"),
    "Payment preference": field("payment_preference"),
    "Installment frequency": field("installment_frequency"),
    "Additional notes": field("additional_notes"),
    "Contact consent": field("contact_consent"),
    "Accuracy confirmation": field("accuracy_confirmation")
  };

  const rows = Object.entries(details)
    .map(([label, value]) =>
      `<tr><td><b>${escapeHtml(label)}</b></td><td>${escapeHtml(value || "Not provided")}</td></tr>`
    ).join("");

  const sendEmail = async (payload) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`Resend returned HTTP ${response.status}.`);
  };

  try {
    await sendEmail({
      from,
      to: [businessEmail],
      reply_to: email,
      subject: `New TESLA EV enquiry — ${model || "Vehicle enquiry"}`,
      html: `
        <h2>New TESLA EV Customer Enquiry</h2>
        <table cellpadding="8" border="1" style="border-collapse:collapse">
          ${rows}
        </table>
      `
    });
  } catch (error) {
    console.error("Business enquiry email failed:", error.message);
    return Response.json({ message: "We couldn't send your enquiry. Please try again later." }, { status: 502 });
  }

  try {
    await sendEmail({
      from,
      to: [email],
      subject: "We received your TESLA EV enquiry",
      html: `
        <h2>Thank you, ${escapeHtml(name)}!</h2>
        <p>We have successfully received your vehicle enquiry.</p>
        <p>Our team will review your request and aims to respond within one business hour.</p>
        <p>Please check your spam or junk folder if you don't see our reply.</p>
        <p>Thank you for your interest in TESLA EV.</p>
      `
    });
  } catch (error) {
    console.error("Customer acknowledgement email failed:", error.message);
    return Response.json({
      success: true,
      message: "Your enquiry was submitted, but we couldn't send a confirmation email. You don't need to submit it again."
    });
  }

  return Response.json({
    success: true,
    message: "Your enquiry was submitted. We aim to respond within one business hour. If you don't see our confirmation email, please check your spam or junk folder."
  });
}
