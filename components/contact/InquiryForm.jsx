"use client";

import { useId, useState } from "react";

import {
  INQUIRY_SERVICES,
  OFFICIAL_INQUIRY_EMAIL,
  PHONE_ERROR_MESSAGE,
  createEmptyInquiry,
  isValidPakistaniPhone,
  sanitizePhoneInput,
  submitInquiry,
} from "@/lib/inquiry";

export default function InquiryForm({ source = "contact-modal", compact = false }) {
  const formId = useId();
  const [values, setValues] = useState(() => createEmptyInquiry(source));
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const updateField = (field) => (event) => {
    const rawValue = event.target.value;
    const value = field === "phone" ? sanitizePhoneInput(rawValue) : rawValue;

    setValues((current) => ({ ...current, [field]: value }));
    setError("");

    if (field === "phone") {
      setPhoneError((current) => (isValidPakistaniPhone(value) ? "" : current));
    }

    if (status !== "idle") {
      setStatus("idle");
    }
  };

  const handlePhoneBlur = () => {
    if (!isValidPakistaniPhone(values.phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!values.email.trim() || !values.phone.trim()) {
      if (!values.phone.trim()) {
        setPhoneError(PHONE_ERROR_MESSAGE);
      }
      setError("Email Address and Phone / WhatsApp Number are required.");
      return;
    }

    if (!isValidPakistaniPhone(values.phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }

    setPhoneError("");
    setStatus("sending");
    setError("");

    const result = await submitInquiry({ ...values, source });

    if (!result?.ok) {
      setStatus("idle");
      setError(result?.error || "Unable to send your inquiry right now. Please try again.");
      return;
    }

    setStatus("sent");
    setValues(createEmptyInquiry(source));
  };

  return (
    <form
      className={`inquiry-form${compact ? " inquiry-form--compact" : ""}`}
      onSubmit={handleSubmit}
    >
      {status === "sent" ? (
        <div className="inquiry-alert inquiry-alert--success" role="status">
          <i className="fa fa-check-circle me-2" aria-hidden="true" />
          Thank you. Your inquiry has been sent. We will get back to you shortly.
          If you need immediate assistance, email us at {OFFICIAL_INQUIRY_EMAIL}.
        </div>
      ) : null}

      {error ? (
        <div className="inquiry-alert inquiry-alert--error" role="alert">
          <i className="fa fa-exclamation-circle me-2" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="row g-3">
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-10000px",
            top: "auto",
            width: "1px",
            height: "1px",
            overflow: "hidden",
          }}
        >
          <label htmlFor={`${formId}-company-website`}>Company Website</label>
          <input
            id={`${formId}-company-website`}
            type="text"
            name="companyWebsite"
            tabIndex={-1}
            autoComplete="new-password"
            value={values.website}
            onChange={updateField("website")}
          />
        </div>
        <div className="col-12 col-md-6">
          <label className="form-label inquiry-label" htmlFor={`${formId}-name`}>
            Full Name
          </label>
          <input
            id={`${formId}-name`}
            type="text"
            className="form-control inquiry-control"
            name="fullName"
            autoComplete="name"
            placeholder="Your full name"
            value={values.fullName}
            onChange={updateField("fullName")}
          />
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label inquiry-label" htmlFor={`${formId}-organization`}>
            Organization / Company Name
          </label>
          <input
            id={`${formId}-organization`}
            type="text"
            className="form-control inquiry-control"
            name="organization"
            autoComplete="organization"
            placeholder="Your organization or company"
            value={values.organization}
            onChange={updateField("organization")}
          />
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label inquiry-label" htmlFor={`${formId}-email`}>
            Email Address <span className="inquiry-required">*</span>
          </label>
          <input
            id={`${formId}-email`}
            type="email"
            className="form-control inquiry-control"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={values.email}
            onChange={updateField("email")}
          />
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label inquiry-label" htmlFor={`${formId}-phone`}>
            Phone / WhatsApp Number <span className="inquiry-required">*</span>
          </label>
          <input
            id={`${formId}-phone`}
            type="tel"
            className={`form-control inquiry-control${phoneError ? " is-invalid" : ""}`}
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            maxLength={17}
            placeholder="0300 1234567 or +923001234567"
            required
            value={values.phone}
            onChange={updateField("phone")}
            onBlur={handlePhoneBlur}
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? `${formId}-phone-error` : undefined}
          />
          {phoneError ? (
            <p id={`${formId}-phone-error`} className="inquiry-field-error" role="alert">
              {phoneError}
            </p>
          ) : null}
        </div>

        <div className="col-12">
          <label className="form-label inquiry-label" htmlFor={`${formId}-service`}>
            Service Required
          </label>
          <select
            id={`${formId}-service`}
            className="form-select inquiry-control"
            name="service"
            value={values.service}
            onChange={updateField("service")}
          >
            <option value="">Select a service</option>
            {INQUIRY_SERVICES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <label className="form-label inquiry-label" htmlFor={`${formId}-details`}>
            Project Details / Scope Description
          </label>
          <textarea
            id={`${formId}-details`}
            className="form-control inquiry-control"
            name="details"
            rows={5}
            placeholder="Describe your goals, requirements, timeline, or procurement details"
            value={values.details}
            onChange={updateField("details")}
          />
        </div>

        <div className="col-12">
          <button
            type="submit"
            className="btn inquiry-submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending..." : "Send Official Inquiry"}
          </button>
        </div>
      </div>
    </form>
  );
}
