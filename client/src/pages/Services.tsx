/**
 * Services Page
 * Video Editor Platform - Service Packages & Pricing
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ArrowRight, Sparkles, Clock, Layers, Music, Subtitles, Zap, Instagram, Shield, Copyright } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/Accordion';
import { DEFAULT_ADDONS } from '@shared/constants';
import type { ServicePackage, AddonService } from '@shared/types';

const FEATURE_ICONS = {
  colorGrading: Sparkles,
  soundDesign: Music,
  motionGraphics: Layers,
  subtitles: Subtitles,
  expressDelivery: Zap,
};

export function Services() {
  const { packages, addons } = useOrders();

  const activePackages = packages.filter(p => p.isActive).sort((a, b) => a.order - b.order);
  const activeAddons = [...DEFAULT_ADDONS, ...addons.filter(a => a.isActive)].sort((a, b) => a.price - b.price);

  return (
    <div className="nb-flex nb-flex-col">
      <PageHeader
        title="Editing Services"
        subtitle="Choose the perfect package for your project. Transparent pricing, no hidden fees."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services' }]}
      />

      {/* Packages */}
      <section className="nb-mb-16" aria-labelledby="packages-heading">
        <div className="nb-container">
          <h2 id="packages-heading" className="nb-sr-only">Service Packages</h2>

          <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-3 nb-gap-6">
            {activePackages.length > 0 ? (
              activePackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))
            ) : (
              // Fallback packages if none loaded
              [
                { id: '1', name: 'Starter Reel', shortDescription: 'Perfect for single Instagram Reel/TikTok', price: 5000, deliveryTimeDays: 3, revisionsIncluded: 1, videoLengthLimitSeconds: 60, maxSourceFiles: 10, features: ['Up to 60 seconds final video', 'Basic cuts & transitions', 'Music synchronization', 'Text overlays & captions', 'Basic color correction', '1 revision included', 'Delivery in 3 business days'], includesColorGrading: false, includesSoundDesign: false, includesMotionGraphics: false, includesSubtitles: true, isPopular: false },
                { id: '2', name: 'Pro YouTube Video', shortDescription: 'Full YouTube video editing package', price: 16666, deliveryTimeDays: 5, revisionsIncluded: 2, videoLengthLimitSeconds: 600, maxSourceFiles: 30, features: ['Up to 10 minutes final video', 'Professional cuts & pacing', 'Custom intro/outro animation', 'B-roll integration', 'Advanced color grading', 'Sound design & mixing', 'Background music licensing', 'Custom thumbnail design', 'Subtitles/captions (SRT)', '2 revisions included', 'Delivery in 5 business days'], includesColorGrading: true, includesSoundDesign: true, includesMotionGraphics: true, includesSubtitles: true, isPopular: true },
                { id: '3', name: 'Wedding Highlight Film', shortDescription: 'Cinematic wedding highlight video', price: 50000, deliveryTimeDays: 10, revisionsIncluded: 2, videoLengthLimitSeconds: 300, maxSourceFiles: 100, features: ['3-5 minute highlight film', 'Cinematic storytelling edit', 'Professional color grading', 'Licensed music selection', 'Audio cleanup & vows enhancement', 'Drone footage integration (if provided)', 'Teaser trailer (30-60s)', 'Full ceremony edit (optional addon)', 'Both 16:9 & 9:16 versions', '2 revisions included', 'Delivery in 10 business days'], includesColorGrading: true, includesSoundDesign: true, includesMotionGraphics: false, includesSubtitles: false, isPopular: false },
              ].map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg as ServicePackage} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Instagram Column */}
      <section className="nb-mb-16" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container">
          <div className="nb-grid nb-grid-1 nb-lg:grid-4 nb-gap-6">
            {/* Main Content */}
            <div className="nb-lg:col-span-3">
              <h2 className="nb-font-black nb-mb-4" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>Follow Our Work</h2>
              <p className="nb-text-muted nb-mb-6 nb-text-lg">Stay updated with our latest edits, behind-the-scenes, and tips.</p>
            </div>
            {/* Instagram Column */}
            <div className="nb-lg:col-span-1">
              <a href="https://www.instagram.com/ydv_abhi13?hvrq=cGRvMDk2NXJsc2Jj" target="_blank" rel="noopener noreferrer" className="nb-flex nb-flex-col nb-items-center nb-justify-center nb-p-6 nb-h-full nb-bg-gradient-to-b nb-from-pink-500 nb-to-purple-600 nb-rounded nb-relative nb-overflow-hidden nb-transition-all nb-hover:nb-scale-[1.02]" style={{ minHeight: '280px' }}>
                <div className="nb-relative nb-z-10 nb-flex nb-flex-col nb-items-center nb-text-center nb-text-white">
                  <Instagram size={48} className="nb-mb-4 nb-opacity-90" />
                  <p className="nb-font-bold nb-text-2xl nb-mb-1">@ydv_abhi13</p>
                  <p className="nb-text-sm nb-opacity-80">Video Editor & Creator</p>
                  <div className="nb-mt-6 nb-flex nb-items-center nb-gap-4 nb-text-sm">
                    <span className="nb-flex nb-items-center nb-gap-1"><CheckCircle size={16} /> 12K+ Followers</span>
                    <span className="nb-flex nb-items-center nb-gap-1"><Video size={16} /> 500+ Posts</span>
                  </div>
                </div>
                <div className="nb-absolute nb-inset-0 nb-bg-gradient-to-tr nb-from-transparent nb-to-black/20" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Add-ons */}
      <section className="nb-mb-16" aria-labelledby="addons-heading">
        <div className="nb-container">
          <div className="nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-end nb-sm:justify-between nb-gap-4 nb-mb-10">
            <div>
              <Badge variant="accent" className="nb-mb-3">Add-on Services</Badge>
              <h2 className="nb-font-black" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>Enhance Your Project</h2>
              <p className="nb-text-muted">Add extra services to any package. Prices shown are in addition to package price.</p>
            </div>
          </div>

          <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-5 nb-gap-4">
            {activeAddons.map((addon) => (
              <AddonCard key={addon.id} addon={addon as AddonService} />
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="nb-mb-16" aria-labelledby="comparison-heading">
        <div className="nb-container">
          <h2 id="comparison-heading" className="nb-sr-only">Package Comparison</h2>

          <div className="nb-overflow-auto">
            <table className="nb-table" style={{ minWidth: '800px' }}>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <th key={pkg.id} scope="col" className="nb-text-center">
                      <div className="nb-font-bold">{pkg.name}</div>
                      <div className="nb-text-muted nb-text-sm">{formatPrice(pkg.price)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="nb-font-medium">Max Video Length</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{formatDuration(pkg.videoLengthLimitSeconds)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Delivery Time</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.deliveryTimeDays} business days</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Revisions Included</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.revisionsIncluded}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Max Source Files</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.maxSourceFiles}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Color Grading</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.includesColorGrading ? <Check size={18} className="nb-mx-auto nb-text-success" /> : <X size={18} className="nb-mx-auto nb-text-muted" />}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Sound Design</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.includesSoundDesign ? <Check size={18} className="nb-mx-auto nb-text-success" /> : <X size={18} className="nb-mx-auto nb-text-muted" />}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Motion Graphics</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.includesMotionGraphics ? <Check size={18} className="nb-mx-auto nb-text-success" /> : <X size={18} className="nb-mx-auto nb-text-muted" />}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Subtitles/Captions</td>
                  {activePackages.slice(0, 3).map((pkg) => (
                    <td key={pkg.id} className="nb-text-center">{pkg.includesSubtitles ? <Check size={18} className="nb-mx-auto nb-text-success" /> : <X size={18} className="nb-mx-auto nb-text-muted" />}</td>
                  ))}
                </tr>
                <tr>
                  <td className="nb-font-medium">Source Files Delivery</td>
                  {activePackages.slice(0, 3).map(() => (
                    <td key={pkg.id} className="nb-text-center"><span className="nb-badge nb-badge--warning nb-text-xs">Add-on</span></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="nb-mb-16" aria-labelledby="faq-heading">
        <div className="nb-container nb-max-w-3xl">
          <h2 id="faq-heading" className="nb-font-black nb-mb-8 nb-text-center" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>Frequently Asked Questions</h2>

          <Accordion type="multiple" className="nb-flex nb-flex-col nb-gap-3">
            <AccordionItem value="revisions">
              <AccordionTrigger>How many revisions are included?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">Each package includes a set number of revision rounds (1-2 depending on the package). Additional revisions can be purchased as add-ons. A revision round includes all changes requested at once.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="footage">
              <AccordionTrigger>What if I don't have professional footage?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">No problem! We can work with smartphone footage, screen recordings, stock footage, or even create motion graphics from scratch. Just let us know what you have during the order process.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="music">
              <AccordionTrigger>Do you provide music or do I need to supply it?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">We have a library of licensed music for different moods and genres. You can also provide your own music if you have the rights. We'll help you choose the perfect track.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="formats">
              <AccordionTrigger>What file formats do you deliver?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">We deliver in MP4 (H.264/H.265) by default, optimized for your target platform. Source project files (Premiere Pro, After Effects) are available as an add-on.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="revisions-timeline">
              <AccordionTrigger>How long do revisions take?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">Revision turnaround is typically 1-2 business days depending on complexity. Express revision add-on guarantees 24-hour turnaround.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="refund">
              <AccordionTrigger>What's your refund policy?</AccordionTrigger>
              <AccordionContent>
                <p className="nb-text-muted">Full refund if work hasn't started. After editing begins, refunds are prorated based on work completed. See our Terms of Service for details.</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="nb-py-16" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container nb-text-center nb-max-w-2xl nb-mx-auto">
          <h2 className="nb-font-black nb-mb-4" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
            Ready to Get Started?
          </h2>
          <p className="nb-text-muted nb-mb-6 nb-text-lg">
            Select a package, upload your footage, and we'll handle the rest. Your first draft in as little as 48 hours.
          </p>
          <Link to="/services#packages">
            <Button size="lg" rightIcon={<ArrowRight size={20} />}>
              Choose Your Package
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer Credit */}
      <section style={{ backgroundColor: 'var(--nb-text)', color: 'var(--nb-bg)' }}>
        <div className="nb-container nb-py-6 nb-text-center">
          <div className="nb-flex nb-flex-col nb-sm:flex-row nb-items-center nb-justify-center nb-gap-4 nb-flex-wrap">
            <div className="nb-flex nb-items-center nb-gap-2">
              <Shield size={20} />
              <span className="nb-font-bold">Secured by Firebase</span>
            </div>
            <div className="nb-flex nb-items-center nb-gap-2">
              <Copyright size={20} />
              <span className="nb-font-medium">2025 VideoEdit Pro. All rights reserved.</span>
            </div>
            <div className="nb-flex nb-items-center nb-gap-2">
              <span>Website owned by Anshu • Everything reserved</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function PackageCard({ pkg }: { pkg: ServicePackage }) {
  const accent = pkg.isPopular ? 'pink' : 'yellow';

  return (
    <Card
      variant="package"
      accent={accent}
      title={pkg.name}
      subtitle={`${pkg.deliveryTimeDays} days delivery • ${pkg.revisionsIncluded} revisions included`}
      price={formatPrice(pkg.price)}
      description={pkg.shortDescription}
      features={pkg.features}
      popular={pkg.isPopular}
      footer={
        <Link to={`/order/${pkg.id}`}>
          <Button fullWidth variant={pkg.isPopular ? 'primary' : 'secondary'}>
            Select This Package
          </Button>
        </Link>
      }
    />
  );
}

function AddonCard({ addon }: { addon: AddonService }) {
  const deliveryText = addon.deliveryTimeDaysAdditional < 0
    ? `Reduces delivery by ${Math.abs(addon.deliveryTimeDaysAdditional)} day(s)`
    : addon.deliveryTimeDaysAdditional > 0
    ? `Adds ${addon.deliveryTimeDaysAdditional} day(s) to delivery`
    : 'No change to delivery timeline';

  return (
    <Card accent="blue" className="nb-h-full nb-p-4">
      <h3 className="nb-font-black nb-mb-1">{addon.name}</h3>
      <p className="nb-text-muted nb-text-sm nb-mb-2">{addon.description}</p>
      <div className="nb-flex nb-items-baseline nb-gap-2 nb-mb-2">
        <span className="nb-font-black" style={{ fontSize: '1.5rem' }}>{formatPrice(addon.price)}</span>
        <span className="nb-text-muted nb-text-sm">extra</span>
      </div>
      <p className="nb-text-xs nb-text-muted nb-mb-3">{deliveryText}</p>
      <Button variant="ghost" size="sm" fullWidth>Add to Order</Button>
    </Card>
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

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours}h`;
}