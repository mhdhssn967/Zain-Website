import { useState } from 'react';
import { MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function ContactSection() {
  const addMessage = useStore((s) => s.addMessage);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addMessage({ name, phone, email: '', message });
    setName('');
    setPhone('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Contact Info */}
          <div className="lg:col-span-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#7AB838] mb-3">
              Get In Touch
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mb-4">
              Partner With Zain
            </h2>
            <p className="text-stone-600 text-base leading-relaxed mb-8">
              Looking for retail distribution, wholesale orders, or product
              enquiries? Reach out to our team and we will get back to you
              promptly.
            </p>

            <div className="space-y-5">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#1E4D2B]/10 text-[#1E4D2B] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Phone / WhatsApp
                  </p>
                  <p className="text-base font-bold text-stone-900 mt-0.5">
                    8589 024 268
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#1E4D2B]/10 text-[#1E4D2B] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Address
                  </p>
                  <p className="text-base font-bold text-stone-900 mt-0.5">
                    Zain Mill, Panampad Valavu, Purangu P.O., Malappuram - 679584
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 sm:p-10">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#7AB838]/15 text-[#1E4D2B] flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 mb-2">
                    Thank You for Reaching Out!
                  </h3>
                  <p className="text-stone-600 mb-6">
                    We have received your enquiry and our team will contact you
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="8589 024 268"
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                      Message / Enquiry
                    </label>
                    <textarea
                      rows="4"
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about the products or quantities you are interested in..."
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1E4D2B] text-white font-semibold hover:bg-[#15381F] transition-all shadow-sm hover:shadow-md"
                  >
                    <Send className="w-4 h-4 text-[#F2B705]" />
                    Send Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
