import { MdArrowOutward } from "react-icons/md";
import { education, experiences } from "../data/portfolioData";
import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container" id="experience">
      <div className="career-container">
        <h2>
          My career <span>&amp;</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline-track" aria-hidden="true">
            <div className="career-timeline">
              <div className="career-dot"></div>
            </div>
          </div>

          {experiences.map((exp) => (
            <div className="career-info-box" key={exp.company}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{exp.role}</h4>
                  <h5>{exp.company}</h5>
                  <span className="career-duration">{exp.duration}</span>
                </div>
                <h3>{exp.shortYear}</h3>
              </div>
              <div className="career-details">
                <p>{exp.description}</p>
                <ul className="career-bullets">
                  {exp.highlights.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
                {exp.links && exp.links.length > 0 && (
                  <div className="career-links">
                    {exp.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="disable"
                      >
                        {link.label} <MdArrowOutward />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Education milestone */}
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>{education.degree}</h4>
                <h5>{education.university}</h5>
                <span className="career-duration">{education.duration}</span>
              </div>
              <h3>M.Sc.</h3>
            </div>
            <div className="career-details">
              <p>
                Postgraduate degree in Computer Science with{" "}
                <strong>CGPA {education.cgpa}</strong> ({education.grade}).{" "}
                {education.specialization}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
