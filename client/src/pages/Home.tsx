/**
 * Home Page
 * Video Editor Platform - Landing Page
 */

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Zap,
  Shield,
  Clock,
  ArrowRight,
  CheckCircle,
  Star,
  Target,
  Users,
  Award,
  TrendingUp,
} from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { CATEGORY_CONFIG } from '@shared/constants';

const FEATURES = [
  {
    icon: Video,
    title: 'Professional Editing',
    description: 'Cinematic cuts, color grading, sound design, and motion graphics tailored to your vision.',
  },
  {
    icon: Zap,
    title: 'Fast Turnaround',
    description: 'Express delivery options available. Standard projects delivered in 3-5 business days.',
  },
  {
    icon: Shield,
    title: 'Secure File Transfer',
    description: 'Encrypted uploads via Firebase Storage. Your footage stays private and protected.',
  },
  {
    icon: Clock,
    title: 'Real-time Updates',
    description: 'Track progress, request revisions, and communicate directly with your editor.',
  },
];

const STATS = [
  { value: '500+', label: 'Projects Delivered', icon: CheckCircle },
  { value: '98%', label: 'Client Satisfaction', icon: Star },
  { value: '24h', label: 'Express Option', icon: Clock },
  { value: '50+', label: 'Active Clients', icon: Users },
];

const TESTIMONIALS = [
  {
    quote: 'Absolutely incredible work! The editing style perfectly matched my brand. Fast communication and delivered before deadline.',
    author: 'Sarah Chen',
    role: 'Content Creator @TechReview',
    project: 'YouTube Series (12 videos)',
  },
  {
    quote: 'Best wedding video I could have asked for. Emotional, cinematic, and captured every special moment perfectly.',
    author: 'Michael & Priya',
    role: 'Newlyweds',
    project: 'Wedding Highlight Film',
  },
  {
    quote: 'Professional corporate videos that elevated our brand. The motion graphics and color grading were top-notch.',
    author: 'David Park',
    role: 'Marketing Director @StartupXYZ',
    project: 'Product Launch Campaign',
  },
];

const PROCESS_STEPS = [
  { step: '01', title: 'Choose Package', description: 'Select the editing service that fits your needs' },
  { step: '02', title: 'Upload Footage', description: 'Drag & drop your files securely' },
  { step: '03', title: 'Describe Vision', description: 'Tell us exactly what you want' },
  { step: '04', title: 'Payment', description: 'Secure checkout via Razorpay/UPI' },
  { step: '05', title: 'We Edit', description: 'Our editors craft your video' },
  { step: '06', title: 'Review & Deliver', description: 'Request revisions, get final files' },
];

