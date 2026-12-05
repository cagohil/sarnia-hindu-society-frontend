import { useState } from "react";
import { Navbar, Nav, Container, NavDropdown } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AOS from "aos";
import "aos/dist/aos.css";
import logo from "../assets/images/logo.png";

AOS.init({});

const ABOUT_LINKS = [
  { to: "/about-city-of-sarnia", label: "About City Of Sarnia" },
  { to: "/what-we-do", label: "What We do" },
  { to: "/board-of-directors-and-other-function", label: "Board of Directors and other Functions" },
  { to: "/sanatan-kids", label: "Sanatan Kids" },
  { to: "/schedule", label: "Monthly Mandir Schedule" },
  { to: "/education", label: "Education" },
  { to: "/gallery", label: "Photo Gallery" },
  { to: "/aarti-audios", label: "Aarti Audios" },
  { to: "/shs-bhajan-book", label: "SHS Bhajan book" },
];

const MAIN_LINKS = [
  { to: "/membership", label: "Membership" },
  { to: "/donation", label: "Donation" },
  { to: "/resources", label: "Resource Links" },
  { to: "/mandir-rentals", label: "Mandir Rentals" },
  { to: "/contact", label: "Contact" },
];

const Header = () => {
  const [expanded, setExpanded] = useState(false);
  const { status } = useAuth();
  const isLoggedIn = status === "authenticated";

  const closeMenu = () => {
    setExpanded(false);
    window.scrollTo(0, 0);
  };


  return (
    <div className="navbar-header">
      <Container>
        <Navbar expand="lg" variant="light" expanded={expanded} onToggle={setExpanded}>
          <Navbar.Brand as={NavLink} to="/" onClick={closeMenu}>
            <img data-aos="zoom-in-down" alt="Sarnia Hindu Society" src={logo} style={{ width: "80px" }} />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-lg-center">
              <Nav.Link as={NavLink} to="/" end className="linkOne" onClick={closeMenu}>
                Home
              </Nav.Link>

              <NavDropdown className="linktwo" title="About Us" id="basic-nav-dropdown">
                {ABOUT_LINKS.map((link) => (
                  <NavDropdown.Item key={link.to} as={NavLink} to={link.to} onClick={closeMenu}>
                    <i className="fa-solid fa-angle-right pe-2"></i>
                    {link.label}
                  </NavDropdown.Item>
                ))}
              </NavDropdown>

              {MAIN_LINKS.map((link) => (
                <Nav.Link key={link.to} as={NavLink} to={link.to} className="linktwo" onClick={closeMenu}>
                  {link.label}
                </Nav.Link>
              ))}

              {isLoggedIn && (
                <Nav.Link as={NavLink} to="/manage/dashboard" onClick={closeMenu}>
                  Admin
                </Nav.Link>
              )}
            </Nav>
          </Navbar.Collapse>
        </Navbar>
      </Container>
    </div>
  );
};

export default Header;
