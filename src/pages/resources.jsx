import React from "react";
import AOS from "aos";
import "aos/dist/aos.css";

AOS.init();

const resources = [
  {
    name: "Mahakavya",
    url: "https://www.mahakavya.com/",
    icon: "fa-solid fa-book-open",
    color: "#FFA500",
    bg: "#fffaf0",
    description:
      "Explore Sanskrit epics and classical Hindu literature, presented with translations and commentary for deeper study.",
  },
  {
    name: "Vedabase",
    url: "https://vedabase.io/en/",
    icon: "fa-solid fa-om",
    color: "#4CAF50",
    bg: "#f0fff4",
    description:
      "A comprehensive online library of Vedic scriptures, including the Bhagavad Gita and Srimad Bhagavatam, with word-for-word translations.",
  },
  {
    name: "Veducation World Library",
    url: "https://www.veducation.world/library",
    icon: "fa-solid fa-graduation-cap",
    color: "#9C27B0",
    bg: "#f9f0ff",
    description:
      "A curated educational library offering resources to learn about Hindu philosophy, values, and traditions.",
  },
  {
    name: "Hindu Online Digital Library",
    url: "https://hinduonline.co/DigitalLibrary.html",
    icon: "fa-solid fa-landmark",
    color: "#B30000",
    bg: "#fff0f0",
    description:
      "A digital collection of Hindu texts, stotras, and religious literature covering a wide range of scriptures and traditions.",
  },
  {
    name: "Gita Press Free eBooks",
    url: "https://gitapress.org/ebook/free",
    icon: "fa-solid fa-book",
    color: "#2196F3",
    bg: "#f0f8ff",
    description:
      "Free downloadable ebooks from Gita Press, publisher of classical Hindu texts including the Ramayana and Bhagavad Gita.",
  },
];

const ResourceLinks = () => {
  return (
    <div className="resource-links-page">
      <div style={{ fontFamily: "'Poppins', 'Georgia', Times New Roman, Times, serif" }}>
        <div
          className="page-hero"
          style={{
            background: "linear-gradient(rgba(255, 166, 0, 0.1), rgba(255, 87, 34, 0.1))",
            borderBottom: "2px solid #ff9800",
            padding: "30px 0",
          }}
        >
          <div className="container text-center">
            <div className="row justify-content-center">
              <div className="col-md-10">
                <div data-aos="fade-down" data-aos-duration="800">
                  <h1
                    className="headclass"
                    style={{
                      color: "#B30000",
                      fontSize: "2.5rem",
                      marginBottom: "15px",
                      fontWeight: "700",
                      textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
                    }}
                  >
                    Resource Links
                  </h1>
                  <div
                    className="hero-divider"
                    style={{
                      width: "120px",
                      height: "3px",
                      background: "linear-gradient(to right, #FFA500, #B30000)",
                      margin: "0 auto 20px",
                    }}
                  ></div>
                  <p className="lead" style={{ fontSize: "1.1rem", color: "#333" }}>
                    Trusted digital libraries and scriptures to deepen your Sanatan Hindu knowledge
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container pt-4 pb-4">
          <div className="row justify-content-center">
            <div className="col-md-10">
              <div
                className="inpagecontent mb-4 p-4"
                data-aos="fade-up"
                data-aos-easing="ease-in-out"
                data-aos-duration="1000"
                style={{
                  background: "#fff",
                  borderRadius: "8px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
                }}
              >
                <p style={{ fontSize: "16px", lineHeight: "1.7", margin: 0 }}>
                  Below is a curated list of external websites and digital libraries where you can
                  read, study, and download Hindu scriptures, epics, and educational material. These
                  links are provided for your convenience and lead to third-party websites not
                  maintained by us.
                </p>
              </div>

              <div className="row">
                {resources.map((res, idx) => (
                  <div className="col-md-6 mb-4" key={res.name}>
                    <div
                      className="content-card h-100"
                      data-aos={idx % 2 === 0 ? "fade-right" : "fade-left"}
                      data-aos-delay={100 + idx * 50}
                      style={{
                        border: `1px solid ${res.color}`,
                        borderLeft: `5px solid ${res.color}`,
                        borderRadius: "8px",
                        padding: "20px",
                        background: res.bg,
                        boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            color: "#690000",
                            borderBottom: `2px solid ${res.color}`,
                            paddingBottom: "8px",
                            marginBottom: "12px",
                          }}
                        >
                          <i className={res.icon} style={{ marginRight: "10px" }}></i>
                          <strong>{res.name}</strong>
                        </h3>
                        <p style={{ fontSize: "14px", lineHeight: "1.6", color: "#444" }}>
                          {res.description}
                        </p>
                      </div>
                      <div className="mt-3">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="join-now-btn-small"
                          style={{ textDecoration: "none", display: "inline-block" }}
                        >
                          Visit Site <i className="fa-solid fa-arrow-up-right-from-square ms-1"></i>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-2 p-3"
                data-aos="fade-up"
                style={{
                  background: "linear-gradient(to right, rgba(255,166,0,0.1), rgba(255,255,255,0.9))",
                  borderRadius: "8px",
                  borderLeft: "4px solid #FFA500",
                  fontSize: "13px",
                  color: "#555",
                }}
              >
                <i className="fa-solid fa-circle-info me-2" style={{ color: "#690000" }}></i>
                These links point to external websites. We are not responsible for the content,
                availability, or accuracy of third-party sites.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceLinks;