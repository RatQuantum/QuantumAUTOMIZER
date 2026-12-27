import { useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, Phone, Clock, Users, Zap, X } from 'lucide-react';
import { EMAIL, PHONE, emailLink, phoneLink, whatsappLink } from '../contact';

const inputStyle = "w-full bg-black/80 backdrop-blur-sm border border-white/20 px-6 py-4 text-white placeholder-white/50 focus:outline-none focus:border-white/50 focus:bg-black/90 transition-all duration-500 rounded-xl font-light";

interface ContactProps {
  plan: string;
  onClearPlan: () => void;
}

const Contact = ({ plan, onClearPlan }: ContactProps) => {
  const [sent, setSent] = useState<{ by: string; whatsapp: string; email: string } | null>(null);

  // The site has no server, so the enquiry leaves through the visitor's own WhatsApp or email app.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const answer = (name: string) => String(data.get(name) ?? '').trim();
    const pressed = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;

    const lines = [
      `Name: ${answer('name')}`,
      `Email: ${answer('email')}`,
      `Phone: ${answer('phone')}`,
      `Business type: ${answer('business')}`
    ];
    if (plan) lines.push(`Choice: ${plan}`);
    if (answer('about')) lines.push(`About my business: ${answer('about')}`);
    const message = `Hi QuantumAutomize, I'd like a 72-hour build slot.\n\n${lines.join('\n')}`;

    const by = pressed?.value === 'email' ? 'email' : 'whatsapp';
    const whatsapp = whatsappLink(message);
    const email = emailLink(`Build slot enquiry from ${answer('name')}`, message);
    if (by === 'email') window.location.href = email;
    else window.open(whatsapp, '_blank', 'noopener');
    setSent({ by, whatsapp, email });
  };

  return (
    <section id="contact" className="py-32 bg-black text-white relative overflow-hidden">
      {/* Dramatic Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/98 to-black"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/2 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="max-w-8xl mx-auto px-5 md:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Left Column - Enhanced */}
          <div>
            <div className="w-1 h-16 bg-white mb-8 opacity-80"></div>
            <h2 className="text-5xl sm:text-6xl md:text-7xl font-thin mb-8 tracking-tight text-white">
              Secure Your
              <br />
              <span className="text-white/70 font-extralight">
                72-Hour Build Slot
              </span>
            </h2>
            
            <p className="text-xl text-white/70 mb-16 leading-relaxed font-light">
              Only 10 build slots available this month. Don't miss your
              <br />
              chance to automate your business in just 72 hours.
            </p>

            {/* Enhanced Urgency Indicators */}
            <div className="space-y-8 mb-16">
              {[
                { icon: Clock, title: '72-Hour Guarantee', desc: 'Your website launches in 3 days or money back' },
                { icon: Users, title: 'Limited Availability', desc: 'Only 10 build slots remaining this month' },
                { icon: Zap, title: 'Immediate Results', desc: 'Start automating your business this week' }
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-6 group hover:bg-white/5 p-4 transition-all duration-500 transform hover:scale-105 rounded-xl">
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-white/90 group-hover:shadow-2xl group-hover:shadow-white/20 transition-all duration-500 transform group-hover:scale-110">
                    <item.icon className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <div className="text-white font-light text-lg tracking-wide">{item.title}</div>
                    <div className="text-white/60 text-sm font-light">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Enhanced Contact Info */}
            <div className="space-y-8 mb-16">
              {[
                { icon: Mail, label: 'Email', value: EMAIL, href: emailLink() },
                { icon: Phone, label: 'Phone', value: PHONE, href: phoneLink }
              ].map((contact, index) => (
                <a key={index} href={contact.href} className="flex items-center space-x-4 md:space-x-6 group hover:bg-white/5 md:p-4 transition-all duration-500 transform hover:scale-105 rounded-xl">
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-white/90 group-hover:shadow-2xl group-hover:shadow-white/20 transition-all duration-500 transform group-hover:scale-110">
                    <contact.icon className="w-6 h-6 text-black" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-white/60 text-sm font-light tracking-wide">{contact.label}</div>
                    <div className="font-light text-white md:text-lg tracking-wide break-words">{contact.value}</div>
                  </div>
                </a>
              ))}
            </div>

            {/* Enhanced Immediate Action */}
            <div className="bg-black/60 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-2xl hover:border-white/30 hover:bg-black/80 transition-all duration-500">
              <h3 className="text-2xl font-light mb-6 text-white tracking-wide">Ready to Start Today?</h3>
              <p className="text-white/70 mb-8 font-light leading-relaxed">
                Book your discovery call now and we'll begin building your AI-powered website immediately.
              </p>
              <a href={whatsappLink("Hi QuantumAutomize, I'd like to book a discovery call.")} target="_blank" rel="noopener noreferrer" className="block text-center w-full bg-white text-black py-5 font-light text-lg hover:bg-white/90 hover:shadow-2xl hover:shadow-white/20 transition-all duration-500 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-white/20 tracking-wide rounded-xl">
                🔥 Book Discovery Call Now
              </a>
            </div>
          </div>

          {/* Right Column - Enhanced Contact Form */}
          <div id="enquiry" className="scroll-mt-24 md:scroll-mt-28 bg-black/60 backdrop-blur-xl border border-white/20 p-6 md:p-12 rounded-3xl hover:border-white/30 hover:bg-black/80 transition-all duration-500">
            <div className="mb-12">
              <div className="w-1 h-8 bg-white mb-6"></div>
              <h3 className="text-3xl font-light mb-4 text-white tracking-wide">Get Your Build Slot</h3>
              <p className="text-white/70 font-light">Fill out this form to secure one of the 10 remaining slots this month.</p>
            </div>
            
            <form className="space-y-8" onSubmit={handleSubmit}>
              {plan && (
                <div className="flex items-center justify-between gap-4 border border-white/30 px-6 py-4 rounded-xl">
                  <span className="text-white font-light tracking-wide">Your choice: {plan}</span>
                  <button type="button" onClick={onClearPlan} aria-label="Remove this choice" className="text-white/60 hover:text-white flex-shrink-0">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {[
                { name: 'name', label: 'Full Name *', type: 'text', placeholder: 'Your full name', autoComplete: 'name', minLength: 2 },
                { name: 'email', label: 'Email Address *', type: 'email', placeholder: 'your@email.com', autoComplete: 'email' },
                { name: 'phone', label: 'Phone Number *', type: 'tel', placeholder: 'Your phone number', autoComplete: 'tel', minLength: 7 }
              ].map(({ label, ...field }) => (
                <div key={field.name}>
                  <label htmlFor={field.name} className="block text-sm font-light mb-3 text-white tracking-wide">{label}</label>
                  <input id={field.name} required className={inputStyle} {...field} />
                </div>
              ))}

              <div>
                <label htmlFor="business" className="block text-sm font-light mb-3 text-white tracking-wide">Business Type *</label>
                <select id="business" name="business" required defaultValue="" className={inputStyle}>
                  <option value="">Select your business type</option>
                  {['Coach/Consultant', 'Digital Creator', 'Course Seller', 'Service Business', 'Other'].map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="about" className="block text-sm font-light mb-3 text-white tracking-wide">Tell us about your business</label>
                <textarea
                  id="about"
                  name="about"
                  rows={4}
                  maxLength={600}
                  placeholder="What do you do and what are your main goals?"
                  className={`${inputStyle} resize-none`}
                ></textarea>
              </div>

              <div className="space-y-4">
                <button
                  type="submit"
                  value="whatsapp"
                  className="w-full bg-white text-black py-5 font-light text-lg hover:bg-white/90 hover:shadow-2xl hover:shadow-white/20 transition-all duration-500 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-white/20 tracking-wide rounded-xl"
                >
                  🔥 Send on WhatsApp
                </button>
                <button
                  type="submit"
                  value="email"
                  className="w-full border border-white/30 text-white py-5 font-light text-lg hover:border-white hover:bg-white/5 transition-all duration-500 focus:outline-none focus:ring-4 focus:ring-white/20 tracking-wide rounded-xl"
                >
                  Send by Email
                </button>
              </div>

              <div role="status">
                {sent && (
                  <p className="border border-white/30 bg-white/5 px-6 py-4 rounded-xl text-white font-light leading-relaxed">
                    One last step: press send in {sent.by === 'email' ? 'your email app' : 'WhatsApp'}, so your message reaches us.
                    Nothing opened? Try{' '}
                    <a href={sent.whatsapp} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a> or{' '}
                    <a href={sent.email} className="underline">email</a> again.
                  </p>
                )}
              </div>

              <p className="text-white/60 text-sm text-center font-light tracking-wide">
                WhatsApp or your email app opens with your answers filled in. We'll contact you within 2 hours to schedule your discovery call.{' '}
                <a href="/privacy.html" className="underline hover:text-white">Privacy</a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
