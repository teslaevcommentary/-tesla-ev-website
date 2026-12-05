const form = document.getElementById("vehicle-enquiry");
const statusBox = document.getElementById("form-status");
const submitButton = document.getElementById("submit-button");
const modelSelect = document.getElementById("vehicle_model");
const dateInput = document.getElementById("delivery_date");

document.getElementById("year").textContent = new Date().getFullYear();
if (dateInput) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  dateInput.min = localToday;
}

document.querySelectorAll(".select-model").forEach(button => {
  button.addEventListener("click", () => {
    modelSelect.value = button.dataset.model;
    document.getElementById("enquiry").scrollIntoView({behavior:"smooth"});
    modelSelect.focus({preventScroll:true});
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".desktop-nav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded","false");
  if(menuToggle) menuToggle.textContent = "☰";
}));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.className = "form-status";
  statusBox.textContent = "";

  const nameInput = form.elements.namedItem("full_name");
  const emailInput = form.elements.namedItem("email");
  nameInput.value = nameInput.value.trim();
  emailInput.value = emailInput.value.trim();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  const fallbackMessage = "We couldn't confirm that your enquiry was sent. Please try again later.";

  submitButton.disabled = true;
  submitButton.innerHTML = "Sending enquiry…";
  try {
    const response = await fetch("/.netlify/functions/submit-enquiry", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(data)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success !== true) {
      statusBox.className = "form-status error";
      statusBox.textContent = result.message || fallbackMessage;
      return;
    }
    statusBox.className = "form-status success";
    statusBox.textContent = result.message;
    form.reset();
  } catch {
    statusBox.className = "form-status error";
    statusBox.textContent = fallbackMessage;
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit vehicle enquiry <span>↗</span>';
    statusBox.scrollIntoView({behavior:"smooth",block:"center"});
  }
});
