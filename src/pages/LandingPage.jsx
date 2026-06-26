import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { SPECIALTIES } from '../data/specialties';
import {
  Heart,
  Smile,
  Ear,
  Eye,
  Stethoscope,
  Droplets,
  ScanFace,
  Bone,
  Calendar,
  MapPin,
  Award,
  Building,
  UserCheck,
  Star,
  Users,
  ArrowRight,
  TrendingUp,
  FileCheck
} from 'lucide-react';

const ICON_MAP = {
  Smile,
  Ear,
  Eye,
  Stethoscope,
  Droplets,
  ScanFace,
  Bone
};

export default function LandingPage() {
  const { sessions } = useApp();
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');

  const upcomingCamps = sessions.filter(s => s.status === 'upcoming' || s.status === 'active');

  const testimonials = [
    {
      quote: "MediCamp organized a flawless checkup for our 500+ students. The digital reports made it incredibly easy for parents to access recommendations instantly.",
      name: "Sister Mary D'Souza",
      role: "Principal, Sunshine Public School"
    },
    {
      quote: "As a parent, getting my son's dental and eye reports on my phone was amazing. The doctor recommendations were clear and easy to follow.",
      name: "Arjun's Father (Suresh Mehta)",
      role: "Parent"
    },
    {
      quote: "The efficiency of this platform allowed our medical team to treat double the number of patients without paperwork hassle. Superb interface!",
      name: "Dr. Rohan Patel",
      role: "ENT Surgeon"
    }
  ];

  return (
    <div className="bg-pagebg min-h-screen text-textdark flex flex-col font-sans">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 h-16 bg-white border-b border-borderdefault shadow-sm px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-teal fill-teal animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-navy">MediCamp</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#services" className="text-sm font-medium text-textdark hover:text-teal transition-all-200">Services</a>
          <a href="#specialties" className="text-sm font-medium text-textdark hover:text-teal transition-all-200">Specialties</a>
          <a href="#camps" className="text-sm font-medium text-textdark hover:text-teal transition-all-200">Camps</a>
          <a href="#about" className="text-sm font-medium text-textdark hover:text-teal transition-all-200">About</a>
        </div>
        <div>
          <Link
            to="/login"
            className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm transition-all-200"
          >
            Login to Portal
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-[calc(100vh-64px)] px-6 md:px-12 py-12 md:py-20 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        {/* Hero Left */}
        <div className="space-y-6">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal bg-teal-light border border-teal/20 px-3 py-1 rounded-full">
            India's Trusted Multi-Specialty Health Camp Platform
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-navy leading-tight">
            Comprehensive Health Camps Brought to Your Doorstep
          </h1>
          <p className="text-lg text-textmuted leading-relaxed">
            Dr. Meera Kapoor | MBBS, MD — Running multi-specialty health camps across Delhi NCR since 2015. Bringing specialty doctors, smart registration, and cloud-based digital health passports together.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to="/login"
              className="bg-navy text-white font-semibold px-6 py-3 rounded-md hover:bg-navy-dark shadow transition-all-200 flex items-center gap-2"
            >
              Login to Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#services"
              className="border border-borderstrong text-textdark font-semibold px-6 py-3 rounded-md hover:bg-white transition-all-200"
            >
              Explore Services
            </a>
          </div>
          {/* Trust Row */}
          <div className="grid grid-cols-4 gap-4 pt-6 border-t border-borderdefault">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-navy">7</span>
              <span className="text-xs text-textmuted font-medium uppercase tracking-wider">Specialties</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-navy">5000+</span>
              <span className="text-xs text-textmuted font-medium uppercase tracking-wider">Patients</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-navy">50+</span>
              <span className="text-xs text-textmuted font-medium uppercase tracking-wider">Institutions</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-navy">4.9 ★</span>
              <span className="text-xs text-textmuted font-medium uppercase tracking-wider">Rating</span>
            </div>
          </div>
        </div>

        {/* Hero Right */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {SPECIALTIES.map((spec) => {
            const Icon = ICON_MAP[spec.icon] || Stethoscope;
            return (
              <div
                key={spec.id}
                style={{ borderColor: spec.color + '20' }}
                className="bg-white rounded-lg p-5 border shadow-sm transition-all-200 hover:-translate-y-1 hover:shadow-md flex flex-col items-center justify-center text-center gap-3"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: spec.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-semibold text-textdark text-sm">{spec.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Announcement Banner */}
      <div className="bg-teal text-white py-4 px-6 text-center text-sm font-semibold tracking-wide shadow-inner flex flex-wrap items-center justify-center gap-3">
        <span>📅 Next Camp — July 5, 2026</span>
        <span className="hidden sm:inline">|</span>
        <span>Community Centre, Block B, Delhi</span>
        <span className="hidden sm:inline">|</span>
        <span className="bg-teal-dark px-2.5 py-0.5 rounded text-xs font-bold uppercase">Free Checkup</span>
      </div>

      {/* Specialty Section */}
      <section id="specialties" className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <h2 className="text-3xl font-bold text-navy">Camp Specialties</h2>
          <p className="text-textmuted">
            We provide specialized, high-grade clinical care at our mobile camps. Select a specialty to learn more.
          </p>
        </div>

        {/* Scrollable Specialty Pills */}
        <div className="flex gap-2 justify-center overflow-x-auto pb-4 mb-8">
          <button
            onClick={() => setSelectedSpecialty('all')}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all-200 ${
              selectedSpecialty === 'all'
                ? 'bg-navy text-white border-navy'
                : 'bg-white text-textdark border-borderdefault hover:bg-gray-50'
            }`}
          >
            All Specialties
          </button>
          {SPECIALTIES.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedSpecialty(s.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all-200 ${
                selectedSpecialty === s.id
                  ? 'text-white border-transparent'
                  : 'bg-white text-textdark border-borderdefault hover:bg-gray-50'
              }`}
              style={{
                backgroundColor: selectedSpecialty === s.id ? s.color : undefined
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Selected Specialty Detail Display */}
        <div className="grid md:grid-cols-3 gap-6">
          {SPECIALTIES.filter(s => selectedSpecialty === 'all' || s.id === selectedSpecialty).map(spec => {
            const Icon = ICON_MAP[spec.icon] || Stethoscope;
            return (
              <div 
                key={spec.id}
                className="bg-white rounded-lg p-6 border border-borderdefault shadow-sm flex flex-col gap-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: spec.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-textdark">{spec.label} Specialist</h3>
                </div>
                <p className="text-sm text-textmuted">
                  Fully equipped diagnosis desk covering chief complaint analysis, specific checklist markers, prescriptions, and referral coordination.
                </p>
                <div className="pt-2 border-t border-borderdefault">
                  <span className="text-xs font-bold text-textmuted uppercase tracking-wider">Clinical Parameters:</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {spec.fields.map(f => (
                      <span key={f.id} className="text-[10px] font-semibold bg-gray-100 text-textdark px-2 py-0.5 rounded">
                        {f.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services Grid Section */}
      <section id="services" className="bg-white py-20 px-6 md:px-12 w-full">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-navy">Comprehensive Campus Health</h2>
            <p className="text-textmuted">
              Designed to serve schools, corporates, and rural neighborhoods with institutional grade health infrastructure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <Smile className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">Dental Screening</h3>
              <p className="text-sm text-textmuted">
                Complete checkup of teeth cavity, plaque, gum bleedings, and affected teeth charting.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <Ear className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">ENT Evaluation</h3>
              <p className="text-sm text-textmuted">
                Specialized assessment for eardrums, nose blockages, throat tonsils, and hearing checks.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">Ophthalmology</h3>
              <p className="text-sm text-textmuted">
                Visual acuity tests, color blindness tracking, ptosis, and glasses recommendations.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">General Medicine</h3>
              <p className="text-sm text-textmuted">
                Vitals recording (BP, Pulse, Temperature), height-weight BMI analysis, and systemic findings.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">Blood / Lab Diagnostics</h3>
              <p className="text-sm text-textmuted">
                Fasting glucose, Hemoglobin tests, HbA1c, lipid profiles, and urine parameters.
              </p>
            </div>
            <div className="space-y-4 p-6 rounded-lg bg-pagebg/50 border border-borderdefault">
              <div className="w-12 h-12 rounded-lg bg-teal flex items-center justify-center text-white shadow">
                <ScanFace className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-navy">Dermatology</h3>
              <p className="text-sm text-textmuted">
                Clinical screening for acne, eczema, psoriasis, fungal skin findings, and lesion notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl font-bold text-navy">How it Works</h2>
          <p className="text-textmuted">
            Our camp platform delivers frictionless coordination from enrollment to report retrieval.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="bg-white rounded-lg p-8 border border-borderdefault shadow-sm text-center relative z-10">
            <div className="w-12 h-12 bg-teal text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="font-bold text-navy mb-2">Frictionless Enrollment</h3>
            <p className="text-sm text-textmuted">
              Institutions enroll students/members in bulk. Admin reviews details and completes smart doctor assignments.
            </p>
          </div>
          <div className="bg-white rounded-lg p-8 border border-borderdefault shadow-sm text-center relative z-10">
            <div className="w-12 h-12 bg-teal text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="font-bold text-navy mb-2">Camp Day Checkups</h3>
            <p className="text-sm text-textmuted">
              Doctors utilize dedicated digital queues to perform rapid diagnostics and log findings directly to cloud cards.
            </p>
          </div>
          <div className="bg-white rounded-lg p-8 border border-borderdefault shadow-sm text-center relative z-10">
            <div className="w-12 h-12 bg-teal text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="font-bold text-navy mb-2">Digital Health Passport</h3>
            <p className="text-sm text-textmuted">
              Parents, institutions, and coordinators instantly log in to view reports, print PDFs, and monitor referral advice.
            </p>
          </div>
        </div>
      </section>

      {/* Impact Row */}
      <section className="bg-navy text-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-teal">5000+</p>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Checked Patients</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-teal">50+</p>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Institutions Served</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-teal">10+</p>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Years of Service</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-teal">7</p>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Clinical Specialties</p>
          </div>
        </div>
      </section>

      {/* Upcoming Camps Table */}
      <section id="camps" className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="space-y-4 mb-8">
          <h2 className="text-3xl font-bold text-navy text-center md:text-left">Upcoming Health Camps</h2>
          <p className="text-textmuted text-center md:text-left">
            Active and scheduled field camps across institutions in Delhi NCR.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-borderdefault text-xs font-semibold text-textmuted uppercase tracking-wider">
                  <th className="px-6 py-4">Camp Name</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Specialties</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderdefault text-sm text-textdark">
                {upcomingCamps.map((camp) => (
                  <tr key={camp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-navy">{camp.name}</td>
                    <td className="px-6 py-4 text-textmuted">
                      {new Date(camp.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="flex items-center gap-1.5 text-textmuted">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-teal" />
                        {camp.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {camp.specialties.map(specId => {
                          const spec = SPECIALTIES.find(s => s.id === specId);
                          return (
                            <span 
                              key={specId} 
                              className="text-[10px] font-bold px-2 py-0.5 rounded capitalize"
                              style={{ color: spec?.color, backgroundColor: spec?.bgColor }}
                            >
                              {spec?.label}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        camp.status === 'active' 
                          ? 'bg-green-100 text-success' 
                          : 'bg-amber-100 text-warning'
                      }`}>
                        {camp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-20 px-6 md:px-12 w-full border-t border-borderdefault">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-navy">Words from Beneficiaries</h2>
            <p className="text-textmuted">Hear what principals, doctor colleagues, and parents say about MediCamp.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-pagebg/30 p-6 rounded-lg border border-borderdefault relative space-y-4 flex flex-col justify-between">
                <p className="text-sm italic text-textdark leading-relaxed">"{t.quote}"</p>
                <div>
                  <h4 className="text-sm font-bold text-navy">{t.name}</h4>
                  <span className="text-xs text-textmuted">{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="bg-navy text-white pt-16 pb-8 px-6 md:px-12 mt-auto">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 pb-12 border-b border-navy-dark">
          <div className="space-y-4 col-span-2">
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-teal fill-teal" />
              <span className="text-xl font-bold tracking-tight text-white">MediCamp</span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm">
              MediCamp is a digital healthcare management platform dedicated to orchestrating mobile health camps and school health passports since 2015.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#services" className="hover:text-teal">Services</a></li>
              <li><a href="#specialties" className="hover:text-teal">Specialties</a></li>
              <li><a href="#camps" className="hover:text-teal">Camps</a></li>
              <li><Link to="/login" className="hover:text-teal">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>MG Road, Sector 15</li>
              <li>Gurugram, Delhi NCR</li>
              <li>info@medicamp.in</li>
              <li>+91 98765 00000</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <span>&copy; 2026 MediCamp Platform. All rights reserved.</span>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