export function Home() {
  const { packages } = useOrders();
  const featuredPackages = packages.filter(p => p.isActive).slice(0, 3);

  return (
    <div className="nb-flex nb-flex-col">
      {/* Hero Section */}
      <section className="nb-relative nb-py-16 nb-lg:py-24 nb-overflow-hidden" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container">
          <div className="nb-flex nb-flex-col nb-lg:flex-row nb-items-start nb-lg:items-center nb-justify-between nb-gap-8">
            <div className="nb-flex-1 nb-max-w-2xl">
              <Badge variant="accent" className="nb-mb-4" style={{ fontSize: '0.75rem' }}>
                🔥 Now Accepting New Projects
              </Badge>
              <h1 className="nb-font-black nb-mb-4" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.05 }}>
                Professional Video Editing{' '}
                <span style={{ color: 'var(--nb-accent)' }}>That Hits Different</span>
              </h1>
              <p className="nb-text-lg nb-text-muted nb-mb-6 nb-max-w-xl">
                From viral Reels to cinematic wedding films. Upload footage, describe your vision, and get studio-quality edits delivered fast.
              </p>
              <div className="nb-flex nb-flex-wrap nb-gap-3 nb-mb-8">
                <Link to="/services">
                  <Button size="lg" rightIcon={<ArrowRight size={20} />}>
                    Explore Services
                  </Button>
                </Link>
                <Link to="/portfolio">
                  <Button variant="ghost" size="lg">
                    View Portfolio
                  </Button>
                </Link>
              </div>
              <div className="nb-flex nb-flex-wrap nb-items-center nb-gap-6 nb-text-sm nb-text-muted">
                <div className="nb-flex nb-items-center nb-gap-2">
                  <CheckCircle size={18} className="nb-text-success" />
                  <span>Secure payments</span>
                </div>
                <div className="nb-flex nb-items-center nb-gap-2">
                  <CheckCircle size={18} className="nb-text-success" />
                  <span>Unlimited revisions*</span>
                </div>
                <div className="nb-flex nb-items-center nb-gap-2">
                  <CheckCircle size={18} className="nb-text-success" />
                  <span>Source files available</span>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="nb-relative nb-flex-1 nb-max-w-xl">
              <div className="nb-card nb-card--yellow nb-aspect-video nb-flex nb-items-center nb-justify-center" style={{ minHeight: '300px' }}>
                <div className="nb-text-center nb-p-8">
                  <Video size={64} className="nb-mx-auto nb-mb-4" style={{ color: 'var(--nb-text)', opacity: 0.3 }} />
                  <p className="nb-font-bold nb-text-lg nb-uppercase nb-track-wide">Your Project Here</p>
                  <p className="nb-text-muted nb-mt-2">Upload footage • Get professional edit</p>
                </div>
              </div>
              {/* Floating stat badges */}
              <div className="nb-absolute -top-4 -right-4 nb-hidden nb-lg:flex nb-flex-col nb-gap-3">
                <div className="nb-card nb-card--pink nb-p-4 nb-shadow-lg" style={{ minWidth: '160px' }}>
                  <div className="nb-font-black nb-text-2xl" style={{ color: 'var(--nb-pink)' }}>98%</div>
                  <div className="nb-text-xs nb-text-muted">Satisfaction Rate</div>
                </div>
                <div className="nb-card nb-card--blue nb-p-4 nb-shadow-lg" style={{ minWidth: '160px' }}>
                  <div className="nb-font-black nb-text-2xl" style={{ color: 'var(--nb-blue)' }}>48h</div>
                  <div className="nb-text-xs nb-text-muted">Avg. First Draft</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="nb-py-10" style={{ backgroundColor: 'var(--nb-bg)', borderTop: 'var(--nb-border-width) solid var(--nb-border)', borderBottom: 'var(--nb-border-width) solid var(--nb-border)' }}>
        <div className="nb-container">
          <div className="nb-grid nb-grid-4 nb-lg:gap-8">
            {STATS.map((stat, i) => (
              <div key={i} className="nb-flex nb-flex-col nb-items-center nb-text-center nb-gap-2 nb-p-4">
                <div className="nb-flex nb-items-center nb-gap-2 nb-mb-2">
                  <stat.icon size={28} style={{ color: 'var(--nb-accent)' }} />
                </div>
                <div className="nb-font-black" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>{stat.value}</div>
                <div className="nb-text-muted nb-font-medium nb-uppercase nb-track-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="nb-py-16 nb-lg:py-24">
        <div className="nb-container">
          <div className="nb-text-center nb-max-w-2xl nb-mx-auto nb-mb-12">
            <Badge variant="accent" className="nb-mb-3">Why Choose Us</Badge>
            <h2 className="nb-font-black nb-mb-3" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Built for Creators Who Demand Quality</h2>
            <p className="nb-text-muted nb-text-lg">Every project gets the same obsessive attention to detail, whether it's a 15-second Reel or a 10-minute documentary.</p>
          </div>

          <div className="nb-grid nb-grid-2 nb-lg:grid-4 nb-gap-6">
            {FEATURES.map((feature, i) => (
              <Card key={i} accent={['yellow', 'pink', 'blue', 'green'][i % 4] as any} className="nb-h-full">
                <div className="nb-flex nb-items-center nb-gap-3 nb-mb-4">
                  <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '56px', height: '56px', backgroundColor: 'var(--nb-bg-alt)', border: 'var(--nb-border-width) solid var(--nb-border)' }}>
                    <feature.icon size={28} style={{ color: 'var(--nb-accent)' }} />
                  </div>
                </div>
                <h3 className="nb-font-black nb-mb-2">{feature.title}</h3>
                <p className="nb-text-muted">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="nb-py-16 nb-lg:py-24" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container">
          <div className="nb-text-center nb-max-w-2xl nb-mx-auto nb-mb-12">
            <Badge variant="accent" className="nb-mb-3">How It Works</Badge>
            <h2 className="nb-font-black nb-mb-3" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>From Footage to Final Cut in 6 Steps</h2>
            <p className="nb-text-muted nb-text-lg">Streamlined process designed to get you professional results without the back-and-forth.</p>
          </div>

          <div className="nb-grid nb-grid-2 nb-lg:grid-3 nb-gap-6 nb-max-w-4xl nb-mx-auto">
            {PROCESS_STEPS.map((step, i) => (
              <div key={i} className="nb-flex nb-flex-col nb-items-center nb-text-center nb-gap-4 nb-p-6 nb-relative">
                <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full nb-border nb-font-black" style={{
                  width: '64px',
                  height: '64px',
                  borderWidth: 'var(--nb-border-width)',
                  borderColor: 'var(--nb-border)',
                  backgroundColor: 'var(--nb-accent)',
                  color: 'var(--nb-accent-text)',
                  fontSize: '1.25rem',
                }}>
                  {step.step}
                </div>
                <h3 className="nb-font-black">{step.title}</h3>
                <p className="nb-text-muted">{step.description}</p>
                {i < PROCESS_STEPS.length - 1 && (
                  <div className="nb-absolute nb-top-[32px] nb-right-[-50%] nb-hidden nb-lg:block nb-w-full nb-h-[3px]" style={{
                    backgroundColor: 'var(--nb-border)',
                    zIndex: 0,
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="nb-py-16 nb-lg:py-24">
        <div className="nb-container">
          <div className="nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-end nb-sm:justify-between nb-gap-4 nb-mb-10">
            <div>
              <Badge variant="accent" className="nb-mb-3">Popular Packages</Badge>
              <h2 className="nb-font-black" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Choose Your Editing Package</h2>
            </div>
            <Link to="/services">
              <Button variant="ghost" rightIcon={<ArrowRight size={18} />}>View All Packages</Button>
            </Link>
          </div>

          {featuredPackages.length > 0 ? (
            <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-3 nb-gap-6">
              {featuredPackages.map((pkg) => (
                <Card
                  key={pkg.id}
                  variant="package"
                  accent={pkg.isPopular ? 'pink' : 'yellow'}
                  title={pkg.name}
                  subtitle={`${pkg.deliveryTimeDays} days delivery`}
                  price={formatPrice(pkg.price)}
                  description={pkg.shortDescription}
                  features={pkg.features}
                  popular={pkg.isPopular}
                  footer={
                    <Link to={`/order/${pkg.id}`}>
                      <Button fullWidth variant={pkg.isPopular ? 'primary' : 'secondary'}>
                        Select Package
                      </Button>
                    </Link>
                  }
                />
              ))}
            </div>
          ) : (
            <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-3 nb-gap-6">
              {[
                { name: 'Starter Reel', price: '₹1,500', time: '3 days', popular: false, color: 'yellow' as const },
                { name: 'Pro YouTube Video', price: '₹5,000', time: '5 days', popular: true, color: 'pink' as const },
                { name: 'Wedding Highlight', price: '₹15,000', time: '10 days', popular: false, color: 'purple' as const },
              ].map((pkg, i) => (
                <Card
                  key={i}
                  variant="package"
                  accent={pkg.color}
                  title={pkg.name}
                  subtitle={`${pkg.time} delivery`}
                  price={pkg.price}
                  description="Professional editing with revisions included"
                  features={['Up to 60s final video', 'Music sync & transitions', 'Text overlays & captions', '1 revision included']}
                  popular={pkg.popular}
                  footer={
                    <Link to="/services">
                      <Button fullWidth variant={pkg.popular ? 'primary' : 'secondary'}>Select Package</Button>
                    </Link>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="nb-py-16 nb-lg:py-24" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container">
          <div className="nb-text-center nb-max-w-2xl nb-mx-auto nb-mb-12">
            <Badge variant="accent" className="nb-mb-3">Client Love</Badge>
            <h2 className="nb-font-black nb-mb-3" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Trusted by Creators Worldwide</h2>
          </div>

          <div className="nb-grid nb-grid-1 nb-md:grid-3 nb-gap-6 nb-max-w-5xl nb-mx-auto">
            {TESTIMONIALS.map((testimonial, i) => (
              <Card key={i} accent={['yellow', 'blue', 'green'][i % 3] as any} className="nb-h-full">
                <div className="nb-flex nb-items-start nb-gap-2 nb-mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={20} fill="currentColor" style={{ color: 'var(--nb-accent)' }} />
                  ))}
                </div>
                <blockquote className="nb-text-lg nb-mb-6" style={{ fontStyle: 'italic' }}>"{testimonial.quote}"</blockquote>
                <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                  <p className="nb-font-bold">{testimonial.author}</p>
                  <p className="nb-text-sm nb-text-muted">{testimonial.role}</p>
                  <p className="nb-text-xs nb-text-muted nb-mt-1">{testimonial.project}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="nb-py-16 nb-lg:py-24">
        <div className="nb-container">
          <div className="nb-card nb-card--pink nb-p-8 nb-lg:p-12 nb-text-center nb-max-w-3xl nb-mx-auto">
            <h2 className="nb-font-black nb-mb-4" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#fff' }}>
              Ready to Elevate Your Content?
            </h2>
            <p className="nb-text-lg nb-mb-6" style={{ color: 'rgba(255,255,255,0.9)' }}>
              Join 50+ creators who trust us with their video editing. Get started in minutes.
            </p>
            <div className="nb-flex nb-flex-wrap nb-items-center nb-justify-center nb-gap-3">
              <Link to="/services">
                <Button size="lg" variant="secondary" style={{ backgroundColor: '#fff', color: 'var(--nb-pink)', borderColor: '#fff' }} rightIcon={<ArrowRight size={20} />}>
                  Start Your Project
                </Button>
              </Link>
              <Link to="/portfolio">
                <Button size="lg" variant="ghost" style={{ color: '#fff', borderColor: '#fff' }}>See Our Work</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function formatPrice(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rupees);
}