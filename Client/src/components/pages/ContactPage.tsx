import { Mail, MessageSquare, MapPin, Send } from 'lucide-react';
import { useState } from 'react';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="flex flex-col w-full h-full gap-4 overflow-hidden p-6 font-sans">
      <div className="flex flex-col shrink-0">
        <h2 className="text-xl font-bold font-display text-main">Contact Us</h2>
        <p className="text-sm text-muted mt-1">Get in touch with our support team or send us your feedback.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0 overflow-y-auto no-scrollbar pb-6">
        
        {/* Contact Info Cards */}
        <div className="flex flex-col gap-4 w-full lg:w-1/3 shrink-0">
          <div className="glass-panel p-6 border border-main rounded-xl flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-main flex items-center justify-center text-up mb-2">
              <Mail size={20} />
            </div>
            <h3 className="font-bold text-main">Email Support</h3>
            <p className="text-sm text-muted">Our team usually responds within 24 hours.</p>
            <a href="mailto:support@nextbull.com" className="text-sm font-bold text-up hover:underline mt-2">support@nextbull.com</a>
          </div>

          <div className="glass-panel p-6 border border-main rounded-xl flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-main flex items-center justify-center text-up mb-2">
              <MessageSquare size={20} />
            </div>
            <h3 className="font-bold text-main">Live Chat</h3>
            <p className="text-sm text-muted">Available Monday to Friday, 9am - 5pm EST.</p>
            <button className="text-sm font-bold text-up hover:underline mt-2 w-fit">Start a Chat</button>
          </div>

          <div className="glass-panel p-6 border border-main rounded-xl flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-main flex items-center justify-center text-up mb-2">
              <MapPin size={20} />
            </div>
            <h3 className="font-bold text-main">Office</h3>
            <p className="text-sm text-muted">123 Trading Block, Financial District<br/>New York, NY 10004</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="flex-1 glass-panel p-6 border border-main rounded-xl flex flex-col">
          <h3 className="text-lg font-bold text-main mb-6">Send a Message</h3>
          
          {submitted ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 rounded-full bg-up/20 text-up flex items-center justify-center mb-4">
                <Send size={32} />
              </div>
              <h4 className="text-xl font-bold text-main mb-2">Message Sent!</h4>
              <p className="text-muted">Thank you for reaching out. We'll get back to you shortly.</p>
              <button 
                onClick={() => setSubmitted(false)}
                className="mt-6 px-6 py-2 bg-panel border border-main hover:border-white/20 rounded-lg text-sm font-bold transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">Full Name</label>
                  <input required type="text" placeholder="John Doe" className="w-full bg-panel border border-main rounded-lg px-4 py-2.5 text-sm text-main outline-none focus:border-white/30 transition-colors" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">Email Address</label>
                  <input required type="email" placeholder="john@example.com" className="w-full bg-panel border border-main rounded-lg px-4 py-2.5 text-sm text-main outline-none focus:border-white/30 transition-colors" />
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-muted uppercase tracking-wider">Subject</label>
                <select className="w-full bg-panel border border-main rounded-lg px-4 py-2.5 text-sm text-main outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer">
                  <option value="support">General Support</option>
                  <option value="billing">Billing Inquiry</option>
                  <option value="bug">Report a Bug</option>
                  <option value="feedback">Feedback / Suggestion</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-xs font-bold text-muted uppercase tracking-wider">Message</label>
                <textarea required placeholder="How can we help you?" className="w-full h-full min-h-[150px] bg-panel border border-main rounded-lg px-4 py-3 text-sm text-main outline-none focus:border-white/30 transition-colors resize-none"></textarea>
              </div>

              <button type="submit" className="mt-2 flex items-center justify-center gap-2 w-full py-3 bg-up hover:brightness-110 text-white rounded-lg font-bold transition-colors shadow-sm">
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}