document.addEventListener("DOMContentLoaded", () => {
  const service = new URLSearchParams(location.search).get("service"),
    select = document.querySelector('[name="requested_service"]');
  if (service && select)
    for (const option of select.options)
      if (option.text.toLowerCase().includes(service.toLowerCase()))
        select.value = option.value || option.text;
  wireForm(
    "booking-form",
    "submit_booking.php",
    "Booking request received. Your reference is ",
  );
  wireForm("contact-form", "submit_contact.php", "Your message has been sent.");
});
function wireForm(id, endpoint, success) {
  const form = document.getElementById(id);
  if (!form) return;
  const status = form.querySelector(".form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    status.textContent = "Sending…";
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const response = await fetch(`php/${endpoint}`, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        }),
        data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to submit. Please try again.");
      status.textContent = success + (data.reference || "");
      form.reset();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}
