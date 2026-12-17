import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Check, CircleDot, ClipboardList,
  Leaf, MapPin, Recycle, ShieldCheck, Sparkles, Truck, Users, Waves,
} from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import useAuth from "../context/useAuth";

const heroImage = "/images/recycling-sort.jpg";
const currentYear = new Date().getFullYear();

function LandingPage() {
  const { user } = useAuth();
  const dashboardPath = user ? "/dashboard" : "/register";

  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <div className="nav-inner">
          <Brand />
          <div className="nav-links">
            <a href="#platform">Platform</a>
            <a href="#how-it-works">How it works</a>
            <a href="#impact">Our impact</a>
          </div>
          <div className="nav-actions">
            <Link className="nav-login" to={user ? "/dashboard" : "/login"}>
              {user ? "Open dashboard" : "Log in"}
            </Link>
            <Link className="button button-dark nav-cta" to={dashboardPath}>
              Get started <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      <section className="landing-hero">
        <img className="hero-photo" src={heroImage} alt="Recyclable materials being sorted for a cleaner community" />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-kicker"><span /> A cleaner future, together</div>
          <h1>Small actions.<br /><em>Lasting impact.</em></h1>
          <p>
            One connected platform to report waste, coordinate collection, and
            keep our neighbourhoods thriving.
          </p>
          <div className="hero-actions">
            <Link className="button button-sage" to={dashboardPath}>
              Make a difference <ArrowRight size={17} />
            </Link>
            <a className="hero-text-link" href="#how-it-works">
              Discover EcoTrack <ArrowDownRight size={17} />
            </a>
          </div>
          <div className="hero-proof">
            <div className="proof-avatars" aria-hidden="true">
              <span>R</span><span>K</span><span>A</span><span><Users size={13} /></span>
            </div>
            <p><strong>Community-led.</strong> Designed for Rwanda.</p>
          </div>
        </div>
        <div className="hero-note">
          <span className="hero-note-icon"><Leaf size={16} /></span>
          <span><strong>Cleaner streets</strong><small>Start with one report</small></span>
        </div>
        <a className="hero-scroll" href="#platform"><span /> Scroll to explore</a>
      </section>

      <section className="trust-strip" aria-label="Platform benefits">
        <span>BUILT FOR REAL COMMUNITIES</span>
        <div><MapPin size={16} /> Local zones</div>
        <div><ShieldCheck size={16} /> Accountable collection</div>
        <div><Recycle size={16} /> Circular thinking</div>
      </section>

      <section className="platform-section section-wrap" id="platform">
        <div className="section-heading">
          <div>
            <span className="eyebrow"><span /> THE ECOTRACK PLATFORM</span>
            <h2>Better systems make<br />better places to live.</h2>
          </div>
          <p>
            Waste management works best when everyone can see what needs doing,
            who is responsible, and what has been completed.
          </p>
        </div>
        <div className="feature-grid">
          <article className="feature-card feature-card-dark">
            <div className="feature-icon"><CircleDot size={19} /></div>
            <span className="feature-index">01 / REPORT</span>
            <h3>Make the unseen<br />visible.</h3>
            <p>Share a location and clear description. Your report becomes a trackable request for action.</p>
            <Link to={dashboardPath} className="feature-link">Submit a report <ArrowRight size={15} /></Link>
            <div className="feature-ornament"><MapPin size={88} strokeWidth={0.65} /></div>
          </article>
          <article className="feature-card feature-card-sage">
            <div className="feature-icon"><Truck size={19} /></div>
            <span className="feature-index">02 / COORDINATE</span>
            <h3>Move from report<br />to response.</h3>
            <p>Collection teams see assigned work and keep each task's progress up to date.</p>
            <div className="feature-link feature-link-static">Clear ownership, every step</div>
            <div className="mini-route"><span /><i /><span /></div>
          </article>
          <article className="feature-card feature-card-paper">
            <div className="feature-icon"><ClipboardList size={19} /></div>
            <span className="feature-index">03 / FOLLOW THROUGH</span>
            <h3>Progress you<br />can trust.</h3>
            <p>Residents and administrators can follow report status from submission through collection.</p>
            <Link to="/login" className="feature-link">See how it works <ArrowRight size={15} /></Link>
            <div className="feature-check"><Check size={19} /></div>
          </article>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-image-wrap">
          <img src="/images/community-green.jpg" alt="Hands holding a new green seedling" loading="lazy" />
          <div className="image-caption"><Waves size={16} /><span>Every cleaner street begins with a shared commitment.</span></div>
        </div>
        <div className="how-content">
          <span className="eyebrow"><span /> SIMPLE BY DESIGN</span>
          <h2>From concern<br />to collection.</h2>
          <p className="how-intro">A clear, practical workflow brings residents, coordinators and collectors together.</p>
          <div className="step-list">
            <div className="step-item"><span>01</span><div><h3>Report a local issue</h3><p>Choose your zone, describe the waste, and pinpoint the location.</p></div></div>
            <div className="step-item"><span>02</span><div><h3>Coordinate a response</h3><p>An administrator reviews reports and assigns collection work.</p></div></div>
            <div className="step-item"><span>03</span><div><h3>Track real progress</h3><p>Follow updates until the collection task is complete.</p></div></div>
          </div>
        </div>
      </section>

      <section className="impact-section" id="impact">
        <div className="impact-content">
          <span className="eyebrow eyebrow-light"><span /> THE IMPACT WE BELIEVE IN</span>
          <h2>Cleaner communities<br />are built together.</h2>
          <p>EcoTrack gives everyday environmental action a practical home—connecting the people who notice with the teams who can respond.</p>
          <Link className="button button-paper" to={dashboardPath}>Join your community <ArrowRight size={17} /></Link>
        </div>
        <div className="impact-image">
          <img src="/images/community-action.jpg" alt="A young leaf held gently in a community member's hands" loading="lazy" />
          <div className="impact-stamp"><Sparkles size={16} /><span>LOCAL<br />ACTION</span></div>
        </div>
        <div className="impact-line" aria-hidden="true" />
      </section>

      <section className="closing-section section-wrap">
        <div className="closing-mark"><Leaf size={21} /></div>
        <span className="eyebrow"><span /> LET'S MAKE IT HAPPEN</span>
        <h2>Cleaner Communities,<br /><em>Smarter Waste Management.</em></h2>
        <Link className="button button-dark" to={dashboardPath}>Get started with EcoTrack <ArrowUpRight size={16} /></Link>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div><Brand light /><p>Cleaner Communities,<br />Smarter Waste Management.</p></div>
          <div className="footer-links"><a href="#platform">Platform</a><a href="#how-it-works">How it works</a><a href="#impact">Our impact</a></div>
          <div className="footer-actions"><Link to="/login">Log in</Link><Link to="/register">Create account <ArrowUpRight size={14} /></Link></div>
        </div>
        <div className="footer-bottom"><span>© {currentYear} EcoTrack Rwanda</span><span>Made for healthier neighbourhoods.</span></div>
      </footer>
    </main>
  );
}

export default LandingPage;
