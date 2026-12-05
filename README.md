# TESLA EV — Netlify website project

This is a responsive independent vehicle-enquiry website starter. It is not an official Tesla website and must not be presented as one.

## Included
- Responsive landing page and vehicle collection
- Model selection buttons that prefill the enquiry form
- Customer enquiry form with required-field validation and honeypot
- Netlify Function to send the business notification and customer acknowledgement through Resend
- Privacy and terms starter pages
- Netlify headers/configuration

## Before deploying
1. Review the brand name and obtain appropriate clearance. The provisional name "TESLA EV" may create trademark or affiliation confusion. Do not use Tesla's official logo, proprietary wordmark or official site design.
2. Review the vehicle photo credits below the gallery and confirm the licenses suit your intended use.
3. Update the privacy notice and terms with the actual legal business identity, country, data retention period, governing law and required consumer disclosures.
4. Confirm you have the legal right and actual ability to source, sell or arrange the vehicles you advertise. Do not imply stock, authorization, financing or delivery guarantees that you cannot substantiate.

## Email setup (required for live submissions)
The website uses a Netlify Function and Resend. Form submissions will NOT send email until these settings are configured.

1. Create a Resend account at https://resend.com/.
2. Verify a domain you control in Resend. Do not use an address at a free mailbox provider as the sender unless the provider explicitly supports it.
3. Create a Resend API key.
4. Deploy this project to Netlify.
5. In Netlify: Site configuration → Environment variables, add:
   - `RESEND_API_KEY` = your Resend API key
   - `FROM_EMAIL` = a verified sender, e.g. `Enquiries <orders@your-verified-domain.com>`
   - `BUSINESS_EMAIL` = `Teslaevcomentry@gmail.com`
6. Trigger a new deploy after setting environment variables.
7. Submit a real test enquiry using an email address you control. Confirm both the business notification and customer acknowledgement arrive. Check spam/junk too.

The function sends the business notification first, then attempts the customer acknowledgement. If the acknowledgement fails after the business notification is accepted, the form confirms receipt and explains that the customer does not need to submit again. If email is not configured, the form shows that the enquiry was not sent and keeps the entered details. Provider acceptance does not guarantee inbox delivery, and the one-business-hour response is an operational target.

## Deploy to Netlify
1. Extract the ZIP.
2. Push the project folder to a GitHub repository, or use Netlify's manual deploy for static files (note: serverless functions are best deployed from a connected Git repository).
3. In Netlify choose **Add new site → Import an existing project** and connect the repository.
4. Build command: leave blank.
5. Publish directory: `.`
6. Deploy.
7. Configure the email environment variables above and redeploy.
8. Test on desktop and mobile before sharing the URL.

## Important limitations
- This project does not process payments, reserve vehicles, calculate quotations or confirm inventory.
- No card, bank, PIN or password information is requested.
- Vehicle images show the listed models and are illustrative of trim, colour and options.
- A real 3D configurator is not included; the website currently provides 2D image-led vehicle cards and form selections. A 3D viewer requires separately licensed 3D assets and implementation.
- Add rate limiting / abuse monitoring at the edge or through a suitable provider before significant public traffic.
