// Simple email validation helper
function isValidEmail(email) {
  const re = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
  return re.test(String(email).toLowerCase());
}

document.addEventListener("DOMContentLoaded", function () {
  // -------------------------
  // CONTACT FORM VALIDATION
  // -------------------------
  const contactForm = document.getElementById("contactForm");
  const contactEmailInput = document.getElementById("email");
  const successAlert = document.getElementById("successAlert");

  if (contactForm) {
    // Clear error as user types
    if (contactEmailInput) {
      contactEmailInput.addEventListener("input", function () {
        if (isValidEmail(contactEmailInput.value)) {
          contactEmailInput.setCustomValidity("");
        } else {
          contactEmailInput.setCustomValidity("Please enter a valid email.");
        }
      });
    }

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Manual email check
      if (contactEmailInput) {
        if (!isValidEmail(contactEmailInput.value)) {
          contactEmailInput.setCustomValidity("Please enter a valid email.");
        } else {
          contactEmailInput.setCustomValidity("");
        }
      }

      // HTML5 validation check
      if (!contactForm.checkValidity()) {
        contactForm.classList.add("was-validated");
        if (successAlert) {
          successAlert.classList.add("d-none");
        }
        return;
      }

      // If valid:
      contactForm.classList.remove("was-validated");
      contactForm.reset();

      if (successAlert) {
        successAlert.classList.remove("d-none");

        // Optional: hide after 4 seconds
        setTimeout(function () {
          successAlert.classList.add("d-none");
        }, 4000);
      }

      // Here you can send data to server with fetch/AJAX if you have a backend.
    });
  }

  // -------------------------
  // SUBSCRIBE FORM VALIDATION
  // -------------------------
  const subscribeForm = document.getElementById("subscribeForm");
  const subscribeEmail = document.getElementById("subscribeEmail");
  const subscribeSuccess = document.getElementById("subscribeSuccess");

  if (subscribeForm) {
    // Clear error as user types
    if (subscribeEmail) {
      subscribeEmail.addEventListener("input", function () {
        if (isValidEmail(subscribeEmail.value)) {
          subscribeEmail.setCustomValidity("");
        } else {
          subscribeEmail.setCustomValidity("Please enter a valid email.");
        }
      });
    }

    subscribeForm.addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (subscribeEmail) {
        if (!isValidEmail(subscribeEmail.value)) {
          subscribeEmail.setCustomValidity("Please enter a valid email.");
        } else {
          subscribeEmail.setCustomValidity("");
        }
      }

      if (!subscribeForm.checkValidity()) {
        subscribeForm.classList.add("was-validated");
        if (subscribeSuccess) {
          subscribeSuccess.classList.add("d-none");
        }
        return;
      }

      // Valid subscribe
      subscribeForm.classList.remove("was-validated");
      subscribeForm.reset();

      if (subscribeSuccess) {
        subscribeSuccess.classList.remove("d-none");

        // Optional: hide after 4 seconds
        setTimeout(function () {
          subscribeSuccess.classList.add("d-none");
        }, 4000);
      }

      // Same here: send email to server if you have an API.
    });
  }
});
/* VIEW MORE / VIEW LESS FUNCTIONALITY */
const viewMoreBtn = document.getElementById("viewMoreBtn");
const viewLessBtn = document.getElementById("viewLessBtn");
const extraContent = document.getElementById("extraContent");

viewMoreBtn.addEventListener("click", function () {
  extraContent.classList.remove("d-none");
  viewMoreBtn.classList.add("d-none");
  viewLessBtn.classList.remove("d-none");
});

viewLessBtn.addEventListener("click", function () {
  extraContent.classList.add("d-none");
  viewMoreBtn.classList.remove("d-none");
  viewLessBtn.classList.add("d-none");
});
