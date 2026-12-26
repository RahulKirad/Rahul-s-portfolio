import { FormEvent, useState } from "react";
import { MdArrowOutward, MdCopyright } from "react-icons/md";
import { personalInfo } from "../data/portfolioData";
import "./styles/Contact.css";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(
      subject.trim() || `Portfolio Inquiry from ${name.trim() || "Visitor"}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    window.location.href = `mailto:${personalInfo.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <span className="contact-eyebrow">LET&apos;S CONNECT</span>
        <h3>Have an Idea? Let&apos;s Build Something Intelligent.</h3>
        <p className="contact-subtitle">
          Open to discussing innovative ideas, AI-powered applications,
          full-stack engineering, and software development opportunities.
        </p>

        <div className="contact-flex">
          <div className="contact-box">
            <h4>Email</h4>
            <p>
              <a href={`mailto:${personalInfo.email}`} data-cursor="disable">
                {personalInfo.email}
              </a>
            </p>
            <h4>Phone / WhatsApp</h4>
            <p>
              <a href={personalInfo.phoneHref} data-cursor="disable">
                {personalInfo.phone}
              </a>
            </p>
            <h4>Location</h4>
            <p>{personalInfo.location}</p>
          </div>

          <div className="contact-box">
            <h4>Connect</h4>
            <a
              href={personalInfo.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              LinkedIn <MdArrowOutward />
            </a>
            <a
              href={personalInfo.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              WhatsApp <MdArrowOutward />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              data-cursor="disable"
              className="contact-social"
            >
              Email Me <MdArrowOutward />
            </a>
          </div>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
            data-cursor="disable"
          >
            <div className="contact-form-row">
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <input
              type="text"
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
            <textarea
              rows={4}
              placeholder="Tell me about your project or opportunity..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <button type="submit" className="contact-submit-btn">
              Compose Email <MdArrowOutward />
            </button>
          </form>
        </div>

        <footer className="portfolio-footer">
          <div>
            <h2>
              <span>{personalInfo.shortName}</span> — {personalInfo.tagline}
            </h2>
          </div>
          <h5>
            <MdCopyright /> 2026 Rahul Kirad. All Rights Reserved.
          </h5>
        </footer>
      </div>
    </div>
  );
};

export default Contact;
