import React from 'react';
import { X, Shield, FileText, Lock, AlertTriangle } from 'lucide-react';

export type LegalTab = 'terms' | 'privacy' | 'guidelines' | 'safety' | 'refund' | 'contact';

interface LegalModalProps {
  tab: LegalTab;
  onSelectTab: (tab: LegalTab) => void;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  tab,
  onSelectTab,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">സുരക്ഷയും നിയമങ്ങളും (Policies & Guidelines)</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onSelectTab('guidelines')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
              tab === 'guidelines' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Shield className="h-3.5 w-3.5" /> Community Guidelines
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('terms')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
              tab === 'terms' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Terms & Coins Policy
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('privacy')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
              tab === 'privacy' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lock className="h-3.5 w-3.5" /> Privacy Policy (DPDP)
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('safety')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
              tab === 'safety' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Child Safety & Grievance
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-sm leading-relaxed text-slate-700">
          {tab === 'guidelines' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">1. പ്രായപരിധി (18+ Only)</h3>
              <p>ഈ പ്ലാറ്റ്‌ഫോം 18 വയസ്സിന് മുകളിലുള്ള മുതിർന്നവർക്ക് മാത്രമുള്ളതാണ്. പ്രായപൂർത്തിയാകാത്തവർ അക്കൗണ്ട് ഉണ്ടാക്കുന്നത് കർശനമായി നിരോധിച്ചിരിക്കുന്നു.</p>

              <h3 className="text-base font-bold text-slate-900">2. വ്യാജ അക്കൗണ്ടുകളും ആൾമാറാട്ടവും</h3>
              <p>ഓരോ ഉപയോക്താവും സ്വന്തം Gender-ഉം പ്രായവും കൃത്യമായി നൽകണം. ഒരാൾക്ക് ഒരു അക്കൗണ്ട് മാത്രമേ അനുവദിക്കൂ. ലൈവ് മുഖപരിശോധനയും ഓഡിയോ പരിശോധനയും വഴി വ്യാജ അക്കൗണ്ടുകൾ തടയുന്നതാണ് (BNS Section 319 & IT Act 66C, 66D).</p>

              <h3 className="text-base font-bold text-slate-900">3. നിരോധിക്കപ്പെട്ട ഉള്ളടക്കങ്ങൾ</h3>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>അശ്ലീല ചിത്രങ്ങൾ, വീഡിയോകൾ, നഗ്നത, മോശം സംഭാഷണങ്ങൾ (BNS Sections 77, 79, 294 & IT Act 66E).</li>
                <li>മറ്റുള്ളവരെ ഭീഷണിപ്പെടുത്തൽ, ബ്ലാക്ക്മെയിലിംഗ്, തെറിവിളികൾ, വിദ്വേഷ പ്രസംഗങ്ങൾ.</li>
                <li>ഫോൺ നമ്പർ, വിലാസം, ബാങ്ക് വിവരങ്ങൾ എന്നിവ പരസ്യമായി പങ്കുവെക്കൽ.</li>
                <li>വീഡിയോ/ഓഡിയോ കോളുകൾ സ്ക്രീൻ റെക്കോർഡ് ചെയ്യുകയോ സ്ക്രീൻഷോട്ട് എടുക്കുകയോ ചെയ്യുന്നത്.</li>
              </ul>

              <h3 className="text-base font-bold text-slate-900">4. നിയമലംഘനത്തിനുള്ള നടപടികൾ</h3>
              <p>നിയമലംഘനം ശ്രദ്ധയിൽപ്പെട്ടാൽ ആദ്യം മുന്നറിയിപ്പ് നൽകും. ആവർത്തിച്ചാൽ 24 മണിക്കൂർ ബ്ലോക്ക്, തുടർന്നാൽ 48 മണിക്കൂർ ബ്ലോക്ക്, ഗുരുതരമായ ലംഘനങ്ങൾക്ക് സ്ഥിരമായ ബാൻ (Permanent Face & Device Ban) നൽകുന്നതാണ്.</p>
            </div>
          )}

          {tab === 'terms' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">1. Intermediary Status (IT Rules, 2021)</h3>
              <p>ഉപയോക്താക്കൾ പങ്കുവെക്കുന്ന സന്ദേശങ്ങൾക്കോ ഉള്ളടക്കത്തിനോ അതത് ഉപയോക്താക്കൾക്ക് മാത്രമായിരിക്കും പൂർണ്ണ ഉത്തരവാദിത്തം. നിയമവിരുദ്ധമായ ഉള്ളടക്കം ശ്രദ്ധയിൽപ്പെട്ടാൽ നീക്കം ചെയ്യാൻ പ്ലാറ്റ്‌ഫോമിന് അധികാരമുണ്ടായിരിക്കും.</p>

              <h3 className="text-base font-bold text-slate-900">2. Coins, Yellow Roses & No Refund Policy</h3>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>ആപ്പിൽ വാങ്ങുന്ന Coins ആപ്പിനകത്ത് ഗിഫ്റ്റുകൾ നൽകാനും കോളുകൾക്കും മാത്രമേ ഉപയോഗിക്കാൻ കഴിയൂ; ഇവ പണമായി തിരികെ മാറ്റാൻ കഴിയില്ല.</li>
                <li>ഒരിക്കൽ Coins വാങ്ങിക്കഴിഞ്ഞാൽ യാതൊരു കാരണവശാലും പണം തിരികെ നൽകില്ല (Non-Refundable).</li>
                <li>വാങ്ങിയ തീയതി മുതൽ 6 മാസത്തിനുള്ളിൽ (182 ദിവസം) ഉപയോഗിക്കാത്ത Coins കാലഹരണപ്പെടുന്നതാണ്.</li>
                <li>അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്താൽ ബാക്കിയുള്ള Coins-ഉം Yellow Roses-ഉം നഷ്ടപ്പെടും.</li>
              </ul>

              <h3 className="text-base font-bold text-slate-900">3. കോടതി അധികാരപരിധി (Jurisdiction)</h3>
              <p>ഈ സേവനങ്ങളുമായി ബന്ധപ്പെട്ട എല്ലാ നിയമതർക്കങ്ങളും ഇന്ത്യൻ നിയമങ്ങൾക്കും കേരളത്തിലെ കോടതികളുടെ അധികാരപരിധിക്കും വിധേയമായിരിക്കും.</p>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">1. ശേഖരിക്കുന്ന വിവരങ്ങൾ (DPDP Act, 2023)</h3>
              <p>അക്കൗണ്ട് സുരക്ഷയ്ക്കായി മൊബൈൽ നമ്പർ/ഇമെയിൽ, പേര്, വയസ്സ്, Gender, ലൊക്കേഷൻ എന്നിവ ശേഖരിക്കുന്നു. ലൈവ് വെരിഫിക്കേഷനായി എടുക്കുന്ന യഥാർത്ഥ ഫോട്ടോയോ ശബ്ദമോ സെർവറിൽ സൂക്ഷിക്കില്ല; വ്യാജ അക്കൗണ്ടുകൾ തടയാനുള്ള എൻക്രിപ്റ്റ് ചെയ്ത ഗണിതരൂപം (Face Descriptor) മാത്രമാണ് സൂക്ഷിക്കുന്നത്.</p>

              <h3 className="text-base font-bold text-slate-900">2. ഡാറ്റ സംരക്ഷണവും സെർവറുകളും</h3>
              <p>ഉപയോക്താക്കളുടെ വിവരങ്ങൾ സുരക്ഷിത ക്ലൗഡ് സെർവറുകളിൽ എൻക്രിപ്റ്റ് ചെയ്താണ് സൂക്ഷിക്കുന്നത്. ഉപയോക്താവിന്റെ സമ്മതമില്ലാതെ വ്യക്തിഗത വിവരങ്ങൾ മൂന്നാം കക്ഷികൾക്ക് കൈമാറില്ല.</p>

              <h3 className="text-base font-bold text-slate-900">3. ഉപയോക്താവിന്റെ അവകാശങ്ങൾ</h3>
              <p>നിങ്ങൾക്ക് എപ്പോൾ വേണമെങ്കിലും പ്രൊഫൈൽ വിവരങ്ങൾ തിരുത്താനും അക്കൗണ്ട് പൂർണ്ണമായി ഡിലീറ്റ് ചെയ്യാനും അവകാശമുണ്ട്. ദീർഘകാലം ഉപയോഗിക്കാത്ത അക്കൗണ്ടുകളിലെ ഡാറ്റ 48 മണിക്കൂർ മുമ്പ് അറിയിപ്പ് നൽകിയ ശേഷം നീക്കം ചെയ്യുന്നതാണ്.</p>
            </div>
          )}

          {tab === 'safety' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                <h3 className="font-bold">കുട്ടികളുടെ സുരക്ഷ (Child Safety & POCSO Zero Tolerance)</h3>
                <p className="mt-1 text-xs">
                  കുട്ടികൾക്കെതിരെയുള്ള ഏതൊരു അതിക്രമവും (CSAE) കർശനമായി നിരോധിച്ചിരിക്കുന്നു. നിയമലംഘനം നടത്തുന്നവരുടെ വിവരങ്ങൾ POCSO Act 2012, BNSS 2023 എന്നിവ പ്രകാരം പോലീസിനും സൈബർ സെല്ലിനും കൈമാറും.
                </p>
                <p className="mt-2 text-xs font-semibold">
                  ദേശീയ സൈബർ ക്രൈം പോർട്ടൽ: <span className="underline">https://cybercrime.gov.in</span> | ഹെൽപ്പ്‌ലൈൻ: 1930
                </p>
              </div>

              <h3 className="text-base font-bold text-slate-900">പരാതി പരിഹാര സംവിധാനം (Grievance & Nodal Officer)</h3>
              <p>ആപ്പിലെ ഉള്ളടക്കത്തെക്കുറിച്ചോ പെയ്മെന്റുകളെക്കുറിച്ചോ പരാതികളുണ്ടെങ്കിൽ താഴെ പറയുന്ന വിലാസത്തിൽ ബന്ധപ്പെടുക (പ്രവർത്തി സമയം: തിങ്കൾ - വെള്ളി, 10:30 AM - 01:00 PM):</p>
              <div className="rounded-xl bg-slate-50 p-4 text-xs font-medium text-slate-800 space-y-1">
                <p><strong>Grievance Officer:</strong> Support & Safety Team</p>
                <p><strong>Email:</strong> Thanalapp484@gmail.com</p>
                <p><strong>Law Enforcement / Nodal Officer:</strong> Thanalapp484@gmail.com</p>
                <p><strong>മറുപടി സമയം:</strong> പരാതി ലഭിച്ച് 24 മണിക്കൂറിനുള്ളിൽ മറുപടി നൽകുകയും 15 ദിവസത്തിനുള്ളിൽ പരിഹരിക്കുകയും ചെയ്യും.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            മനസ്സിലായി (Close)
          </button>
        </div>
      </div>
    </div>
  );
};

export default LegalModal;