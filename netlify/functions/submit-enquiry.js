
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ message: "Method not allowed" })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");

    const name = data.name || data.fullName || "";
    const email = data.email || "";
    const phone = data.phone || "";
    const model = data.model || "";
    const trim = data.trim || "";
    const condition = data.condition || "";
    const exteriorColor = data.exteriorColor || data.exterior_color || "";
    const interiorColor = data.interiorColor || data.interior_color || "";
    const country = data.country || "";
    const region = data.region || "";
    const city = data.city || "";
    const address = data.address || "";
    const deliveryDate = data.deliveryDate || data.delivery_date || "";
    const deliveryMethod = data.deliveryMethod || data.delivery_method || "";
    const payment = data.paymentPreference || data.payment || "";
    const frequency = data.installmentFrequency || "";
    const notes = data.notes || "";

    if (!name || !email || !email.includes("@")) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Please provide your name and a valid email." })
      };
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.FROM_EMAIL;
    const businessEmail = process.env.BUSINESS_EMAIL || "Teslaevcomentry@gmail.com";

    if (!apiKey || !from) {
      return {
        statusCode: 500,
        body: JSON.stringify({ message: "Email service is not configured yet." })
      };
    }

    const details = {
      "Customer": name,
      "Email": email,
      "Phone": phone,
      "Vehicle": model,
      "Trim": trim,
      "Condition": condition,
      "Exterior colour": exteriorColor,
      "Interior colour": interiorColor,
      "Country": country,
      "Region": region,
      "City": city,
      "Address": address,
      "Preferred delivery date": deliveryDate,
      "Delivery method": deliveryMethod,
      "Payment preference": payment,
      "Installment frequency": frequency,
      "Additional notes": notes
    };

    const rows = Object.entries(details)
      .map(([key, value]) =>
        `<tr><td><b>${escapeHtml(key)}</b></td><td>${escapeHtml(value || "Not provided")}</td></tr>`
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

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return response.json();
    };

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

    await sendEmail({
      from,
      to: [email],
      subject: "We received your TESLA EV enquiry",
      html: `
        <h2>Thank you, ${escapeHtml(name)}!</h2>
        <p>We have successfully received your vehicle enquiry.</p>
        <p>Our team will review your request and respond within one hour.</p>
        <p>Please check your spam or junk folder if you don't see our reply.</p>
        <p>Thank you for your interest in TESLA EV.</p>
      `
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: "Your enquiry has been received successfully."
      })
    };

  } catch (error) {
    console.error("Enquiry error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "We could not process your enquiry. Please try again."
      })
    };
  }
};
