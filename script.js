import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
const form = document.querySelector('#registration-form');
const nameInput = document.querySelector('#full-name');
const dobInput = document.querySelector('#dob');
const mobileInput = document.querySelector('#mobile');
const addressInput = document.querySelector('#address');
const consentInput = document.querySelector('#consent');
const submitButton = document.querySelector('#submit-button');
const toast = document.querySelector('#toast');
const toastClose = document.querySelector('#toast-close');
const progressFill = document.querySelector('#progress-fill');
const progressLabel = document.querySelector('#progress-label');
const addressCount = document.querySelector('#address-count');
let toastTimer;

// Prevent selecting a future date of birth.
dobInput.max = new Date().toISOString().split('T')[0];
document.querySelector('#year').textContent = new Date().getFullYear();

const fields = [nameInput, dobInput, mobileInput, addressInput];
const errorElements = {
  fullName: document.querySelector('#name-error'),
  dob: document.querySelector('#dob-error'),
  mobile: document.querySelector('#mobile-error'),
  address: document.querySelector('#address-error'),
  consent: document.querySelector('#consent-error')
};

function updateProgress() {
  const completed = fields.filter((field) => field.value.trim() !== '').length + (consentInput.checked ? 1 : 0);
  const percent = Math.round((completed / 5) * 100);
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}% complete`;
}

function setError(field, message) {
  const errorId = field.name === 'fullName' ? 'fullName' : field.name;
  errorElements[errorId].textContent = message;
  field.closest('.input-wrap')?.classList.toggle('invalid', Boolean(message));
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateForm() {
  let valid = true;
  const fullName = nameInput.value.trim();
  const mobile = mobileInput.value.replace(/\s+/g, '');
  const address = addressInput.value.trim();

  if (fullName.length < 2 || !/^[\p{L}][\p{L} .'-]*$/u.test(fullName)) {
    setError(nameInput, 'Please enter a valid name (at least 2 characters).');
    valid = false;
  } else setError(nameInput, '');

  if (!dobInput.value) {
    setError(dobInput, 'Please select your date of birth.');
    valid = false;
  } else if (new Date(`${dobInput.value}T00:00:00`) > new Date()) {
    setError(dobInput, 'Date of birth cannot be in the future.');
    valid = false;
  } else setError(dobInput, '');

  if (!/^\d{10}$/.test(mobile)) {
    setError(mobileInput, 'Enter a valid 10-digit mobile number.');
    valid = false;
  } else setError(mobileInput, '');

  if (address.length < 8) {
    setError(addressInput, 'Please enter a complete address (at least 8 characters).');
    valid = false;
  } else setError(addressInput, '');

  errorElements.consent.textContent = consentInput.checked ? '' : 'Please confirm that your details are accurate.';
  return valid && consentInput.checked;
}

function showToast() {
  clearTimeout(toastTimer);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 6500);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
}

fields.forEach((field) => {
  field.addEventListener('input', () => {
    updateProgress();
    if (field.getAttribute('aria-invalid') === 'true') setError(field, '');
  });
  field.addEventListener('change', updateProgress);
});
consentInput.addEventListener('change', () => {
  updateProgress();
  errorElements.consent.textContent = consentInput.checked ? '' : errorElements.consent.textContent;
});
addressInput.addEventListener('input', () => {
  addressCount.textContent = `${addressInput.value.length} / 300`;
});
mobileInput.addEventListener('input', () => {
  mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
});

toastClose.addEventListener('click', hideToast);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateForm()) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]') || (!consentInput.checked ? consentInput : null);
    firstInvalid?.focus();
    return;
  }

  // Frontend-only demo: no data is sent to a server or saved to a database yet.
  // Firebase Firestore will be connected in the next development step.
  submitButton.disabled = true;
  submitButton.querySelector('span:first-child').textContent = 'Submitted for demo';
  showToast();
  form.reset();
  fields.forEach((field) => setError(field, ''));
  errorElements.consent.textContent = '';
  addressCount.textContent = '0 / 300';
  updateProgress();
  setTimeout(() => {
    submitButton.disabled = false;
    submitButton.querySelector('span:first-child').textContent = 'Submit registration';
  }, 900);
});

updateProgress();
